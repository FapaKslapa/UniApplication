UPDATE `visits` SET `createdAt` = `createdAt` / 1000 WHERE `createdAt` > 9999999999;
--> statement-breakpoint
UPDATE `api_logs` SET `timestamp` = `timestamp` / 1000 WHERE `timestamp` > 9999999999;
--> statement-breakpoint
UPDATE `analytics_users` SET `created_at` = `created_at` / 1000 WHERE `created_at` > 9999999999;
--> statement-breakpoint
UPDATE `analytics_users` SET `last_seen` = unixepoch(`last_seen`) WHERE typeof(`last_seen`) = 'text';
--> statement-breakpoint
UPDATE `analytics_users` SET `last_seen` = `last_seen` / 1000 WHERE `last_seen` > 9999999999;
