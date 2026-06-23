/**
 * Migration: Create data_events table and add tracking columns to projects
 * Run: node db_migrate_data_events.js
 */
const path = require('path');
const fs = require('fs');
const envLocalPath = path.join(__dirname, '.env.local');
if (fs.existsSync(envLocalPath)) {
  require('dotenv').config({ path: envLocalPath });
} else {
  require('dotenv').config();
}
const db = require('./db');

async function migrate() {
  try {
    console.log('🔄 Creating data_events table...');
    await db.execute(`
      CREATE TABLE IF NOT EXISTS data_events (
        event_id        CHAR(36) PRIMARY KEY,
        project_id      CHAR(36) NOT NULL,
        event_type      VARCHAR(50) NOT NULL,
        event_source    VARCHAR(100),
        description     TEXT,
        affected_module VARCHAR(50) NOT NULL,
        ra_bill_number  INT DEFAULT NULL,
        boq_item_code   VARCHAR(50) DEFAULT NULL,
        amount_before   DECIMAL(18,2) DEFAULT NULL,
        amount_after    DECIMAL(18,2) DEFAULT NULL,
        quantity_before DECIMAL(15,4) DEFAULT NULL,
        quantity_after  DECIMAL(15,4) DEFAULT NULL,
        file_name       VARCHAR(300) DEFAULT NULL,
        performed_by    CHAR(36),
        performed_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_project (project_id),
        INDEX idx_performed_at (performed_at),
        INDEX idx_module (affected_module),
        INDEX idx_event_type (event_type)
      )
    `);
    console.log('✅ data_events table created');

    // Add columns to projects table (ignore if they already exist)
    const columnsToAdd = [
      { name: 'last_data_event_at', def: 'DATETIME DEFAULT NULL' },
      { name: 'last_data_event_type', def: 'VARCHAR(100) DEFAULT NULL' },
      { name: 'data_event_count', def: 'INT DEFAULT 0' },
    ];

    for (const col of columnsToAdd) {
      try {
        await db.execute(`ALTER TABLE projects ADD COLUMN ${col.name} ${col.def}`);
        console.log(`✅ Added column projects.${col.name}`);
      } catch (err) {
        if (err.code === 'ER_DUP_FIELDNAME') {
          console.log(`⏭  Column projects.${col.name} already exists`);
        } else {
          throw err;
        }
      }
    }

    console.log('🎉 Migration complete!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Migration failed:', err.message);
    process.exit(1);
  }
}

migrate();
