import { MigrationInterface, QueryRunner } from "typeorm";

export class AddIconToCategory1754156324263 implements MigrationInterface {
    name = 'AddIconToCategory1754156324263'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "category" ADD "icon" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "category" DROP COLUMN "icon"`);
    }

}
