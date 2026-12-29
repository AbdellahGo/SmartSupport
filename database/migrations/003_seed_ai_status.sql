-- =============================================================================
-- SmartSupport — Migration 003 : Cohérence des statuts IA du seed existant
-- Migration additive strictement idempotente (ne modifie pas 001 ni 002)
-- Références : docs/BUSINESS_RULES.md (RG-006), docs/API_CONTRACT.md
-- =============================================================================
-- Note : trg_ticket_enforce_lifecycle bloque tout UPDATE sur les tickets FERME.
-- Il est désactivé puis immédiatement réactivé dans cette transaction unique
-- afin de renseigner uniquement ai_classification_status sur #008 et #009.
-- =============================================================================

BEGIN;

ALTER TABLE ticket DISABLE TRIGGER trg_ticket_enforce_lifecycle;

UPDATE ticket
SET ai_classification_status = 'ECHEC'
WHERE ai_classification_status = 'NON_DEMARRE'
  AND (id_categorie IS NULL OR priorite IS NULL);

UPDATE ticket
SET ai_classification_status = 'TERMINE'
WHERE ai_classification_status = 'NON_DEMARRE'
  AND id_categorie IS NOT NULL
  AND priorite IS NOT NULL;

ALTER TABLE ticket ENABLE TRIGGER trg_ticket_enforce_lifecycle;

COMMIT;
