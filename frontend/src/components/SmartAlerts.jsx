import { AlertTriangle, Clock, CheckCircle, TrendingUp, AlertCircle, Bell, ChevronDown, ChevronUp } from 'lucide-react';
import { fmtFull } from './KPICard';
import { useState } from 'react';

/**
 * SmartAlerts — Generates contextual alerts from project dashboard data.
 * Props: data (full dashboard data), budgetData (budget info)
 */
export default function SmartAlerts({ data, budgetData }) {
  const [expanded, setExpanded] = useState(true);
  if (!data) return null;

  const alerts = generateAlerts(data, budgetData);
  if (alerts.length === 0) return null;

  const criticalCount = alerts.filter(a => a.severity === 'critical').length;
  const warningCount = alerts.filter(a => a.severity === 'warning').length;

  return (
    <div className="section-card" style={{ marginBottom: 16, border: criticalCount > 0 ? '1px solid rgba(239,68,68,0.3)' : '1px solid var(--border-dark)' }}>
      <div
        onClick={() => setExpanded(!expanded)}
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', userSelect: 'none' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: criticalCount > 0 ? 'rgba(239,68,68,0.15)' : 'rgba(245,158,11,0.15)',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <Bell size={16} color={criticalCount > 0 ? 'var(--red)' : 'var(--amber)'} />
          </div>
          <div>
            <div style={{ fontWeight: 600, fontSize: 14 }}>Smart Alerts</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              {criticalCount > 0 && <span style={{ color: 'var(--red)' }}>{criticalCount} critical</span>}
              {criticalCount > 0 && warningCount > 0 && ' · '}
              {warningCount > 0 && <span style={{ color: 'var(--amber)' }}>{warningCount} warning</span>}
              {criticalCount === 0 && warningCount === 0 && <span style={{ color: 'var(--green)' }}>All clear</span>}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="badge" style={{
            background: criticalCount > 0 ? 'rgba(239,68,68,0.15)' : warningCount > 0 ? 'rgba(245,158,11,0.15)' : 'rgba(16,185,129,0.15)',
            color: criticalCount > 0 ? 'var(--red)' : warningCount > 0 ? 'var(--amber)' : 'var(--green)',
            fontSize: 11
          }}>
            {alerts.length} alert{alerts.length !== 1 ? 's' : ''}
          </span>
          {expanded ? <ChevronUp size={14} color="var(--text-muted)" /> : <ChevronDown size={14} color="var(--text-muted)" />}
        </div>
      </div>

      {expanded && (
        <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {alerts.map((alert, i) => (
            <AlertItem key={i} alert={alert} />
          ))}
        </div>
      )}
    </div>
  );
}

function AlertItem({ alert }) {
  const config = {
    critical: { color: 'var(--red)', bg: 'rgba(239,68,68,0.08)', icon: AlertCircle, border: 'rgba(239,68,68,0.2)' },
    warning:  { color: 'var(--amber)', bg: 'rgba(245,158,11,0.08)', icon: AlertTriangle, border: 'rgba(245,158,11,0.2)' },
    info:     { color: 'var(--blue)', bg: 'rgba(96,165,250,0.08)', icon: TrendingUp, border: 'rgba(96,165,250,0.2)' },
    success:  { color: 'var(--green)', bg: 'rgba(16,185,129,0.08)', icon: CheckCircle, border: 'rgba(16,185,129,0.2)' },
  };

  const c = config[alert.severity] || config.info;
  const Icon = c.icon;

  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: 10,
      padding: '10px 14px', borderRadius: 8,
      background: c.bg, border: `1px solid ${c.border}`,
      transition: 'var(--transition)'
    }}>
      <Icon size={16} color={c.color} style={{ flexShrink: 0, marginTop: 1 }} />
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', lineHeight: 1.4 }}>
          {alert.title}
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
          {alert.detail}
        </div>
      </div>
      {alert.badge && (
        <span style={{
          fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 4,
          background: c.bg, color: c.color, border: `1px solid ${c.border}`,
          whiteSpace: 'nowrap', flexShrink: 0
        }}>
          {alert.badge}
        </span>
      )}
    </div>
  );
}

