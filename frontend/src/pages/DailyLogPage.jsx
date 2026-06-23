import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Plus, X, Cloud, Sun, CloudRain, Wind, Users, Wrench, AlertTriangle, BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import api from '../api/axios';

const WEATHER_OPTIONS = [
  { value: 'sunny',   label: 'Sunny',   icon: Sun },
  { value: 'cloudy',  label: 'Cloudy',  icon: Cloud },
  { value: 'rainy',   label: 'Rainy',   icon: CloudRain },
  { value: 'windy',   label: 'Windy',   icon: Wind },
  { value: 'hot',     label: 'Hot',     icon: Sun },
];

const WEATHER_COLORS = {
  sunny:  { bg: 'rgba(245,158,11,0.12)', color: '#F59E0B' },
  cloudy: { bg: 'rgba(148,163,184,0.12)', color: '#94A3B8' },
  rainy:  { bg: 'rgba(59,130,246,0.12)', color: '#3B82F6' },
  windy:  { bg: 'rgba(20,184,166,0.12)', color: '#14B8A6' },
  hot:    { bg: 'rgba(239,68,68,0.12)', color: '#EF4444' },
};

function WeatherIcon({ weather, size = 14 }) {
  const opt = WEATHER_OPTIONS.find(w => w.value === weather);
  if (!opt) return null;
  const Icon = opt.icon;
  const colors = WEATHER_COLORS[weather] || {};
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: '2px 8px', borderRadius: 12, fontSize: 11,
      background: colors.bg, color: colors.color,
    }}>
      <Icon size={size} /> {opt.label}
    </span>
  );
}

