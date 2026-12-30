import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1798551350674 implements MigrationInterface {
    name = 'InitialSchema1798551350674'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`organizations\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(150) NOT NULL, \`description\` varchar(255) NULL, \`isActive\` tinyint NOT NULL DEFAULT 1, \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), UNIQUE INDEX \`IDX_9b7ca6d30b94fef571cff87688\` (\`name\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`sensors\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(150) NOT NULL, \`serialNumber\` varchar(100) NOT NULL, \`type\` enum ('SOIL_MOISTURE', 'AIR_TEMPERATURE', 'AIR_HUMIDITY', 'WATER_FLOW', 'RESERVOIR_LEVEL') NOT NULL, \`status\` enum ('ONLINE', 'OFFLINE') NOT NULL DEFAULT 'OFFLINE', \`lastSeenAt\` datetime NULL, \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`zone_id\` int NOT NULL, UNIQUE INDEX \`IDX_2fc6ff76b599e730eea6421a26\` (\`serialNumber\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`zones\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(150) NOT NULL, \`cropType\` varchar(100) NULL, \`description\` text NULL, \`area\` decimal(10,2) NULL, \`isActive\` tinyint NOT NULL DEFAULT 1, \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`farm_id\` int NOT NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`farms\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(150) NOT NULL, \`location\` varchar(255) NULL, \`description\` text NULL, \`isActive\` tinyint NOT NULL DEFAULT 1, \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`organization_id\` int NOT NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`users\` (\`id\` int NOT NULL AUTO_INCREMENT, \`fullName\` varchar(150) NOT NULL, \`email\` varchar(150) NOT NULL, \`passwordHash\` varchar(255) NOT NULL, \`role\` enum ('PLATFORM_ADMIN', 'FARM_MANAGER', 'OPERATOR') NOT NULL DEFAULT 'OPERATOR', \`isActive\` tinyint NOT NULL DEFAULT 1, \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`organization_id\` int NULL, UNIQUE INDEX \`IDX_97672ac88f789774dd47f7c8be\` (\`email\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`sensors\` ADD CONSTRAINT \`FK_30bfc2dc25c26edcb3b11f44463\` FOREIGN KEY (\`zone_id\`) REFERENCES \`zones\`(\`id\`) ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`zones\` ADD CONSTRAINT \`FK_cface5e4d6463836d23fa638012\` FOREIGN KEY (\`farm_id\`) REFERENCES \`farms\`(\`id\`) ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`farms\` ADD CONSTRAINT \`FK_83a621f60df5eab7a2eb1414bcb\` FOREIGN KEY (\`organization_id\`) REFERENCES \`organizations\`(\`id\`) ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`users\` ADD CONSTRAINT \`FK_21a659804ed7bf61eb91688dea7\` FOREIGN KEY (\`organization_id\`) REFERENCES \`organizations\`(\`id\`) ON DELETE RESTRICT ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`users\` DROP FOREIGN KEY \`FK_21a659804ed7bf61eb91688dea7\``);
        await queryRunner.query(`ALTER TABLE \`farms\` DROP FOREIGN KEY \`FK_83a621f60df5eab7a2eb1414bcb\``);
        await queryRunner.query(`ALTER TABLE \`zones\` DROP FOREIGN KEY \`FK_cface5e4d6463836d23fa638012\``);
        await queryRunner.query(`ALTER TABLE \`sensors\` DROP FOREIGN KEY \`FK_30bfc2dc25c26edcb3b11f44463\``);
        await queryRunner.query(`DROP INDEX \`IDX_97672ac88f789774dd47f7c8be\` ON \`users\``);
        await queryRunner.query(`DROP TABLE \`users\``);
        await queryRunner.query(`DROP TABLE \`farms\``);
        await queryRunner.query(`DROP TABLE \`zones\``);
        await queryRunner.query(`DROP INDEX \`IDX_2fc6ff76b599e730eea6421a26\` ON \`sensors\``);
        await queryRunner.query(`DROP TABLE \`sensors\``);
        await queryRunner.query(`DROP INDEX \`IDX_9b7ca6d30b94fef571cff87688\` ON \`organizations\``);
        await queryRunner.query(`DROP TABLE \`organizations\``);
    }

}
