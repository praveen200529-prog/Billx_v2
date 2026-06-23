import { useState } from 'react';
import { X, TrendingUp, AlertTriangle } from 'lucide-react';
import { fmtFull } from './KPICard';
import api from '../api/axios';

/**
 * BOQProgressModal — Quick update executed quantity for a BOQ item
 * Props: show, onClose, item (BOQ row), projectId, onUpdated (callback)
 */
export default function BOQProgressModal({ show, onClose, item, projectId, onUpdated }) {
  const [qty, setQty] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  if (!show || !item) return null;

  const planned = parseFloat(item.planned_quantity) || 0;
  const currentExecuted = parseFloat(item.executed_quantity) || 0;
  const newQty = parseFloat(qty) || 0;
  const newPct = planned > 0 ? ((newQty / planned) * 100).toFixed(1) : 0;
  const exceeds = newQty > planned;
  const rate = parseFloat(item.unit_rate) || 0;
  const newAmount = newQty * rate;

  const handleSave = async () => {
    if (!qty || newQty <= 0) {
      setError('Enter a valid quantity');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const res = await api.post(`/projects/${projectId}/boq/${item.boq_id}/quick-update`, {
        executed_quantity: newQty
      });
      onUpdated?.(res.data.data);
      onClose();
      setQty('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update progress');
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
        borderRadius: 12, padding: 24, width: 440, maxWidth: '90vw'
      }} onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
          <div>
            <div style={{ fontWeight: 600, fontSize: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <TrendingUp size={18} color="var(--green)" /> Update Progress
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
              {item.item_code} — {item.description?.substring(0, 60)}{item.description?.length > 60 ? '...' : ''}
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
            <X size={18} />
          </button>
        </div>

        {/* Current Stats */}
        <div style={{
          display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 16,
          padding: 12, background: 'var(--surface-dark)', borderRadius: 8
        }}>
          <div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Planned</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--blue)' }}>{planned.toLocaleString('en-IN')} <span style={{ fontSize: 11, fontWeight: 400 }}>{item.unit}</span></div>
          </div>
          <div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Current Executed</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--amber)' }}>{currentExecuted.toLocaleString('en-IN')} <span style={{ fontSize: 11, fontWeight: 400 }}>{item.unit}</span></div>
          </div>
          <div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>Completion</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: item.completion_percent >= 100 ? 'var(--green)' : 'var(--amber)' }}>
              {parseFloat(item.completion_percent || 0).toFixed(1)}%
            </div>
          </div>
        </div>

        {/* Input */}
        <div className="form-group">
          <label className="form-label">New Executed Quantity ({item.unit})</label>
          <input
            type="number"
            className="form-input"
            value={qty}
            onChange={e => { setQty(e.target.value); setError(''); }}
            placeholder={`e.g. ${Math.floor(planned * 0.7)}`}
            autoFocus
            style={{ fontSize: 18, fontWeight: 600, textAlign: 'center' }}
          />
        </div>

        {/* Preview */}
        {qty && (
          <div style={{
            padding: 12, borderRadius: 8, marginBottom: 12,
            background: exceeds ? 'rgba(239,68,68,0.08)' : 'rgba(16,185,129,0.08)',
            border: `1px solid ${exceeds ? 'rgba(239,68,68,0.2)' : 'rgba(16,185,129,0.2)'}`
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
              <span style={{ color: 'var(--text-muted)' }}>New Completion</span>
              <span style={{ fontWeight: 700, color: exceeds ? 'var(--red)' : 'var(--green)' }}>{newPct}%</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
              <span style={{ color: 'var(--text-muted)' }}>Executed Value</span>
              <span className="mono" style={{ fontWeight: 600 }}>{fmtFull(newAmount)}</span>
            </div>

            {/* Progress bar */}
            <div style={{ marginTop: 8, height: 6, borderRadius: 3, background: 'var(--surface-dark)', overflow: 'hidden' }}>
              <div style={{
                height: '100%', borderRadius: 3, transition: 'width 0.3s ease',
                width: `${Math.min(parseFloat(newPct), 100)}%`,
                background: exceeds ? 'var(--red)' : parseFloat(newPct) >= 100 ? 'var(--green)' : 'var(--amber)'
              }} />
            </div>

            {exceeds && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8, fontSize: 11, color: 'var(--red)' }}>
                <AlertTriangle size={12} /> Exceeds BOQ quantity by {((newQty - planned) / planned * 100).toFixed(1)}%
              </div>
            )}
          </div>
        )}

        {error && (
          <div style={{ padding: '8px 12px', background: 'rgba(239,68,68,0.1)', color: 'var(--red)', borderRadius: 6, fontSize: 12, marginBottom: 12 }}>
            {error}
          </div>
        )}

        <button
          className="btn btn-primary"
          style={{ width: '100%', justifyContent: 'center' }}
          onClick={handleSave}
          disabled={saving || !qty}
        >
          {saving ? 'Saving...' : 'Update Progress'}
        </button>
      </div>
    </div>
  );
}
