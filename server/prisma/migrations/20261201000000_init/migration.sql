-- CreateTable
CREATE TABLE `users` (
    `id` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `passwordHash` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `users_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `career_roles` (
    `id` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `subtitle` VARCHAR(191) NOT NULL,
    `description` TEXT NOT NULL,
    `category` VARCHAR(191) NOT NULL,
    `estimatedTimeline` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `career_roles_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `profiles` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `fullName` VARCHAR(191) NOT NULL,
    `education` VARCHAR(191) NOT NULL DEFAULT '',
    `graduationYear` INTEGER NULL,
    `certifications` JSON NOT NULL,
    `projects` JSON NOT NULL,
    `careerInterests` JSON NOT NULL,
    `onboardingCompleted` BOOLEAN NOT NULL DEFAULT false,
    `selectedRoleId` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `profiles_userId_key`(`userId`),
    INDEX `profiles_selectedRoleId_idx`(`selectedRoleId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `role_skills` (
    `id` VARCHAR(191) NOT NULL,
    `roleId` VARCHAR(191) NOT NULL,
    `skillName` VARCHAR(191) NOT NULL,
    `skillSlug` VARCHAR(191) NOT NULL,
    `category` VARCHAR(191) NOT NULL,
    `requiredProficiency` INTEGER NOT NULL,
    `weight` INTEGER NOT NULL,
    `priority` ENUM('CRITICAL', 'HIGH', 'MEDIUM', 'LOW') NOT NULL,
    `rationale` TEXT NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `role_skills_roleId_idx`(`roleId`),
    UNIQUE INDEX `role_skills_roleId_skillSlug_key`(`roleId`, `skillSlug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user_skills` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `skillName` VARCHAR(191) NOT NULL,
    `skillSlug` VARCHAR(191) NOT NULL,
    `category` VARCHAR(191) NOT NULL DEFAULT 'Technical',
    `proficiency` INTEGER NOT NULL DEFAULT 0,
    `source` ENUM('SELF_REPORTED', 'VERIFIED') NOT NULL DEFAULT 'SELF_REPORTED',
    `verifiedAt` DATETIME(3) NULL,
    `notes` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `user_skills_userId_idx`(`userId`),
    UNIQUE INDEX `user_skills_userId_skillSlug_key`(`userId`, `skillSlug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `assessments` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `roleId` VARCHAR(191) NULL,
    `skillName` VARCHAR(191) NOT NULL,
    `skillSlug` VARCHAR(191) NOT NULL,
    `scorePercent` INTEGER NOT NULL,
    `correctCount` INTEGER NOT NULL,
    `totalQuestions` INTEGER NOT NULL,
    `awardedProficiency` INTEGER NOT NULL,
    `passed` BOOLEAN NOT NULL,
    `answers` JSON NOT NULL,
    `completedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `assessments_userId_skillSlug_idx`(`userId`, `skillSlug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `learning_roadmaps` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `roleId` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `summary` TEXT NOT NULL,
    `generationMode` ENUM('GEMINI_AI', 'RULE_BASED', 'SEEDED') NOT NULL,
    `readinessAtGeneration` DOUBLE NOT NULL,
    `gapSnapshot` JSON NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `learning_roadmaps_userId_roleId_idx`(`userId`, `roleId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `roadmap_items` (
    `id` VARCHAR(191) NOT NULL,
    `roadmapId` VARCHAR(191) NOT NULL,
    `phaseNumber` INTEGER NOT NULL,
    `phaseTitle` VARCHAR(191) NOT NULL,
    `topic` VARCHAR(191) NOT NULL,
    `targetSkill` VARCHAR(191) NOT NULL,
    `learningObjective` TEXT NOT NULL,
    `estimatedDuration` VARCHAR(191) NOT NULL,
    `priority` ENUM('CRITICAL', 'HIGH', 'MEDIUM', 'LOW') NOT NULL,
    `practicalExercises` JSON NOT NULL,
    `isCompleted` BOOLEAN NOT NULL DEFAULT false,
    `completedAt` DATETIME(3) NULL,
    `orderIndex` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `roadmap_items_roadmapId_orderIndex_idx`(`roadmapId`, `orderIndex`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `project_recommendations` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NULL,
    `roleId` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `description` TEXT NOT NULL,
    `skillsCovered` JSON NOT NULL,
    `difficulty` ENUM('BEGINNER', 'INTERMEDIATE', 'ADVANCED') NOT NULL,
    `estimatedDuration` VARCHAR(191) NOT NULL,
    `mainFeatures` JSON NOT NULL,
    `source` ENUM('GEMINI_AI', 'RULE_BASED', 'SEEDED') NOT NULL DEFAULT 'SEEDED',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `project_recommendations_roleId_idx`(`roleId`),
    INDEX `project_recommendations_userId_roleId_idx`(`userId`, `roleId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `learning_resources` (
    `id` VARCHAR(191) NOT NULL,
    `roleId` VARCHAR(191) NULL,
    `topic` VARCHAR(191) NOT NULL,
    `skillSlug` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `platform` VARCHAR(191) NOT NULL,
    `difficulty` ENUM('BEGINNER', 'INTERMEDIATE', 'ADVANCED') NOT NULL,
    `url` VARCHAR(500) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `learning_resources_roleId_idx`(`roleId`),
    INDEX `learning_resources_skillSlug_idx`(`skillSlug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `progress_history` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `roleId` VARCHAR(191) NULL,
    `eventType` ENUM('PROFILE_UPDATED', 'ROLE_SELECTED', 'SKILL_UPDATED', 'ASSESSMENT_COMPLETED', 'ROADMAP_GENERATED', 'ROADMAP_ITEM_COMPLETED') NOT NULL,
    `description` VARCHAR(191) NOT NULL,
    `readinessScore` DOUBLE NOT NULL,
    `skillCoverage` DOUBLE NOT NULL,
    `completedItemsCount` INTEGER NOT NULL DEFAULT 0,
    `metadata` JSON NULL,
    `recordedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `progress_history_userId_recordedAt_idx`(`userId`, `recordedAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `profiles` ADD CONSTRAINT `profiles_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `profiles` ADD CONSTRAINT `profiles_selectedRoleId_fkey` FOREIGN KEY (`selectedRoleId`) REFERENCES `career_roles`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE `role_skills` ADD CONSTRAINT `role_skills_roleId_fkey` FOREIGN KEY (`roleId`) REFERENCES `career_roles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `user_skills` ADD CONSTRAINT `user_skills_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `assessments` ADD CONSTRAINT `assessments_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `learning_roadmaps` ADD CONSTRAINT `learning_roadmaps_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `learning_roadmaps` ADD CONSTRAINT `learning_roadmaps_roleId_fkey` FOREIGN KEY (`roleId`) REFERENCES `career_roles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `roadmap_items` ADD CONSTRAINT `roadmap_items_roadmapId_fkey` FOREIGN KEY (`roadmapId`) REFERENCES `learning_roadmaps`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `project_recommendations` ADD CONSTRAINT `project_recommendations_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `project_recommendations` ADD CONSTRAINT `project_recommendations_roleId_fkey` FOREIGN KEY (`roleId`) REFERENCES `career_roles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `learning_resources` ADD CONSTRAINT `learning_resources_roleId_fkey` FOREIGN KEY (`roleId`) REFERENCES `career_roles`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE `progress_history` ADD CONSTRAINT `progress_history_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `progress_history` ADD CONSTRAINT `progress_history_roleId_fkey` FOREIGN KEY (`roleId`) REFERENCES `career_roles`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
