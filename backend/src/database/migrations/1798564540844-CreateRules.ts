import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateRules1798564540844 implements MigrationInterface {
    name = 'CreateRules1798564540844'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`rules\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(150) NOT NULL, \`sensorType\` enum ('SOIL_MOISTURE', 'AIR_TEMPERATURE', 'AIR_HUMIDITY', 'WATER_FLOW', 'RESERVOIR_LEVEL') NOT NULL, \`metric\` varchar(50) NOT NULL, \`operator\` enum ('LT', 'GT') NOT NULL, \`threshold\` decimal(10,2) NOT NULL, \`isActive\` tinyint NOT NULL DEFAULT 1, \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`organization_id\` int NOT NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`rules\` ADD CONSTRAINT \`FK_eb409f7245642c7d8590d15624d\` FOREIGN KEY (\`organization_id\`) REFERENCES \`organizations\`(\`id\`) ON DELETE RESTRICT ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`rules\` DROP FOREIGN KEY \`FK_eb409f7245642c7d8590d15624d\``);
        await queryRunner.query(`DROP TABLE \`rules\``);
    }

}
