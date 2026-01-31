import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateOnboarding1769895166779 implements MigrationInterface {
  name = 'CreateOnboarding1769895166779';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."onboarding_status_enum" AS ENUM('NOT_STARTED', 'IN_PROGRESS', 'MANUAL_REVIEW', 'APPROVED', 'REJECTED')`,
    );
    await queryRunner.query(
      `CREATE TABLE "onboarding" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "userId" uuid NOT NULL, "documentType" character varying(100) NOT NULL, "documentNumber" character varying(255) NOT NULL, "addressLine" character varying(255) NOT NULL, "city" character varying(100) NOT NULL, "country" character varying(100) NOT NULL, "refNumber" character varying(255) NOT NULL, "status" "public"."onboarding_status_enum" NOT NULL DEFAULT 'IN_PROGRESS', "details" jsonb, "termsAccepted" boolean NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_ebce89d7850e059ba6e509aca1a" UNIQUE ("refNumber"), CONSTRAINT "PK_b8b6cfe63674aaee17874f033cf" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_ebce89d7850e059ba6e509aca1" ON "onboarding" ("refNumber") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_f2baf27f040b7c72a6d93a0cf9" ON "onboarding" ("userId") `,
    );
    await queryRunner.query(
      `ALTER TABLE "onboarding" ADD CONSTRAINT "FK_f2baf27f040b7c72a6d93a0cf9a" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "onboarding" DROP CONSTRAINT "FK_f2baf27f040b7c72a6d93a0cf9a"`,
    );
    await queryRunner.query(`DROP INDEX "public"."IDX_f2baf27f040b7c72a6d93a0cf9"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_ebce89d7850e059ba6e509aca1"`);
    await queryRunner.query(`DROP TABLE "onboarding"`);
    await queryRunner.query(`DROP TYPE "public"."onboarding_status_enum"`);
    await queryRunner.query(`DROP TABLE "users"`);
  }
}
