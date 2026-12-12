ALTER TABLE contact_inquiries ADD COLUMN alert_due_at INTEGER;
ALTER TABLE contact_inquiries ADD COLUMN alert_sent_at TEXT;

CREATE INDEX contact_inquiries_alert_due_at ON contact_inquiries (alert_due_at)
WHERE alert_due_at IS NOT NULL;
