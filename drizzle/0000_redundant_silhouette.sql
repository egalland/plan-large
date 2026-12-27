CREATE TABLE `players` (
	`key` text PRIMARY KEY NOT NULL,
	`nickname` text NOT NULL,
	`canonical` text NOT NULL,
	`boards` text DEFAULT '{}' NOT NULL,
	`points` integer DEFAULT 0 NOT NULL,
	`found` integer DEFAULT 0 NOT NULL,
	`revision` integer DEFAULT 0 NOT NULL,
	`updated` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `players_canonical_unique` ON `players` (`canonical`);--> statement-breakpoint
CREATE INDEX `players_ranking` ON `players` (`points`,`found`);--> statement-breakpoint
CREATE INDEX `players_expiry` ON `players` (`updated`);