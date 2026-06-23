/**
 * Event Logger — tracks every data change for frequency indicators
 * Usage: await logDataEvent(db, projectId, 'excel_import', 'ra_bill', { ... })
 * NEVER throws — logging failures must not break main operations.
 */
const { v4: uuidv4 } = require('uuid');

async function logDataEvent(db, project_id, event_type, affected_module, options = {}) {
  try {
    const {
      description = null,
      ra_bill_number = null,
      boq_item_code = null,
      amount_before = null,
      amount_after = null,
      quantity_before = null,
      quantity_after = null,
      file_name = null,
      performed_by = null,
      event_source = null,
    } = options;

    const event_id = uuidv4();

    await db.execute(
      `INSERT INTO data_events
       (event_id, project_id, event_type, event_source, description, affected_module,
        ra_bill_number, boq_item_code, amount_before, amount_after,
        quantity_before, quantity_after, file_name, performed_by)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        event_id, project_id, event_type, event_source, description, affected_module,
        ra_bill_number, boq_item_code, amount_before, amount_after,
        quantity_before, quantity_after, file_name, performed_by
      ]
    );

    // Update project-level tracking
    await db.execute(
      `UPDATE projects
       SET last_data_event_at = NOW(),
           last_data_event_type = ?,
           data_event_count = data_event_count + 1
       WHERE project_id = ?`,
      [event_type, project_id]
    );

    return event_id;
  } catch (err) {
    console.error('[EventLogger] Failed to log data event:', err.message);
    return null;
  }
}

module.exports = { logDataEvent };
