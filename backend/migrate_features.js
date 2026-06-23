const db = require('./db');

async function migrate() {
  const conn = await db.getConnection();
  try {
    // ── daily_logs table (Feature 5: Daily Work Log) ────────
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS daily_logs (
        log_id           CHAR(36)      PRIMARY KEY DEFAULT (UUID()),
        project_id       CHAR(36)      NOT NULL,
        log_date         DATE          NOT NULL,
        weather          VARCHAR(50)   NULL,
        manpower_count   INT           DEFAULT 0,
        equipment_deployed TEXT        NULL,
        work_summary     TEXT          NOT NULL,
        issues           TEXT          NULL,
        boq_tags         JSON          NULL,
        logged_by        CHAR(36)      NULL,
        created_at       DATETIME      DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    console.log('✅ daily_logs table created (or already exists)');

    // ── attachments table (Feature 7: Photo/Document Attachments) ──
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS attachments (
        attachment_id  CHAR(36)      PRIMARY KEY DEFAULT (UUID()),
        entity_type    ENUM('expense','daily_log','measurement','project') NOT NULL,
        entity_id      CHAR(36)      NOT NULL,
        file_name      VARCHAR(300)  NOT NULL,
        file_path      VARCHAR(500)  NOT NULL,
        file_size      INT           NULL,
        mime_type      VARCHAR(100)  NULL,
        uploaded_by    CHAR(36)      NULL,
        uploaded_at    DATETIME      DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    console.log('✅ attachments table created (or already exists)');

    // ── uploads directory ────────────────────────────────────
    const fs = require('fs');
    const path = require('path');
    const uploadDir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
      console.log('✅ uploads/ directory created');
    }

    console.log('\n✅ Migration complete!');
  } catch (err) {
    console.error('❌ Migration error:', err.message);
  } finally {
    conn.release();
    process.exit(0);
  }
}

migrate();
