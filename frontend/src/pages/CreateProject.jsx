import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { fmtFull } from '../components/KPICard';
import { ArrowLeft, Plus, Pencil, Trash2, Users, Check, ChevronRight } from 'lucide-react';
import OrganizationModal from '../components/OrganizationModal';

export default function CreateProject() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    project_code: '', project_name: '', project_location: '', client_name: '',
    work_order_number: '', work_order_date: '', contract_value: '',
    planned_profit: '', project_manager: '',
    start_date: '', end_date: '', status: 'ongoing', description: '', 
    contractor_id: ''
  });
  const [subcontractorIds, setSubcontractorIds] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  const [showOrgModal, setShowOrgModal] = useState(false);
  const [editingOrg, setEditingOrg] = useState(null);
  const [editingTarget, setEditingTarget] = useState('main'); // 'main' | 'sub'
  const [saving, setSaving] = useState(false);
  const [error, setError]   = useState('');
  const [validationErrors, setValidationErrors] = useState([]);

  useEffect(() => {
    api.get('/organizations').then(res => setOrganizations(res.data.data || []));
  }, []);

  // Auto-calculate planned budget
  const contractValue = parseFloat(form.contract_value) || 0;
  const plannedProfit = parseFloat(form.planned_profit) || 0;
  const plannedBudget = contractValue - plannedProfit;

  const validateForm = () => {
    const errors = [];
    if (!form.project_code) errors.push('Project code is required');
    if (!form.project_name) errors.push('Project name is required');
    if (plannedProfit < 0) errors.push('Planned profit cannot be negative');
    if (plannedProfit > contractValue && contractValue > 0) {
      errors.push('Planned profit cannot exceed contract value');
    }
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validateForm();
    if (errors.length > 0) {
      setValidationErrors(errors);
      return;
    }
    setValidationErrors([]);
    setSaving(true);
    setError('');
    try {
      const payload = { ...form, subcontractor_ids: subcontractorIds.filter(Boolean) };
      const res = await api.post('/projects', payload);
      navigate(`/projects/${res.data.project_id}/budget`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create project');
    } finally {
      setSaving(false);
    }
  };

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleOrgSaved = (org) => {
    setOrganizations(prev => {
      const exists = prev.find(o => o.organization_id === org.organization_id);
      if (exists) return prev.map(o => o.organization_id === org.organization_id ? org : o);
      return [...prev, org].sort((a,b) => a.org_name.localeCompare(b.org_name));
    });
    if (editingTarget === 'main') {
      setForm(f => ({ ...f, contractor_id: org.organization_id }));
    } else {
      setSubcontractorIds(prev => prev.includes(org.organization_id) ? prev : [...prev, org.organization_id]);
    }
  };

  const addSubcontractor = () => setSubcontractorIds(prev => [...prev, '']);
  const updateSub = (idx, value) => setSubcontractorIds(prev => prev.map((v, i) => i === idx ? value : v));
  const removeSub = (idx) => setSubcontractorIds(prev => prev.filter((_, i) => i !== idx));

  return (
    <div className="fade-in">
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/projects')}>
            <ArrowLeft size={14} /> Back
          </button>
          <div className="page-title">New Project Wizard</div>
        </div>
      </div>

      <div className="section-card" style={{ maxWidth: 800, margin: '0 auto' }}>
        {/* ── Stepper Header ── */}
        <div className="wizard-header">
          {[
            { id: 1, label: 'Basic Info' },
            { id: 2, label: 'Financials' },
            { id: 3, label: 'Teams' },
            { id: 4, label: 'Schedule' }
          ].map((s) => (
            <div key={s.id} className={`wizard-step ${step === s.id ? 'active' : step > s.id ? 'completed' : ''}`}>
              <div className="wizard-step-circle">
                {step > s.id ? <Check size={16} /> : s.id}
              </div>
              <div className="wizard-step-label">{s.label}</div>
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          {step === 1 && (
            <div className="fade-in">
              <h3 style={{ marginBottom: 16, color: 'var(--text-primary)' }}>Basic Information</h3>
              <div className="grid-2">
                <div className="form-group floating">
                  <input className="form-input" value={form.project_code} onChange={set('project_code')} placeholder=" " required />
                  <label>Project Code *</label>
                </div>
                <div className="form-group floating">
                  <select className="form-select" value={form.status} onChange={set('status')}>
                    <option value="planned">Planned</option>
                    <option value="ongoing">Ongoing</option>
                    <option value="on_hold">On Hold</option>
                    <option value="completed">Completed</option>
                  </select>
                  <label>Status</label>
                </div>
              </div>

              <div className="form-group floating">
                <input className="form-input" value={form.project_name} onChange={set('project_name')} placeholder=" " required />
                <label>Project Name *</label>
              </div>

              <div className="grid-2">
                <div className="form-group floating">
                  <input className="form-input" value={form.client_name} onChange={set('client_name')} placeholder=" " />
                  <label>Client Name</label>
                </div>
                <div className="form-group floating">
                  <input className="form-input" value={form.project_location} onChange={set('project_location')} placeholder=" " />
                  <label>Project Location</label>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="fade-in">
              <h3 style={{ marginBottom: 16, color: 'var(--text-primary)' }}>Financial Planning</h3>
              <div style={{ border: '1px solid var(--border-dark)', borderRadius: 'var(--radius)', padding: 16, marginBottom: 16, background: 'var(--surface-dark)' }}>
                <div className="grid-2">
                  <div className="form-group floating">
                    <input type="number" className="form-input" value={form.contract_value} onChange={set('contract_value')} placeholder=" " />
                    <label>Contract Value (₹) *</label>
                  </div>
                  <div className="form-group floating">
                    <input type="number" className="form-input" value={form.planned_profit} onChange={set('planned_profit')} placeholder=" " min="0" />
                    <label>Expected Profit (₹) *</label>
                  </div>
                </div>

                <div className="form-group floating" style={{ marginTop: 16 }}>
                  <input
                    type="text"
                    className="form-input"
                    value={contractValue > 0 ? fmtFull(plannedBudget) : '—'}
                    placeholder=" "
                    readOnly
                    style={{ background: 'var(--surface)', color: plannedBudget < 0 ? 'var(--red)' : 'var(--green)', fontWeight: 600, cursor: 'not-allowed' }}
                  />
                  <label>Planned Budget (₹) — Auto Calculated</label>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>Budget = Contract Value − Expected Profit</div>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="fade-in">
              <h3 style={{ marginBottom: 16, color: 'var(--text-primary)' }}>Teams & Organizations</h3>
              
              <div className="form-group floating" style={{ marginBottom: 24 }}>
                <input className="form-input" value={form.project_manager} onChange={set('project_manager')} placeholder=" " />
                <label>Project Manager Name</label>
              </div>

              <div style={{ border: '1px solid var(--border-dark)', borderRadius: 'var(--radius)', padding: 16, marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--amber)', textTransform: 'uppercase', letterSpacing: 1 }}>Main Contractor</div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {form.contractor_id && (
                      <button type="button" className="btn btn-ghost btn-sm" style={{ padding: '2px 6px', height: 24 }} onClick={() => { setEditingTarget('main'); setEditingOrg(organizations.find(o => o.organization_id === form.contractor_id)); setShowOrgModal(true); }}>
                        <Pencil size={12} />
                      </button>
                    )}
                    <button type="button" className="btn btn-ghost btn-sm" style={{ padding: '2px 6px', height: 24 }} onClick={() => { setEditingTarget('main'); setEditingOrg(null); setShowOrgModal(true); }}>
                      <Plus size={12} /> New
                    </button>
                  </div>
                </div>
                <div className="form-group floating">
                  <select className="form-select" value={form.contractor_id} onChange={set('contractor_id')}>
                    <option value="">Select Main Contractor...</option>
                    {organizations.map(org => (
                      <option key={org.organization_id} value={org.organization_id}>
                        {org.org_name} ({org.org_type.replace('_', ' ')})
                      </option>
                    ))}
                  </select>
                  <label>Main Contractor</label>
                </div>
              </div>

              <div style={{ border: '1px solid var(--border-dark)', borderRadius: 'var(--radius)', padding: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--blue)', textTransform: 'uppercase', letterSpacing: 1 }}>Subcontractors</div>
                    {subcontractorIds.length > 0 && <span className="badge badge-blue" style={{ fontSize: 10 }}>{subcontractorIds.filter(Boolean).length}</span>}
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button type="button" className="btn btn-ghost btn-sm" style={{ padding: '2px 6px', height: 24 }} onClick={() => { setEditingTarget('sub'); setEditingOrg(null); setShowOrgModal(true); }}>
                      <Plus size={12} /> New Org
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm" style={{ padding: '2px 6px', height: 24, color: 'var(--blue)', borderColor: 'var(--blue)' }} onClick={addSubcontractor}>
                      <Plus size={12} /> Add Sub
                    </button>
                  </div>
                </div>

                {subcontractorIds.length === 0 ? (
                  <div style={{ padding: '16px 12px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 12, background: 'var(--surface-dark)', borderRadius: 8 }}>
                    <Users size={20} style={{ margin: '0 auto 6px', display: 'block', opacity: 0.4 }} />
                    No subcontractors added. Click "+ Add Sub" to add.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {subcontractorIds.map((subId, idx) => (
                      <div key={idx} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--blue-glow)', color: 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>
                          {idx + 1}
                        </div>
                        <div className="form-group floating" style={{ flex: 1, marginTop: 0 }}>
                          <select className="form-select" value={subId} onChange={e => updateSub(idx, e.target.value)}>
                            <option value="">Select Subcontractor...</option>
                            {organizations.map(org => (
                              <option key={org.organization_id} value={org.organization_id}>
                                {org.org_name} ({org.org_type.replace('_', ' ')})
                              </option>
                            ))}
                          </select>
                          <label>Subcontractor</label>
                        </div>
                        {subId && (
                          <button type="button" style={{ padding: 4, background: 'none', border: '1px solid var(--border-dark)', borderRadius: 4, cursor: 'pointer', color: 'var(--blue)' }}
                            onClick={() => { setEditingTarget('sub'); setEditingOrg(organizations.find(o => o.organization_id === subId)); setShowOrgModal(true); }}>
                            <Pencil size={12} />
                          </button>
                        )}
                        <button type="button" style={{ padding: 4, background: 'none', border: '1px solid var(--border-dark)', borderRadius: 4, cursor: 'pointer', color: 'var(--red)' }}
                          onClick={() => removeSub(idx)}>
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="fade-in">
              <h3 style={{ marginBottom: 16, color: 'var(--text-primary)' }}>Schedule & Details</h3>
              <div className="form-group floating">
                <input className="form-input" value={form.work_order_number} onChange={set('work_order_number')} placeholder=" " />
                <label>Work Order Number</label>
              </div>

              <div className="grid-2">
                <div className="form-group floating">
                  <input type="date" className="form-input" value={form.start_date?.split('T')[0] || ''} onChange={set('start_date')} />
                  <label>Start Date</label>
                </div>
                <div className="form-group floating">
                  <input type="date" className="form-input" value={form.end_date?.split('T')[0] || ''} onChange={set('end_date')} />
                  <label>End Date</label>
                </div>
              </div>

              <div className="form-group floating">
                <textarea className="form-textarea" value={form.description} onChange={set('description')} placeholder=" " />
                <label>Project Description</label>
              </div>

              {validationErrors.length > 0 && (
                <div style={{ padding: '10px 14px', background: 'var(--red-glow)', color: 'var(--red)', borderRadius: 'var(--radius)', marginBottom: 16, fontSize: 13 }}>
                  {validationErrors.map((e, i) => <div key={i}>• {e}</div>)}
                </div>
              )}

              {error && (
                <div style={{ padding: '10px 14px', background: 'var(--red-glow)', color: 'var(--red)', borderRadius: 'var(--radius)', marginBottom: 16, fontSize: 13 }}>
                  {error}
                </div>
              )}
            </div>
          )}

          {/* ── Footer Navigation ── */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 32, paddingTop: 16, borderTop: '1px solid var(--border-dark)' }}>
            <button type="button" className="btn btn-ghost" onClick={() => setStep(s => Math.max(1, s - 1))} style={{ visibility: step === 1 ? 'hidden' : 'visible' }}>
              <ArrowLeft size={16} /> Previous
            </button>
            
            {step < 4 ? (
              <button type="button" className="btn btn-primary" onClick={() => setStep(s => Math.min(4, s + 1))}>
                Next Step <ChevronRight size={16} />
              </button>
            ) : (
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Creating...' : 'Create Project'} <Check size={16} />
              </button>
            )}
          </div>
        </form>
      </div>
      <OrganizationModal show={showOrgModal} onClose={() => setShowOrgModal(false)} organization={editingOrg} onSaved={handleOrgSaved} />
    </div>
  );
}
