-- Idempotent PostgreSQL schema extension for Lumos ERP Accounts & Deals workflows
-- Preserves existing users, sessions, leads, deals, crm_quotations, crm_activities, crm_reminders, remarks

CREATE EXTENSION IF NOT EXISTS pg_trgm;

ALTER TABLE leads
    ADD COLUMN IF NOT EXISTS owner_code BIGINT,
    ADD COLUMN IF NOT EXISTS reassigned_at TIMESTAMPTZ;

ALTER TABLE deals
    ADD COLUMN IF NOT EXISTS owner_code BIGINT,
    ADD COLUMN IF NOT EXISTS reassigned_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS deleted_by VARCHAR(64);

CREATE TABLE IF NOT EXISTS account_ownership_history (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    account_id VARCHAR(64) NOT NULL,
    from_owner_user_id VARCHAR(64),
    from_owner_code BIGINT,
    to_owner_user_id VARCHAR(64),
    to_owner_code BIGINT,
    reassigned_by VARCHAR(64),
    reason TEXT,
    reassigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS deal_ownership_history (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    deal_id VARCHAR(64) NOT NULL,
    from_owner_user_id VARCHAR(64),
    from_owner_code BIGINT,
    to_owner_user_id VARCHAR(64),
    to_owner_code BIGINT,
    description TEXT,
    internal_comments TEXT,
    reassigned_by VARCHAR(64),
    reassigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS deal_status_history (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    deal_id VARCHAR(64) NOT NULL,
    old_status VARCHAR(64),
    new_status VARCHAR(64) NOT NULL,
    remarks TEXT,
    changed_by VARCHAR(64),
    changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_leads_owner_code_status ON leads (owner_code, status);
CREATE INDEX IF NOT EXISTS idx_deals_owner_code_status ON deals (owner_code, status);
CREATE INDEX IF NOT EXISTS idx_deals_deleted_created ON deals (is_deleted, created_at);
CREATE INDEX IF NOT EXISTS idx_acc_own_hist_account ON account_ownership_history (account_id, reassigned_at);
CREATE INDEX IF NOT EXISTS idx_deal_own_hist_deal ON deal_ownership_history (deal_id, reassigned_at);
CREATE INDEX IF NOT EXISTS idx_deal_status_hist_deal ON deal_status_history (deal_id, changed_at);

CREATE INDEX IF NOT EXISTS idx_leads_trgm_search
    ON leads USING gin ((COALESCE(account_name, '') || ' ' || COALESCE(account_number, '') || ' ' || COALESCE(project_name, '')) gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_deals_trgm_search
    ON deals USING gin ((COALESCE(deal_number, '') || ' ' || COALESCE(customer_name, '') || ' ' || COALESCE(project_name, '')) gin_trgm_ops);
