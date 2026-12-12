CREATE TABLE contact_inquiries (
    id TEXT PRIMARY KEY NOT NULL,
    received_at TEXT NOT NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    topic TEXT NOT NULL,
    details TEXT NOT NULL
) STRICT;

CREATE INDEX contact_inquiries_received_at ON contact_inquiries (received_at DESC);