function generateAlerts(data, budgetData) {
  const alerts = [];
  const { budget_health, billing, execution, planning, ra_progression, top_boq_items } = data;

  // 1. Budget consumption alerts
  if (budget_health && budget_health.planned_budget > 0) {
    const pct = budget_health.budget_used_percent;
    if (pct >= 90) {
      alerts.push({
        severity: 'critical',
        title: `Budget is ${pct.toFixed(1)}% consumed — only ${fmtFull(budget_health.planned_budget - budget_health.total_expenses)} remaining`,
        detail: `Total expenses: ${fmtFull(budget_health.total_expenses)} of ${fmtFull(budget_health.planned_budget)} planned budget`,
        badge: `${pct.toFixed(0)}% used`
      });
    } else if (pct >= 70) {
      alerts.push({
        severity: 'warning',
        title: `Budget consumption at ${pct.toFixed(1)}% — approaching caution zone`,
        detail: `Remaining: ${fmtFull(budget_health.planned_budget - budget_health.total_expenses)}`,
        badge: `${pct.toFixed(0)}% used`
      });
    }
  }

  // 2. Payment pending alerts
  if (billing && billing.pending_payment > 0) {
    const pendingDays = ra_progression?.length > 0
      ? Math.floor((Date.now() - new Date(ra_progression[ra_progression.length - 1]?.certified_date || ra_progression[ra_progression.length - 1]?.created_at || Date.now()).getTime()) / 86400000)
      : 0;

    if (pendingDays > 30) {
      alerts.push({
        severity: 'critical',
        title: `Payment of ${fmtFull(billing.pending_payment)} pending for over ${pendingDays} days`,
        detail: 'Follow up with the client immediately. Certified amount awaiting payment.',
        badge: `${pendingDays} days`
      });
    } else if (billing.pending_payment > 0) {
      alerts.push({
        severity: 'warning',
        title: `${fmtFull(billing.pending_payment)} payment pending`,
        detail: `Certified: ${fmtFull(billing.certified_amount)} | Received: ${fmtFull(billing.payment_received)}`,
        badge: 'Payment Due'
      });
    }
  }

  // 3. BOQ exceeded alerts
  if (top_boq_items) {
    const exceeded = top_boq_items.filter(b =>
      parseFloat(b.executed_quantity) > parseFloat(b.planned_quantity) && parseFloat(b.planned_quantity) > 0
    );
    exceeded.forEach(b => {
      const overPct = ((parseFloat(b.executed_quantity) / parseFloat(b.planned_quantity) - 1) * 100).toFixed(1);
      alerts.push({
        severity: 'warning',
        title: `${b.item_code} executed quantity exceeds BOQ by ${overPct}%`,
        detail: `Planned: ${parseFloat(b.planned_quantity).toLocaleString()} ${b.unit} | Executed: ${parseFloat(b.executed_quantity).toLocaleString()} ${b.unit}`,
        badge: `+${overPct}%`
      });
    });
  }

  // 4. No RA Bill in last 30 days
  if (execution && execution.total_ra_bills > 0) {
    const latestBillDate = ra_progression?.[ra_progression.length - 1]?.bill_period_to;
    if (latestBillDate) {
      const daysSince = Math.floor((Date.now() - new Date(latestBillDate).getTime()) / 86400000);
      if (daysSince > 30) {
        alerts.push({
          severity: 'warning',
          title: `No RA Bill submitted in the last ${daysSince} days`,
          detail: `Last bill period ended on ${latestBillDate}. Consider submitting the next bill.`,
          badge: `${daysSince} days ago`
        });
      }
    }
  }

  // 5. Profit health
  if (budget_health && budget_health.current_profit < 0) {
    alerts.push({
      severity: 'critical',
      title: `Project currently at a loss of ${fmtFull(Math.abs(budget_health.current_profit))}`,
      detail: `Revenue: ${fmtFull(budget_health.total_received)} | Expenses: ${fmtFull(budget_health.total_expenses)}`,
      badge: 'Loss'
    });
  }

  // 6. Completion milestones
  if (planning) {
    const totalItems = planning.total_boq_items;
    const completed = planning.completed_items;
    if (completed > 0 && completed < totalItems) {
      alerts.push({
        severity: 'success',
        title: `${completed} of ${totalItems} BOQ items are 100% complete`,
        detail: `Average completion: ${planning.avg_completion?.toFixed(1)}% | In Progress: ${planning.in_progress_items}`,
        badge: `${completed}/${totalItems}`
      });
    }
    if (completed === totalItems && totalItems > 0) {
      alerts.push({
        severity: 'success',
        title: `All ${totalItems} BOQ items are complete! Project ready for closure.`,
        detail: 'Consider marking the project as completed and generating the final bill.',
        badge: '100%'
      });
    }
  }

  // 7. No expenses recorded yet
  if (budget_health && budget_health.total_expenses === 0 && execution?.amount_upto_date > 0) {
    alerts.push({
      severity: 'info',
      title: 'No expenses recorded yet',
      detail: 'You have executed work worth ' + fmtFull(execution.amount_upto_date) + ' but no expenses have been logged. Track your costs to monitor profitability.',
      badge: 'Action'
    });
  }

  // Sort: critical first, then warning, then info, then success
  const order = { critical: 0, warning: 1, info: 2, success: 3 };
  alerts.sort((a, b) => (order[a.severity] ?? 4) - (order[b.severity] ?? 4));

  return alerts;
}
