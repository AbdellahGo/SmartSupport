-- =============================================================================
-- SmartSupport — Seed 001 : Données de démonstration TechSolutions France
-- Strictement idempotent / non destructif (réexécution sans doublons)
-- Hashes Argon2id réels générés via Node.js v24.11.1 (crypto.argon2Sync)
-- Paramètres : v=19, m=65536 KiB, t=3, p=1, sel 16 octets, tag 32 octets
-- Voir database/demo_credentials.txt pour les identifiants en clair de démo.
-- =============================================================================

BEGIN;

-- =============================================================================
-- 1. CATEGORIES OFFICIELLES (3 lignes)
--    Apostrophe droite ASCII (') dans 'Demande d''information'
-- =============================================================================
INSERT INTO categorie (libelle)
VALUES
    ('Bug'),
    ('Demande d''information'),
    ('Facturation')
ON CONFLICT (libelle) DO NOTHING;

-- =============================================================================
-- 2. PRODUITS (6 lignes)
--    Illustre : même nom / versions distinctes ('1.0' vs '1.0.0' — DB-Q12),
--               un produit sans version (NULL),
--               un produit sans description ni version (NULL, NULL).
-- =============================================================================
INSERT INTO produit (nom, description, version)
VALUES
    ('CloudERP', 'Suite ERP cloud de gestion commerciale et comptable (édition initiale)', '1.0'),
    ('CloudERP', 'Suite ERP cloud de gestion commerciale et comptable (version de maintenance distincte de 1.0)', '1.0.0'),
    ('FactuPro', 'Module de facturation électronique conforme Factur-X', '2.4'),
    ('SecureVPN Gateway', 'Passerelle VPN d''entreprise pour accès distants sécurisés', '3.1.2'),
    ('SupportPortal', 'Portail web de suivi client hébergé en continu', NULL),
    ('Connecteur Legacy EDI', NULL, NULL)
ON CONFLICT (LOWER(BTRIM(nom)), COALESCE(LOWER(BTRIM(version)), '')) DO NOTHING;

-- =============================================================================
-- 3. UTILISATEURS (5 lignes : 3 CLIENT + 2 TECHNICIAN)
--    Inclut un CLIENT avec nom/prenom à NULL et nom_entreprise renseigné.
-- =============================================================================
INSERT INTO utilisateur (nom, prenom, email, password_hash, role, nom_entreprise)
VALUES
    (
        'Martin',
        'Sophie',
        'sophie.martin@atelier-lumiere.fr',
        '$argon2id$v=19$m=65536,t=3,p=1$9sOJJN+j9n1B+ctPsXooYA$4CGD04NLbXKDYm1Bfze/1c1QMLbgOvSH+7jtp5G+KGk',
        'CLIENT',
        'Atelier Lumière SAS'
    ),
    (
        NULL,
        NULL,
        'contact@nordlogistique.fr',
        '$argon2id$v=19$m=65536,t=3,p=1$MRNgZtmqyOL2ZI2AL6mb5A$bS1y91izP9r6WP+waSxlVodi4YCUKedQcLBq001eZxE',
        'CLIENT',
        'NordLogistique SARL'
    ),
    (
        'Benali',
        'Karim',
        'karim.benali@clinique-rive-gauche.fr',
        '$argon2id$v=19$m=65536,t=3,p=1$FjJLJI3Q3wmq8JSdL3S+JA$Ave1MOvLnmkiAeGpYZI4nYArxgokr20PwGBUvt1nTlU',
        'CLIENT',
        'Clinique Rive Gauche'
    ),
    (
        'Moreau',
        'Lucas',
        'lucas.moreau@techsolutions.fr',
        '$argon2id$v=19$m=65536,t=3,p=1$veHqjy8T2i2y4/JmjWJiAQ$hGXchN4vi4CVVJW4DFeohT2fAevCOfVUOhwnUUljTn0',
        'TECHNICIAN',
        NULL
    ),
    (
        'Dubois',
        'Claire',
        'claire.dubois@techsolutions.fr',
        '$argon2id$v=19$m=65536,t=3,p=1$Zcvu8lnhB2ogpamaDPjOSA$riSFj3bFUd6pea7k9dwUAiklaqmDGfrfzRRdlFjKWic',
        'TECHNICIAN',
        NULL
    )
ON CONFLICT (LOWER(BTRIM(email))) DO NOTHING;

-- =============================================================================
-- 4. TICKETS (9 lignes) ET MESSAGES (10 lignes)
--    Les tickets FERME avec historique sont d'abord insérés en EN_COURS, leurs
--    messages sont insérés, puis ils sont clôturés (respect du trigger BEFORE
--    INSERT sur message) uniquement lors de leur création initiale.
-- =============================================================================
DO $$
DECLARE
    v_sophie      INTEGER;
    v_nord        INTEGER;
    v_karim       INTEGER;
    v_lucas       INTEGER;
    v_claire      INTEGER;

    v_erp_10      INTEGER;
    v_erp_100     INTEGER;
    v_factupro    INTEGER;
    v_vpn         INTEGER;
    v_portal      INTEGER;
    v_edi         INTEGER;

    v_cat_bug     INTEGER;
    v_cat_info    INTEGER;
    v_cat_fact    INTEGER;

    v_ticket_id   INTEGER;
BEGIN
    SELECT id_utilisateur INTO v_sophie FROM utilisateur WHERE LOWER(BTRIM(email)) = 'sophie.martin@atelier-lumiere.fr';
    SELECT id_utilisateur INTO v_nord   FROM utilisateur WHERE LOWER(BTRIM(email)) = 'contact@nordlogistique.fr';
    SELECT id_utilisateur INTO v_karim  FROM utilisateur WHERE LOWER(BTRIM(email)) = 'karim.benali@clinique-rive-gauche.fr';
    SELECT id_utilisateur INTO v_lucas  FROM utilisateur WHERE LOWER(BTRIM(email)) = 'lucas.moreau@techsolutions.fr';
    SELECT id_utilisateur INTO v_claire FROM utilisateur WHERE LOWER(BTRIM(email)) = 'claire.dubois@techsolutions.fr';

    SELECT id_produit INTO v_erp_10   FROM produit WHERE LOWER(BTRIM(nom)) = 'clouderp' AND COALESCE(LOWER(BTRIM(version)), '') = '1.0';
    SELECT id_produit INTO v_erp_100  FROM produit WHERE LOWER(BTRIM(nom)) = 'clouderp' AND COALESCE(LOWER(BTRIM(version)), '') = '1.0.0';
    SELECT id_produit INTO v_factupro FROM produit WHERE LOWER(BTRIM(nom)) = 'factupro' AND COALESCE(LOWER(BTRIM(version)), '') = '2.4';
    SELECT id_produit INTO v_vpn      FROM produit WHERE LOWER(BTRIM(nom)) = 'securevpn gateway' AND COALESCE(LOWER(BTRIM(version)), '') = '3.1.2';
    SELECT id_produit INTO v_portal   FROM produit WHERE LOWER(BTRIM(nom)) = 'supportportal' AND COALESCE(LOWER(BTRIM(version)), '') = '';
    SELECT id_produit INTO v_edi      FROM produit WHERE LOWER(BTRIM(nom)) = 'connecteur legacy edi' AND COALESCE(LOWER(BTRIM(version)), '') = '';

    SELECT id_categorie INTO v_cat_bug  FROM categorie WHERE libelle = 'Bug';
    SELECT id_categorie INTO v_cat_info FROM categorie WHERE libelle = 'Demande d''information';
    SELECT id_categorie INTO v_cat_fact FROM categorie WHERE libelle = 'Facturation';

    -- -------------------------------------------------------------------------
    -- Ticket 1 : OUVERT, classement complet (Bug / CRITIQUE)
    -- -------------------------------------------------------------------------
    SELECT id_ticket INTO v_ticket_id
    FROM ticket
    WHERE id_client = v_karim
      AND titre = 'Erreur 500 lors de l''export PDF des devis';

    IF v_ticket_id IS NULL THEN
        INSERT INTO ticket (titre, description, statut, priorite, date_creation, date_cloture, id_client, id_technicien, id_produit, id_categorie)
        VALUES (
            'Erreur 500 lors de l''export PDF des devis',
            'Depuis ce matin, toute tentative de génération PDF d''un devis comportant plus de 10 lignes renvoie une erreur serveur 500.',
            'OUVERT',
            'CRITIQUE',
            TIMESTAMPTZ '2026-12-20 08:45:00+01',
            NULL,
            v_karim,
            NULL,
            v_erp_10,
            v_cat_bug
        );
    END IF;

    -- -------------------------------------------------------------------------
    -- Ticket 2 : OUVERT, non classé (catégorie NULL, priorité NULL)
    -- -------------------------------------------------------------------------
    SELECT id_ticket INTO v_ticket_id
    FROM ticket
    WHERE id_client = v_nord
      AND titre = 'Question sur la migration CloudERP 1.0 vers 1.0.0';

    IF v_ticket_id IS NULL THEN
        INSERT INTO ticket (titre, description, statut, priorite, date_creation, date_cloture, id_client, id_technicien, id_produit, id_categorie)
        VALUES (
            'Question sur la migration CloudERP 1.0 vers 1.0.0',
            'Nous souhaitons connaître la durée d''indisponibilité prévue et les sauvegardes recommandées avant de passer notre instance en version 1.0.0.',
            'OUVERT',
            NULL,
            TIMESTAMPTZ '2026-12-21 11:10:00+01',
            NULL,
            v_nord,
            NULL,
            v_erp_100,
            NULL
        );
    END IF;

    -- -------------------------------------------------------------------------
    -- Ticket 3 : OUVERT, classement partiel (Facturation / priorité NULL)
    -- -------------------------------------------------------------------------
    SELECT id_ticket INTO v_ticket_id
    FROM ticket
    WHERE id_client = v_sophie
      AND titre = 'Divergence de TVA sur la facture mensuelle #F-2026-118';

    IF v_ticket_id IS NULL THEN
        INSERT INTO ticket (titre, description, statut, priorite, date_creation, date_cloture, id_client, id_technicien, id_produit, id_categorie)
        VALUES (
            'Divergence de TVA sur la facture mensuelle #F-2026-118',
            'La facture mensuelle reçue mentionne un montant HT correct mais un taux de TVA erroné sur deux licences complémentaires FactuPro.',
            'OUVERT',
            NULL,
            TIMESTAMPTZ '2026-12-22 14:20:00+01',
            NULL,
            v_sophie,
            NULL,
            v_factupro,
            v_cat_fact
        );
    END IF;

    -- -------------------------------------------------------------------------
    -- Ticket 4 : OUVERT, classement partiel (catégorie NULL / FAIBLE)
    -- -------------------------------------------------------------------------
    SELECT id_ticket INTO v_ticket_id
    FROM ticket
    WHERE id_client = v_sophie
      AND titre = 'Personnalisation du logo sur le portail client';

    IF v_ticket_id IS NULL THEN
        INSERT INTO ticket (titre, description, statut, priorite, date_creation, date_cloture, id_client, id_technicien, id_produit, id_categorie)
        VALUES (
            'Personnalisation du logo sur le portail client',
            'Est-il possible d''afficher notre logo au format SVG dans l''en-tête de SupportPortal pour nos utilisateurs internes ?',
            'OUVERT',
            'FAIBLE',
            TIMESTAMPTZ '2026-12-23 09:05:00+01',
            NULL,
            v_sophie,
            NULL,
            v_portal,
            NULL
        );
    END IF;

    -- -------------------------------------------------------------------------
    -- Ticket 5 : EN_COURS (Lucas Moreau), 3 messages réalistes
    -- -------------------------------------------------------------------------
    SELECT id_ticket INTO v_ticket_id
    FROM ticket
    WHERE id_client = v_nord
      AND titre = 'Déconnexions intermittentes du tunnel VPN principal';

    IF v_ticket_id IS NULL THEN
        INSERT INTO ticket (titre, description, statut, priorite, date_creation, date_cloture, id_client, id_technicien, id_produit, id_categorie)
        VALUES (
            'Déconnexions intermittentes du tunnel VPN principal',
            'Les équipes de Lille perdent le tunnel IPsec vers l''entrepôt toutes les 20 minutes environ depuis la mise à jour de mardi.',
            'EN_COURS',
            'CRITIQUE',
            TIMESTAMPTZ '2026-12-24 08:30:00+01',
            NULL,
            v_nord,
            v_lucas,
            v_vpn,
            v_cat_bug
        )
        RETURNING id_ticket INTO v_ticket_id;
    END IF;

    INSERT INTO message (contenu, date_envoi, id_ticket, id_auteur)
    SELECT v.contenu, v.date_envoi, v_ticket_id, v.id_auteur
    FROM (VALUES
        ('Bonjour, je joins le constat horodaté : les coupures se produisent systématiquement à :15, :35 et :55.', TIMESTAMPTZ '2026-12-24 09:10:00+01', v_nord),
        ('Bonjour, merci pour la précision. Ce rythme correspond à la renégociation IKEv2. Pouvez-vous confirmer la durée de vie configurée côté routeur ?', TIMESTAMPTZ '2026-12-24 09:42:00+01', v_lucas),
        ('Nous sommes réglés sur 1200 secondes côté agence. Nous attendons votre recommandation avant de modifier la configuration.', TIMESTAMPTZ '2026-12-24 10:05:00+01', v_nord)
    ) AS v(contenu, date_envoi, id_auteur)
    WHERE NOT EXISTS (
        SELECT 1 FROM message m
        WHERE m.id_ticket = v_ticket_id
          AND m.id_auteur = v.id_auteur
          AND m.contenu = v.contenu
    );

    -- -------------------------------------------------------------------------
    -- Ticket 6 : EN_COURS (Claire Dubois), 2 messages réalistes
    -- -------------------------------------------------------------------------
    SELECT id_ticket INTO v_ticket_id
    FROM ticket
    WHERE id_client = v_karim
      AND titre = 'Rejet d''import Factur-X pour les avoirs négatifs';

    IF v_ticket_id IS NULL THEN
        INSERT INTO ticket (titre, description, statut, priorite, date_creation, date_cloture, id_client, id_technicien, id_produit, id_categorie)
        VALUES (
            'Rejet d''import Factur-X pour les avoirs négatifs',
            'Lors du dépôt d''un lot mensuel dans FactuPro 2.4, les fichiers XML d''avoir sont rejetés avec le message "Total TTC invalide".',
            'EN_COURS',
            'MOYEN',
            TIMESTAMPTZ '2026-12-25 10:00:00+01',
            NULL,
            v_karim,
            v_claire,
            v_factupro,
            v_cat_bug
        )
        RETURNING id_ticket INTO v_ticket_id;
    END IF;

    INSERT INTO message (contenu, date_envoi, id_ticket, id_auteur)
    SELECT v.contenu, v.date_envoi, v_ticket_id, v.id_auteur
    FROM (VALUES
        ('Bonjour Karim, je reproduis le comportement avec des montants signés. Le type de document 381 attend une valeur positive côté balise XML.', TIMESTAMPTZ '2026-12-25 11:15:00+01', v_claire),
        ('Merci Claire, notre prestataire comptable va vérifier la génération XML dès cet après-midi. Je vous tiens informée.', TIMESTAMPTZ '2026-12-25 13:20:00+01', v_karim)
    ) AS v(contenu, date_envoi, id_auteur)
    WHERE NOT EXISTS (
        SELECT 1 FROM message m
        WHERE m.id_ticket = v_ticket_id
          AND m.id_auteur = v.id_auteur
          AND m.contenu = v.contenu
    );

    -- -------------------------------------------------------------------------
    -- Ticket 7 : EN_COURS (Lucas Moreau), sans message (DB-VM-29)
    -- -------------------------------------------------------------------------
    SELECT id_ticket INTO v_ticket_id
    FROM ticket
    WHERE id_client = v_sophie
      AND titre = 'Documentation du flux EDI commande fournisseur';

    IF v_ticket_id IS NULL THEN
        INSERT INTO ticket (titre, description, statut, priorite, date_creation, date_cloture, id_client, id_technicien, id_produit, id_categorie)
        VALUES (
            'Documentation du flux EDI commande fournisseur',
            'Nous préparons une refonte de notre connecteur interne et recherchons la spécification exacte du format attendu par Connecteur Legacy EDI.',
            'EN_COURS',
            'FAIBLE',
            TIMESTAMPTZ '2026-12-26 15:30:00+01',
            NULL,
            v_sophie,
            v_lucas,
            v_edi,
            v_cat_info
        );
    END IF;

    -- -------------------------------------------------------------------------
    -- Ticket 8 : FERME (Lucas Moreau), classé (Bug / MOYEN), 3 messages historiques
    -- -------------------------------------------------------------------------
    SELECT id_ticket INTO v_ticket_id
    FROM ticket
    WHERE id_client = v_sophie
      AND titre = 'Blocage du compte comptable après trois échecs SSO';

    IF v_ticket_id IS NULL THEN
        INSERT INTO ticket (titre, description, statut, priorite, date_creation, date_cloture, id_client, id_technicien, id_produit, id_categorie)
        VALUES (
            'Blocage du compte comptable après trois échecs SSO',
            'Un utilisateur de notre équipe comptable ne peut plus accéder à CloudERP 1.0 suite à un changement de mot de passe dans l''annuaire.',
            'EN_COURS',
            'MOYEN',
            TIMESTAMPTZ '2026-12-15 09:00:00+01',
            NULL,
            v_sophie,
            v_lucas,
            v_erp_10,
            v_cat_bug
        )
        RETURNING id_ticket INTO v_ticket_id;

        INSERT INTO message (contenu, date_envoi, id_ticket, id_auteur)
        VALUES
            ('Bonjour Sophie, j''ai réinitialisé le compteur de tentatives sur votre locataire CloudERP.', TIMESTAMPTZ '2026-12-15 09:30:00+01', v_ticket_id, v_lucas),
            ('Parfait, la connexion fonctionne de nouveau après resynchronisation du jeton SSO.', TIMESTAMPTZ '2026-12-15 10:15:00+01', v_ticket_id, v_sophie),
            ('Très bien, je clôture donc ce ticket. N''hésitez pas à ouvrir une nouvelle demande si le blocage réapparaît.', TIMESTAMPTZ '2026-12-15 10:30:00+01', v_ticket_id, v_lucas);

        UPDATE ticket
        SET statut = 'FERME',
            date_cloture = TIMESTAMPTZ '2026-12-15 10:45:00+01'
        WHERE id_ticket = v_ticket_id;
    END IF;

    -- -------------------------------------------------------------------------
    -- Ticket 9 : FERME (Claire Dubois), partiel (Facturation / NULL — DB-VM-27), 2 messages historiques
    -- -------------------------------------------------------------------------
    SELECT id_ticket INTO v_ticket_id
    FROM ticket
    WHERE id_client = v_nord
      AND titre = 'Duplicata de facture annuelle 2025 pour audit';

    IF v_ticket_id IS NULL THEN
        INSERT INTO ticket (titre, description, statut, priorite, date_creation, date_cloture, id_client, id_technicien, id_produit, id_categorie)
        VALUES (
            'Duplicata de facture annuelle 2025 pour audit',
            'Pour notre commissaire aux comptes, merci de nous transmettre un duplicata signé de la facture d''abonnement annuel SupportPortal 2025.',
            'EN_COURS',
            NULL,
            TIMESTAMPTZ '2026-12-18 14:00:00+01',
            NULL,
            v_nord,
            v_claire,
            v_portal,
            v_cat_fact
        )
        RETURNING id_ticket INTO v_ticket_id;

        INSERT INTO message (contenu, date_envoi, id_ticket, id_auteur)
        VALUES
            ('Bonjour, le duplicata PDF certifié a été déposé dans votre espace facturation sécurisé.', TIMESTAMPTZ '2026-12-18 15:20:00+01', v_ticket_id, v_claire),
            ('Document bien récupéré, merci pour votre réactivité !', TIMESTAMPTZ '2026-12-18 16:05:00+01', v_ticket_id, v_nord);

        UPDATE ticket
        SET statut = 'FERME',
            date_cloture = TIMESTAMPTZ '2026-12-18 16:30:00+01'
        WHERE id_ticket = v_ticket_id;
    END IF;
END;
$$;

COMMIT;
