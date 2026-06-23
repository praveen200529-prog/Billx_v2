const express = require('express');
const PDFDocument = require('pdfkit');
const db = require('../db');
const jwt = require('jsonwebtoken');

const router = express.Router();

// Middleware: accept token from Authorization header OR ?token= query param (for download links)
function flexibleAuth(req, res, next) {
  let token = req.query.token;
  if (!token) {
    const auth = req.headers.authorization;
    if (auth?.startsWith('Bearer ')) token = auth.slice(7);
  }
  if (!token) return res.status(401).json({ success: false, error: 'No token' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET || 'default_fallback_secret');
    next();
  } catch {
    res.status(401).json({ success: false, error: 'Invalid token' });
  }
}

// Helper: Format Indian currency
function inr(val) {
  return '₹' + parseFloat(val || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 });
}

// Helper: Draw a table row
function drawRow(doc, y, cols, isHeader = false) {
  if (isHeader) doc.rect(40, y, 520, 20).fill('#1E293B');
  doc.fillColor(isHeader ? '#F1F5F9' : '#CBD5E1')
    .font(isHeader ? 'Helvetica-Bold' : 'Helvetica').fontSize(8);
  let x = 45;
  cols.forEach(col => {
    doc.text(String(col.text || ''), x, y + 6, { width: col.width, align: col.align || 'left', lineBreak: false });
    x += col.width;
  });
  doc.fillColor('#334155');
}

