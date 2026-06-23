import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../App';
import { fmt } from '../components/KPICard';
import AnimatedCounter from '../components/AnimatedCounter';
import ProjectsTable from '../components/ProjectsTable';
import {
  FolderKanban, TrendingUp, DollarSign, AlertCircle,
  Plus, ChevronRight, Activity, Wallet, TrendingDown,
  ChevronDown
} from 'lucide-react';

// Mock SVG Sparkline generator
const Sparkline = ({ color }) => (
  <svg width="60" height="20" viewBox="0 0 60 20" style={{ stroke: color, fill: 'none', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' }}>
    <path d="M 0 15 Q 5 12 10 14 T 20 10 T 30 12 T 40 5 T 50 8 T 60 2" />
  </svg>
);

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/projects').then(r => {
      setProjects(r.data.data || []);
    }).finally(() => setLoading(false));
  }, []);

  const totalReceived  = projects.reduce((s, p) => s + parseFloat(p.total_received || 0), 0);
  const totalContracts = projects.reduce((s, p) => s + parseFloat(p.contract_value || 0), 0);
  const totalExpenses  = projects.reduce((s, p) => s + parseFloat(p.total_expenses || 0), 0);
  const totalPlannedBudget = projects.reduce((s, p) => s + parseFloat(p.planned_budget || 0), 0);
  const portfolioBudgetPercent = totalPlannedBudget > 0
    ? Math.round((totalExpenses / totalPlannedBudget) * 10000) / 100
    : 0;

  // Sort projects: red first, then orange, then green
  const statusOrder = { red: 0, orange: 1, green: 2 };
  const sortedProjects = [...projects].sort((a, b) => {
    const aOrder = statusOrder[a.budget_status] ?? 2;
    const bOrder = statusOrder[b.budget_status] ?? 2;
    return aOrder - bOrder;
  });

  return (
    <div className="fade-in">
      {/* Header */}
      <div className="page-header stagger-1">
        <div>
          <div className="page-title">Dashboard</div>
          <div className="page-subtitle">
            Welcome back, {user?.name} · {user?.org_name}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-ghost" style={{ border: '1px solid var(--border-dark)' }}>
            Import Data
          </button>
          <button className="btn btn-primary" onClick={() => navigate('/projects/new')}>
            <Plus size={15} /> New Project <ChevronDown size={14} style={{ marginLeft: 4 }} />
          </button>
        </div>
      </div>

      {/* Portfolio KPI Cards */}
      {loading ? (
        <div className="kpi-grid kpi-grid-4 mb-24">
          {[1,2,3,4].map(i => <div key={i} className="skeleton-card skeleton-block" style={{ height: 120 }}></div>)}
        </div>
      ) : (
        <div className="kpi-grid kpi-grid-4 mb-24">
        <div className="kpi-card amber stagger-2">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div className="kpi-icon amber"><FolderKanban /></div>
            <Sparkline color="var(--amber)" />
          </div>
          <div className="kpi-label">Total Projects</div>
          <div className="kpi-value amber"><AnimatedCounter value={projects.length} /></div>
          <div className="kpi-sub" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ color: 'var(--green)' }}>↑ 12%</span> vs last month
          </div>
        </div>
        <div className="kpi-card green stagger-3">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div className="kpi-icon green"><DollarSign /></div>
            <Sparkline color="var(--green)" />
          </div>
          <div className="kpi-label">Total Contract Value</div>
          <div className="kpi-value green"><AnimatedCounter value={totalContracts} isCurrency={true} /></div>
          <div className="kpi-sub" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ color: 'var(--green)' }}>↑ 5%</span> new contracts
          </div>
        </div>
        <div className="kpi-card red stagger-4">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div className="kpi-icon red"><TrendingDown /></div>
            <Sparkline color="var(--red)" />
          </div>
          <div className="kpi-label">Total Expenses</div>
          <div className="kpi-value red"><AnimatedCounter value={totalExpenses} isCurrency={true} /></div>
          <div className="kpi-sub" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ color: 'var(--red)' }}>↑ 8%</span> this month
          </div>
        </div>
        <div className="kpi-card purple stagger-5">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div className="kpi-icon purple"><Activity /></div>
            <Sparkline color="var(--purple)" />
          </div>
          <div className="kpi-label">Portfolio Budget Used</div>
          <div className="kpi-value purple"><AnimatedCounter value={portfolioBudgetPercent} />%</div>
          <div className="kpi-sub" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ color: 'var(--green)' }}>Healthy</span> overall margin
          </div>
        </div>
        </div>
      )}

      {/* All Projects — Shared Component */}
      <div className="stagger-5" style={{ animationDelay: '0.3s' }}>
        <ProjectsTable projects={sortedProjects} loading={loading} />
      </div>
    </div>
  );
}
