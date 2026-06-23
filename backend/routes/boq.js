const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db');
const { verifyToken } = require('../middleware/auth');
const { logDataEvent } = require('../services/eventLogger');

const router = express.Router();

// GET /api/projects/:id/boq  — all items with progress
router.get('/:id/boq', verifyToken, async (req, res) => {
  try {
    const { category, status, is_non_boq, search } = req.query;
    let query = `SELECT * FROM v_boq_progress WHERE project_id = ?`;
    const params = [req.params.id];

    if (category) { query += ' AND category = ?'; params.push(category); }
    if (is_non_boq !== undefined) { query += ' AND is_non_boq = ?'; params.push(is_non_boq); }
    if (status) { query += ' AND status = ?'; params.push(status); }
    if (search) {
      query += ' AND (item_code LIKE ? OR description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    query += ' ORDER BY item_number ASC';

    const [rows] = await db.execute(query, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/projects/:id/boq/summary
router.get('/:id/boq/summary', verifyToken, async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT
         COUNT(*)                                       AS total_items,
         SUM(CASE WHEN status='Completed'   THEN 1 ELSE 0 END) AS completed,
         SUM(CASE WHEN status='In Progress' THEN 1 ELSE 0 END) AS in_progress,
         SUM(CASE WHEN status='Not Started' THEN 1 ELSE 0 END) AS not_started,
         SUM(CASE WHEN status='Exceeded BOQ' THEN 1 ELSE 0 END) AS exceeded_boq,
         SUM(CASE WHEN is_non_boq=1         THEN 1 ELSE 0 END) AS non_boq_count,
         COALESCE(SUM(planned_amount),0)               AS total_planned_amount,
         COALESCE(SUM(executed_amount),0)              AS total_executed_amount,
         COALESCE(SUM(remaining_amount),0)             AS total_remaining_amount,
         ROUND(COALESCE(AVG(completion_percent),0),2)  AS avg_completion_percent
       FROM v_boq_progress WHERE project_id = ?`,
      [req.params.id]
    );
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/projects/:id/boq — manual entry
router.post('/:id/boq', verifyToken, async (req, res) => {
  try {
    const {
      contract_id, item_code, item_number, description, unit,
      planned_quantity, unit_rate, category, phase, is_non_boq
    } = req.body;

    const boq_id = uuidv4();
    await db.execute(
      `INSERT INTO boq_items
       (boq_id, project_id, contract_id, item_code, item_number, description, unit,
        planned_quantity, unit_rate, category, phase, is_non_boq)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
      [boq_id, req.params.id, contract_id, item_code, item_number||null, description, unit,
       planned_quantity, unit_rate, category||null, phase||null, is_non_boq||0]
    );
    res.status(201).json({ success: true, boq_id });

    // Log data event (after response to not delay)
    try {
      const pQty = parseFloat(planned_quantity) || 0;
      const uRate = parseFloat(unit_rate) || 0;
      await logDataEvent(db, req.params.id, 'manual_boq_entry', 'boq', {
        description: `Added BOQ item ${item_code}: ${description} — ${pQty} ${unit} @ ₹${uRate}`,
        boq_item_code: item_code,
        amount_after: pQty * uRate,
        performed_by: req.user.user_id,
        event_source: 'Manual Entry'
      });
    } catch (e) { /* never break main flow */ }
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, error: 'Item code already exists in this project' });
    }
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/boq/:id/allocations
router.get('/boq/:boqId/allocations', verifyToken, async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT a.*, o.org_name, o.org_type
       FROM boq_allocations a
       JOIN organizations o ON a.organization_id = o.organization_id
       WHERE a.boq_id = ?`,
      [req.params.boqId]
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/boq/:id/allocations
router.post('/boq/:boqId/allocations', verifyToken, async (req, res) => {
  try {
    const { organization_id, allocated_quantity, allocation_percent, allocated_rate, notes } = req.body;
    const allocation_id = uuidv4();
    await db.execute(
      `INSERT INTO boq_allocations
       (allocation_id, boq_id, organization_id, allocated_quantity, allocation_percent, allocated_rate, notes)
       VALUES (?,?,?,?,?,?,?)`,
      [allocation_id, req.params.boqId, organization_id, allocated_quantity,
       allocation_percent||null, allocated_rate||null, notes||null]
    );
    res.status(201).json({ success: true, allocation_id });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/projects/:id/boq/:boqId/measurements
router.get('/:id/boq/:boqId/measurements', verifyToken, async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT m.*, r.ra_number, r.ra_code
       FROM measurements m
       JOIN ra_bills r ON m.ra_bill_id = r.ra_bill_id
       WHERE m.boq_id = ?
       ORDER BY m.ipc_number, m.serial_no`,
      [req.params.boqId]
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST /api/projects/:id/boq/:boqId/quick-update — simplified BOQ progress update
router.post('/:id/boq/:boqId/quick-update', verifyToken, async (req, res) => {
  const conn = await db.getConnection();
  await conn.beginTransaction();
  try {
    const { id: projectId, boqId } = req.params;
    const { executed_quantity } = req.body;

    if (executed_quantity === undefined || executed_quantity === null) {
      conn.release();
      return res.status(400).json({ success: false, error: 'executed_quantity is required' });
    }

    const execQty = parseFloat(executed_quantity);

    // Get the BOQ item to find contract_id and unit_rate
    const [boqRows] = await conn.execute(
      'SELECT boq_id, contract_id, unit_rate, planned_quantity FROM boq_items WHERE boq_id = ? AND project_id = ?',
      [boqId, projectId]
    );
    if (!boqRows.length) {
      conn.release();
      return res.status(404).json({ success: false, error: 'BOQ item not found' });
    }
    const boq = boqRows[0];
    const rate = parseFloat(boq.unit_rate);
    const newAmount = execQty * rate;

    // Check if there's an existing "progress" RA bill for this project (auto-created for quick updates)
    const [existingBills] = await conn.execute(
      `SELECT ra_bill_id FROM ra_bills WHERE project_id = ? AND contract_id = ? AND ra_code = 'PROGRESS-UPDATE' AND stage = 'draft'`,
      [projectId, boq.contract_id]
    );

    let raBillId;
    if (existingBills.length) {
      raBillId = existingBills[0].ra_bill_id;
    } else {
      // Create a new "progress update" RA bill
      raBillId = uuidv4();
      const [maxRa] = await conn.execute(
        'SELECT COALESCE(MAX(ra_number), 0) + 1 AS next_ra FROM ra_bills WHERE project_id = ?',
        [projectId]
      );
      await conn.execute(
        `INSERT INTO ra_bills (ra_bill_id, project_id, contract_id, ra_number, ra_code, stage, prepared_by)
         VALUES (?, ?, ?, ?, 'PROGRESS-UPDATE', 'draft', 'Quick Update')`,
        [raBillId, projectId, boq.contract_id, maxRa[0].next_ra]
      );
    }

    // Check if this BOQ item already has an entry in this RA bill
    const [existingItems] = await conn.execute(
      'SELECT ra_item_id, qty_upto_previous FROM ra_bill_items WHERE ra_bill_id = ? AND boq_id = ?',
      [raBillId, boqId]
    );

    if (existingItems.length) {
      // Update existing entry
      const prev = parseFloat(existingItems[0].qty_upto_previous) || 0;
      await conn.execute(
        `UPDATE ra_bill_items SET 
         qty_upto_date = ?, qty_this_bill = ?, 
         amount_upto_date = ?, amount_this_bill = ?,
         unit_rate = ?,
         qty_diff_from_boq = ?, amount_diff_from_boq = ?
         WHERE ra_item_id = ?`,
        [execQty, execQty - prev, newAmount, (execQty - prev) * rate, rate,
         execQty - parseFloat(boq.planned_quantity), newAmount - (parseFloat(boq.planned_quantity) * rate),
         existingItems[0].ra_item_id]
      );
    } else {
      // Get previous executed quantity from other RA bills
      const [prevRows] = await conn.execute(
        'SELECT COALESCE(MAX(qty_upto_date), 0) AS prev_qty FROM ra_bill_items WHERE boq_id = ? AND ra_bill_id != ?',
        [boqId, raBillId]
      );
      const prevQty = parseFloat(prevRows[0].prev_qty) || 0;

      // Insert new entry
      const raItemId = uuidv4();
      await conn.execute(
        `INSERT INTO ra_bill_items 
         (ra_item_id, ra_bill_id, boq_id, qty_upto_date, qty_upto_previous, qty_this_bill,
          amount_upto_date, amount_upto_previous, amount_this_bill,
          qty_diff_from_boq, amount_diff_from_boq, unit_rate)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [raItemId, raBillId, boqId, execQty, prevQty, execQty - prevQty,
         newAmount, prevQty * rate, (execQty - prevQty) * rate,
         execQty - parseFloat(boq.planned_quantity), newAmount - (parseFloat(boq.planned_quantity) * rate),
         rate]
      );
    }

    // Recalculate RA bill totals
    await conn.execute(
      `UPDATE ra_bills SET
       basic_amount_this_bill = (SELECT COALESCE(SUM(amount_this_bill),0) FROM ra_bill_items WHERE ra_bill_id=?),
       basic_amount_upto_date = (SELECT COALESCE(SUM(amount_upto_date),0) FROM ra_bill_items WHERE ra_bill_id=?)
       WHERE ra_bill_id=?`,
      [raBillId, raBillId, raBillId]
    );

    await conn.commit();
    conn.release();

    // Return updated BOQ progress
    const [progress] = await db.execute(
      'SELECT * FROM v_boq_progress WHERE boq_id = ?', [boqId]
    );
    res.json({ success: true, data: progress[0] });

    // Log data event
    try {
      await logDataEvent(db, projectId, 'boq_updated', 'boq', {
        description: `Quick-update BOQ item: executed qty set to ${execQty}`,
        boq_item_code: boq.item_code || boqId,
        quantity_after: execQty,
        amount_after: newAmount,
        performed_by: req.user.user_id,
        event_source: 'Quick Update'
      });
    } catch (e) { /* never break main flow */ }
  } catch (err) {
    await conn.rollback();
    conn.release();
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
