import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateCrops1798569000000 implements MigrationInterface {
  name = 'CreateCrops1798569000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE \`crops\` (
        \`id\` int NOT NULL AUTO_INCREMENT,
        \`name\` varchar(150) NOT NULL,
        \`variety\` varchar(150) NULL,
        \`plantingDate\` date NULL,
        \`expectedHarvestDate\` date NULL,
        \`isActive\` tinyint NOT NULL DEFAULT 1,
        \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
          ON UPDATE CURRENT_TIMESTAMP(6),
        \`zone_id\` int NOT NULL,
        PRIMARY KEY (\`id\`),
        INDEX \`IDX_crops_zone_id\` (\`zone_id\`)
      ) ENGINE=InnoDB
    `);

    await queryRunner.query(`
      ALTER TABLE \`crops\`
      ADD CONSTRAINT \`FK_crops_zone\`
      FOREIGN KEY (\`zone_id\`)
      REFERENCES \`zones\`(\`id\`)
      ON DELETE RESTRICT
      ON UPDATE NO ACTION
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE \`crops\`
      DROP FOREIGN KEY \`FK_crops_zone\`
    `);

    await queryRunner.query(`
      DROP INDEX \`IDX_crops_zone_id\` ON \`crops\`
    `);

    await queryRunner.query(`DROP TABLE \`crops\``);
  }
}