import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { fmt, fmtFull } from '../components/KPICard';
import KPICard from '../components/KPICard';
import ProgressDonut from '../components/ProgressDonut';
import BOQTable from '../components/BOQTable';
import SandwichView from '../components/SandwichView';
import SmartAlerts from '../components/SmartAlerts';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, Cell
} from 'recharts';
import {
  FileText, TrendingUp, Wallet, DollarSign, AlertCircle,
  BarChart3, ListChecks, Upload, ChevronRight, Shield, Percent,
  Building2, Calendar, Hash, TrendingDown, FileSpreadsheet, CreditCard, X, ClipboardList, Download,
  Check, MoreVertical, Edit2
} from 'lucide-react';
import AnimatedCounter from '../components/AnimatedCounter';
import DataFreshnessIndicator, { formatIST, getFreshnessColor, EVENT_LABELS } from '../components/DataFreshnessIndicator';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: '#12121A', border: '1px solid #1E1E2E',
      borderRadius: 8, padding: '10px 14px', fontSize: 12
    }}>
      <div style={{ color: '#94A3B8', marginBottom: 6, fontWeight: 600 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color, marginBottom: 3 }}>
          {p.name}: {fmtFull(p.value)}
        </div>
      ))}
    </div>
  );
};

export default function ProjectDashboard() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [budgetData, setBudgetData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [paymentModal, setPaymentModal] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentSaving, setPaymentSaving] = useState(false);
  const [freqData, setFreqData] = useState(null);

  const handleRecordPayment = async () => {
    if (!paymentModal || !paymentAmount) return;
    setPaymentSaving(true);
    try {
      await api.put(`/ra-bills/${paymentModal.ra_bill_id}/payment`, {
        payment_received: parseFloat(paymentAmount),
        payment_date: paymentDate
      });
      // Refresh dashboard data
      const [dashboardRes, budgetRes] = await Promise.all([
        api.get(`/projects/${id}/dashboard`),
        api.get(`/projects/${id}/budget`)
      ]);
      setData(dashboardRes.data.data);
      setBudgetData(budgetRes.data.data);
      setPaymentModal(null);
      setPaymentAmount('');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to record payment');
    } finally {
      setPaymentSaving(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get(`/projects/${id}/dashboard`),
      api.get(`/projects/${id}/budget`),
      api.get(`/projects/${id}/data-frequency`).catch(() => ({ data: { data: null } }))
    ])
      .then(([dashboardRes, budgetRes, freqRes]) => {
        setData(dashboardRes.data.data);
        setBudgetData(budgetRes.data.data);
        setFreqData(freqRes.data.data);
      })
      .catch(e => setError(e.response?.data?.error || 'Failed to load project'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div className="skeleton-card skeleton-block" style={{ height: 200, borderRadius: 'var(--radius-lg)' }}></div>
      <div className="kpi-grid kpi-grid-4">
        {[1,2,3,4].map(i => <div key={i} className="skeleton-card skeleton-block" style={{ height: 120 }}></div>)}
      </div>
      <div className="skeleton-card skeleton-block" style={{ height: 300, borderRadius: 'var(--radius-lg)' }}></div>
    </div>
  );

  if (error) return (
    <div className="empty-state">
      <AlertCircle size={48} color="var(--red)" />
      <h3>Error Loading Project</h3>
      <p>{error}</p>
    </div>
  );

  const handleDeleteProject = async () => {
    if (!window.confirm('Are you sure you want to delete this project and ALL its data (BOQs, Expenses, RA Bills, etc.)? This action cannot be undone.')) return;
    try {
      await api.delete(`/projects/${id}`);
      navigate('/dashboard');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to delete project');
    }
  };

  if (!data) return null;

  const { project, planning, execution, billing, variance, ra_progression, top_boq_items, sandwich } = data;

  // RA progression chart data
  const chartData = ra_progression.map(r => ({
    name: r.ra_code || `RA-${r.ra}`,
    'Cumulative Basic': parseFloat(r.cumulative_basic) || 0,
    'Net Payable':       parseFloat(r.net_payable)      || 0,
    'Received':          parseFloat(r.received)          || 0,
  }));

  return (
    <div className="fade-in">
      {/* ── Section A: Detail Header & Tab Navigation ─────────────────────────────── */}
      <div className="zoho-detail-header stagger-1">
        <div className="zoho-header-top">
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <span className="mono" style={{ fontSize: 12, color: 'var(--amber)', background: 'var(--amber-glow)', padding: '4px 8px', borderRadius: 4 }}>
                {project.project_code}
              </span>
              <div className="status-stepper" style={{ marginLeft: 16 }}>
                <div className={`step-item ${project.status === 'planned' || project.status === 'ongoing' || project.status === 'completed' ? 'completed' : ''}`}>
                  <div className="step-dot"><Check size={10} /></div>
                  Planned
                </div>
                <div className={`step-line ${project.status === 'ongoing' || project.status === 'completed' ? 'completed' : ''}`}></div>
                <div className={`step-item ${project.status === 'ongoing' ? 'active' : project.status === 'completed' ? 'completed' : ''}`}>
                  <div className="step-dot">{project.status === 'completed' ? <Check size={10} /> : '2'}</div>
                  Ongoing
                </div>
                <div className={`step-line ${project.status === 'completed' ? 'completed' : ''}`}></div>
                <div className={`step-item ${project.status === 'completed' ? 'completed' : ''}`}>
                  <div className="step-dot">{project.status === 'completed' ? <Check size={10} /> : '3'}</div>
                  Completed
                </div>
              </div>
            </div>
            
            <div className="hero-project-name" style={{ fontSize: 24, marginBottom: 8 }}>{project.project_name}</div>
            
            <div className="hero-meta" style={{ display: 'flex', gap: 16, color: 'var(--text-muted)' }}>
              {project.client_name && (
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Building2 size={14} /> {project.client_name}</span>
              )}
              {project.work_order_number && (
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Hash size={14} /> {project.work_order_number}</span>
              )}
              {execution.bill_period_from && (
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Calendar size={14} /> {execution.bill_period_from} to {execution.bill_period_to}
                </span>
              )}
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <div style={{ textAlign: 'right', marginRight: 16 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2, textTransform: 'uppercase', letterSpacing: 1 }}>Latest RA Bill</div>
              <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--amber)', lineHeight: 1 }}>RA-{String(execution.latest_ra_number || 0).padStart(2,'0')}</div>
            </div>
            <a
              href={`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'}/projects/${id}/export/pdf?type=dashboard&token=${localStorage.getItem('billx_token')}`}
              download
              className="btn btn-ghost"
            >
              <Download size={14} /> Export PDF
            </a>
            <button className="btn btn-primary" onClick={() => navigate(`/projects/${id}/edit`)}>
              <Edit2 size={14} /> Edit Project
            </button>
            <button className="btn btn-ghost" style={{ padding: 8 }}><MoreVertical size={16} /></button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div style={{ borderTop: '1px solid var(--border-dark)', paddingTop: 16, marginTop: 8 }}>
          <div className="tab-navigation">
            <Link to={`/projects/${id}`} className="tab-pill active"><BarChart3 size={14} /> Dashboard</Link>
            <Link to={`/projects/${id}/budget`} className="tab-pill"><FileSpreadsheet size={14} /> Budget</Link>
            <Link to={`/projects/${id}/boq`} className="tab-pill"><ListChecks size={14} /> BOQ</Link>
            <Link to={`/projects/${id}/ra-bills`} className="tab-pill"><FileText size={14} /> RA Bills</Link>
            <Link to={`/projects/${id}/expenses`} className="tab-pill"><TrendingDown size={14} /> Expenses</Link>
            <Link to={`/projects/${id}/investors`} className="tab-pill"><DollarSign size={14} /> Investors</Link>
            <Link to={`/projects/${id}/daily-log`} className="tab-pill"><ClipboardList size={14} /> Daily Log</Link>
          </div>
        </div>
      </div>

      {/* Data Status Banner */}
      {freqData && freqData.last_updated_at && (
        <div className="data-status-banner stagger-2">
          <div className="data-status-left">
            <div className="freshness-dot" style={{ background: getFreshnessColor(freqData.last_updated_at) }} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 12, color: 'var(--text-primary)', fontWeight: 500 }}>
                Last updated: {formatIST(freqData.last_updated_at)} · {EVENT_LABELS[freqData.last_event_type] || 'Update'} by {freqData.last_updated_by || 'System'}
              </div>
              {freqData.last_event_description && (
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1 }}>{freqData.last_event_description}</div>
              )}
            </div>
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', flexShrink: 0 }}>
            {freqData.total_events} event{freqData.total_events !== 1 ? 's' : ''} recorded
          </div>
        </div>
      )}

      {/* Metric Cards (Animated) */}
      <div className="kpi-grid kpi-grid-4 mb-24">
        <div className="kpi-card green stagger-2">
          <div className="kpi-icon green" style={{ width: 32, height: 32, marginBottom: 8 }}><Wallet size={16} /></div>
          <div className="kpi-label">Contract Value</div>
          <div className="kpi-value green"><AnimatedCounter value={project.contract_value} isCurrency={true} /></div>
          {freqData?.last_updated_at && <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>as of {formatIST(freqData.last_updated_at).split(',')[0]}</div>}
        </div>
        <div className="kpi-card amber stagger-3">
          <div className="kpi-icon amber" style={{ width: 32, height: 32, marginBottom: 8 }}><TrendingUp size={16} /></div>
          <div className="kpi-label">Executed Amount</div>
          <div className="kpi-value amber"><AnimatedCounter value={execution.amount_upto_date} isCurrency={true} /></div>
          {freqData?.module_summary?.ra_bill?.last_updated && <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>as of {formatIST(freqData.module_summary.ra_bill.last_updated).split(',')[0]}</div>}
        </div>
        <div className="kpi-card purple stagger-4">
          <div className="kpi-icon purple" style={{ width: 32, height: 32, marginBottom: 8 }}><DollarSign size={16} /></div>
          <div className="kpi-label">Payment Received</div>
          <div className="kpi-value purple"><AnimatedCounter value={billing.payment_received} isCurrency={true} /></div>
          {freqData?.module_summary?.payments?.last_updated && <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>as of {formatIST(freqData.module_summary.payments.last_updated).split(',')[0]}</div>}
        </div>
        <div className="kpi-card red stagger-5">
          <div className="kpi-icon red" style={{ width: 32, height: 32, marginBottom: 8 }}><AlertCircle size={16} /></div>
          <div className="kpi-label">Pending Payment</div>
          <div className="kpi-value red"><AnimatedCounter value={billing.pending_payment} isCurrency={true} /></div>
          {freqData?.module_summary?.payments?.last_updated && <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4 }}>as of {formatIST(freqData.module_summary.payments.last_updated).split(',')[0]}</div>}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24, marginBottom: 16 }}>
        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* ── Smart Alerts ──────────────────────────────────────── */}
          <SmartAlerts data={data} budgetData={budgetData} />

          {/* ── Payment Tracker ───────────────────────────────────── */}
          {ra_progression && ra_progression.some(r => parseFloat(r.pending) > 0) && (
            <div className="section-card" style={{ marginBottom: 0 }}>
              <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <CreditCard size={16} color="var(--amber)" /> Payment Tracker
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
                {ra_progression.filter(r => parseFloat(r.pending) > 0).map(r => (
                  <div key={r.ra} style={{
                    padding: 14, borderRadius: 10,
                    background: 'var(--surface-dark)', border: '1px solid var(--border-dark)',
                    display: 'flex', flexDirection: 'column', gap: 8
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="mono" style={{ color: 'var(--amber)', fontWeight: 700, fontSize: 14 }}>
                        {r.ra_code || `RA-${String(r.ra).padStart(2, '0')}`}
                      </span>
                      <span className={`badge ${r.stage === 'certified' ? 'badge-purple' : r.stage === 'partially_paid' ? 'badge-amber' : 'badge-muted'}`}>
                        {r.stage}
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                      <span style={{ color: 'var(--text-muted)' }}>Net Payable</span>
                      <span className="mono">{fmtFull(r.net_payable)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                      <span style={{ color: 'var(--text-muted)' }}>Received</span>
                      <span className="mono" style={{ color: 'var(--green)' }}>{fmtFull(r.received)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600 }}>
                      <span style={{ color: 'var(--red)' }}>Pending</span>
                      <span className="mono" style={{ color: 'var(--red)' }}>{fmtFull(r.pending)}</span>
                    </div>
                    <button
                      className="btn btn-primary btn-sm"
                      style={{ marginTop: 4, justifyContent: 'center' }}
                      onClick={() => {
                        setPaymentModal(r);
                        setPaymentAmount(String(parseFloat(r.pending)));
                      }}
                    >
                      <CreditCard size={12} /> Record Payment
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Recent Activity Timeline */}
        <div className="section-card" style={{ marginBottom: 0 }}>
          <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
            <ClipboardList size={16} color="var(--amber)" /> Recent Activity
          </div>
          <div className="timeline-container">
            {ra_progression && ra_progression.slice(-3).reverse().map((r, i) => (
              <div key={i} className="timeline-item">
                <div className="timeline-dot"></div>
                <div className="timeline-content">
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>
                    {r.ra_code || `RA-${String(r.ra).padStart(2, '0')}`} Submitted
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 8 }}>
                    Billed for {fmt(r.net_payable)}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                    Just Now
                  </div>
                </div>
              </div>
            ))}
            <div className="timeline-item">
              <div className="timeline-dot" style={{ borderColor: 'var(--blue)' }}></div>
              <div className="timeline-content">
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>
                  Project Initialized
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 8 }}>
                  Budget structure planned and verified.
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                  System Setup
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {paymentModal && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 1000,
          background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }} onClick={() => setPaymentModal(null)}>
          <div style={{
            background: 'var(--surface)', border: '1px solid var(--border-dark)',
            borderRadius: 12, padding: 24, width: 400, maxWidth: '90vw'
          }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
              <div style={{ fontWeight: 600, fontSize: 16 }}>
                Record Payment — {paymentModal.ra_code || `RA-${paymentModal.ra}`}
              </div>
              <button onClick={() => setPaymentModal(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={18} />
              </button>
            </div>
            <div style={{ marginBottom: 12, fontSize: 13, color: 'var(--text-muted)' }}>
              Pending: <span style={{ color: 'var(--red)', fontWeight: 600 }}>{fmtFull(paymentModal.pending)}</span>
            </div>
            <div className="form-group">
              <label className="form-label">Payment Amount (₹)</label>
              <input type="number" className="form-input" value={paymentAmount}
                onChange={e => setPaymentAmount(e.target.value)}
                placeholder="Enter amount received" autoFocus />
            </div>
            <div className="form-group">
              <label className="form-label">Payment Date</label>
              <input type="date" className="form-input" value={paymentDate}
                onChange={e => setPaymentDate(e.target.value)} />
            </div>
            <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}
              onClick={handleRecordPayment} disabled={paymentSaving || !paymentAmount}>
              {paymentSaving ? 'Saving...' : 'Confirm Payment'}
            </button>
          </div>
        </div>
      )}

      {/* ── Budget Health Section ─────────────────────────────── */}
      {data.budget_health && data.budget_health.planned_budget > 0 && (
        <div className="section-card" style={{ marginBottom: 16 }}>
          <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <Wallet size={16} color="var(--green)" /> Budget Health
            <span className={`status-badge ${data.budget_health.budget_status}`} style={{ marginLeft: 8 }}>
              {data.budget_health.budget_status === 'green' ? 'Healthy' :
               data.budget_health.budget_status === 'orange' ? 'Caution' : 'Critical'}
            </span>
          </div>

          <div className="kpi-grid kpi-grid-4" style={{ marginBottom: 16 }}>
            <div className="kpi-card blue">
              <div className="kpi-icon blue"><Wallet /></div>
              <div className="kpi-label">Planned Budget</div>
              <div className="kpi-value blue">{fmt(data.budget_health.planned_budget)}</div>
              <div className="kpi-sub">{fmtFull(data.budget_health.planned_budget)}</div>
            </div>
            <div className="kpi-card red">
              <div className="kpi-icon red"><TrendingDown /></div>
              <div className="kpi-label">Total Expenses</div>
              <div className="kpi-value red">{fmt(data.budget_health.total_expenses)}</div>
              <div className="kpi-sub">{data.budget_health.budget_used_percent}% of budget</div>
            </div>
            <div className={`kpi-card ${data.budget_health.budget_status === 'red' ? 'red' : 'green'}`}>
              <div className={`kpi-icon ${data.budget_health.budget_status === 'red' ? 'red' : 'green'}`}><DollarSign /></div>
              <div className="kpi-label">Budget Remaining</div>
              <div className={`kpi-value ${data.budget_health.budget_status === 'red' ? 'red' : 'green'}`}>
                {fmt(data.budget_health.planned_budget - data.budget_health.total_expenses)}
              </div>
              <div className="kpi-sub">{(100 - data.budget_health.budget_used_percent).toFixed(1)}% left</div>
            </div>
            <div className={`kpi-card ${data.budget_health.current_profit >= data.budget_health.planned_profit ? 'green' : 'red'}`}>
              <div className={`kpi-icon ${data.budget_health.current_profit >= data.budget_health.planned_profit ? 'green' : 'red'}`}><TrendingUp /></div>
              <div className="kpi-label">Current Profit</div>
              <div className={`kpi-value ${data.budget_health.current_profit >= data.budget_health.planned_profit ? 'green' : 'red'}`}>
                {fmt(data.budget_health.current_profit)}
              </div>
              <div className="kpi-sub">
                {data.budget_health.current_profit >= data.budget_health.planned_profit ? 'On Track' : 'Below Target'}
              </div>
            </div>
          </div>

          {/* Budget Progress Bar */}
          <div className="budget-progress-bar">
            <div className="progress-labels">
              <span>0%</span>
              <span>Budget Consumed: {data.budget_health.budget_used_percent}%</span>
              <span>100%</span>
            </div>
            <div className="progress-track">
              <div
                className={`progress-fill ${data.budget_health.budget_status}`}
                style={{ width: `${Math.min(data.budget_health.budget_used_percent, 100)}%` }}
              />
            </div>
            <div className="progress-markers">
              <span className="marker green">Safe (&lt;70%)</span>
              <span className="marker orange">Caution (70-90%)</span>
              <span className="marker red">Danger (&gt;90%)</span>
            </div>
          </div>
        </div>
      )}
      <div className="section-card" style={{ marginBottom: 16, padding: '16px 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
            <FileSpreadsheet size={16} color="var(--blue)" /> Project Budget Overview
          </div>
          <Link to={`/projects/${id}/budget`} className="btn btn-ghost btn-sm">
            View Budget <ChevronRight size={14} />
          </Link>
        </div>
        
        {!budgetData ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 16, background: 'var(--surface-dark)', borderRadius: 8 }}>
            <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>No budget envelope set up yet. Plan your costs before tracking expenses.</div>
            <button className="btn btn-primary btn-sm" onClick={() => navigate(`/projects/${id}/budget`)}>Create Budget</button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase' }}>Status</div>
              <div><span className={`badge badge-${budgetData.budget.status === 'approved' ? 'green' : 'amber'}`}>{budgetData.budget.status}</span></div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase' }}>Planned Envelope</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--blue)' }}>{fmtFull(budgetData.totals?.total_budgeted || 0)}</div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase' }}>Actuals (Budgeted)</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--amber)' }}>{fmtFull(budgetData.totals?.total_actual || 0)}</div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase' }}>Variance</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: (budgetData.totals?.total_variance || 0) < 0 ? 'var(--red)' : 'var(--green)' }}>
                {fmtFull(budgetData.totals?.total_variance || 0)}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── Section B Row 1: Progress ──────────────────────────── */}
      <div className="kpi-grid kpi-grid-3 mb-16">
        {/* BOQ Completion Donut */}
        <div className="kpi-card amber" style={{ gridColumn: '1' }}>
          <div className="kpi-label">BOQ Completion</div>
          <div style={{ marginTop: 12 }}>
            <ProgressDonut planning={planning} />
          </div>
        </div>

        {/* This Bill */}
        <div className="kpi-card amber">
          <div className="kpi-icon amber"><FileText /></div>
          <div className="kpi-label">This Bill (RA-{String(execution.latest_ra_number || 0).padStart(2,'0')})</div>
          <div className="kpi-value amber">{fmt(execution.amount_this_bill)}</div>
          <div className="kpi-sub">{fmtFull(execution.amount_this_bill)}</div>
        </div>

        {/* Upto Date */}
        <div className="kpi-card green">
          <div className="kpi-icon green"><TrendingUp /></div>
          <div className="kpi-label">Executed Upto Date</div>
          <div className="kpi-value green">{fmt(execution.amount_upto_date)}</div>
          <div className="kpi-sub">{fmtFull(execution.amount_upto_date)}</div>
        </div>
      </div>

      {/* ── Section B Row 2: Billing ───────────────────────────── */}
      <div className="kpi-grid kpi-grid-4 mb-16">
        <div className="kpi-card blue">
          <div className="kpi-icon blue"><BarChart3 /></div>
          <div className="kpi-label">Gross Amount</div>
          <div className="kpi-value blue">{fmt(billing.gross_amount_upto_date)}</div>
          <div className="kpi-sub">Basic + GST 18%</div>
        </div>
        <div className="kpi-card purple">
          <div className="kpi-icon purple"><DollarSign /></div>
          <div className="kpi-label">Net Payable</div>
          <div className="kpi-value purple">{fmt(billing.net_payable_upto_date)}</div>
          <div className="kpi-sub">After deductions</div>
        </div>
        <div className="kpi-card green">
          <div className="kpi-icon green"><Wallet /></div>
          <div className="kpi-label">Payment Received</div>
          <div className="kpi-value green">{fmt(billing.payment_received)}</div>
          <div className="kpi-sub">{fmtFull(billing.payment_received)}</div>
        </div>
        <div className="kpi-card red">
          <div className="kpi-icon red"><AlertCircle /></div>
          <div className="kpi-label">Pending Payment</div>
          <div className="kpi-value red">{fmt(billing.pending_payment)}</div>
          <div className="kpi-sub">Outstanding receivable</div>
        </div>
      </div>

      {/* ── Section B Row 3: Deductions ───────────────────────── */}
      <div className="kpi-grid kpi-grid-3 mb-24">
        <div className="kpi-card orange">
          <div className="kpi-icon orange"><Shield /></div>
          <div className="kpi-label">Retention Held</div>
          <div className="kpi-value orange">{fmtFull(billing.retention_held)}</div>
          <div className="kpi-sub">@ 5% of Gross — recoverable</div>
        </div>
        <div className="kpi-card red">
          <div className="kpi-icon red"><Percent /></div>
          <div className="kpi-label">TDS Deducted</div>
          <div className="kpi-value red">{fmtFull(billing.tds_deducted)}</div>
          <div className="kpi-sub">@ 2% of Basic Amount</div>
        </div>
        <div className="kpi-card amber">
          <div className="kpi-icon amber"><Percent /></div>
          <div className="kpi-label">Labour Cess</div>
          <div className="kpi-value amber">{fmtFull(billing.labour_cess)}</div>
          <div className="kpi-sub">@ 1% of Basic Amount</div>
        </div>
      </div>

      {/* ── Section C: RA Bill Progression Chart ──────────────── */}
      <div className="section-card">
        <div className="section-header">
          <div className="section-title">
            <BarChart3 /> RA Bill Progression
          </div>
          <Link to={`/projects/${id}/ra-bills`} className="btn btn-ghost btn-sm">
            View All Bills <ChevronRight size={14} />
          </Link>
        </div>

        {ra_progression.length > 0 ? (
          <>
            <DataFreshnessIndicator
              lastUpdatedAt={freqData?.module_summary?.ra_bill?.last_updated}
              lastEventType={freqData?.module_summary?.ra_bill?.last_event}
              updatedBy={freqData?.last_updated_by}
              eventCount={freqData?.module_summary?.ra_bill?.count || 0}
              module="RA Bills"
              events={(freqData?.events || []).filter(e => e.affected_module === 'ra_bill')}
            />
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 16, left: 16, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E1E2E" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: '#94A3B8', fontSize: 12 }}
                    axisLine={{ stroke: '#1E1E2E' }}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={v => fmt(v)}
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend
                    wrapperStyle={{ fontSize: 12, color: '#94A3B8' }}
                  />
                  <Bar dataKey="Cumulative Basic" fill="#F59E0B" radius={[4,4,0,0]} />
                  <Bar dataKey="Net Payable"       fill="#8B5CF6" radius={[4,4,0,0]} />
                  <Bar dataKey="Received"          fill="#10B981" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* RA Bills mini table */}
            <table className="data-table" style={{ marginTop: 16 }}>
              <thead>
                <tr>
                  <th>RA Bill</th><th>Period</th><th>This Bill Basic</th>
                  <th>Net Payable</th><th>Received</th><th>Pending</th><th>Stage</th>
                </tr>
              </thead>
              <tbody>
                {ra_progression.map(r => (
                  <tr
                    key={r.ra}
                    onClick={() => navigate(`/projects/${id}/ra-bills`)}
                    style={{ cursor: 'pointer' }}
                  >
                    <td><span className="mono" style={{ color: 'var(--amber)' }}>{r.ra_code || `RA-${r.ra}`}</span></td>
                    <td style={{ fontSize: 11, color: 'var(--text-muted)' }}>{r.period}</td>
                    <td className="mono">{fmtFull(r.basic_this_bill)}</td>
                    <td className="mono" style={{ color: 'var(--purple)' }}>{fmtFull(r.net_payable)}</td>
                    <td className="mono" style={{ color: 'var(--green)' }}>{fmtFull(r.received)}</td>
                    <td className="mono" style={{ color: r.pending > 0 ? 'var(--red)' : 'var(--text-muted)' }}>
                      {fmtFull(r.pending)}
                    </td>
                    <td>
                      <span className={`badge ${
                        r.stage === 'paid' ? 'badge-green' :
                        r.stage === 'certified' ? 'badge-purple' :
                        r.stage === 'submitted' ? 'badge-blue' : 'badge-muted'
                      }`}>{r.stage}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        ) : (
          <div className="empty-state">
            <BarChart3 />
            <h3>No RA Bills Yet</h3>
            <button className="btn btn-primary" style={{ marginTop: 12 }} onClick={() => navigate('/import')}>
              <Upload size={14} /> Import Excel
            </button>
          </div>
        )}
      </div>

      {/* ── Section D: BOQ Progress Table ─────────────────────── */}
      <div className="section-card">
        <div className="section-header">
          <div className="section-title">
            <ListChecks /> BOQ Progress (Top Items by Value)
          </div>
          <Link to={`/projects/${id}/boq`} className="btn btn-ghost btn-sm">
            Full BOQ <ChevronRight size={14} />
          </Link>
        </div>
        <BOQTable
          items={top_boq_items}
          onRowClick={(item) => navigate(`/projects/${id}/boq`)}
        />
      </div>

      {/* ── Section E: Sandwich View ───────────────────────────── */}
      {sandwich?.mode !== 'none' && (
        <div className="section-card">
          <div className="section-header">
            <div className="section-title">
              <Building2 /> Contractor Structure (Sandwich Layer)
            </div>
          </div>
          <SandwichView sandwich={sandwich} projectId={id} />
        </div>
      )}
    </div>
  );
}
