CREATE TABLE `appointments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`patientId` int NOT NULL,
	`doctorId` int NOT NULL,
	`scheduledAt` timestamp NOT NULL,
	`reason` varchar(500) NOT NULL,
	`notes` text,
	`status` enum('programada','completada','cancelada') NOT NULL DEFAULT 'programada',
	`reminderSent` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `appointments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `consultations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`patientId` int NOT NULL,
	`doctorId` int NOT NULL,
	`consultationDate` timestamp NOT NULL DEFAULT (now()),
	`cie10Code` varchar(10),
	`cie10Description` varchar(255),
	`reason` text NOT NULL,
	`clinicalNotes` text,
	`treatment` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `consultations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `patients` (
	`id` int AUTO_INCREMENT NOT NULL,
	`expedientNumber` varchar(20) NOT NULL,
	`fullName` varchar(255) NOT NULL,
	`age` int NOT NULL,
	`sex` enum('Masculino','Femenino','Otro') NOT NULL,
	`curp` varchar(18) NOT NULL,
	`address` text NOT NULL,
	`phone` varchar(20),
	`email` varchar(320),
	`emergencyContactName` varchar(255) NOT NULL,
	`emergencyContactPhone` varchar(20) NOT NULL,
	`emergencyContactRelation` varchar(100) NOT NULL,
	`medicalBackground` text NOT NULL,
	`allergies` text,
	`chronicDiseases` text,
	`status` enum('activo','en tratamiento','alta') NOT NULL DEFAULT 'activo',
	`registeredById` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `patients_id` PRIMARY KEY(`id`),
	CONSTRAINT `patients_expedientNumber_unique` UNIQUE(`expedientNumber`),
	CONSTRAINT `patients_curp_unique` UNIQUE(`curp`)
);
--> statement-breakpoint
CREATE TABLE `prescriptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`patientId` int NOT NULL,
	`consultationId` int,
	`prescribedById` int NOT NULL,
	`medication` varchar(255) NOT NULL,
	`dose` varchar(100) NOT NULL,
	`frequency` varchar(100) NOT NULL,
	`duration` varchar(100) NOT NULL,
	`observations` text,
	`isActive` int NOT NULL DEFAULT 1,
	`startDate` timestamp NOT NULL DEFAULT (now()),
	`endDate` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `prescriptions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `vital_signs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`consultationId` int NOT NULL,
	`patientId` int NOT NULL,
	`bloodPressureSystolic` int,
	`bloodPressureDiastolic` int,
	`heartRate` int,
	`respiratoryRate` int,
	`temperature` decimal(4,1),
	`oxygenSaturation` int,
	`weight` decimal(5,2),
	`height` decimal(5,2),
	`glucose` int,
	`recordedAt` timestamp NOT NULL DEFAULT (now()),
	`recordedById` int NOT NULL,
	CONSTRAINT `vital_signs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD `clinicalRole` enum('Médico Familiar','Enfermera') DEFAULT 'Médico Familiar';