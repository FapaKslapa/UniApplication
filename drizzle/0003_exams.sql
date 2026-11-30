CREATE TABLE IF NOT EXISTS `exams` (
	`id` text PRIMARY KEY NOT NULL,
	`department` text NOT NULL,
	`course` text NOT NULL,
	`cds_id` text NOT NULL,
	`code` text NOT NULL,
	`name` text NOT NULL,
	`date` text NOT NULL,
	`time` text NOT NULL,
	`note` text NOT NULL,
	`enrol_from` text NOT NULL,
	`enrol_to` text NOT NULL,
	`type` text NOT NULL,
	`commission` text NOT NULL,
	`enrolled` text NOT NULL,
	`imported_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `idx_exams_department_date` ON `exams` (`department`,`date`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `idx_exams_course` ON `exams` (`course`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `idx_exams_code` ON `exams` (`code`);
