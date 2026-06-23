import { useState, useEffect } from 'react';
import { Upload, Pencil, CreditCard, RefreshCw, BarChart3, X, Clock, FileSpreadsheet } from 'lucide-react';

// Event type → human-readable label
const EVENT_LABELS = {
  excel_import: 'Excel Import',
  manual_boq_entry: 'Manual Entry',
  manual_ra_bill: 'Manual Entry',
  manual_measurement: 'Manual Entry',
  manual_expense: 'Manual Entry',
  payment_recorded: 'Payment Update',
  stage_changed: 'Stage Update',
  boq_updated: 'BOQ Update',
  measurement_added: 'Measurement Entry',
};

// Event type → icon
function EventIcon({ type, size = 14 }) {
  switch (type) {
    case 'excel_import': return <Upload size={size} />;
    case 'payment_recorded': return <CreditCard size={size} />;
    case 'stage_changed': return <RefreshCw size={size} />;
    case 'boq_updated': return <BarChart3 size={size} />;
    default: return <Pencil size={size} />;
  }
}

// Format date in IST
function formatIST(dateStr) {
  if (!dateStr) return 'Date not recorded';
  try {
    return new Date(dateStr).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  } catch {
    return 'Date not recorded';
  }
}

// Freshness color
function getFreshnessColor(dateStr) {
  if (!dateStr) return 'var(--red)';
  const diffDays = (Date.now() - new Date(dateStr).getTime()) / 86400000;
  if (diffDays <= 7) return 'var(--green)';
  if (diffDays <= 30) return 'var(--amber)';
  return 'var(--red)';
}

function getFreshnessLabel(dateStr) {
  if (!dateStr) return 'No data';
  const diffDays = (Date.now() - new Date(dateStr).getTime()) / 86400000;
  if (diffDays <= 7) return 'Fresh';
  if (diffDays <= 30) return 'Aging';
  return 'Stale';
}

// Format currency
function fmtCurrency(val) {
  if (val == null || isNaN(val)) return '';
  return '₹' + parseFloat(val).toLocaleString('en-IN');
}

// ─── History Panel ────────────────────────────────────────────
function HistoryPanel({ events = [], module, onClose }) {
  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <>
      <div className="history-backdrop" onClick={onClose} />
      <div className="history-panel">
        <div className="history-panel-header">
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>
              <Clock size={16} style={{ marginRight: 8, verticalAlign: -2 }} />
              Data History — {module}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
              {events.length} event{events.length !== 1 ? 's' : ''} recorded
            </div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose} style={{ padding: 4 }}>
            <X size={18} />
          </button>
        </div>

        <div className="history-panel-body">
          {events.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
              <Clock size={32} style={{ marginBottom: 12, opacity: 0.5 }} />
              <div style={{ fontSize: 14, fontWeight: 500 }}>No data events recorded</div>
              <div style={{ fontSize: 12, marginTop: 4 }}>Import data or add entries to see history here.</div>
            </div>
          ) : (
            <div className="history-timeline">
              {events.map((e, i) => (
                <div key={e.event_id || i} className="timeline-item">
                  <div className="timeline-dot" style={{ background: getFreshnessColor(e.performed_at) }}>
                    <EventIcon type={e.event_type} size={10} />
                  </div>
                  <div className="timeline-content">
                    <div className="timeline-desc">{e.description || 'Data event'}</div>
                    <div className="timeline-meta">
                      <span>{formatIST(e.performed_at)}</span>
                      <span style={{ margin: '0 6px' }}>·</span>
                      <span>{e.performed_by_name || 'System'}</span>
                    </div>
                    {(e.amount_before != null || e.amount_after != null) && (
                      <div className="timeline-change">
                        {e.amount_before != null && <span style={{ color: 'var(--text-muted)' }}>{fmtCurrency(e.amount_before)}</span>}
                        {e.amount_before != null && e.amount_after != null && <span style={{ margin: '0 4px' }}>→</span>}
                        {e.amount_after != null && (
                          <span style={{ color: parseFloat(e.amount_after) >= parseFloat(e.amount_before || 0) ? 'var(--green)' : 'var(--red)' }}>
                            {fmtCurrency(e.amount_after)}
                          </span>
                        )}
                      </div>
                    )}
                    {(e.quantity_before != null || e.quantity_after != null) && (
                      <div className="timeline-change">
                        <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>Qty: </span>
                        {e.quantity_before != null && <span>{e.quantity_before}</span>}
                        {e.quantity_before != null && e.quantity_after != null && <span style={{ margin: '0 4px' }}>→</span>}
                        {e.quantity_after != null && <span style={{ color: 'var(--green)' }}>{e.quantity_after}</span>}
                      </div>
                    )}
                    {e.file_name && (
                      <div style={{ fontSize: 11, color: 'var(--blue)', display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                        <FileSpreadsheet size={10} /> {e.file_name}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

// ─── Main Component ───────────────────────────────────────────
export default function DataFreshnessIndicator({
  lastUpdatedAt,
  lastEventType,
  updatedBy,
  eventCount,
  module,
  events = [],
  compact = false,
}) {
  const [showHistory, setShowHistory] = useState(false);

  const freshnessColor = getFreshnessColor(lastUpdatedAt);
  const freshnessLabel = getFreshnessLabel(lastUpdatedAt);
  const eventLabel = EVENT_LABELS[lastEventType] || lastEventType || 'Unknown';
  const displayUser = updatedBy || 'System';
  const displayCount = eventCount || 0;

  return (
    <>
      <div className="freshness-bar" style={compact ? { marginBottom: 8 } : {}}>
        <div className="freshness-left">
          <div className="freshness-dot" style={{ background: freshnessColor }} title={freshnessLabel} />
          <div className="freshness-info">
            <div className="freshness-date">
              {lastUpdatedAt ? `Last updated: ${formatIST(lastUpdatedAt)}` : 'No data recorded yet'}
            </div>
            {lastUpdatedAt && (
              <div className="freshness-meta">
                {displayUser} via {eventLabel} · {displayCount} update{displayCount !== 1 ? 's' : ''}
              </div>
            )}
          </div>
        </div>
        {events.length > 0 && (
          <button
            className="btn btn-ghost btn-sm freshness-history-btn"
            onClick={() => setShowHistory(true)}
            style={{ fontSize: 11, padding: '2px 8px', height: 'auto' }}
          >
            <Clock size={12} /> View History
          </button>
        )}
      </div>

      {showHistory && (
        <HistoryPanel
          events={events}
          module={module}
          onClose={() => setShowHistory(false)}
        />
      )}
    </>
  );
}

// Export helpers for use in other components
export { formatIST, getFreshnessColor, getFreshnessLabel, EVENT_LABELS };
