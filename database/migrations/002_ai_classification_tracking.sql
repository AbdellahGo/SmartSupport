-- =============================================================================
-- SmartSupport — Migration 002 : Suivi technique de la classification IA
-- Migration additive strictement idempotente (ne modifie pas 001_initial_schema.sql)
-- Références : docs/BUSINESS_RULES.md (RG-006), docs/API_CONTRACT.md
-- =============================================================================

BEGIN;

ALTER TABLE ticket
    ADD COLUMN IF NOT EXISTS ai_classification_status VARCHAR(20) NOT NULL DEFAULT 'NON_DEMARRE';

ALTER TABLE ticket
    ADD COLUMN IF NOT EXISTS ai_classification_version INTEGER NOT NULL DEFAULT 0;

ALTER TABLE ticket
    ADD COLUMN IF NOT EXISTS ai_classification_started_at TIMESTAMPTZ NULL;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'chk_ticket_ai_classification_status'
          AND conrelid = 'ticket'::regclass
    ) THEN
        ALTER TABLE ticket
            ADD CONSTRAINT chk_ticket_ai_classification_status
            CHECK (ai_classification_status IN ('NON_DEMARRE', 'EN_COURS', 'TERMINE', 'ECHEC', 'INVALIDE'));
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'chk_ticket_ai_classification_version_non_negative'
          AND conrelid = 'ticket'::regclass
    ) THEN
        ALTER TABLE ticket
            ADD CONSTRAINT chk_ticket_ai_classification_version_non_negative
            CHECK (ai_classification_version >= 0);
    END IF;
END;
$$;

COMMIT;
