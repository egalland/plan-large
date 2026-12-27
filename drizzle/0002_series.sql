ALTER TABLE `players` ADD `series_points` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `players` ADD `series_found` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
CREATE INDEX `players_series_ranking` ON `players` (`series_points`,`series_found`);