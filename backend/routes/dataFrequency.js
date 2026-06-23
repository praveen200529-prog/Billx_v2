const express = require('express');
const db = require('../db');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

// Helper: compute "time ago" string
function timeAgo(dateStr) {
  if (!dateStr) return 'Date not recorded';
  const now = new Date();
  const d = new Date(dateStr);
  const diffMs = now - d;
  const diffMin = Math.floor(diffMs / 60000);
  const diffHr = Math.floor(diffMs / 3600000);
  const diffDay = Math.floor(diffMs / 86400000);

  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin} minute${diffMin > 1 ? 's' : ''} ago`;
  if (diffHr < 24) return `${diffHr} hour${diffHr > 1 ? 's' : ''} ago`;
  if (diffDay < 7) return `${diffDay} day${diffDay > 1 ? 's' : ''} ago`;
  return d.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'Asia/Kolkata' });
}

// GET /api/projects/:id/data-frequency
router.get('/:id/data-frequency', verifyToken, async (req, res) => {
  try {
    const projectId = req.params.id;

    // Get events (last 50)
    const [events] = await db.execute(
      `SELECT de.*, u.name AS performed_by_name
       FROM data_events de
       LEFT JOIN users u ON de.performed_by = u.user_id
       WHERE de.project_id = ?
       ORDER BY de.performed_at DESC
       LIMIT 50`,
      [projectId]
    );

    // Get total count
    const [countRows] = await db.execute(
      'SELECT COUNT(*) AS total FROM data_events WHERE project_id = ?',
      [projectId]
    );

    // Build module summary
    const [moduleSummary] = await db.execute(
      `SELECT 
         affected_module,
         COUNT(*) AS count,
         MAX(performed_at) AS last_updated,
         (SELECT de2.event_type FROM data_events de2 
          WHERE de2.project_id = ? AND de2.affected_module = de.affected_module 
          ORDER BY de2.performed_at DESC LIMIT 1) AS last_event
       FROM data_events de
       WHERE de.project_id = ?
       GROUP BY affected_module`,
      [projectId, projectId]
    );

    const moduleSummaryObj = {};
    for (const row of moduleSummary) {
      moduleSummaryObj[row.affected_module] = {
        count: row.count,
        last_updated: row.last_updated,
        last_event: row.last_event,
      };
    }

    // Enrich events with time_ago
    const enrichedEvents = events.map(e => ({
      ...e,
      performed_by_name: e.performed_by_name || 'System',
      time_ago: timeAgo(e.performed_at),
    }));

    const lastEvent = enrichedEvents[0] || null;

    res.json({
      success: true,
      data: {
        project_id: projectId,
        last_updated_at: lastEvent?.performed_at || null,
        last_updated_by: lastEvent?.performed_by_name || 'System',
        last_event_type: lastEvent?.event_type || null,
        last_event_description: lastEvent?.description || null,
        total_events: parseInt(countRows[0].total) || 0,
        events: enrichedEvents,
        module_summary: moduleSummaryObj,
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/projects/:id/data-frequency/:module
router.get('/:id/data-frequency/:module', verifyToken, async (req, res) => {
  try {
    const { id: projectId, module } = req.params;
    const { boq_item_code } = req.query;

    let query = `SELECT de.*, u.name AS performed_by_name
       FROM data_events de
       LEFT JOIN users u ON de.performed_by = u.user_id
       WHERE de.project_id = ? AND de.affected_module = ?`;
    const params = [projectId, module];

    if (boq_item_code) {
      query += ' AND de.boq_item_code = ?';
      params.push(boq_item_code);
    }

    query += ' ORDER BY de.performed_at DESC LIMIT 50';

    const [events] = await db.execute(query, params);

    const enrichedEvents = events.map(e => ({
      ...e,
      performed_by_name: e.performed_by_name || 'System',
      time_ago: timeAgo(e.performed_at),
    }));

    res.json({
      success: true,
      data: {
        project_id: projectId,
        module,
        events: enrichedEvents,
        total_events: enrichedEvents.length,
        last_updated_at: enrichedEvents[0]?.performed_at || null,
        last_updated_by: enrichedEvents[0]?.performed_by_name || 'System',
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
