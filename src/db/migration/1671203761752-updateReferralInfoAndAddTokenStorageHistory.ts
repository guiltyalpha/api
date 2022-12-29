import {MigrationInterface, QueryRunner} from "typeorm";

export class updateReferralInfoAndAddTokenStorageHistory1671203761752 implements MigrationInterface {
    name = 'updateReferralInfoAndAddTokenStorageHistory1671203761752'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "tokens_storage_history" DROP CONSTRAINT "FK_844f3c2ca3c6235e18bc0d3cac7"`);
        await queryRunner.query(`CREATE TABLE "referral_info_history" ("id" SERIAL NOT NULL, "amount" numeric NOT NULL DEFAULT '0', "referralInfoId" integer NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_3b05d86b228fb406df343165b11" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "tokens_storage_history" DROP COLUMN "investorId"`);
        await queryRunner.query(`CREATE TYPE "public"."tokens_storage_history_type_enum" AS ENUM('loyaltyProject', 'referral')`);
        await queryRunner.query(`ALTER TABLE "tokens_storage_history" ADD "type" "public"."tokens_storage_history_type_enum" NOT NULL`);
        await queryRunner.query(`ALTER TABLE "tokens_storage_history" ADD "tokenSotrageId" integer NOT NULL`);
        await queryRunner.query(`ALTER TABLE "referral_info" ADD "availableToClaim" numeric NOT NULL DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "referral_info" ADD "referrersGroupIds" integer array NOT NULL DEFAULT '{}'`);
        await queryRunner.query(`ALTER TABLE "tokens_storage_history" ADD CONSTRAINT "FK_533852c55120bc66f8ca115bea2" FOREIGN KEY ("tokenSotrageId") REFERENCES "tokens_storage"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "referral_info_history" ADD CONSTRAINT "FK_80708c8d29d583ce76dcec85223" FOREIGN KEY ("referralInfoId") REFERENCES "referral_info"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "referral_info_history" DROP CONSTRAINT "FK_80708c8d29d583ce76dcec85223"`);
        await queryRunner.query(`ALTER TABLE "tokens_storage_history" DROP CONSTRAINT "FK_533852c55120bc66f8ca115bea2"`);
        await queryRunner.query(`ALTER TABLE "referral_info" DROP COLUMN "referrersGroupIds"`);
        await queryRunner.query(`ALTER TABLE "referral_info" DROP COLUMN "availableToClaim"`);
        await queryRunner.query(`ALTER TABLE "tokens_storage_history" DROP COLUMN "tokenSotrageId"`);
        await queryRunner.query(`ALTER TABLE "tokens_storage_history" DROP COLUMN "type"`);
        await queryRunner.query(`DROP TYPE "public"."tokens_storage_history_type_enum"`);
        await queryRunner.query(`ALTER TABLE "tokens_storage_history" ADD "investorId" integer NOT NULL`);
        await queryRunner.query(`DROP TABLE "referral_info_history"`);
        await queryRunner.query(`ALTER TABLE "tokens_storage_history" ADD CONSTRAINT "FK_844f3c2ca3c6235e18bc0d3cac7" FOREIGN KEY ("investorId") REFERENCES "investor"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

}
