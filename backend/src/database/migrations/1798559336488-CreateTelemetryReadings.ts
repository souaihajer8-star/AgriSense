import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateTelemetryReadings1798559336488 implements MigrationInterface {
    name = 'CreateTelemetryReadings1798559336488'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`telemetry_readings\` (\`id\` int NOT NULL AUTO_INCREMENT, \`value\` decimal(10,2) NOT NULL, \`unit\` varchar(20) NOT NULL, \`recordedAt\` datetime NOT NULL, \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`sensor_id\` int NOT NULL, INDEX \`IDX_509e9bbcd670d0359fcbd2a2a2\` (\`sensor_id\`, \`recordedAt\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`telemetry_readings\` ADD CONSTRAINT \`FK_34bfd1e4d790e7d74873a4ee83f\` FOREIGN KEY (\`sensor_id\`) REFERENCES \`sensors\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`telemetry_readings\` DROP FOREIGN KEY \`FK_34bfd1e4d790e7d74873a4ee83f\``);
        await queryRunner.query(`DROP INDEX \`IDX_509e9bbcd670d0359fcbd2a2a2\` ON \`telemetry_readings\``);
        await queryRunner.query(`DROP TABLE \`telemetry_readings\``);
    }

}
