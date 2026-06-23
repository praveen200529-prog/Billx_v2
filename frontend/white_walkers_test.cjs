/**
 * ❄️ WHITE WALKERS — Complete End-to-End Test Run ❄️
 * 
 * Tests the full BillX V2 flow:
 * 1. Login
 * 2. Create Project
 * 3. Add BOQ Items (manually via API)
 * 4. Create Budget + Budget Items
 * 5. Add Expenses
 * 6. Create RA Bill with measurements
 * 7. Verify Analytics / Dashboard data
 */

const axios = require('axios');
const API = 'http://localhost:5000/api';
let TOKEN = '';
let PROJECT_ID = '';
let CONTRACT_ID = '';
let BOQ_IDS = {};
let BUDGET_ID = '';

const api = axios.create({ baseURL: API });
api.interceptors.request.use(cfg => {
  if (TOKEN) cfg.headers.Authorization = `Bearer ${TOKEN}`;
  return cfg;
});

function log(emoji, msg, data) {
  console.log(`\n${emoji}  ${msg}`);
  if (data) console.log(JSON.stringify(data, null, 2));
}

function logError(step, err) {
  console.error(`\n❌ FAILED: ${step}`);
  console.error(err.response?.data || err.message);
}

async function run() {
  console.log('\n' + '═'.repeat(60));
  console.log('❄️  WHITE WALKERS — BillX V2 End-to-End Test Run');
  console.log('═'.repeat(60));

  // ════════════════════════════════════════════════════
  // STEP 1: LOGIN
  // ════════════════════════════════════════════════════
  try {
    log('🔑', 'STEP 1: Logging in as admin@billx.com...');
    const loginRes = await api.post('/auth/login', {
      email: 'admin@billx.com',
      password: 'password'
    });
    TOKEN = loginRes.data.token;
    log('✅', 'Login successful!', {
      user: loginRes.data.user.name,
      role: loginRes.data.user.role,
      org: loginRes.data.user.org_name,
    });
  } catch (e) { logError('Login', e); return; }

  // ════════════════════════════════════════════════════
  // STEP 2: CREATE PROJECT "White Walkers"
  // ════════════════════════════════════════════════════
  try {
    log('🏗️', 'STEP 2: Creating project "White Walkers"...');
    const projRes = await api.post('/projects', {
      project_code: 'WW-NK-001',
      project_name: 'White Walkers - Night King Highway Construction',
      project_location: 'Winterfell, North Kingdom',
      client_name: 'Kingdom of the North',
      work_order_number: 'NK/WO/2026/001',
      work_order_date: '2026-06-22',
      contract_value: 50000000,    // ₹5 Crore
      planned_profit: 10000000,    // ₹1 Crore profit
      project_manager: 'Jon Snow',
      start_date: '2026-07-01',
      end_date: '2027-06-30',
      status: 'ongoing',
      description: 'Construction of 4-lane highway from Winterfell to The Wall, including bridges, drainage, and road furniture.',
      contractor_id: '00000000-0000-0000-0000-000000000001',
      subcontractor_ids: ['00000000-0000-0000-0000-000000000003']
    });
    PROJECT_ID = projRes.data.project_id;
    log('✅', 'Project created!', {
      project_id: PROJECT_ID,
      planned_budget: projRes.data.planned_budget
    });
  } catch (e) { logError('Create Project', e); return; }

  // ════════════════════════════════════════════════════
  // STEP 2b: GET CONTRACT ID
  // ════════════════════════════════════════════════════
  try {
    log('📋', 'STEP 2b: Fetching project contracts...');
    const projDetail = await api.get(`/projects/${PROJECT_ID}`);
    const contracts = projDetail.data.data.contracts || [];
    const mainContract = contracts.find(c => c.contract_type === 'main');
    CONTRACT_ID = mainContract?.contract_id;
    log('✅', 'Contracts fetched!', contracts.map(c => ({
      contract_id: c.contract_id,
      type: c.contract_type,
      org: c.org_name,
      value: c.contract_value
    })));
  } catch (e) { logError('Get Contracts', e); return; }

  if (!CONTRACT_ID) {
    log('⚠️', 'No main contract found. Creating one...');
    return;
  }

  // ════════════════════════════════════════════════════
  // STEP 3: ADD BOQ ITEMS
  // ════════════════════════════════════════════════════
  const boqItems = [
    { item_code: 'EW-001', item_number: 1, description: 'Earthwork excavation in all types of soil', unit: 'CUM', planned_quantity: 25000, unit_rate: 185 },
    { item_code: 'GSB-001', item_number: 2, description: 'Granular Sub Base (GSB) with graded aggregate', unit: 'CUM', planned_quantity: 8000, unit_rate: 950 },
    { item_code: 'WMM-001', item_number: 3, description: 'Wet Mix Macadam (WMM) base course', unit: 'CUM', planned_quantity: 5500, unit_rate: 1200 },
    { item_code: 'DBM-001', item_number: 4, description: 'Dense Bituminous Macadam (DBM) 80mm thick', unit: 'SQM', planned_quantity: 20000, unit_rate: 680 },
    { item_code: 'BC-001', item_number: 5, description: 'Bituminous Concrete (BC) wearing course 40mm', unit: 'SQM', planned_quantity: 20000, unit_rate: 450 },
  ];

  try {
    log('📦', 'STEP 3: Adding 5 BOQ items...');
    for (const item of boqItems) {
      const res = await api.post(`/projects/${PROJECT_ID}/boq`, {
        ...item,
        contract_id: CONTRACT_ID,
        category: item.item_code.startsWith('EW') ? 'Earthwork' :
                  item.item_code.startsWith('GSB') ? 'Sub Base' :
                  item.item_code.startsWith('WMM') ? 'Base Course' : 'Bituminous'
      });
      BOQ_IDS[item.item_code] = res.data.boq_id;
      console.log(`   ✓ ${item.item_code}: ${item.description.substring(0, 50)}... → ₹${(item.planned_quantity * item.unit_rate).toLocaleString('en-IN')}`);
    }
    log('✅', 'All BOQ items added!', {
      total_items: boqItems.length,
      total_planned_value: `₹${boqItems.reduce((s, i) => s + i.planned_quantity * i.unit_rate, 0).toLocaleString('en-IN')}`
    });
  } catch (e) { logError('Add BOQ Items', e); }

  // ════════════════════════════════════════════════════
  // STEP 4: CREATE BUDGET + ITEMS
  // ════════════════════════════════════════════════════
  try {
    log('💰', 'STEP 4: Creating project budget...');
    const budgetRes = await api.post(`/projects/${PROJECT_ID}/budget`, {
      department: 'Construction',
      supervisor_name: 'Tyrion Lannister',
      currency: 'INR'
    });
    BUDGET_ID = budgetRes.data.budget_id;
    log('✅', 'Budget created!', { budget_id: BUDGET_ID });

    // Add budget items
    const budgetItems = [
      { wbs_code: 'WBS-EW', task_name: 'Earthwork & Excavation', category: 'Earthwork', planned_hours: 500, labor_rate: 300, planned_material_units: 25000, material_rate: 50, equipment_cost: 500000, misc_cost: 50000 },
      { wbs_code: 'WBS-GSB', task_name: 'Granular Sub Base Layer', category: 'Sub Base', planned_hours: 300, labor_rate: 350, planned_material_units: 8000, material_rate: 400, equipment_cost: 300000, misc_cost: 30000 },
      { wbs_code: 'WBS-BIT', task_name: 'Bituminous Layers (DBM + BC)', category: 'Bituminous', planned_hours: 400, labor_rate: 400, planned_material_units: 40000, material_rate: 200, equipment_cost: 800000, misc_cost: 100000 },
    ];

    for (const item of budgetItems) {
      await api.post(`/projects/${PROJECT_ID}/budget/items`, item);
      console.log(`   ✓ Budget: ${item.task_name}`);
    }
    log('✅', 'Budget items added!');
  } catch (e) { logError('Create Budget', e); }

  // ════════════════════════════════════════════════════
  // STEP 5: ADD EXPENSES (5M category breakdown)
  // ════════════════════════════════════════════════════
  const expenses = [
    // Material expenses
    { expense_type: 'material', category: 'Sand & Aggregate', amount: 1200000, expense_date: '2026-07-15', vendor_name: 'Winterfell Quarries', description: 'GSB aggregate supply - 2000 CUM', quantity: 2000 },
    { expense_type: 'material', category: 'Bitumen', amount: 850000, expense_date: '2026-08-01', vendor_name: 'IOCL Depot', description: 'VG-30 Bitumen bulk purchase', quantity: 50 },
    { expense_type: 'material', category: 'Cement & Steel', amount: 450000, expense_date: '2026-08-10', vendor_name: 'Castle Black Cement Co', description: 'OPC 53 grade cement for drain works' },
    // Manpower expenses
    { expense_type: 'manpower', category: 'Labour', amount: 600000, expense_date: '2026-07-31', vendor_name: "Night's Watch Labour", description: 'Monthly labour wages - July' },
    { expense_type: 'manpower', category: 'Supervisor', amount: 180000, expense_date: '2026-07-31', description: 'Supervisor salary - July' },
    // Machinery expenses
    { expense_type: 'machinery', category: 'JCB Rental', amount: 320000, expense_date: '2026-07-20', vendor_name: 'Brandon Equipment', description: 'JCB 3DX rental - 40 days', quantity: 40 },
    { expense_type: 'machinery', category: 'Roller', amount: 280000, expense_date: '2026-08-05', vendor_name: 'Brandon Equipment', description: 'Vibratory roller rental - 35 days', quantity: 35 },
    // Movement/Transport expenses
    { expense_type: 'movement', category: 'Transport', amount: 350000, expense_date: '2026-07-25', vendor_name: 'Kings Road Logistics', description: 'Material transport from quarry to site' },
    // Misc expenses
    { expense_type: 'misc', category: 'Site Setup', amount: 150000, expense_date: '2026-07-05', description: 'Temporary site office setup & signage' },
    { expense_type: 'misc', category: 'Testing', amount: 75000, expense_date: '2026-08-15', vendor_name: 'Maester Lab Services', description: 'Soil testing and quality control' },
  ];

  try {
    log('💸', 'STEP 5: Recording 10 expenses across 5M categories...');
    let totalExpenses = 0;
    for (const exp of expenses) {
      const res = await api.post(`/projects/${PROJECT_ID}/expenses`, {
        ...exp,
        boq_id: exp.expense_type === 'material' && BOQ_IDS['EW-001'] ? BOQ_IDS['EW-001'] : null
      });
      totalExpenses += exp.amount;
      const warning = res.data.budget_exceeded ? ' ⚠️ BUDGET WARNING' : '';
      console.log(`   ✓ [${exp.expense_type}] ${exp.category}: ₹${exp.amount.toLocaleString('en-IN')}${warning}`);
    }
    log('✅', 'All expenses recorded!', {
      total_expenses: `₹${totalExpenses.toLocaleString('en-IN')}`,
      expense_count: expenses.length,
      breakdown: {
        material: `₹${expenses.filter(e => e.expense_type === 'material').reduce((s, e) => s + e.amount, 0).toLocaleString('en-IN')}`,
        manpower: `₹${expenses.filter(e => e.expense_type === 'manpower').reduce((s, e) => s + e.amount, 0).toLocaleString('en-IN')}`,
        machinery: `₹${expenses.filter(e => e.expense_type === 'machinery').reduce((s, e) => s + e.amount, 0).toLocaleString('en-IN')}`,
        movement: `₹${expenses.filter(e => e.expense_type === 'movement').reduce((s, e) => s + e.amount, 0).toLocaleString('en-IN')}`,
        misc: `₹${expenses.filter(e => e.expense_type === 'misc').reduce((s, e) => s + e.amount, 0).toLocaleString('en-IN')}`,
      }
    });
  } catch (e) { logError('Add Expenses', e); }

  // ════════════════════════════════════════════════════
  // STEP 6: CREATE RA BILL #1
  // ════════════════════════════════════════════════════
  try {
    log('📄', 'STEP 6: Creating RA Bill #1...');
    
    // Build RA bill items — claim partial execution
    const raItems = [
      { boq_id: BOQ_IDS['EW-001'], qty_upto_date: 12000, qty_upto_previous: 0, qty_this_bill: 12000 },
      { boq_id: BOQ_IDS['GSB-001'], qty_upto_date: 3500, qty_upto_previous: 0, qty_this_bill: 3500 },
      { boq_id: BOQ_IDS['WMM-001'], qty_upto_date: 2000, qty_upto_previous: 0, qty_this_bill: 2000 },
      { boq_id: BOQ_IDS['DBM-001'], qty_upto_date: 8000, qty_upto_previous: 0, qty_this_bill: 8000 },
      { boq_id: BOQ_IDS['BC-001'], qty_upto_date: 5000, qty_upto_previous: 0, qty_this_bill: 5000 },
    ].filter(i => i.boq_id);

    const raRes = await api.post(`/projects/${PROJECT_ID}/ra-bills`, {
      contract_id: CONTRACT_ID,
      ra_number: 1,
      bill_period_from: '2026-07-01',
      bill_period_to: '2026-08-31',
      prepared_by: 'Samwell Tarly',
      submitted_to: 'Sansa Stark',
      items: raItems
    });
    
    const RA_BILL_ID = raRes.data.ra_bill_id;
    log('✅', 'RA Bill #1 created!', {
      ra_bill_id: RA_BILL_ID,
      basic_amount: raRes.data.basic_amount_this_bill,
      gross_amount: raRes.data.gross_amount,
      net_payable: raRes.data.net_payable
    });

    // Update RA bill stage to submitted
    try {
      await api.put(`/projects/${PROJECT_ID}/ra-bills/${RA_BILL_ID}`, {
        stage: 'submitted',
        submitted_date: '2026-09-01'
      });
      console.log('   ✓ RA Bill stage updated to "submitted"');
    } catch (e) {
      console.log('   ⚠️ Could not update RA bill stage:', e.response?.data?.error || e.message);
    }
  } catch (e) { logError('Create RA Bill', e); }

  // ════════════════════════════════════════════════════
  // STEP 7: VERIFY — Fetch Dashboard & Analytics Data
  // ════════════════════════════════════════════════════
  try {
    log('📊', 'STEP 7: Fetching project dashboard & analytics...');
    
    // Project detail
    const proj = await api.get(`/projects/${PROJECT_ID}`);
    const p = proj.data.data;
    log('📋', 'PROJECT SUMMARY:', {
      name: p.project_name,
      code: p.project_code || 'WW-NK-001',
      contract_value: `₹${parseFloat(p.contract_value).toLocaleString('en-IN')}`,
      planned_budget: `₹${parseFloat(p.planned_budget).toLocaleString('en-IN')}`,
      planned_profit: `₹${parseFloat(p.planned_profit).toLocaleString('en-IN')}`,
      total_received: `₹${parseFloat(p.total_received).toLocaleString('en-IN')}`,
      total_expenses: `₹${parseFloat(p.total_expenses).toLocaleString('en-IN')}`,
      budget_used_percent: `${p.budget_used_percent}%`,
      budget_status: p.budget_status,
      current_profit: `₹${parseFloat(p.current_profit).toLocaleString('en-IN')}`,
    });

    // BOQ progress
    const boq = await api.get(`/projects/${PROJECT_ID}/boq`);
    log('📦', 'BOQ PROGRESS:', boq.data.data.map(b => ({
      item: b.item_code,
      planned: `${b.planned_quantity} ${b.unit}`,
      executed: `${b.executed_quantity} ${b.unit}`,
      completion: `${b.completion_percent}%`,
      status: b.status,
    })));

    // BOQ Summary
    const boqSummary = await api.get(`/projects/${PROJECT_ID}/boq/summary`);
    log('📊', 'BOQ SUMMARY:', boqSummary.data.data);

    // Expenses
    const exp = await api.get(`/projects/${PROJECT_ID}/expenses`);
    log('💸', 'EXPENSES:', {
      total_records: exp.data.data.length,
      total_amount: `₹${exp.data.data.reduce((s, e) => s + parseFloat(e.amount), 0).toLocaleString('en-IN')}`
    });

    // RA Bills
    const ra = await api.get(`/projects/${PROJECT_ID}/ra-bills`);
    log('📄', 'RA BILLS:', ra.data.data.map(r => ({
      ra_number: r.ra_number,
      basic_amount: `₹${parseFloat(r.basic_amount_this_bill || 0).toLocaleString('en-IN')}`,
      gross: `₹${parseFloat(r.gross_amount || 0).toLocaleString('en-IN')}`,
      net_payable: `₹${parseFloat(r.net_payable || 0).toLocaleString('en-IN')}`,
      stage: r.stage,
    })));

    // Budget
    const budget = await api.get(`/projects/${PROJECT_ID}/budget`);
    log('💰', 'BUDGET:', budget.data.data ? {
      status: budget.data.data.status,
      total_budgeted: `₹${parseFloat(budget.data.data.total_budgeted || 0).toLocaleString('en-IN')}`,
      total_actual: `₹${parseFloat(budget.data.data.total_actual || 0).toLocaleString('en-IN')}`,
      total_variance: `₹${parseFloat(budget.data.data.total_variance || 0).toLocaleString('en-IN')}`,
    } : 'No budget data');

    // Profit analysis
    const profit = await api.get(`/projects/${PROJECT_ID}/profit-analysis`);
    log('📈', 'PROFIT ANALYSIS:', profit.data.data);

    // Budget overrun
    const overrun = await api.get(`/projects/${PROJECT_ID}/budget-overrun`);
    log('⚠️', 'BUDGET OVERRUN:', overrun.data.data);

  } catch (e) { logError('Analytics', e); }

  // ════════════════════════════════════════════════════
  // FINAL SUMMARY
  // ════════════════════════════════════════════════════
  console.log('\n' + '═'.repeat(60));
  console.log('❄️  WHITE WALKERS TEST RUN — COMPLETE');
  console.log('═'.repeat(60));
  console.log(`\n📌 Project ID: ${PROJECT_ID}`);
  console.log(`📌 View in browser: http://localhost:5173/projects/${PROJECT_ID}`);
  console.log(`📌 Analytics: http://localhost:5173/projects/${PROJECT_ID}/analytics`);
  console.log(`📌 BOQ: http://localhost:5173/projects/${PROJECT_ID}/boq`);
  console.log(`📌 Expenses: http://localhost:5173/projects/${PROJECT_ID}/expenses`);
  console.log(`📌 RA Bills: http://localhost:5173/projects/${PROJECT_ID}/ra-bills`);
  console.log(`📌 Budget: http://localhost:5173/projects/${PROJECT_ID}/budget`);
}

run().catch(e => console.error('FATAL:', e));
