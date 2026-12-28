-- =============================================================================
-- SmartSupport — Tests de vérification des contraintes et règles métier
-- Fichier : database/tests/001_verify_constraints.sql
-- Référence : docs/VALIDATION_REPORT.md (DB-VM-01 à DB-VM-36) + triggers cycle de vie
-- =============================================================================
-- Toutes les données créées par ce script sont annulées par le ROLLBACK final.
-- Chaque test utilise un sous-bloc BEGIN ... EXCEPTION ... END (SAVEPOINT interne).
-- =============================================================================

BEGIN;

DO $$
DECLARE
    -- Hachage Argon2id fictif conforme au format CHECK pour les données de test éphémères
    v_hash         CONSTANT TEXT := '$argon2id$v=19$m=65536,t=3,p=1$dGVzdHNhbHQxMjM0NTY3OA$dGVzdGhhc2gxMjM0NTY3ODkwMTIzNDU2Nzg5MDEyMzQ';

    v_client_1     INTEGER;
    v_client_2     INTEGER;
    v_tech_1       INTEGER;
    v_tech_2       INTEGER;
    v_tech_unused  INTEGER;
    v_prod_v1      INTEGER;
    v_prod_v100    INTEGER;
    v_prod_null    INTEGER;
    v_cat_bug      INTEGER;
    v_cat_fact     INTEGER;

    v_t_open       INTEGER;
    v_t_encours    INTEGER;
    v_t_ferme      INTEGER;
    v_msg_id       INTEGER;

    v_nom_check    TEXT;
    v_desc_check   TEXT;
    v_ver_check    TEXT;
    v_email_check  TEXT;
    v_cnt          INTEGER;
    v_passed       INTEGER := 0;
    v_t0           TIMESTAMPTZ := TIMESTAMPTZ '2026-12-01 10:00:00+01';
