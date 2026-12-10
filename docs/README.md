# SmartSupport — Livraison locale S02-T01

Paquet pour revue PM, sans modification distante. Les fichiers sous `docs/` sont nouveaux et destinés à être copiés dans les chemins correspondants du dépôt après contrôle. Les PNG sont des aperçus ; les SVG sont les diagrammes canoniques.

## Intégration proposée (après autorisation PM)

1. Extraire cette archive en dehors du dépôt. Vérifier `git status` et `git rev-parse HEAD` dans SmartSupport ; préserver tout travail existant.
2. Copier `docs/database/` et `docs/HANDOFF_S02-T01.md` vers les chemins correspondants du dépôt, sans écraser un fichier existant sans revue.
3. Depuis le répertoire extrait : `python APPLY_DOC_UPDATES.py /chemin/SmartSupport` (simulation, affiche le diff). Le script exige le commit de référence et des ancres uniques. Si le dépôt a avancé, adapter les changements manuellement après comparaison, ne pas réinitialiser Git.
4. Après inspection du diff, `python APPLY_DOC_UPDATES.py /chemin/SmartSupport --apply` pour appliquer les cinq actualisations locales. Le script ne copie pas les nouveaux fichiers et n'exécute ni commit ni push.
5. Vérifier `git diff --check`, les liens et le rendu de docs/index.html dans un navigateur. Vérifier les modifications et transmettre à PM. Ne pas changer BACKLOG/PROJECT_STATE ni GitHub Projects avant validation du statut réel.

Aucun SQL ou MPD. L’application du script sur le dépôt complet n'a pas été testée dans cet environnement.
