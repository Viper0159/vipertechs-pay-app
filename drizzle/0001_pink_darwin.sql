CREATE TABLE `merchantConfigs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`mpesaShortCode` varchar(10),
	`mpesaPasskey` varchar(255),
	`mpesaConsumerKey` varchar(255),
	`mpesaConsumerSecret` varchar(255),
	`airtelMsisdn` varchar(20),
	`airtelApiKey` varchar(255),
	`airtelApiSecret` varchar(255),
	`airtelClientId` varchar(255),
	`airtelClientSecret` varchar(255),
	`webhookUrl` varchar(500),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `merchantConfigs_id` PRIMARY KEY(`id`),
	CONSTRAINT `merchantConfigs_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `paymentLogs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`transactionId` int NOT NULL,
	`eventType` enum('initiated','callback_received','status_checked','error','retry') NOT NULL,
	`requestPayload` text,
	`responsePayload` text,
	`statusCode` int,
	`errorDetails` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `paymentLogs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `transactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`phoneNumber` varchar(20) NOT NULL,
	`amount` int NOT NULL,
	`network` enum('mpesa','airtel') NOT NULL,
	`status` enum('pending','success','failed','cancelled') NOT NULL DEFAULT 'pending',
	`accountReference` varchar(100) NOT NULL,
	`transactionDesc` text,
	`mpesaRequestId` varchar(255),
	`airtelRequestId` varchar(255),
	`mpesaCheckoutRequestId` varchar(255),
	`errorMessage` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`completedAt` timestamp,
	CONSTRAINT `transactions_id` PRIMARY KEY(`id`),
	CONSTRAINT `transactions_accountReference_unique` UNIQUE(`accountReference`)
);
--> statement-breakpoint
CREATE TABLE `webhookEvents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`transactionId` int,
	`network` enum('mpesa','airtel') NOT NULL,
	`eventData` text NOT NULL,
	`processed` int NOT NULL DEFAULT 0,
	`processedAt` timestamp,
	`errorMessage` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `webhookEvents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `merchantConfigs` ADD CONSTRAINT `merchantConfigs_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `paymentLogs` ADD CONSTRAINT `paymentLogs_transactionId_transactions_id_fk` FOREIGN KEY (`transactionId`) REFERENCES `transactions`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `transactions` ADD CONSTRAINT `transactions_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `webhookEvents` ADD CONSTRAINT `webhookEvents_transactionId_transactions_id_fk` FOREIGN KEY (`transactionId`) REFERENCES `transactions`(`id`) ON DELETE no action ON UPDATE no action;