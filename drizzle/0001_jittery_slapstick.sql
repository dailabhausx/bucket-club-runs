CREATE TABLE `champions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`monthLabel` varchar(40) NOT NULL,
	`topSquadName` varchar(80),
	`topSquadRecord` varchar(20),
	`topPlayerName` varchar(120),
	`topPlayerRecord` varchar(20),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `champions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `openGymBookings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(120) NOT NULL,
	`email` varchar(320),
	`phone` varchar(40),
	`bookingDate` timestamp NOT NULL,
	`startTime` varchar(20) NOT NULL,
	`hours` int NOT NULL DEFAULT 1,
	`notes` text,
	`status` enum('requested','confirmed','completed','cancelled') NOT NULL DEFAULT 'requested',
	`paymentStatus` enum('unpaid','paid') NOT NULL DEFAULT 'unpaid',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `openGymBookings_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `players` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(120) NOT NULL,
	`email` varchar(320),
	`squadId` int,
	`wins` int NOT NULL DEFAULT 0,
	`losses` int NOT NULL DEFAULT 0,
	`active` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `players_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `registrations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`runId` int NOT NULL,
	`playerName` varchar(120) NOT NULL,
	`playerEmail` varchar(320),
	`playerPhone` varchar(40),
	`qrToken` varchar(64) NOT NULL,
	`passType` enum('drop_in','member') NOT NULL DEFAULT 'drop_in',
	`soloQueue` boolean NOT NULL DEFAULT false,
	`squadId` int,
	`paymentStatus` enum('unpaid','paid') NOT NULL DEFAULT 'unpaid',
	`checkedIn` boolean NOT NULL DEFAULT false,
	`checkedInAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `registrations_id` PRIMARY KEY(`id`),
	CONSTRAINT `registrations_qrToken_unique` UNIQUE(`qrToken`)
);
--> statement-breakpoint
CREATE TABLE `runs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`runDate` timestamp NOT NULL,
	`dayLabel` varchar(20) NOT NULL,
	`startTime` varchar(20) NOT NULL DEFAULT '7:00 PM',
	`endTime` varchar(20) NOT NULL DEFAULT '10:00 PM',
	`capacity` int NOT NULL DEFAULT 30,
	`active` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `runs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `squads` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(80) NOT NULL,
	`colorStripe` varchar(16) NOT NULL DEFAULT '#2F6BFF',
	`captainName` varchar(120) NOT NULL,
	`captainEmail` varchar(320),
	`captainPhone` varchar(40),
	`wins` int NOT NULL DEFAULT 0,
	`losses` int NOT NULL DEFAULT 0,
	`active` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `squads_id` PRIMARY KEY(`id`)
);
