CREATE TABLE IF NOT EXISTS `claims` (
	`event` text NOT NULL,
	`seat` text NOT NULL,
	`receipt` text NOT NULL,
	PRIMARY KEY(`event`, `seat`)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `events` (
	`id` text PRIMARY KEY NOT NULL,
	`room` text NOT NULL,
	`inventory` text NOT NULL,
	`name` text NOT NULL,
	`live` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `events_room_unique` ON `events` (`room`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `rooms` (
	`id` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`editor` text,
	`viewer` text,
	`rev` integer NOT NULL,
	`body` text NOT NULL,
	`previous` text,
	`stamp` integer NOT NULL
);
