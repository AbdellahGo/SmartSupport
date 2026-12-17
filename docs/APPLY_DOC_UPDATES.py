"""Préparer les actualisations locales, sans commit ni push. Python 3.
Usage : python APPLY_DOC_UPDATES.py /chemin/SmartSupport [--apply]
Sans --apply : vérification et aperçu du diff seulement. Toutes les ancres sont
vérifiées avant écriture ; ne pas lancer sur une branche divergente sans revue.
"""
import argparse, difflib, subprocess
from pathlib import Path
parser=argparse.ArgumentParser();parser.add_argument('repo',type=Path);parser.add_argument('--apply',action='store_true');args=parser.parse_args()
root=args.repo.resolve(); expected='3a60b6c23e47aaf6ad20271404673382ee81d900'
head=subprocess.check_output(['git','-C',str(root),'rev-parse','HEAD'],text=True).strip()
if head!=expected: raise SystemExit('HEAD différent du commit de référence : relecture et adaptation nécessaires.')
for file in ("DATA_DICTIONARY.md","MCD.md","MLD.md","MCD.svg","MLD.svg","VALIDATION_REPORT.md"):
 if not (root/"docs"/file).is_file(): raise SystemExit(f"Livrable absent : {file}")
rule='Plusieurs occurrences de PRODUIT peuvent partager un nom si leurs versions diffèrent. Unicité métier de la paire nom/version après retrait des espaces extérieurs et comparaison sans distinction de casse ; conserver la casse d’affichage et les espaces intérieurs. Nom non vide ; version et description vides ou uniquement composées d’espaces deviennent absentes. Version facultative, texte libre sans interprétation numérique ; 1.0 et 1.0.0 restent distinctes. Au maximum une occurrence sans version par nom. Aucun référentiel VERSION indépendant. Le formulaire distingue les occurrences de même nom par la version (ou son absence) ; la référence reste id_produit. Seeds non destructifs.'
changes={
'BUSINESS_RULES.md':[
('Le nom permet d’identifier le produit dans le formulaire ; l’identifiant sert de référence.',rule),
('| Nom | Obligatoire, identifie le logiciel pour le client |','| Nom | Obligatoire, non vide ; comparaison normalisée |'),
('| Version | Facultative |','| Version | Facultative ; texte libre ; comparaison normalisée |'),
('| Référentiel | Seed non destructif, pas de gestion de versions distincte |','| Unicité | Paire nom/version normalisée ; au maximum une absence de version par nom |\n| Référentiel | Seed non destructif, pas de gestion de versions distincte |'),
('Aucun nouveau choix de date, de taille de champ, de clé ni de schéma.','Les précisions de S02-T01 figurent dans [le dictionnaire](DATA_DICTIONARY.md). Les tailles, types et mécanismes physiques restent à définir.')],
'DECISIONS.md': [
('**Version 1.2 ·','''**Version 1.3 · S02-T01 / [Issue #7](https://github.com/AbdellahGo/SmartSupport/issues/7) · Validation PM ACCEPTED**

Les treize choix de modélisation sont consignés dans DEC-008. L’historique des arbitrages métier reste inchangé.

**Version 1.2 ·'''),
('**Conservation (ARB-22) :**','**Produits (S02-T01)** · Voir DB-Q02, DB-Q02.1 et DB-Q09 à DB-Q12 dans DEC-008. '+rule+'\n\n**Conservation (ARB-22) :**'),
('''**Proposition**

Les endpoints et le MLD servent de base de travail aux sprints S02 et S03. Le MPD et le SQL relèvent du sprint S02.''','''**Validation partielle · Modèles acceptés, contrats REST en proposition.**

Le [dictionnaire](DATA_DICTIONARY.md), le [MCD](MCD.md) et le [MLD](MLD.md) font référence. Les contrats REST restent à définir en S03. Les choix physiques et le SQL sont hors de S02-T01. Voir le [rapport](VALIDATION_REPORT.md) et la [remise initiale](HANDOFF_S02-T01.md).

### Choix étudiants de S02-T01 · 13/13 ACCEPTED par PM

| Décision | Option | Portée acceptée |
|---|---|---|
| DB-Q01 | A | Aucune date de création du compte. |
| DB-Q02 | C | Unicité métier du couple nom/version normalisé, sans référentiel VERSION. |
| DB-Q02.1 | A | Pour un même nom normalisé, un seul produit sans version. |
| DB-Q03 | A | Libellé de catégorie unique parmi les trois valeurs officielles. |
| DB-Q04 | A | Suivi technique du tri IA à préciser en S05/S06. |
| DB-Q05 | A | Mécanisme d’invalidation des analyses IA à préciser en S05/S06. |
| DB-Q06 | A | TICKET conserve une création immuable et une clôture uniquement si FERME, jamais antérieure à la création. |
| DB-Q07 | B | MESSAGE représente un envoi effectif avec date_envoi pour seule date. |
| DB-Q08 | A | Persistance éventuelle des brouillons reportée à S05/S06. |
| DB-Q09 | A | Nom comparé sans espaces extérieurs ni distinction de casse. Casse affichée et espaces intérieurs préservés. |
| DB-Q10 | A | Nom vide interdit. Version ou description vide ou composée uniquement d’espaces considérée comme absente. |
| DB-Q11 | A | Version facultative en texte libre. |
| DB-Q12 | A | Même comparaison pour la version que pour le nom, sans équivalence numérique entre 1.0 et 1.0.0. |

**Historique S00-T03**''')],
'USER_STORIES.md':[('Le produit est sélectionnable avec son identifiant et son nom même si sa description ou sa version est absente.','Le produit est sélectionnable même si sa description ou sa version est absente. Les occurrences de même nom sont distinguées par leur version ou son absence ; la sélection référence l’identifiant de l’occurrence précise.')],
'USER_FLOWS.md':[('Déposer une demande liée à un produit existant | US-001','Déposer une demande liée à un produit existant, distingué par sa version ou son absence | US-001'),('Le produit vient du référentiel non destructif (identifiant et nom requis ; description/version facultatives).','Le produit vient du référentiel non destructif (identifiant et nom requis ; description/version facultatives). SCR-005 distingue les occurrences de même nom par leur version ou son absence ; le choix transmet l’identifiant de l’occurrence précise.')],
}
# L'ancre HTML commence immédiatement après <p> ; remplacement exact.
changes['index.html']=[('<span class="badge badge-warn">À finaliser</span> MCD de travail avec cardinalités acceptées.','<span class="badge badge-ok">PM ACCEPTED</span> MCD canonique · 5 entités, 23 attributs et 6 associations.'),('<h3>MLD préliminaire</h3>','<h3>MLD canonique · 5 relations, 29 attributs, 5 PK et 6 FK</h3>'),('<td>nom, description, version</td><td>—</td>','<td>nom, description, version</td><td>Unicité métier de la paire normalisée nom/version, absence incluse. Description et version facultatives.</td>'),('<td>libelle</td><td>—</td>','<td>libelle</td><td>Unique, trois catégories officielles.</td>'),('<td>contenu, date_creation, date_envoi</td>','<td>contenu, date_envoi</td>'),('Le contrôle des rôles associés aux références sera précisé en S02 et appliqué côté serveur.','Les deux références vers UTILISATEUR imposent les rôles CLIENT et TECHNICIAN ; contrôle complémentaire requis. Voir <a href="DATA_DICTIONARY.md">dictionnaire</a>, <a href="MCD.md">MCD</a>, <a href="MLD.md">MLD</a> et <a href="VALIDATION_REPORT.md">rapport de validation</a>.')]
prepared={}
for name, replacements in changes.items():
 path=root/'docs'/name
 if subprocess.call(['git','-C',str(root),'diff','--quiet','HEAD','--','docs/'+name]):
  raise SystemExit(f'Modifications locales à préserver dans {name}.')
 original=path.read_text(encoding='utf-8'); s=original
 for old,new in replacements:
  if s.count(old)!=1: raise SystemExit(f'Ancre non unique ou absente dans {name}: {old[:100]}')
  s=s.replace(old,new,1)
 if name=='index.html':
  # Réutiliser le diagramme canonique pour éviter deux sources concurrentes.
  if s.count('aria-labelledby="merise-title merise-desc"') != 1:
   raise SystemExit('Diagramme MCD absent ou ambigu.')
  start=s.index('<svg viewBox="0 0 960 586" role="img" aria-labelledby="merise-title merise-desc"')
  end=s.index('</svg>',start)+len('</svg>')
  s=s[:start]+'<img src="MCD.svg" alt="MCD Merise de SmartSupport : cinq entités, six associations" style="width:100%;height:auto;min-width:960px">'+s[end:]
  anchor='<h3>MLD canonique · 5 relations, 29 attributs, 5 PK et 6 FK</h3>'
  s=s.replace(anchor,anchor+'\n<figure class="diagram"><div class="diagram-scroll" tabindex="0" role="region" aria-label="MLD relationnel"><img src="MLD.svg" alt="MLD : cinq relations et six clés étrangères" style="width:100%;height:auto;min-width:960px"></div></figure>',1)
 prepared[path]=s
 print(''.join(difflib.unified_diff(original.splitlines(True),s.splitlines(True),fromfile='a/docs/'+name,tofile='b/docs/'+name)))
if args.apply:
 for path,s in prepared.items():path.write_text(s,encoding='utf-8',newline='\n')
 print('Actualisations locales effectuées ; aucun commit ni push.')
else:print('Simulation uniquement : aucune écriture.')
