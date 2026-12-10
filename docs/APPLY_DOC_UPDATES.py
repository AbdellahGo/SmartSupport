"""Préparer les actualisations locales, sans commit ni push. Python 3.
Usage : python APPLY_DOC_UPDATES.py /chemin/SmartSupport [--apply]
Sans --apply : vérification et aperçu du diff seulement. Toutes les ancres sont
vérifiées avant écriture ; ne pas lancer sur une branche divergente sans revue.
"""
import argparse, difflib, subprocess
from pathlib import Path
parser=argparse.ArgumentParser();parser.add_argument('repo',type=Path);parser.add_argument('--apply',action='store_true');args=parser.parse_args()
root=args.repo.resolve(); expected='c103dbef8b184e81f63f6e432286403bff832d04'
head=subprocess.check_output(['git','-C',str(root),'rev-parse','HEAD'],text=True).strip()
if head!=expected: raise SystemExit('HEAD différent du commit de référence : relecture et adaptation nécessaires.')
rule='Plusieurs occurrences de PRODUIT peuvent partager un nom si leurs versions diffèrent. Unicité métier de la paire nom/version après retrait des espaces extérieurs et comparaison sans distinction de casse ; conserver la casse d’affichage. Nom non vide ; version et description vides ou uniquement composées d’espaces deviennent absentes. Version facultative, texte libre sans interprétation numérique ; 1.0 et 1.0.0 restent distinctes. Au maximum une occurrence sans version par nom. Aucun référentiel VERSION indépendant. Le formulaire distingue les occurrences de même nom par la version (ou son absence) ; la référence reste id_produit. Seeds non destructifs.'
changes={
'BUSINESS_RULES.md':[
('Le nom permet d’identifier le produit dans le formulaire ; l’identifiant sert de référence.',rule),
('| Nom | Obligatoire, identifie le logiciel pour le client |','| Nom | Obligatoire, non vide ; comparaison normalisée |'),
('| Version | Facultative |','| Version | Facultative ; texte libre ; comparaison normalisée |'),
('| Référentiel | Seed non destructif, pas de gestion de versions distincte |','| Unicité | Paire nom/version normalisée ; au maximum une absence de version par nom |\n| Référentiel | Seed non destructif, pas de gestion de versions distincte |'),
('Aucun nouveau choix de date, de taille de champ, de clé ni de schéma.','Les précisions de S02-T01 figurent dans [le dictionnaire](database/DATA_DICTIONARY.md). Les tailles, types et mécanismes physiques restent à définir.')],
'DECISIONS.md': [('**Conservation (ARB-22) :**','**Précision S02-T01 — 10/12/2026 :** DB-Q02 et DB-Q02.1 acceptées par PM ; DB-Q09 à DB-Q12 approuvées par l’étudiant, soumises à la revue finale PM. '+rule+' Voir [le dictionnaire](database/DATA_DICTIONARY.md).\n\n**Conservation (ARB-22) :**')],
'USER_STORIES.md':[('Le produit est sélectionnable avec son identifiant et son nom même si sa description ou sa version est absente.','Le produit est sélectionnable même si sa description ou sa version est absente. Les occurrences de même nom sont distinguées par leur version ou son absence ; la sélection référence l’identifiant de l’occurrence précise.')],
'USER_FLOWS.md':[('Déposer une demande liée à un produit existant | US-001','Déposer une demande liée à un produit existant, distingué par sa version ou son absence | US-001'),('Le produit vient du référentiel non destructif (identifiant et nom requis ; description/version facultatives).','Le produit vient du référentiel non destructif (identifiant et nom requis ; description/version facultatives). SCR-005 distingue les occurrences de même nom par leur version ou son absence ; le choix transmet l’identifiant de l’occurrence précise.')],
'index.html': [(' <span class="badge badge-warn">À finaliser</span> MCD de travail',' <span class="badge badge-warn">En revue PM</span> MCD consolidé')]
}
# L'ancre HTML commence immédiatement après <p> ; remplacement exact.
changes['index.html']=[('<span class="badge badge-warn">À finaliser</span> MCD de travail avec cardinalités acceptées.','<span class="badge badge-warn">En revue PM</span> MCD consolidé, validé par l’étudiant.'),('<h3>MLD préliminaire</h3>','<h3>MLD consolidé — revue PM</h3>'),('<td>nom, description, version</td><td>—</td>','<td>nom, description, version</td><td>Unicité métier de la paire normalisée nom/version, absence incluse. Description et version facultatives.</td>'),('<td>libelle</td><td>—</td>','<td>libelle</td><td>Unique, trois catégories officielles.</td>'),('<td>contenu, date_creation, date_envoi</td>','<td>contenu, date_envoi</td>'),('Le contrôle des rôles associés aux références sera précisé en S02 et appliqué côté serveur.','Les deux références vers UTILISATEUR imposent les rôles CLIENT et TECHNICIAN ; contrôle complémentaire requis. Voir <a href="database/DATA_DICTIONARY.md">dictionnaire</a>, <a href="database/MCD.md">MCD</a>, <a href="database/MLD.md">MLD</a> et <a href="database/VALIDATION_REPORT.md">rapport de validation</a>.')]
prepared={}
for name, replacements in changes.items():
 path=root/'docs'/name
 original=path.read_text(encoding='utf-8'); s=original
 for old,new in replacements:
  if s.count(old)!=1: raise SystemExit(f'Ancre non unique ou absente dans {name}: {old[:100]}')
  s=s.replace(old,new,1)
 if name=='index.html':
  # Réutiliser le diagramme canonique pour éviter deux sources concurrentes.
  start=s.index('<svg viewBox="0 0 960 586" role="img" aria-labelledby="merise-title merise-desc"')
  end=s.index('</svg>',start)+len('</svg>')
  s=s[:start]+'<img src="database/MCD.svg" alt="MCD Merise de SmartSupport : cinq entités, six associations" style="width:100%;height:auto;min-width:760px">'+s[end:]
  anchor='<h3>MLD consolidé — revue PM</h3>'
  s=s.replace(anchor,anchor+'\n<figure class="diagram"><div class="diagram-scroll" tabindex="0" role="region" aria-label="MLD relationnel"><img src="database/MLD.svg" alt="MLD : cinq relations et six clés étrangères" style="width:100%;height:auto;min-width:760px"></div></figure>',1)
 prepared[path]=s
 print(''.join(difflib.unified_diff(original.splitlines(True),s.splitlines(True),fromfile='a/docs/'+name,tofile='b/docs/'+name)))
if args.apply:
 for path,s in prepared.items():path.write_text(s,encoding='utf-8')
 print('Actualisations locales effectuées ; aucun commit ni push.')
else:print('Simulation uniquement : aucune écriture.')
