import { MigrationInterface, QueryRunner } from "typeorm";

export class AddRuleCooldown1798565473069 implements MigrationInterface {
    name = 'AddRuleCooldown1798565473069'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`alerts\` (\`id\` int NOT NULL AUTO_INCREMENT, \`value\` decimal(10,2) NOT NULL, \`status\` enum ('OPEN', 'ACKNOWLEDGED', 'RESOLVED') NOT NULL DEFAULT 'OPEN', \`triggeredAt\` datetime NOT NULL, \`acknowledgedAt\` datetime NULL, \`resolvedAt\` datetime NULL, \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`rule_id\` int NOT NULL, \`sensor_id\` int NOT NULL, \`organization_id\` int NOT NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`rules\` ADD \`cooldownMinutes\` int NOT NULL DEFAULT '5'`);
        await queryRunner.query(`ALTER TABLE \`alerts\` ADD CONSTRAINT \`FK_a03c8afb3e29b85c8feccd730ef\` FOREIGN KEY (\`rule_id\`) REFERENCES \`rules\`(\`id\`) ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`alerts\` ADD CONSTRAINT \`FK_58ea4e249ea6bab25fd9b416629\` FOREIGN KEY (\`sensor_id\`) REFERENCES \`sensors\`(\`id\`) ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`alerts\` ADD CONSTRAINT \`FK_ba66a38e94abfda415d5a9df76b\` FOREIGN KEY (\`organization_id\`) REFERENCES \`organizations\`(\`id\`) ON DELETE RESTRICT ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`alerts\` DROP FOREIGN KEY \`FK_ba66a38e94abfda415d5a9df76b\``);
        await queryRunner.query(`ALTER TABLE \`alerts\` DROP FOREIGN KEY \`FK_58ea4e249ea6bab25fd9b416629\``);
        await queryRunner.query(`ALTER TABLE \`alerts\` DROP FOREIGN KEY \`FK_a03c8afb3e29b85c8feccd730ef\``);
        await queryRunner.query(`ALTER TABLE \`rules\` DROP COLUMN \`cooldownMinutes\``);
        await queryRunner.query(`DROP TABLE \`alerts\``);
    }

}