// ── GET /api/projects/:id/export/pdf?type=dashboard|boq|expenses ────────────
router.get('/:id/export/pdf', flexibleAuth, async (req, res) => {
  const { id } = req.params;
  const type = req.query.type || 'dashboard';

  try {
    const [[project]] = await db.execute(
      `SELECT p.*, o.org_name AS client_name
       FROM projects p
       LEFT JOIN organizations o ON p.client_org_id = o.organization_id
       WHERE p.project_id = ?`, [id]
    );
    if (!project) return res.status(404).json({ success: false, error: 'Project not found' });

    const doc = new PDFDocument({ margin: 40, size: 'A4' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="billx-${type}-${project.project_code}.pdf"`);
    doc.pipe(res);

    // ── HEADER ─────────────────────────────────────────────
    doc.rect(0, 0, 595, 70).fill('#0F172A');
    doc.fillColor('#F1F5F9').font('Helvetica-Bold').fontSize(18).text('BillX V2', 40, 15);
    doc.font('Helvetica').fontSize(10).fillColor('#94A3B8').text('Construction Intelligence Platform', 40, 36);
    doc.fillColor('#F59E0B').font('Helvetica-Bold').fontSize(11)
      .text(project.project_name, 200, 20, { align: 'right', width: 355 });
    doc.fillColor('#94A3B8').font('Helvetica').fontSize(9)
      .text(`${project.project_code} · Generated: ${new Date().toLocaleDateString('en-IN')}`, 200, 36, { align: 'right', width: 355 });
    doc.moveDown(3);

    if (type === 'dashboard') await exportDashboard(doc, project, id);
    else if (type === 'boq') await exportBOQ(doc, project, id);
    else if (type === 'expenses') await exportExpenses(doc, project, id);

    doc.end();
  } catch (err) {
    if (!res.headersSent) res.status(500).json({ success: false, error: err.message });
  }
});

async function exportDashboard(doc, project, id) {
  const [[exp]] = await db.execute(
    'SELECT COALESCE(SUM(amount),0) AS total FROM project_expenses WHERE project_id = ?', [id]
  );
  const totalExp = parseFloat(exp.total || 0);
  const cv = parseFloat(project.contract_value || 0);
  const pb = parseFloat(project.planned_budget || cv);
  const pp = parseFloat(project.planned_profit || 0);
  const budgetUsed = pb > 0 ? ((totalExp / pb) * 100).toFixed(1) : 0;

  doc.fillColor('#F1F5F9').font('Helvetica-Bold').fontSize(14).text('Project Dashboard Summary', { align: 'center' });
  doc.moveDown(0.5);

  const kpis = [
    { label: 'Contract Value', value: inr(cv) },
    { label: 'Planned Budget', value: inr(pb) },
    { label: 'Planned Profit', value: inr(pp) },
    { label: 'Total Expenses', value: inr(totalExp) },
    { label: 'Budget Used', value: `${budgetUsed}%` },
    { label: 'Status', value: project.status || 'ongoing' },
  ];

  let kx = 40, ky = doc.y + 10;
  kpis.forEach((k, i) => {
    doc.rect(kx, ky, 160, 44).fill('#1E293B').stroke('#334155');
    doc.fillColor('#94A3B8').font('Helvetica').fontSize(7).text(k.label.toUpperCase(), kx + 8, ky + 8);
    doc.fillColor('#F1F5F9').font('Helvetica-Bold').fontSize(12).text(k.value, kx + 8, ky + 22);
    kx += 168;
    if ((i + 1) % 3 === 0) { kx = 40; ky += 52; }
  });
  doc.y = ky + 56;

  doc.moveDown(0.5);
  doc.fillColor('#94A3B8').font('Helvetica').fontSize(9);
  doc.text(`Client: ${project.client_name || '—'}`);
  doc.text(`Location: ${project.location || '—'}`);
  doc.text(`Project Manager: ${project.project_manager || '—'}`);
  doc.text(`Start: ${project.start_date || '—'} · End: ${project.end_date || '—'}`);
}

async function exportBOQ(doc, project, id) {
  const [items] = await db.execute(
    'SELECT * FROM v_boq_progress WHERE project_id = ? ORDER BY item_number ASC', [id]
  );
  doc.fillColor('#F1F5F9').font('Helvetica-Bold').fontSize(14).text('BOQ — Bill of Quantities', { align: 'center' });
  doc.moveDown(0.5);

  const cols = [
    { text: 'Item Code', width: 60 }, { text: 'Description', width: 175 },
    { text: 'Unit', width: 35 }, { text: 'Planned Qty', width: 60, align: 'right' },
    { text: 'Rate', width: 65, align: 'right' }, { text: 'Planned Amt', width: 75, align: 'right' },
    { text: 'Done %', width: 50, align: 'right' },
  ];

  let y = doc.y;
  drawRow(doc, y, cols, true); y += 22;
  for (const item of items) {
    if (y > 760) { doc.addPage(); y = 60; }
    drawRow(doc, y, [
      { text: item.item_code, width: 60 },
      { text: (item.description || '').substring(0, 35), width: 175 },
      { text: item.unit, width: 35 },
      { text: parseFloat(item.planned_quantity || 0).toLocaleString('en-IN'), width: 60, align: 'right' },
      { text: inr(item.unit_rate), width: 65, align: 'right' },
      { text: inr(item.planned_amount), width: 75, align: 'right' },
      { text: `${parseFloat(item.completion_percent || 0).toFixed(0)}%`, width: 50, align: 'right' },
    ]);
    y += 20;
  }
  const total = items.reduce((s, i) => s + parseFloat(i.planned_amount || 0), 0);
  doc.y = y + 4;
  doc.fillColor('#F59E0B').font('Helvetica-Bold').fontSize(10).text(`Total BOQ Value: ${inr(total)}`, { align: 'right' });
}

async function exportExpenses(doc, project, id) {
  const [expenses] = await db.execute(
    'SELECT * FROM project_expenses WHERE project_id = ? ORDER BY expense_date DESC LIMIT 100', [id]
  );
  doc.fillColor('#F1F5F9').font('Helvetica-Bold').fontSize(14).text('Expenses Report', { align: 'center' });
  doc.moveDown(0.5);

  const cols = [
    { text: 'Date', width: 60 }, { text: 'Type', width: 65 }, { text: 'Category', width: 90 },
    { text: 'Description', width: 165 }, { text: 'Vendor', width: 75 }, { text: 'Amount', width: 65, align: 'right' },
  ];
  let y = doc.y;
  drawRow(doc, y, cols, true); y += 22;
  for (const e of expenses) {
    if (y > 760) { doc.addPage(); y = 60; }
    drawRow(doc, y, [
      { text: String(e.expense_date || '').split('T')[0], width: 60 },
      { text: e.expense_type || '—', width: 65 },
      { text: (e.category || '—').substring(0, 15), width: 90 },
      { text: (e.description || '—').substring(0, 30), width: 165 },
      { text: (e.vendor_name || '—').substring(0, 15), width: 75 },
      { text: inr(e.amount), width: 65, align: 'right' },
    ]);
    y += 20;
  }
  const total = expenses.reduce((s, e) => s + parseFloat(e.amount || 0), 0);
  doc.y = y + 4;
  doc.fillColor('#EF4444').font('Helvetica-Bold').fontSize(10).text(`Total Expenses: ${inr(total)}`, { align: 'right' });
}

module.exports = router;
