import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ChevronRight, ChevronLeft, Plus, Trash2, Wand2, Building, DollarSign, FileSpreadsheet, Eye } from 'lucide-react';
import api from '../api/axios';
import { fmtFull } from '../components/KPICard';

// ── Step indicators ──────────────────────────────────────────────────────────
const STEPS = [
  { id: 1, label: 'Project Info',    icon: Building },
  { id: 2, label: 'Financial Plan',  icon: DollarSign },
  { id: 3, label: 'BOQ Items',       icon: FileSpreadsheet },
  { id: 4, label: 'Review & Create', icon: Eye },
];

function StepBar({ current }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', marginBottom: 32 }}>
      {STEPS.map((step, i) => {
        const done    = current > step.id;
        const active  = current === step.id;
        const Icon    = step.icon;
        return (
          <div key={step.id} style={{ display: 'flex', alignItems: 'center', flex: i < STEPS.length - 1 ? 1 : undefined }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <div style={{
                width: 40, height: 40, borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: done ? 'var(--green)' : active ? 'var(--amber)' : 'var(--surface-dark)',
                border: `2px solid ${done ? 'var(--green)' : active ? 'var(--amber)' : 'var(--border-dark)'}`,
                transition: 'var(--transition)',
              }}>
                {done
                  ? <Check size={18} color="#fff" />
                  : <Icon size={18} color={active ? '#000' : 'var(--text-muted)'} />}
              </div>
              <div style={{
                fontSize: 10, fontWeight: active ? 700 : 400,
                color: active ? 'var(--amber)' : done ? 'var(--green)' : 'var(--text-muted)',
                whiteSpace: 'nowrap',
              }}>
                {step.label}
              </div>
            </div>
            {i < STEPS.length - 1 && (
              <div style={{
                flex: 1, height: 2, margin: '0 8px', marginBottom: 20,
                background: done ? 'var(--green)' : 'var(--border-dark)',
                transition: 'var(--transition)',
              }} />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── Step 1: Project Info ─────────────────────────────────────────────────────
function Step1({ data, onChange, errors }) {
  return (
    <div>
      <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 4 }}>🏗️ Project Information</div>
      <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 24 }}>
        Basic details about the construction project
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div className="form-group">
          <label className="form-label">Project Name *</label>
          <input className="form-input" value={data.project_name}
            placeholder="e.g. NH-44 Road Widening Phase II"
            onChange={e => onChange('project_name', e.target.value)} />
          {errors.project_name && <div style={{ color: 'var(--red)', fontSize: 11, marginTop: 4 }}>{errors.project_name}</div>}
        </div>
        <div className="form-group">
          <label className="form-label">Project Code *</label>
          <input className="form-input" value={data.project_code}
            placeholder="e.g. NH44-P2-2024"
            onChange={e => onChange('project_code', e.target.value.toUpperCase())} />
          {errors.project_code && <div style={{ color: 'var(--red)', fontSize: 11, marginTop: 4 }}>{errors.project_code}</div>}
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Project Description</label>
        <textarea className="form-input" rows={2} style={{ resize: 'vertical' }}
          value={data.description}
          placeholder="Brief description of the project scope..."
          onChange={e => onChange('description', e.target.value)} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div className="form-group">
          <label className="form-label">Location</label>
          <input className="form-input" value={data.location}
            placeholder="e.g. Rajasthan, India"
            onChange={e => onChange('location', e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">Project Manager</label>
          <input className="form-input" value={data.project_manager}
            placeholder="e.g. Rajiv Sharma"
            onChange={e => onChange('project_manager', e.target.value)} />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div className="form-group">
          <label className="form-label">Start Date</label>
          <input type="date" className="form-input" value={data.start_date}
            onChange={e => onChange('start_date', e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">Expected End Date</label>
          <input type="date" className="form-input" value={data.end_date}
            onChange={e => onChange('end_date', e.target.value)} />
        </div>
      </div>
    </div>
  );
}

// ── Step 2: Financial Plan ───────────────────────────────────────────────────
function Step2({ data, onChange, errors }) {
  const pb = parseFloat(data.contract_value || 0) - parseFloat(data.planned_profit || 0);

  return (
    <div>
      <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 4 }}>💰 Financial Plan</div>
      <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 24 }}>
        Set contract value and expected profit margin
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div className="form-group">
          <label className="form-label">Contract Value (₹) *</label>
          <input type="number" className="form-input" value={data.contract_value}
            placeholder="e.g. 10000000" min="1"
            onChange={e => onChange('contract_value', e.target.value)} />
          {errors.contract_value && <div style={{ color: 'var(--red)', fontSize: 11, marginTop: 4 }}>{errors.contract_value}</div>}
          {data.contract_value && (
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
              = {fmtFull(data.contract_value)}
            </div>
          )}
        </div>
        <div className="form-group">
          <label className="form-label">Expected Profit (₹) *</label>
          <input type="number" className="form-input" value={data.planned_profit}
            placeholder="e.g. 1500000" min="0"
            onChange={e => onChange('planned_profit', e.target.value)} />
          {errors.planned_profit && <div style={{ color: 'var(--red)', fontSize: 11, marginTop: 4 }}>{errors.planned_profit}</div>}
        </div>
      </div>

      {/* Auto-calculated planned budget */}
      {data.contract_value && (
        <div style={{
          padding: '16px 20px', background: 'var(--surface-dark)', borderRadius: 10,
          border: '1px solid var(--border-dark)', marginTop: 8,
          display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16,
        }}>
          {[
            { label: 'Contract Value', value: parseFloat(data.contract_value || 0), color: 'var(--blue)' },
            { label: 'Planned Profit', value: parseFloat(data.planned_profit || 0), color: 'var(--green)' },
            { label: 'Planned Budget', value: pb > 0 ? pb : 0, color: 'var(--amber)' },
          ].map(item => (
            <div key={item.label} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{item.label}</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: item.color, fontFamily: 'Rajdhani, sans-serif' }}>
                {fmtFull(item.value)}
              </div>
            </div>
          ))}
        </div>
      )}

      <div style={{ marginTop: 16, padding: '10px 14px', background: 'rgba(59,130,246,0.08)', borderRadius: 8, fontSize: 12, color: 'var(--text-muted)' }}>
        💡 <strong style={{ color: 'var(--blue)' }}>Formula:</strong> Planned Budget = Contract Value − Expected Profit.
        This is the maximum you can spend on execution while remaining profitable.
      </div>
    </div>
  );
}

// ── Step 3: BOQ Items ────────────────────────────────────────────────────────
function Step3({ data, onChange }) {
  const addRow = () => onChange('boq_items', [...data.boq_items, {
    item_code: '', description: '', unit: 'Cum', planned_quantity: '', unit_rate: ''
  }]);

  const removeRow = (i) => onChange('boq_items', data.boq_items.filter((_, idx) => idx !== i));

  const updateRow = (i, field, value) => {
    const updated = data.boq_items.map((row, idx) =>
      idx === i ? { ...row, [field]: value } : row
    );
    onChange('boq_items', updated);
  };

  const totalBOQ = data.boq_items.reduce((s, r) => {
    return s + (parseFloat(r.planned_quantity || 0) * parseFloat(r.unit_rate || 0));
  }, 0);

  const cv = parseFloat(data.contract_value || 0);

  return (
    <div>
      <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 4 }}>📊 Bill of Quantities</div>
      <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 8 }}>
        Define work items and their planned quantities (optional — you can add BOQ later)
      </div>

      {cv > 0 && (
        <div style={{
          padding: '8px 14px', borderRadius: 8, marginBottom: 16, fontSize: 12,
          background: Math.abs(totalBOQ - cv) < 1 ? 'rgba(34,197,94,0.1)' : 'rgba(245,158,11,0.1)',
          border: `1px solid ${Math.abs(totalBOQ - cv) < 1 ? 'var(--green)' : 'var(--amber)'}`,
          color: Math.abs(totalBOQ - cv) < 1 ? 'var(--green)' : 'var(--amber)',
        }}>
          {Math.abs(totalBOQ - cv) < 1
            ? `✅ BOQ total (${fmtFull(totalBOQ)}) matches contract value (${fmtFull(cv)})`
            : `⚠️ BOQ total: ${fmtFull(totalBOQ)} vs Contract: ${fmtFull(cv)} — difference: ${fmtFull(Math.abs(totalBOQ - cv))}`}
        </div>
      )}

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead>
            <tr>
              {['Item Code', 'Description', 'Unit', 'Planned Qty', 'Unit Rate (₹)', 'Amount', ''].map(h => (
                <th key={h} style={{
                  textAlign: 'left', padding: '8px 10px',
                  background: 'var(--surface-dark)', color: 'var(--text-muted)',
                  fontSize: 11, fontWeight: 600, borderBottom: '1px solid var(--border-dark)'
                }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.boq_items.map((row, i) => {
              const amt = parseFloat(row.planned_quantity || 0) * parseFloat(row.unit_rate || 0);
              return (
                <tr key={i} style={{ borderBottom: '1px solid var(--border-dark)' }}>
                  <td style={{ padding: '6px 8px' }}>
                    <input className="form-input" style={{ padding: '4px 8px', fontSize: 11 }}
                      value={row.item_code} placeholder="EW-01"
                      onChange={e => updateRow(i, 'item_code', e.target.value)} />
                  </td>
                  <td style={{ padding: '6px 8px' }}>
                    <input className="form-input" style={{ padding: '4px 8px', fontSize: 11 }}
                      value={row.description} placeholder="Earthwork Excavation"
                      onChange={e => updateRow(i, 'description', e.target.value)} />
                  </td>
                  <td style={{ padding: '6px 8px' }}>
                    <select className="form-select" style={{ padding: '4px 8px', fontSize: 11 }}
                      value={row.unit} onChange={e => updateRow(i, 'unit', e.target.value)}>
                      {['Cum', 'Sqm', 'Rm', 'Nos', 'MT', 'Kg', 'Ltr', 'LS'].map(u => (
                        <option key={u} value={u}>{u}</option>
                      ))}
                    </select>
                  </td>
                  <td style={{ padding: '6px 8px' }}>
                    <input type="number" className="form-input" style={{ padding: '4px 8px', fontSize: 11 }}
                      value={row.planned_quantity} placeholder="1000" min="0"
                      onChange={e => updateRow(i, 'planned_quantity', e.target.value)} />
                  </td>
                  <td style={{ padding: '6px 8px' }}>
                    <input type="number" className="form-input" style={{ padding: '4px 8px', fontSize: 11 }}
                      value={row.unit_rate} placeholder="250" min="0"
                      onChange={e => updateRow(i, 'unit_rate', e.target.value)} />
                  </td>
                  <td style={{ padding: '6px 8px', color: 'var(--amber)', fontWeight: 600, fontFamily: 'Rajdhani, sans-serif' }}>
                    {amt > 0 ? fmtFull(amt) : '—'}
                  </td>
                  <td style={{ padding: '6px 8px' }}>
                    <button onClick={() => removeRow(i)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--red)' }}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <button className="btn btn-ghost btn-sm" style={{ marginTop: 12 }} onClick={addRow}>
        <Plus size={13} /> Add BOQ Item
      </button>

      {data.boq_items.length > 0 && (
        <div style={{ marginTop: 8, textAlign: 'right', fontSize: 13, color: 'var(--amber)', fontWeight: 700 }}>
          Total BOQ Value: {fmtFull(totalBOQ)}
        </div>
      )}
    </div>
  );
}

// ── Step 4: Review & Create ──────────────────────────────────────────────────
function Step4({ data }) {
  const cv  = parseFloat(data.contract_value || 0);
  const pp  = parseFloat(data.planned_profit || 0);
  const pb  = cv - pp;
  const totalBOQ = data.boq_items.reduce((s, r) =>
    s + (parseFloat(r.planned_quantity || 0) * parseFloat(r.unit_rate || 0)), 0);

  return (
    <div>
      <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 4 }}>✅ Review & Create</div>
      <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 24 }}>
        Confirm all details before creating the project
      </div>

      {/* Project Info Summary */}
      <div style={{ background: 'var(--surface-dark)', borderRadius: 10, padding: 16, marginBottom: 16, border: '1px solid var(--border-dark)' }}>
        <div style={{ fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 12, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1 }}>
          Project Info
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 13 }}>
          {[
            ['Name', data.project_name],
            ['Code', data.project_code],
            ['Location', data.location || '—'],
            ['Manager', data.project_manager || '—'],
            ['Start', data.start_date || '—'],
            ['End', data.end_date || '—'],
          ].map(([k, v]) => (
            <div key={k} style={{ display: 'flex', gap: 8 }}>
              <span style={{ color: 'var(--text-muted)', minWidth: 70 }}>{k}:</span>
              <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{v}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Financial Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 16 }}>
        {[
          { label: 'Contract Value', value: cv, color: 'var(--blue)' },
          { label: 'Planned Profit', value: pp, color: 'var(--green)' },
          { label: 'Planned Budget', value: pb > 0 ? pb : 0, color: 'var(--amber)' },
        ].map(item => (
          <div key={item.label} style={{
            background: 'var(--surface-dark)', borderRadius: 10, padding: '12px 16px',
            border: '1px solid var(--border-dark)', textAlign: 'center'
          }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{item.label}</div>
            <div style={{ fontSize: 15, fontWeight: 700, color: item.color, fontFamily: 'Rajdhani, sans-serif' }}>
              {fmtFull(item.value)}
            </div>
          </div>
        ))}
      </div>

      {/* BOQ Summary */}
      {data.boq_items.length > 0 && (
        <div style={{ background: 'var(--surface-dark)', borderRadius: 10, padding: 16, border: '1px solid var(--border-dark)' }}>
          <div style={{ fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 10, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1 }}>
            BOQ — {data.boq_items.length} Items
          </div>
          {data.boq_items.slice(0, 4).map((item, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6 }}>
              <span style={{ color: 'var(--text-muted)' }}>{item.item_code} — {item.description}</span>
              <span style={{ color: 'var(--amber)', fontFamily: 'Rajdhani, sans-serif', fontWeight: 600 }}>
                {fmtFull(parseFloat(item.planned_quantity || 0) * parseFloat(item.unit_rate || 0))}
              </span>
            </div>
          ))}
          {data.boq_items.length > 4 && (
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>+ {data.boq_items.length - 4} more items</div>
          )}
          <div style={{ borderTop: '1px solid var(--border-dark)', marginTop: 8, paddingTop: 8, textAlign: 'right', fontWeight: 700, color: 'var(--amber)', fontFamily: 'Rajdhani, sans-serif' }}>
            Total: {fmtFull(totalBOQ)}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Main Wizard ──────────────────────────────────────────────────────────────
export default function ProjectWizard() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState({});

  const [data, setData] = useState({
    project_name: '', project_code: '', description: '', location: '',
    project_manager: '', start_date: '', end_date: '',
    contract_value: '', planned_profit: '',
    boq_items: [],
  });

  const update = (field, value) => setData(d => ({ ...d, [field]: value }));

  const validate = () => {
    const e = {};
    if (step === 1) {
      if (!data.project_name.trim()) e.project_name = 'Project name is required';
      if (!data.project_code.trim()) e.project_code = 'Project code is required';
    }
    if (step === 2) {
      if (!data.contract_value || parseFloat(data.contract_value) <= 0) e.contract_value = 'Contract value must be > 0';
      if (data.planned_profit && parseFloat(data.planned_profit) >= parseFloat(data.contract_value)) {
        e.planned_profit = 'Profit cannot exceed contract value';
      }
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => { if (validate()) setStep(s => Math.min(s + 1, 4)); };
  const back = () => { setStep(s => Math.max(s - 1, 1)); setErrors({}); };

  const handleCreate = async () => {
    setSaving(true);
    setError('');
    try {
      // 1. Create project
      const projRes = await api.post('/projects', {
        project_name: data.project_name,
        project_code: data.project_code,
        description: data.description,
        location: data.location,
        project_manager: data.project_manager,
        start_date: data.start_date || null,
        end_date: data.end_date || null,
        contract_value: parseFloat(data.contract_value) || 0,
        planned_profit: parseFloat(data.planned_profit) || 0,
        status: 'ongoing',
      });

      const projectId = projRes.data.project_id || projRes.data.data?.project_id;
      if (!projectId) throw new Error('Project created but ID not returned');

      // 2. Create BOQ items (if any valid ones)
      const validBOQ = data.boq_items.filter(b => b.item_code && b.description && b.planned_quantity && b.unit_rate);
      for (const item of validBOQ) {
        await api.post(`/projects/${projectId}/boq`, {
          item_code: item.item_code,
          description: item.description,
          unit: item.unit || 'Cum',
          planned_quantity: parseFloat(item.planned_quantity),
          unit_rate: parseFloat(item.unit_rate),
        });
      }

      navigate(`/projects/${projectId}`);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to create project');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fade-in" style={{ maxWidth: 720, margin: '0 auto', padding: '24px 0' }}>
      {/* Page title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <div style={{
          width: 42, height: 42, borderRadius: 10, background: 'rgba(245,158,11,0.15)',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <Wand2 size={20} color="var(--amber)" />
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 20 }}>New Project Wizard</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Set up your project in 4 simple steps</div>
        </div>
      </div>

      <StepBar current={step} />

      <div style={{
        background: 'var(--surface)', border: '1px solid var(--border-dark)',
        borderRadius: 14, padding: 28, minHeight: 340
      }}>
        {step === 1 && <Step1 data={data} onChange={update} errors={errors} />}
        {step === 2 && <Step2 data={data} onChange={update} errors={errors} />}
        {step === 3 && <Step3 data={data} onChange={update} />}
        {step === 4 && <Step4 data={data} />}
      </div>

      {error && (
        <div style={{
          marginTop: 12, padding: '10px 14px', background: 'rgba(239,68,68,0.1)',
          border: '1px solid var(--red)', borderRadius: 8, color: 'var(--red)', fontSize: 13
        }}>
          {error}
        </div>
      )}

      {/* Navigation buttons */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 20 }}>
        <button
          className="btn btn-ghost"
          onClick={() => step === 1 ? navigate('/projects') : back()}
        >
          <ChevronLeft size={14} /> {step === 1 ? 'Cancel' : 'Back'}
        </button>

        {step < 4 ? (
          <button className="btn btn-primary" onClick={next}>
            Next <ChevronRight size={14} />
          </button>
        ) : (
          <button
            className="btn btn-primary"
            style={{ background: 'var(--green)', borderColor: 'var(--green)' }}
            onClick={handleCreate}
            disabled={saving}
          >
            {saving ? 'Creating...' : '🚀 Create Project'}
          </button>
        )}
      </div>
    </div>
  );
}
