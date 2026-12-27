ALTER TABLE `players` ADD `game_points` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `players` ADD `game_found` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
CREATE INDEX `players_game_ranking` ON `players` (`game_points`,`game_found`);