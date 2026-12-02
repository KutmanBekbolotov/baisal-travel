CREATE TABLE inquiries (id TEXT PRIMARY KEY NOT NULL, created_at TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new', payload TEXT NOT NULL);
--> statement-breakpoint
CREATE INDEX inquiries_created_at_idx ON inquiries (created_at);
--> statement-breakpoint
CREATE TABLE rate_limits (key TEXT PRIMARY KEY NOT NULL, window INTEGER NOT NULL, count INTEGER NOT NULL);
