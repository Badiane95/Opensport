CREATE TABLE `alternativeSlots` (
	`id` int AUTO_INCREMENT NOT NULL,
	`cancellationId` int NOT NULL,
	`proposedEquipmentId` int NOT NULL,
	`proposedDate` datetime NOT NULL,
	`proposedStartTime` varchar(5) NOT NULL,
	`proposedEndTime` varchar(5) NOT NULL,
	`status` enum('proposed','accepted','rejected') NOT NULL DEFAULT 'proposed',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`respondedAt` timestamp,
	CONSTRAINT `alternativeSlots_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `cancellations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`reservationId` int NOT NULL,
	`reservationType` enum('school','punctual') NOT NULL,
	`cancelledBy` int NOT NULL,
	`reason` text,
	`cancellationDate` datetime NOT NULL,
	`alternativeProposed` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `cancellations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `environmentalMetrics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`equipmentId` int NOT NULL,
	`metricDate` datetime NOT NULL,
	`occupancyRate` decimal(5,2),
	`electricityConsumption` decimal(10,2),
	`waterConsumption` decimal(10,2),
	`co2Emissions` decimal(10,4),
	`unusedSlots` int,
	`schoolReservations` int,
	`punctualReservations` int,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `environmentalMetrics_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `equipments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`type` enum('gymnasium','pool','football_field','basketball_court','stadium','multisports_hall') NOT NULL,
	`address` text NOT NULL,
	`capacity` int,
	`description` text,
	`openingHours` json,
	`electricityConsumption` decimal(10,2),
	`waterConsumption` decimal(10,2),
	`co2EmissionFactor` decimal(10,4),
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `equipments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`type` enum('reservation_reminder','cancellation_alert','alternative_slot_proposed','system_alert') NOT NULL,
	`title` varchar(255) NOT NULL,
	`content` text NOT NULL,
	`relatedReservationId` int,
	`isRead` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`readAt` timestamp,
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `pricing` (
	`id` int AUTO_INCREMENT NOT NULL,
	`equipmentId` int NOT NULL,
	`userType` enum('school','individual','company') NOT NULL,
	`pricePerHour` decimal(10,2),
	`pricePerHalfDay` decimal(10,2),
	`annualPrice` decimal(10,2),
	`discount` decimal(5,2) DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `pricing_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `punctualReservations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`equipmentId` int NOT NULL,
	`reservationDate` datetime NOT NULL,
	`startTime` varchar(5) NOT NULL,
	`endTime` varchar(5) NOT NULL,
	`durationMinutes` int NOT NULL,
	`reservationType` enum('hourly','half_day') NOT NULL,
	`userType` enum('individual','company') NOT NULL,
	`status` enum('pending','confirmed','cancelled') NOT NULL DEFAULT 'pending',
	`price` decimal(10,2) NOT NULL,
	`paymentStatus` enum('unpaid','paid','refunded') NOT NULL DEFAULT 'unpaid',
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `punctualReservations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `schoolReservations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`schoolId` int NOT NULL,
	`equipmentId` int NOT NULL,
	`timeSlot1Id` int NOT NULL,
	`timeSlot2Id` int NOT NULL,
	`schoolYear` varchar(9) NOT NULL,
	`startDate` datetime NOT NULL,
	`endDate` datetime NOT NULL,
	`status` enum('pending','confirmed','cancelled') NOT NULL DEFAULT 'pending',
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `schoolReservations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `timeSlots` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`dayOfWeek` int NOT NULL,
	`startTime` varchar(5) NOT NULL,
	`endTime` varchar(5) NOT NULL,
	`slotType` enum('morning','afternoon','evening','full_day') NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `timeSlots_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('user','admin','school','municipality') NOT NULL DEFAULT 'user';--> statement-breakpoint
ALTER TABLE `users` ADD `userType` enum('individual','school','company','municipality') DEFAULT 'individual' NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `organizationName` text;--> statement-breakpoint
ALTER TABLE `users` ADD `phone` varchar(20);--> statement-breakpoint
ALTER TABLE `users` ADD `address` text;--> statement-breakpoint
ALTER TABLE `alternativeSlots` ADD CONSTRAINT `alternativeSlots_cancellationId_cancellations_id_fk` FOREIGN KEY (`cancellationId`) REFERENCES `cancellations`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `alternativeSlots` ADD CONSTRAINT `alternativeSlots_proposedEquipmentId_equipments_id_fk` FOREIGN KEY (`proposedEquipmentId`) REFERENCES `equipments`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `cancellations` ADD CONSTRAINT `cancellations_cancelledBy_users_id_fk` FOREIGN KEY (`cancelledBy`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `environmentalMetrics` ADD CONSTRAINT `environmentalMetrics_equipmentId_equipments_id_fk` FOREIGN KEY (`equipmentId`) REFERENCES `equipments`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `notifications` ADD CONSTRAINT `notifications_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `pricing` ADD CONSTRAINT `pricing_equipmentId_equipments_id_fk` FOREIGN KEY (`equipmentId`) REFERENCES `equipments`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `punctualReservations` ADD CONSTRAINT `punctualReservations_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `punctualReservations` ADD CONSTRAINT `punctualReservations_equipmentId_equipments_id_fk` FOREIGN KEY (`equipmentId`) REFERENCES `equipments`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `schoolReservations` ADD CONSTRAINT `schoolReservations_schoolId_users_id_fk` FOREIGN KEY (`schoolId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `schoolReservations` ADD CONSTRAINT `schoolReservations_equipmentId_equipments_id_fk` FOREIGN KEY (`equipmentId`) REFERENCES `equipments`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `schoolReservations` ADD CONSTRAINT `schoolReservations_timeSlot1Id_timeSlots_id_fk` FOREIGN KEY (`timeSlot1Id`) REFERENCES `timeSlots`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `schoolReservations` ADD CONSTRAINT `schoolReservations_timeSlot2Id_timeSlots_id_fk` FOREIGN KEY (`timeSlot2Id`) REFERENCES `timeSlots`(`id`) ON DELETE no action ON UPDATE no action;