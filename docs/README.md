# SmartSupport — S02-T01

Le [dictionnaire](DATA_DICTIONARY.md), le [MCD](MCD.md) et le [MLD](MLD.md) sont acceptés par PM. Les SVG sont les modèles canoniques et les PNG leurs aperçus. Voir les [décisions](DECISIONS.md), le [rapport documentaire](VALIDATION_REPORT.md) et la [remise historique](HANDOFF_S02-T01.md).

Le script ponctuel `docs/APPLY_DOC_UPDATES.py` a servi à intégrer les cinq mises à jour sur la base `3a60b6c`. Depuis cette base propre, `python docs/APPLY_DOC_UPDATES.py .` affiche le diff avant application avec `--apply`. Ne pas le relancer après intégration ni réinitialiser Git. La procédure de suivi est dans [PROJECT_STATE.md](PROJECT_STATE.md).
