-- Convert dueDate from epoch-millisecond strings to DATETIME (stored in UTC like Prisma expects)
SET time_zone = '+00:00';

ALTER TABLE `tasks` ADD COLUMN `dueDate_new` DATETIME(3) NULL;

UPDATE `tasks` SET `dueDate_new` = CASE
     WHEN `dueDate` REGEXP '^[0-9]+$' THEN FROM_UNIXTIME(CAST(`dueDate` AS UNSIGNED) / 1000)
     ELSE CURRENT_TIMESTAMP(3)
END;

ALTER TABLE `tasks` DROP COLUMN `dueDate`;
ALTER TABLE `tasks` RENAME COLUMN `dueDate_new` TO `dueDate`;
ALTER TABLE `tasks` MODIFY `dueDate` DATETIME(3) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX `users_email_key` ON `users`(`email`);
