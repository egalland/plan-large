ALTER TABLE `players` ADD `animation_points` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `players` ADD `animation_found` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
CREATE INDEX `players_animation_ranking` ON `players` (`animation_points`,`animation_found`);