function LogCard({ log, onDelete }) {
  const [expanded, setExpanded] = useState(false);
  const dateObj = new Date(log.log_date);
  const dayName = dateObj.toLocaleDateString('en-IN', { weekday: 'long' });
  const dateStr = dateObj.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });

  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border-dark)',
      borderRadius: 12, marginBottom: 12, overflow: 'hidden',
      transition: 'var(--transition)',
    }}>
      {/* Header */}
      <div
        style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }}
        onClick={() => setExpanded(e => !e)}
      >
        <div style={{
          width: 44, height: 44, borderRadius: 10, background: 'var(--surface-dark)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flexShrink: 0
        }}>
          <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1 }}>
            {dateObj.getDate()}
          </div>
          <div style={{ fontSize: 9, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            {dateObj.toLocaleDateString('en-IN', { month: 'short' })}
          </div>
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{dayName}</span>
            {log.weather && <WeatherIcon weather={log.weather} />}
          </div>
          <div style={{
            fontSize: 13, color: 'var(--text-primary)', overflow: 'hidden',
            textOverflow: 'ellipsis', whiteSpace: expanded ? 'normal' : 'nowrap'
          }}>
            {log.work_summary}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
          {log.manpower_count > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--amber)' }}>
              <Users size={13} /> {log.manpower_count}
            </div>
          )}
          {log.issues && (
            <AlertTriangle size={14} color="var(--red)" title="Has issues" />
          )}
          {expanded ? <ChevronUp size={16} color="var(--text-muted)" /> : <ChevronDown size={16} color="var(--text-muted)" />}
        </div>
      </div>

      {/* Expanded body */}
      {expanded && (
        <div style={{ borderTop: '1px solid var(--border-dark)', padding: '14px 18px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginBottom: 12 }}>
            {log.manpower_count > 0 && (
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>Manpower</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                  <Users size={13} color="var(--amber)" /> {log.manpower_count} workers
                </div>
              </div>
            )}
            {log.equipment_deployed && (
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>Equipment</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                  <Wrench size={13} color="var(--purple)" /> {log.equipment_deployed}
                </div>
              </div>
            )}
            {log.logged_by_name && (
              <div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>Logged by</div>
                <div style={{ fontSize: 13 }}>{log.logged_by_name}</div>
              </div>
            )}
          </div>

          {log.work_summary && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Work Summary</div>
              <div style={{
                fontSize: 13, lineHeight: 1.6, color: 'var(--text-secondary)',
                background: 'var(--surface-dark)', borderRadius: 8, padding: '10px 12px',
                whiteSpace: 'pre-wrap'
              }}>
                {log.work_summary}
              </div>
            </div>
          )}

          {log.issues && (
            <div style={{
              padding: '10px 12px', background: 'rgba(239,68,68,0.07)',
              border: '1px solid rgba(239,68,68,0.2)', borderRadius: 8
            }}>
              <div style={{ fontSize: 11, color: 'var(--red)', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                <AlertTriangle size={11} /> Issues / Blockers
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' }}>{log.issues}</div>
            </div>
          )}

          <div style={{ marginTop: 10, display: 'flex', justifyContent: 'flex-end' }}>
            <button
              className="btn btn-ghost btn-sm"
              style={{ color: 'var(--red)', borderColor: 'rgba(239,68,68,0.3)', fontSize: 11 }}
              onClick={() => onDelete(log.log_id)}
            >
              <X size={12} /> Delete
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function AddLogModal({ projectId, onClose, onSaved }) {
  const today = new Date().toISOString().split('T')[0];
  const [form, setForm] = useState({
    log_date: today, weather: 'sunny', manpower_count: '',
    equipment_deployed: '', work_summary: '', issues: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    if (!form.work_summary.trim()) {
      setError('Work summary is required');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await api.post(`/projects/${projectId}/daily-logs`, {
        ...form,
        manpower_count: parseInt(form.manpower_count) || 0,
      });
      onSaved();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save log');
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
        borderRadius: 16, width: 540, maxWidth: '95vw', maxHeight: '90vh',
        overflow: 'auto', padding: 24
      }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 16 }}>📋 Add Site Diary Entry</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Record today's site activities</div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
          <div>
            <label style={{ fontSize: 11, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Date *</label>
            <input type="date" className="form-input" value={form.log_date}
              onChange={e => setForm(f => ({ ...f, log_date: e.target.value }))} />
          </div>
          <div>
            <label style={{ fontSize: 11, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Manpower Count</label>
            <input type="number" className="form-input" value={form.manpower_count}
              placeholder="e.g. 25" min="0"
              onChange={e => setForm(f => ({ ...f, manpower_count: e.target.value }))} />
          </div>
        </div>

        <div style={{ marginBottom: 12 }}>
          <label style={{ fontSize: 11, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Weather</label>
          <div style={{ display: 'flex', gap: 8 }}>
            {WEATHER_OPTIONS.map(w => {
              const Icon = w.icon;
              const selected = form.weather === w.value;
              const colors = WEATHER_COLORS[w.value] || {};
              return (
                <button
                  key={w.value}
                  type="button"
                  onClick={() => setForm(f => ({ ...f, weather: w.value }))}
                  style={{
                    padding: '6px 12px', borderRadius: 8, fontSize: 12, cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: 4,
                    background: selected ? colors.bg : 'var(--surface-dark)',
                    color: selected ? colors.color : 'var(--text-muted)',
                    border: `1px solid ${selected ? colors.color : 'var(--border-dark)'}`,
                  }}
                >
                  <Icon size={12} /> {w.label}
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ marginBottom: 12 }}>
          <label style={{ fontSize: 11, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Equipment Deployed</label>
          <input className="form-input" value={form.equipment_deployed}
            placeholder="e.g. JCB ×2, Concrete Pump ×1, Roller ×1"
            onChange={e => setForm(f => ({ ...f, equipment_deployed: e.target.value }))} />
        </div>

        <div style={{ marginBottom: 12 }}>
          <label style={{ fontSize: 11, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Work Summary *</label>
          <textarea
            className="form-input"
            rows={4}
            style={{ resize: 'vertical', fontFamily: 'inherit' }}
            value={form.work_summary}
            placeholder="e.g. Completed 200 CUM earthwork at Chainage 1+200 to 1+400. Concrete pour for pier P3 started."
            onChange={e => setForm(f => ({ ...f, work_summary: e.target.value }))}
          />
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 11, color: 'var(--red)', display: 'block', marginBottom: 6 }}>
            <AlertTriangle size={11} style={{ marginRight: 4 }} /> Issues / Blockers (optional)
          </label>
          <textarea
            className="form-input"
            rows={2}
            style={{ resize: 'vertical', fontFamily: 'inherit', borderColor: form.issues ? 'rgba(239,68,68,0.4)' : undefined }}
            value={form.issues}
            placeholder="e.g. Rain expected tomorrow. Material delivery delayed by supplier."
            onChange={e => setForm(f => ({ ...f, issues: e.target.value }))}
          />
        </div>

        {error && (
          <div style={{ padding: '8px 12px', background: 'rgba(239,68,68,0.1)', color: 'var(--red)', borderRadius: 6, fontSize: 12, marginBottom: 12 }}>
            {error}
          </div>
        )}

        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-ghost" style={{ flex: 1 }} onClick={onClose}>Cancel</button>
          <button
            className="btn btn-primary"
            style={{ flex: 2, justifyContent: 'center' }}
            onClick={handleSave}
            disabled={saving || !form.work_summary.trim()}
          >
            {saving ? 'Saving...' : '📋 Save Site Log'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function DailyLogPage() {
  const { id } = useParams();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [total, setTotal] = useState(0);

  const load = () => {
    setLoading(true);
    api.get(`/projects/${id}/daily-logs?limit=50`).then(r => {
      setLogs(r.data.data || []);
      setTotal(r.data.total || 0);
    }).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(load, [id]);

  const handleDelete = async (logId) => {
    if (!window.confirm('Delete this site log entry?')) return;
    try {
      await api.delete(`/projects/${id}/daily-logs/${logId}`);
      load();
    } catch (e) {
      alert('Failed to delete: ' + (e.response?.data?.error || e.message));
    }
  };

  // Compute quick stats
  const totalManpower = logs.reduce((s, l) => s + (parseInt(l.manpower_count) || 0), 0);
  const logsWithIssues = logs.filter(l => l.issues).length;
  const lastLog = logs[0];

  return (
    <div className="fade-in">
      <div className="page-header">
        <div>
          <div className="page-title">📋 Site Diary</div>
          <div className="page-subtitle">Daily work logs, manpower & site activity records</div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
          <Plus size={14} /> Add Today's Log
        </button>
      </div>

      {/* KPI Row */}
      <div className="kpi-grid kpi-grid-4 mb-24">
        <div className="kpi-card blue">
          <div className="kpi-icon blue"><BookOpen /></div>
          <div className="kpi-label">Total Entries</div>
          <div className="kpi-value blue">{total}</div>
          <div className="kpi-sub">site diary logs</div>
        </div>
        <div className="kpi-card amber">
          <div className="kpi-icon amber"><Users /></div>
          <div className="kpi-label">Total Manpower Days</div>
          <div className="kpi-value amber">{totalManpower.toLocaleString('en-IN')}</div>
          <div className="kpi-sub">worker-days logged</div>
        </div>
        <div className="kpi-card red">
          <div className="kpi-icon red"><AlertTriangle /></div>
          <div className="kpi-label">Logs with Issues</div>
          <div className="kpi-value red">{logsWithIssues}</div>
          <div className="kpi-sub">entries with blockers</div>
        </div>
        <div className="kpi-card green">
          <div className="kpi-icon green"><Sun /></div>
          <div className="kpi-label">Last Entry</div>
          <div className="kpi-value green" style={{ fontSize: 14 }}>
            {lastLog ? new Date(lastLog.log_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : '—'}
          </div>
          <div className="kpi-sub">{lastLog?.weather || 'no logs yet'}</div>
        </div>
      </div>

      {/* Log Timeline */}
      <div className="section-card">
        <div className="section-header">
          <div className="section-title"><BookOpen /> Site Diary — {total} Entries</div>
        </div>

        {loading ? (
          <div style={{ padding: 40, textAlign: 'center' }}><div className="loader" /></div>
        ) : logs.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>📋</div>
            <div style={{ fontSize: 14, marginBottom: 8 }}>No site logs yet</div>
            <div style={{ fontSize: 12 }}>Add your first daily work log using the button above</div>
          </div>
        ) : (
          <div style={{ padding: '4px 0' }}>
            {logs.map(log => (
              <LogCard key={log.log_id} log={log} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>

      {showAdd && (
        <AddLogModal
          projectId={id}
          onClose={() => setShowAdd(false)}
          onSaved={() => { setShowAdd(false); load(); }}
        />
      )}
    </div>
  );
}
