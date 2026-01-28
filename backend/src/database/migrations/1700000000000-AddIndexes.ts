import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddIndexes1700000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Entry表索引
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_entry_solar_term_id" ON "entries" ("solar_term_id");
      CREATE INDEX IF NOT EXISTS "IDX_entry_province_id" ON "entries" ("province_id");
      CREATE INDEX IF NOT EXISTS "IDX_entry_city_id" ON "entries" ("city_id");
      CREATE INDEX IF NOT EXISTS "IDX_entry_county_id" ON "entries" ("county_id");
      CREATE INDEX IF NOT EXISTS "IDX_entry_category_id" ON "entries" ("category_id");
      CREATE INDEX IF NOT EXISTS "IDX_entry_review_status" ON "entries" ("review_status");
      CREATE INDEX IF NOT EXISTS "IDX_entry_heat_score" ON "entries" ("heat_score");
      CREATE INDEX IF NOT EXISTS "IDX_entry_published_at" ON "entries" ("published_at");
      CREATE INDEX IF NOT EXISTS "IDX_entry_author_id" ON "entries" ("author_id");
      CREATE INDEX IF NOT EXISTS "IDX_entry_deleted_at" ON "entries" ("deleted_at");
    `);

    // Comment表索引
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_comment_entry_id" ON "comments" ("entry_id");
      CREATE INDEX IF NOT EXISTS "IDX_comment_parent_id" ON "comments" ("parent_id");
      CREATE INDEX IF NOT EXISTS "IDX_comment_user_id" ON "comments" ("user_id");
      CREATE INDEX IF NOT EXISTS "IDX_comment_created_at" ON "comments" ("created_at");
      CREATE INDEX IF NOT EXISTS "IDX_comment_like_count" ON "comments" ("like_count");
    `);

    // Vote表索引
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_vote_entry_id" ON "votes" ("entry_id");
      CREATE INDEX IF NOT EXISTS "IDX_vote_user_id" ON "votes" ("user_id");
      CREATE UNIQUE INDEX IF NOT EXISTS "IDX_vote_entry_user" ON "votes" ("entry_id", "user_id");
    `);

    // Favorite表索引
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_favorite_entry_id" ON "favorites" ("entry_id");
      CREATE INDEX IF NOT EXISTS "IDX_favorite_user_id" ON "favorites" ("user_id");
      CREATE UNIQUE INDEX IF NOT EXISTS "IDX_favorite_entry_user" ON "favorites" ("entry_id", "user_id");
    `);

    // CommentLike表索引
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_comment_like_comment_id" ON "comment_likes" ("comment_id");
      CREATE INDEX IF NOT EXISTS "IDX_comment_like_user_id" ON "comment_likes" ("user_id");
      CREATE UNIQUE INDEX IF NOT EXISTS "IDX_comment_like_comment_user" ON "comment_likes" ("comment_id", "user_id");
    `);

    // User表索引
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_user_phone" ON "users" ("phone");
      CREATE INDEX IF NOT EXISTS "IDX_user_email" ON "users" ("email");
      CREATE INDEX IF NOT EXISTS "IDX_user_role" ON "users" ("role");
      CREATE INDEX IF NOT EXISTS "IDX_user_status" ON "users" ("status");
    `);

    // Report表索引
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_report_target_type" ON "reports" ("target_type");
      CREATE INDEX IF NOT EXISTS "IDX_report_target_id" ON "reports" ("target_id");
      CREATE INDEX IF NOT EXISTS "IDX_report_reporter_id" ON "reports" ("reporter_id");
      CREATE INDEX IF NOT EXISTS "IDX_report_status" ON "reports" ("status");
    `);

    // Notification表索引
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_notification_user_id" ON "notifications" ("user_id");
      CREATE INDEX IF NOT EXISTS "IDX_notification_is_read" ON "notifications" ("is_read");
      CREATE INDEX IF NOT EXISTS "IDX_notification_created_at" ON "notifications" ("created_at");
    `);

    // Media表索引
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_media_entry_id" ON "media" ("entry_id");
      CREATE INDEX IF NOT EXISTS "IDX_media_uploader_id" ON "media" ("uploader_id");
      CREATE INDEX IF NOT EXISTS "IDX_media_type" ON "media" ("type");
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Entry表索引
    await queryRunner.query(`
      DROP INDEX IF EXISTS "IDX_entry_solar_term_id";
      DROP INDEX IF EXISTS "IDX_entry_province_id";
      DROP INDEX IF EXISTS "IDX_entry_city_id";
      DROP INDEX IF EXISTS "IDX_entry_county_id";
      DROP INDEX IF EXISTS "IDX_entry_category_id";
      DROP INDEX IF EXISTS "IDX_entry_review_status";
      DROP INDEX IF EXISTS "IDX_entry_heat_score";
      DROP INDEX IF EXISTS "IDX_entry_published_at";
      DROP INDEX IF EXISTS "IDX_entry_author_id";
      DROP INDEX IF EXISTS "IDX_entry_deleted_at";
    `);

    // Comment表索引
    await queryRunner.query(`
      DROP INDEX IF EXISTS "IDX_comment_entry_id";
      DROP INDEX IF EXISTS "IDX_comment_parent_id";
      DROP INDEX IF EXISTS "IDX_comment_user_id";
      DROP INDEX IF EXISTS "IDX_comment_created_at";
      DROP INDEX IF EXISTS "IDX_comment_like_count";
    `);

    // Vote表索引
    await queryRunner.query(`
      DROP INDEX IF EXISTS "IDX_vote_entry_id";
      DROP INDEX IF EXISTS "IDX_vote_user_id";
      DROP INDEX IF EXISTS "IDX_vote_entry_user";
    `);

    // Favorite表索引
    await queryRunner.query(`
      DROP INDEX IF EXISTS "IDX_favorite_entry_id";
      DROP INDEX IF EXISTS "IDX_favorite_user_id";
      DROP INDEX IF EXISTS "IDX_favorite_entry_user";
    `);

    // CommentLike表索引
    await queryRunner.query(`
      DROP INDEX IF EXISTS "IDX_comment_like_comment_id";
      DROP INDEX IF EXISTS "IDX_comment_like_user_id";
      DROP INDEX IF EXISTS "IDX_comment_like_comment_user";
    `);

    // User表索引
    await queryRunner.query(`
      DROP INDEX IF EXISTS "IDX_user_phone";
      DROP INDEX IF EXISTS "IDX_user_email";
      DROP INDEX IF EXISTS "IDX_user_role";
      DROP INDEX IF EXISTS "IDX_user_status";
    `);

    // Report表索引
    await queryRunner.query(`
      DROP INDEX IF EXISTS "IDX_report_target_type";
      DROP INDEX IF EXISTS "IDX_report_target_id";
      DROP INDEX IF EXISTS "IDX_report_reporter_id";
      DROP INDEX IF EXISTS "IDX_report_status";
    `);

    // Notification表索引
    await queryRunner.query(`
      DROP INDEX IF EXISTS "IDX_notification_user_id";
      DROP INDEX IF EXISTS "IDX_notification_is_read";
      DROP INDEX IF EXISTS "IDX_notification_created_at";
    `);

    // Media表索引
    await queryRunner.query(`
      DROP INDEX IF EXISTS "IDX_media_entry_id";
      DROP INDEX IF EXISTS "IDX_media_uploader_id";
      DROP INDEX IF EXISTS "IDX_media_type";
    `);
  }
}