BEGIN
    SELECT id_categorie INTO v_cat_bug  FROM categorie WHERE libelle = 'Bug';
    SELECT id_categorie INTO v_cat_fact FROM categorie WHERE libelle = 'Facturation';

    IF v_cat_bug IS NULL OR v_cat_fact IS NULL THEN
        RAISE EXCEPTION 'FAIL | PRECONDITION: les categories seedees sont introuvables.';
    END IF;

    -- =========================================================================
    -- 1. UTILISATEUR (DB-VM-01 à DB-VM-06 + hash + protection changement de rôle)
    -- =========================================================================

    -- DB-VM-01 : CLIENT sans nom/prénom, entreprise présente -> ACCEPTER
    INSERT INTO utilisateur (nom, prenom, email, password_hash, role, nom_entreprise)
    VALUES (NULL, NULL, '  Test.Client1@Example.FR  ', v_hash, 'CLIENT', 'Société Alpha')
    RETURNING id_utilisateur, email INTO v_client_1, v_email_check;
    IF v_email_check <> 'test.client1@example.fr' THEN
        RAISE EXCEPTION 'FAIL | UTIL-EMAIL-NORM: email non normalise (%)', v_email_check;
    END IF;
    v_passed := v_passed + 1;
    RAISE NOTICE 'PASS | DB-VM-01 : CLIENT sans nom/prenom avec entreprise accepte (email normalise)';

    -- Deuxième client pour les tests d'autorisation message
    INSERT INTO utilisateur (nom, prenom, email, password_hash, role, nom_entreprise)
    VALUES ('Autre', 'Client', 'test.client2@example.fr', v_hash, 'CLIENT', 'Société Beta')
    RETURNING id_utilisateur INTO v_client_2;

    -- DB-VM-02 : CLIENT sans entreprise -> REFUSER
    BEGIN
        INSERT INTO utilisateur (nom, prenom, email, password_hash, role, nom_entreprise)
        VALUES ('Dupont', 'Jean', 'test.client.noent@example.fr', v_hash, 'CLIENT', NULL);
        RAISE EXCEPTION 'FAIL | DB-VM-02 : CLIENT sans entreprise accepte a tort';
    EXCEPTION WHEN check_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | DB-VM-02 : CLIENT sans entreprise refuse';
    END;

    -- DB-VM-02 bis : CLIENT avec entreprise composée uniquement d'espaces -> REFUSER
    BEGIN
        INSERT INTO utilisateur (nom, prenom, email, password_hash, role, nom_entreprise)
        VALUES ('Dupont', 'Jean', 'test.client.blankent@example.fr', v_hash, 'CLIENT', '   ');
        RAISE EXCEPTION 'FAIL | DB-VM-02b : CLIENT avec entreprise vide accepte a tort';
    EXCEPTION WHEN check_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | DB-VM-02b : CLIENT avec entreprise blanche refuse';
    END;

    -- DB-VM-03 : TECHNICIAN sans entreprise, nom/prénom présents -> ACCEPTER
    INSERT INTO utilisateur (nom, prenom, email, password_hash, role, nom_entreprise)
    VALUES ('Technicien', 'Un', 'test.tech1@example.fr', v_hash, 'TECHNICIAN', NULL)
    RETURNING id_utilisateur INTO v_tech_1;

    INSERT INTO utilisateur (nom, prenom, email, password_hash, role, nom_entreprise)
    VALUES ('Technicien', 'Deux', 'test.tech2@example.fr', v_hash, 'TECHNICIAN', NULL)
    RETURNING id_utilisateur INTO v_tech_2;

    INSERT INTO utilisateur (nom, prenom, email, password_hash, role, nom_entreprise)
    VALUES ('Technicien', 'Libre', 'test.tech.unused@example.fr', v_hash, 'TECHNICIAN', NULL)
    RETURNING id_utilisateur INTO v_tech_unused;

    v_passed := v_passed + 1;
    RAISE NOTICE 'PASS | DB-VM-03 : TECHNICIAN sans entreprise avec nom/prenom accepte';

    -- DB-VM-04 : TECHNICIAN sans prénom -> REFUSER
    BEGIN
        INSERT INTO utilisateur (nom, prenom, email, password_hash, role, nom_entreprise)
        VALUES ('SansPrenom', NULL, 'test.tech.noprenom@example.fr', v_hash, 'TECHNICIAN', NULL);
        RAISE EXCEPTION 'FAIL | DB-VM-04 : TECHNICIAN sans prenom accepte a tort';
    EXCEPTION WHEN check_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | DB-VM-04 : TECHNICIAN sans prenom refuse';
    END;

    -- DB-VM-05 : Email normalisé déjà utilisé (casse + espaces, autre rôle) -> REFUSER
    BEGIN
        INSERT INTO utilisateur (nom, prenom, email, password_hash, role, nom_entreprise)
        VALUES ('Homonyme', 'Tech', '  TEST.CLIENT1@example.FR ', v_hash, 'TECHNICIAN', NULL);
        RAISE EXCEPTION 'FAIL | DB-VM-05 : doublon email normalise (autre role) accepte a tort';
    EXCEPTION WHEN unique_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | DB-VM-05 : email normalise duplique (casse/espaces, autre role) refuse';
    END;

    -- DB-VM-06 : Rôle ADMIN -> REFUSER
    BEGIN
        INSERT INTO utilisateur (nom, prenom, email, password_hash, role, nom_entreprise)
        VALUES ('Admin', 'Test', 'test.admin@example.fr', v_hash, 'ADMIN', NULL);
        RAISE EXCEPTION 'FAIL | DB-VM-06 : role ADMIN accepte a tort';
    EXCEPTION WHEN check_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | DB-VM-06 : role ADMIN refuse';
    END;

    -- Hash non-Argon2id -> REFUSER
    BEGIN
        INSERT INTO utilisateur (nom, prenom, email, password_hash, role, nom_entreprise)
        VALUES (NULL, NULL, 'test.badhash@example.fr', '$2b$10$notargon2idhash', 'CLIENT', 'Société Hash');
        RAISE EXCEPTION 'FAIL | UTIL-HASH : hash non Argon2id accepte a tort';
    EXCEPTION WHEN check_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | UTIL-HASH : hash non Argon2id refuse';
    END;

    -- Email invalide -> REFUSER
    BEGIN
        INSERT INTO utilisateur (nom, prenom, email, password_hash, role, nom_entreprise)
        VALUES (NULL, NULL, 'pas-un-email', v_hash, 'CLIENT', 'Société Mail');
        RAISE EXCEPTION 'FAIL | UTIL-EMAIL-FMT : email invalide accepte a tort';
    EXCEPTION WHEN check_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | UTIL-EMAIL-FMT : format email invalide refuse';
    END;

    -- =========================================================================
    -- 2. PRODUIT (DB-VM-07 à DB-VM-10 + normalisation DB-Q09 à DB-Q12)
    -- =========================================================================

    -- DB-VM-07 : Même nom avec versions '1.0' et '1.0.0' -> ACCEPTER
    INSERT INTO produit (nom, description, version)
    VALUES ('  Suite  Test  ', 'Description v1.0', '  1.0  ')
    RETURNING id_produit, nom, version INTO v_prod_v1, v_nom_check, v_ver_check;

    IF v_nom_check <> 'Suite  Test' OR v_ver_check <> '1.0' THEN
        RAISE EXCEPTION 'FAIL | PROD-NORM-01 : trim/conservation casse/espaces interieurs invalide (nom="%", ver="%")',
            v_nom_check, v_ver_check;
    END IF;

    INSERT INTO produit (nom, description, version)
    VALUES ('Suite  Test', 'Description v1.0.0', '1.0.0')
    RETURNING id_produit INTO v_prod_v100;

    v_passed := v_passed + 1;
    RAISE NOTICE 'PASS | DB-VM-07 : meme nom avec versions 1.0 et 1.0.0 accepte (casse et espaces interieurs conserves)';

    -- DB-VM-08 : Même paire nom/version normalisée (casse + espaces extérieurs) -> REFUSER
    BEGIN
        INSERT INTO produit (nom, description, version)
        VALUES ('   suite  test   ', 'Doublon', ' 1.0 ');
        RAISE EXCEPTION 'FAIL | DB-VM-08 : doublon produit normalise accepte a tort';
    EXCEPTION WHEN unique_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | DB-VM-08 : doublon nom/version normalise refuse';
    END;

    -- DB-VM-10 : Produit sans description ni version (espaces convertis en NULL) -> ACCEPTER
    INSERT INTO produit (nom, description, version)
    VALUES ('  Produit  Sans  Version  ', '     ', '   ')
    RETURNING id_produit, nom, description, version
    INTO v_prod_null, v_nom_check, v_desc_check, v_ver_check;

    IF v_nom_check <> 'Produit  Sans  Version' OR v_desc_check IS NOT NULL OR v_ver_check IS NOT NULL THEN
        RAISE EXCEPTION 'FAIL | DB-VM-10 : conversion espaces->NULL invalide (nom="%", desc=%, ver=%)',
            v_nom_check, v_desc_check, v_ver_check;
    END IF;
    v_passed := v_passed + 1;
    RAISE NOTICE 'PASS | DB-VM-10 : description et version composees d''espaces converties en NULL';

    -- DB-VM-09 : Même nom, deux versions absentes (NULL vs espaces -> NULL) -> REFUSER
    BEGIN
        INSERT INTO produit (nom, description, version)
        VALUES ('produit  sans  version', 'Deuxieme sans version', NULL);
        RAISE EXCEPTION 'FAIL | DB-VM-09 : deuxieme produit sans version pour meme nom accepte a tort';
    EXCEPTION WHEN unique_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | DB-VM-09 : deux produits sans version pour un meme nom refuses';
    END;

    -- Nom de produit vide / espaces -> REFUSER
    BEGIN
        INSERT INTO produit (nom, description, version)
        VALUES ('    ', 'Invalide', '1.0');
        RAISE EXCEPTION 'FAIL | PROD-NOM-VIDE : nom blanc accepte a tort';
    EXCEPTION WHEN check_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | PROD-NOM-VIDE : nom de produit compose d''espaces refuse';
    END;

    -- =========================================================================
    -- 3. CATEGORIE (DB-VM-11 à DB-VM-12)
    -- =========================================================================

    -- DB-VM-11 : Catégorie 'Bug' dupliquée -> REFUSER
    BEGIN
        INSERT INTO categorie (libelle) VALUES ('Bug');
        RAISE EXCEPTION 'FAIL | DB-VM-11 : categorie Bug dupliquee acceptee a tort';
    EXCEPTION WHEN unique_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | DB-VM-11 : categorie Bug dupliquee refusee';
    END;

    -- DB-VM-12 : Quatrième catégorie -> REFUSER
    BEGIN
        INSERT INTO categorie (libelle) VALUES ('Amélioration');
        RAISE EXCEPTION 'FAIL | DB-VM-12 : 4e categorie acceptee a tort';
    EXCEPTION WHEN check_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | DB-VM-12 : 4e categorie refusee';
    END;

    -- =========================================================================
    -- 4. TICKET (DB-VM-13 à DB-VM-29, DB-VM-34 à DB-VM-36 + cycle de vie)
    -- =========================================================================

    -- DB-VM-13 / DB-VM-14 / DB-VM-15 : OUVERT sans responsable, catégorie NULL, priorité NULL (sans défaut)
    INSERT INTO ticket (titre, description, statut, date_creation, id_client, id_produit, id_categorie)
    VALUES ('Ticket ouvert test', 'Description initiale', 'OUVERT', v_t0, v_client_1, v_prod_v1, NULL)
    RETURNING id_ticket INTO v_t_open;

    SELECT COUNT(*) INTO v_cnt FROM ticket WHERE id_ticket = v_t_open AND priorite IS NULL AND id_categorie IS NULL;
    IF v_cnt <> 1 THEN
        RAISE EXCEPTION 'FAIL | DB-VM-15 : priorite devrait etre NULL sans valeur par defaut';
    END IF;
    v_passed := v_passed + 1;
    RAISE NOTICE 'PASS | DB-VM-13/14/15 : OUVERT sans responsable, categorie NULL, priorite NULL accepte';

    -- DB-VM-16 : Classement partiel (catégorie renseignée, priorité NULL) -> ACCEPTER
    INSERT INTO ticket (titre, description, statut, priorite, date_creation, id_client, id_produit, id_categorie)
    VALUES ('Ticket partiel test', 'Catégorie seule', 'OUVERT', NULL, v_t0, v_client_1, v_prod_v100, v_cat_fact);
    v_passed := v_passed + 1;
    RAISE NOTICE 'PASS | DB-VM-16 : classement partiel accepte';

    -- DB-VM-17 : Produit absent (NULL) -> REFUSER
    BEGIN
        INSERT INTO ticket (titre, description, statut, date_creation, id_client, id_produit)
        VALUES ('Sans produit', 'Desc', 'OUVERT', v_t0, v_client_1, NULL);
        RAISE EXCEPTION 'FAIL | DB-VM-17 : produit NULL accepte a tort';
    EXCEPTION WHEN not_null_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | DB-VM-17 : produit absent (NULL) refuse';
    END;

    -- DB-VM-28 : Produit inexistant (FK) -> REFUSER
    BEGIN
        INSERT INTO ticket (titre, description, statut, date_creation, id_client, id_produit)
        VALUES ('Produit inexistant', 'Desc', 'OUVERT', v_t0, v_client_1, -999999);
        RAISE EXCEPTION 'FAIL | DB-VM-28 : produit inexistant accepte a tort';
    EXCEPTION WHEN foreign_key_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | DB-VM-28 : produit inexistant refuse (FK)';
    END;

    -- DB-VM-18 : Client absent (NULL) -> REFUSER
    BEGIN
        INSERT INTO ticket (titre, description, statut, date_creation, id_client, id_produit)
        VALUES ('Sans client', 'Desc', 'OUVERT', v_t0, NULL, v_prod_v1);
        RAISE EXCEPTION 'FAIL | DB-VM-18 : client NULL accepte a tort';
    EXCEPTION WHEN not_null_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | DB-VM-18 : client absent (NULL) refuse';
    END;

    -- DB-VM-19 : TECHNICIAN créateur (id_client) -> REFUSER
    BEGIN
        INSERT INTO ticket (titre, description, statut, date_creation, id_client, id_produit)
        VALUES ('Tech createur', 'Desc', 'OUVERT', v_t0, v_tech_1, v_prod_v1);
        RAISE EXCEPTION 'FAIL | DB-VM-19 : TECHNICIAN en id_client accepte a tort';
    EXCEPTION WHEN check_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | DB-VM-19 : TECHNICIAN en id_client refuse';
    END;

    -- DB-VM-20 : CLIENT responsable (id_technicien) -> REFUSER
    BEGIN
        INSERT INTO ticket (titre, description, statut, date_creation, id_client, id_technicien, id_produit)
        VALUES ('Client responsable', 'Desc', 'EN_COURS', v_t0, v_client_1, v_client_2, v_prod_v1);
        RAISE EXCEPTION 'FAIL | DB-VM-20 : CLIENT en id_technicien accepte a tort';
    EXCEPTION WHEN check_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | DB-VM-20 : CLIENT en id_technicien refuse';
    END;

    -- DB-VM-21 : EN_COURS avec TECHNICIAN -> ACCEPTER
    INSERT INTO ticket (titre, description, statut, priorite, date_creation, id_client, id_technicien, id_produit, id_categorie)
    VALUES ('Ticket en cours test', 'Pris en charge', 'EN_COURS', 'MOYEN', v_t0, v_client_1, v_tech_1, v_prod_v1, v_cat_bug)
    RETURNING id_ticket INTO v_t_encours;
    v_passed := v_passed + 1;
    RAISE NOTICE 'PASS | DB-VM-21 : EN_COURS avec TECHNICIAN accepte';

    -- DB-VM-22 : EN_COURS sans responsable -> REFUSER
    BEGIN
        INSERT INTO ticket (titre, description, statut, date_creation, id_client, id_technicien, id_produit)
        VALUES ('En cours sans tech', 'Desc', 'EN_COURS', v_t0, v_client_1, NULL, v_prod_v1);
        RAISE EXCEPTION 'FAIL | DB-VM-22 : EN_COURS sans responsable accepte a tort';
    EXCEPTION WHEN check_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | DB-VM-22 : EN_COURS sans responsable refuse';
    END;

    -- DB-VM-23 : OUVERT avec responsable -> REFUSER
    BEGIN
        INSERT INTO ticket (titre, description, statut, date_creation, id_client, id_technicien, id_produit)
        VALUES ('Ouvert avec tech', 'Desc', 'OUVERT', v_t0, v_client_1, v_tech_1, v_prod_v1);
        RAISE EXCEPTION 'FAIL | DB-VM-23 : OUVERT avec responsable accepte a tort';
    EXCEPTION WHEN check_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | DB-VM-23 : OUVERT avec responsable refuse';
    END;

    -- DB-VM-26 : FERME sans responsable -> REFUSER
    BEGIN
        INSERT INTO ticket (titre, description, statut, date_creation, date_cloture, id_client, id_technicien, id_produit)
        VALUES ('Ferme sans tech', 'Desc', 'FERME', v_t0, v_t0 + INTERVAL '1 hour', v_client_1, NULL, v_prod_v1);
        RAISE EXCEPTION 'FAIL | DB-VM-26 : FERME sans responsable accepte a tort';
    EXCEPTION WHEN check_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | DB-VM-26 : FERME sans responsable refuse';
    END;

    -- DB-VM-34 : Clôture antérieure à création -> REFUSER
    BEGIN
        INSERT INTO ticket (titre, description, statut, date_creation, date_cloture, id_client, id_technicien, id_produit)
        VALUES ('Cloture avant creation', 'Desc', 'FERME', v_t0, v_t0 - INTERVAL '1 minute', v_client_1, v_tech_1, v_prod_v1);
        RAISE EXCEPTION 'FAIL | DB-VM-34 : cloture anterieure a creation acceptee a tort';
    EXCEPTION WHEN check_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | DB-VM-34 : cloture anterieure a creation refusee';
    END;

    -- DB-VM-35 : FERME sans date_cloture -> REFUSER
    BEGIN
        INSERT INTO ticket (titre, description, statut, date_creation, date_cloture, id_client, id_technicien, id_produit)
        VALUES ('Ferme sans date', 'Desc', 'FERME', v_t0, NULL, v_client_1, v_tech_1, v_prod_v1);
        RAISE EXCEPTION 'FAIL | DB-VM-35 : FERME sans date_cloture accepte a tort';
    EXCEPTION WHEN check_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | DB-VM-35 : FERME sans date_cloture refuse';
    END;

    -- DB-VM-36 : OUVERT avec date_cloture -> REFUSER
    BEGIN
        INSERT INTO ticket (titre, description, statut, date_creation, date_cloture, id_client, id_technicien, id_produit)
        VALUES ('Ouvert avec date', 'Desc', 'OUVERT', v_t0, v_t0 + INTERVAL '1 hour', v_client_1, NULL, v_prod_v1);
        RAISE EXCEPTION 'FAIL | DB-VM-36 : OUVERT avec date_cloture accepte a tort';
    EXCEPTION WHEN check_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | DB-VM-36 : OUVERT avec date_cloture refuse';
    END;

    -- Protection changement de rôle d'un utilisateur référencé dans ticket
    BEGIN
        UPDATE utilisateur SET role = 'TECHNICIAN', nom = 'Test', prenom = 'Client' WHERE id_utilisateur = v_client_1;
        RAISE EXCEPTION 'FAIL | UTIL-ROLE-LOCK : changement de role client reference accepte a tort';
    EXCEPTION WHEN check_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | UTIL-ROLE-LOCK : changement de role refuse si utilisateur reference dans ticket';
    END;

    -- Changement de rôle d'un utilisateur non référencé -> ACCEPTER
    UPDATE utilisateur SET role = 'CLIENT', nom_entreprise = 'Reconversion SAS' WHERE id_utilisateur = v_tech_unused;
    v_passed := v_passed + 1;
    RAISE NOTICE 'PASS | UTIL-ROLE-FREE : changement de role autorise si non reference dans ticket';

    -- Immuabilité sur ticket : titre, description, date_creation, id_client, id_produit
    BEGIN
        UPDATE ticket SET titre = 'Titre modifie' WHERE id_ticket = v_t_open;
        RAISE EXCEPTION 'FAIL | TICKET-IMM-TITRE : modification titre acceptee a tort';
    EXCEPTION WHEN check_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | TICKET-IMM-TITRE : modification du titre refusee';
    END;

    BEGIN
        UPDATE ticket SET description = 'Desc modifiee' WHERE id_ticket = v_t_open;
        RAISE EXCEPTION 'FAIL | TICKET-IMM-DESC : modification description acceptee a tort';
    EXCEPTION WHEN check_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | TICKET-IMM-DESC : modification de la description refusee';
    END;

    BEGIN
        UPDATE ticket SET date_creation = v_t0 - INTERVAL '1 day' WHERE id_ticket = v_t_open;
        RAISE EXCEPTION 'FAIL | TICKET-IMM-DATE : modification date_creation acceptee a tort';
    EXCEPTION WHEN check_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | TICKET-IMM-DATE : modification de date_creation refusee';
    END;

    BEGIN
        UPDATE ticket SET id_client = v_client_2 WHERE id_ticket = v_t_open;
        RAISE EXCEPTION 'FAIL | TICKET-IMM-CLIENT : modification id_client acceptee a tort';
    EXCEPTION WHEN check_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | TICKET-IMM-CLIENT : modification de id_client refusee';
    END;

    BEGIN
        UPDATE ticket SET id_produit = v_prod_v100 WHERE id_ticket = v_t_open;
        RAISE EXCEPTION 'FAIL | TICKET-IMM-PROD : modification id_produit acceptee a tort';
    EXCEPTION WHEN check_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | TICKET-IMM-PROD : modification de id_produit refusee';
    END;

    -- Transition directe OUVERT -> FERME -> REFUSER
    BEGIN
        UPDATE ticket
        SET statut = 'FERME', id_technicien = v_tech_1, date_cloture = v_t0 + INTERVAL '1 hour'
        WHERE id_ticket = v_t_open;
        RAISE EXCEPTION 'FAIL | TICKET-OPEN-CLOSE : transition directe OUVERT -> FERME acceptee a tort';
    EXCEPTION WHEN check_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | TICKET-OPEN-CLOSE : transition directe OUVERT -> FERME refusee';
    END;

    -- =========================================================================
    -- 5. MESSAGE (DB-VM-29 à DB-VM-33 + statuts + auteurs + immutabilité)
    -- =========================================================================

    -- DB-VM-29 : Ticket sans message -> ACCEPTER (v_t_open et v_t_encours n'ont encore aucun message)
    SELECT COUNT(*) INTO v_cnt FROM message WHERE id_ticket = v_t_open;
    IF v_cnt <> 0 THEN
        RAISE EXCEPTION 'FAIL | DB-VM-29 : le ticket ouvert devrait avoir 0 message';
    END IF;
    v_passed := v_passed + 1;
    RAISE NOTICE 'PASS | DB-VM-29 : ticket sans message accepte';

    -- DB-VM-30 : Plusieurs messages en EN_COURS par client propriétaire et technicien responsable -> ACCEPTER
    INSERT INTO message (contenu, date_envoi, id_ticket, id_auteur)
    VALUES ('Bonjour, voici un premier message.', v_t0 + INTERVAL '10 minutes', v_t_encours, v_client_1)
    RETURNING id_message INTO v_msg_id;

    INSERT INTO message (contenu, date_envoi, id_ticket, id_auteur)
    VALUES ('Bien reçu, j''analyse le problème.', v_t0 + INTERVAL '20 minutes', v_t_encours, v_tech_1);

    v_passed := v_passed + 1;
    RAISE NOTICE 'PASS | DB-VM-30 : plusieurs messages sur ticket EN_COURS par auteurs habilites acceptes';

    -- DB-VM-31 : Message sans auteur (NULL) -> REFUSER
    BEGIN
        INSERT INTO message (contenu, id_ticket, id_auteur)
        VALUES ('Sans auteur', v_t_encours, NULL);
        RAISE EXCEPTION 'FAIL | DB-VM-31 : message sans auteur accepte a tort';
    EXCEPTION WHEN not_null_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | DB-VM-31 : message sans auteur refuse';
    END;

    -- DB-VM-32 : Message sans ticket (NULL) -> REFUSER
    BEGIN
        INSERT INTO message (contenu, id_ticket, id_auteur)
        VALUES ('Sans ticket', NULL, v_client_1);
        RAISE EXCEPTION 'FAIL | DB-VM-32 : message sans ticket accepte a tort';
    EXCEPTION WHEN not_null_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | DB-VM-32 : message sans ticket refuse';
    END;

    -- DB-VM-33 : Message vide / espaces -> REFUSER
    BEGIN
        INSERT INTO message (contenu, id_ticket, id_auteur)
        VALUES ('    ', v_t_encours, v_client_1);
        RAISE EXCEPTION 'FAIL | DB-VM-33 : message vide accepte a tort';
    EXCEPTION WHEN check_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | DB-VM-33 : message vide refuse';
    END;

    -- Message sur ticket OUVERT -> REFUSER
    BEGIN
        INSERT INTO message (contenu, id_ticket, id_auteur)
        VALUES ('Message sur ticket ouvert', v_t_open, v_client_1);
        RAISE EXCEPTION 'FAIL | MSG-OPEN : message sur ticket OUVERT accepte a tort';
    EXCEPTION WHEN check_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | MSG-OPEN : message sur ticket OUVERT refuse';
    END;

    -- Auteur non autorisé : autre client -> REFUSER
    BEGIN
        INSERT INTO message (contenu, id_ticket, id_auteur)
        VALUES ('Intrusion autre client', v_t_encours, v_client_2);
        RAISE EXCEPTION 'FAIL | MSG-AUTH-CLIENT : message par autre client accepte a tort';
    EXCEPTION WHEN check_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | MSG-AUTH-CLIENT : message par un autre client refuse';
    END;

    -- Auteur non autorisé : autre technicien -> REFUSER
    BEGIN
        INSERT INTO message (contenu, id_ticket, id_auteur)
        VALUES ('Intrusion autre tech', v_t_encours, v_tech_2);
        RAISE EXCEPTION 'FAIL | MSG-AUTH-TECH : message par autre technicien accepte a tort';
    EXCEPTION WHEN check_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | MSG-AUTH-TECH : message par un autre technicien refuse';
    END;

    -- UPDATE sur message envoyé -> REFUSER
    BEGIN
        UPDATE message SET contenu = 'Texte altere' WHERE id_message = v_msg_id;
        RAISE EXCEPTION 'FAIL | MSG-NO-UPDATE : UPDATE message accepte a tort';
    EXCEPTION WHEN check_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | MSG-NO-UPDATE : UPDATE sur message envoye refuse';
    END;

    -- DELETE sur message envoyé -> REFUSER
    BEGIN
        DELETE FROM message WHERE id_message = v_msg_id;
        RAISE EXCEPTION 'FAIL | MSG-NO-DELETE : DELETE message accepte a tort';
    EXCEPTION WHEN check_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | MSG-NO-DELETE : DELETE sur message envoye refuse';
    END;

    -- DB-VM-24 : Libération confirmée (EN_COURS -> OUVERT, responsable NULL, messages conservés)
    UPDATE ticket SET statut = 'OUVERT', id_technicien = NULL WHERE id_ticket = v_t_encours;
    SELECT COUNT(*) INTO v_cnt FROM message WHERE id_ticket = v_t_encours;
    IF v_cnt <> 2 THEN
        RAISE EXCEPTION 'FAIL | DB-VM-24 : messages perdus apres liberation (%)', v_cnt;
    END IF;
    v_passed := v_passed + 1;
    RAISE NOTICE 'PASS | DB-VM-24 : liberation EN_COURS -> OUVERT reussie avec conservation des 2 messages';

    -- Reprise par tech_2 puis clôture sans classement complet (DB-VM-25 / DB-VM-27)
    UPDATE ticket
    SET statut = 'EN_COURS', id_technicien = v_tech_2, id_categorie = NULL, priorite = NULL
    WHERE id_ticket = v_t_encours;

    UPDATE ticket
    SET statut = 'FERME', date_cloture = v_t0 + INTERVAL '2 hours'
    WHERE id_ticket = v_t_encours
    RETURNING id_ticket INTO v_t_ferme;

    v_passed := v_passed + 1;
    RAISE NOTICE 'PASS | DB-VM-25/27 : cloture avec dernier responsable et sans classement complet acceptee';

    -- Message sur ticket FERME -> REFUSER
    BEGIN
        INSERT INTO message (contenu, id_ticket, id_auteur)
        VALUES ('Message apres cloture', v_t_ferme, v_client_1);
        RAISE EXCEPTION 'FAIL | MSG-FERME : message sur ticket FERME accepte a tort';
    EXCEPTION WHEN check_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | MSG-FERME : message sur ticket FERME refuse';
    END;

    -- Réouverture FERME -> EN_COURS -> REFUSER
    BEGIN
        UPDATE ticket SET statut = 'EN_COURS', date_cloture = NULL WHERE id_ticket = v_t_ferme;
        RAISE EXCEPTION 'FAIL | TICKET-REOPEN : reouverture FERME -> EN_COURS acceptee a tort';
    EXCEPTION WHEN check_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | TICKET-REOPEN : reouverture FERME -> EN_COURS refusee';
    END;

    -- Toute autre modification sur ticket FERME (ex. priorite) -> REFUSER
    BEGIN
        UPDATE ticket SET priorite = 'CRITIQUE' WHERE id_ticket = v_t_ferme;
        RAISE EXCEPTION 'FAIL | TICKET-FERME-RO : modification priorite sur ticket FERME acceptee a tort';
    EXCEPTION WHEN check_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | TICKET-FERME-RO : ticket FERME strictement en lecture seule';
    END;

    -- Suppression d'un utilisateur / produit référencé -> REFUSER (ON DELETE RESTRICT = SQLSTATE 23001 restrict_violation)
    BEGIN
        DELETE FROM utilisateur WHERE id_utilisateur = v_client_1;
        RAISE EXCEPTION 'FAIL | FK-RESTRICT-USER : suppression client reference acceptee a tort';
    EXCEPTION WHEN restrict_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | FK-RESTRICT-USER : suppression utilisateur reference refusee (ON DELETE RESTRICT)';
    END;

    BEGIN
        DELETE FROM produit WHERE id_produit = v_prod_v1;
        RAISE EXCEPTION 'FAIL | FK-RESTRICT-PROD : suppression produit reference acceptee a tort';
    EXCEPTION WHEN restrict_violation THEN
        v_passed := v_passed + 1;
        RAISE NOTICE 'PASS | FK-RESTRICT-PROD : suppression produit reference refusee (ON DELETE RESTRICT)';
    END;

    RAISE NOTICE '================================================================';
    RAISE NOTICE 'RESULTAT GLOBAL : % / % tests PASS (ROLLBACK imminent)', v_passed, v_passed;
    RAISE NOTICE '================================================================';
END;
$$;

ROLLBACK;
