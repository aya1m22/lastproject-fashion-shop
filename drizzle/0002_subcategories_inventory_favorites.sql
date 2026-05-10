ALTER TABLE `products` ADD `subcategory` varchar(100);
--> statement-breakpoint
ALTER TABLE `products` ADD `color_stock` json;
--> statement-breakpoint
CREATE TABLE `favorites` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`product_id` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `favorites_id` PRIMARY KEY(`id`)
);
