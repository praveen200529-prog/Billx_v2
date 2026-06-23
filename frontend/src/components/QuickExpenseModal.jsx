import { useState, useEffect } from 'react';
import { X, Zap, Calendar, Tag, DollarSign, FileText } from 'lucide-react';
import api from '../api/axios';

const TYPE_FROM_CATEGORY = {
  'Sand': 'material', 'Aggregate': 'material', 'Bitumen': 'material', 'Cement': 'material',
  'Steel': 'material', 'Brick': 'material', 'Paint': 'material', 'Pipe': 'material',
  'Labour': 'manpower', 'Wages': 'manpower', 'Supervisor': 'manpower', 'Salary': 'manpower',
  'JCB': 'machinery', 'Roller': 'machinery', 'Crane': 'machinery', 'Excavator': 'machinery',
  'Mixer': 'machinery', 'Paver': 'machinery', 'Equipment': 'machinery', 'Rental': 'machinery',
  'Transport': 'movement', 'Freight': 'movement', 'Fuel': 'movement', 'Diesel': 'movement',
  'Testing': 'misc', 'Office': 'misc', 'Safety': 'misc', 'Insurance': 'misc',
  'Electricity': 'misc', 'Water': 'misc', 'Site': 'misc', 'Signage': 'misc',
};

function guessType(category, description) {
  const text = `${category} ${description}`.toLowerCase();
  for (const [keyword, type] of Object.entries(TYPE_FROM_CATEGORY)) {
    if (text.includes(keyword.toLowerCase())) return type;
  }
  return 'misc';
}

/**
 * QuickExpenseModal — Simplified, mobile-friendly expense entry
 * Props: show, onClose, projectId, onSaved
 */
export default function QuickExpenseModal({ show, onClose, projectId, onSaved }) {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [vendor, setVendor] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    if (show && projectId) {
      api.get(`/projects/${projectId}/expenses?limit=50`).then(r => {
        const cats = {};
        (r.data.data || []).forEach(e => {
          if (e.category) cats[e.category] = (cats[e.category] || 0) + 1;
        });
        const sorted = Object.entries(cats)
          .sort((a, b) => b[1] - a[1])
          .map(([name, count]) => ({ name, count }));
        setSuggestions(sorted.slice(0, 8));
      }).catch(() => {});
    }
  }, [show, projectId]);

  if (!show) return null;

  const detectedType = guessType(category, description);
  const typeColors = {
    material: { bg: 'rgba(59,130,246,0.1)', color: 'var(--blue)', label: 'Material' },
    manpower: { bg: 'rgba(245,158,11,0.1)', color: 'var(--amber)', label: 'Manpower' },
    machinery: { bg: 'rgba(139,92,246,0.1)', color: 'var(--purple)', label: 'Machinery' },
    movement: { bg: 'rgba(20,184,166,0.1)', color: 'var(--teal)', label: 'Movement' },
    misc: { bg: 'rgba(148,163,184,0.1)', color: 'var(--text-muted)', label: 'Miscellaneous' },
  };
  const tc = typeColors[detectedType];

  const handleSave = async () => {
    if (!amount || !description) {
      setError('Amount and description are required');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await api.post(`/projects/${projectId}/expenses`, {
        expense_type: detectedType,
        category: category || 'General',
        amount: parseFloat(amount),
        expense_date: date,
        description,
        vendor_name: vendor || null
      });
      onSaved?.();
      onClose();
      setAmount(''); setDescription(''); setCategory(''); setVendor('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add expense');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    }} onClick={onClose}>
      <div style={{
        background: 'var(--surface)', border: '1px solid var(--border-dark)',
        borderRadius: 16, padding: 0, width: 420, maxWidth: '92vw', overflow: 'hidden'
      }} onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div style={{
          padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          borderBottom: '1px solid var(--border-dark)', background: 'var(--surface-dark)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 8,
              background: 'rgba(245,158,11,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <Zap size={16} color="var(--amber)" />
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 15 }}>Quick Expense</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Add expense in seconds</div>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
            <X size={18} />
          </button>
        </div>

        <div style={{ padding: 20 }}>
          {/* Amount — BIG */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6, display: 'block' }}>
              Amount (₹) *
            </label>
            <div style={{ position: 'relative' }}>
              <DollarSign size={18} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--amber)' }} />
              <input
                type="number"
                className="form-input"
                style={{ fontSize: 24, fontWeight: 700, paddingLeft: 38, height: 56, textAlign: 'center' }}
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="0"
                autoFocus
              />
            </div>
          </div>

          {/* What — Description */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6, display: 'block' }}>
              <FileText size={11} style={{ marginRight: 4 }} /> What is this for? *
            </label>
            <input
              className="form-input"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="e.g. GSB aggregate supply from quarry"
            />
          </div>

          {/* Category with suggestions */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6, display: 'block' }}>
              <Tag size={11} style={{ marginRight: 4 }} /> Category
            </label>
            <input
              className="form-input"
              value={category}
              onChange={e => { setCategory(e.target.value); setShowSuggestions(true); }}
              onFocus={() => setShowSuggestions(true)}
              placeholder="e.g. Sand & Aggregate"
            />
            {showSuggestions && suggestions.length > 0 && (
              <div style={{
                display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8
              }}>
                {suggestions.filter(s => !category || s.name.toLowerCase().includes(category.toLowerCase())).map(s => (
                  <button
                    key={s.name}
                    type="button"
                    style={{
                      padding: '4px 10px', borderRadius: 20, fontSize: 11, cursor: 'pointer',
                      background: category === s.name ? 'var(--amber)' : 'var(--surface-dark)',
                      color: category === s.name ? '#000' : 'var(--text-secondary)',
                      border: `1px solid ${category === s.name ? 'var(--amber)' : 'var(--border-dark)'}`,
                      transition: 'var(--transition)'
                    }}
                    onClick={() => { setCategory(s.name); setShowSuggestions(false); }}
                  >
                    {s.name} <span style={{ opacity: 0.5 }}>({s.count})</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Auto-detected type */}
          {(category || description) && (
            <div style={{
              padding: '8px 12px', borderRadius: 8, marginBottom: 16,
              background: tc.bg, border: `1px solid ${tc.color}22`,
              display: 'flex', alignItems: 'center', gap: 8, fontSize: 12
            }}>
              <span style={{ color: tc.color, fontWeight: 600 }}>Auto-detected:</span>
              <span className="badge" style={{ background: tc.bg, color: tc.color, borderColor: tc.color }}>{tc.label}</span>
            </div>
          )}

          {/* Date & Vendor — side by side */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
            <div>
              <label style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6, display: 'block' }}>
                <Calendar size={11} style={{ marginRight: 4 }} /> Date
              </label>
              <input type="date" className="form-input" value={date} onChange={e => setDate(e.target.value)} />
            </div>
            <div>
              <label style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6, display: 'block' }}>
                Vendor (optional)
              </label>
              <input className="form-input" value={vendor} onChange={e => setVendor(e.target.value)} placeholder="e.g. Winterfell Quarries" />
            </div>
          </div>

          {error && (
            <div style={{ padding: '8px 12px', background: 'rgba(239,68,68,0.1)', color: 'var(--red)', borderRadius: 6, fontSize: 12, marginBottom: 12 }}>
              {error}
            </div>
          )}

          <button
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', height: 44, fontSize: 14 }}
            onClick={handleSave}
            disabled={saving || !amount || !description}
          >
            {saving ? 'Adding...' : '⚡ Add Expense'}
          </button>
        </div>
      </div>
    </div>
  );
}
