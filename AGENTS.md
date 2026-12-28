# Instructions Codex pour SmartSupport

- Identifier la tâche et son périmètre. Consulter l’issue et ses dépendances si elles existent, puis les décisions, spécifications et documents pertinents.
- Respecter la méthode pédagogique. L’étudiant réalise le travail en priorité. Suivre le périmètre autorisé et les décisions validées, y compris la stack. Soumettre tout changement de stack à l’étudiant.
- Vérifier l’état local avant toute intervention et préserver le travail existant. Ne jamais exposer de secrets.
- Utiliser GitHub Projects pour les statuts et l’avancement, GitHub Issues pour les tâches et dépendances, et les Markdown pour les exigences, spécifications et décisions. Garder les faits observés, les propositions et les décisions validées identifiables.
- Distinguer validation technique, action réellement effectuée et synchronisation restante. Obtenir une autorisation avant toute modification GitHub, tout commit ou tout push.
- Actualiser la documentation après une tâche terminée ou un changement significatif. Une simple question ne déclenche pas de réécriture. Consulter [l’organisation IA](docs/AI_WORKSPACE.md) pour les modèles et le suivi de contexte.
- En fin de tâche, rapporter les fichiers modifiés, les vérifications, les tests exécutés et leurs résultats, l’état Git et les synchronisations restantes. Préciser les Markdown à actualiser dans le projet ChatGPT si nécessaire.
- Après chaque tâche terminée et la mise à jour des fichiers `HANDOFF` / `docs/PROJECT_STATE.md`, exécuter `.\push-drive.bat` pour synchroniser les derniers changements vers Google Drive (`gdrive:SmartSupport`).
- **Lisibilité du code (priorité humaine) :**
  - Écrire un code simple, clair et facile à lire par un humain (pas de raccourcis obscurs ni de code « compacté »).
  - Utiliser des noms complets, explicites et descriptifs pour les variables, fonctions, paramètres et composants (éviter les abréviations opaques ou les noms d'une seule lettre hors boucles triviales).
  - Rédiger tous les commentaires **uniquement en anglais** (aucun commentaire en français ou en arabe dans le code).
  - Ne pas surcharger le code de commentaires inutiles : commenter uniquement les fonctions importantes, les choix non évidents ou la logique complexe difficile à comprendre à première vue.
