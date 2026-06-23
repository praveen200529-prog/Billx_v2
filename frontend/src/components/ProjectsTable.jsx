import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { ChevronRight, Edit2, MoreVertical, SlidersHorizontal, Download, Search, LayoutGrid, List as ListIcon, FileText, FolderKanban } from 'lucide-react';
import { fmt } from './KPICard';

export default function ProjectsTable({ projects, loading, title = "All Projects", defaultView = "list" }) {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [hiddenColumns, setHiddenColumns] = useState([]);
  const [showColumnMenu, setShowColumnMenu] = useState(false);
  const [viewMode, setViewMode] = useState(defaultView);
  const [activeDropdown, setActiveDropdown] = useState(null);

  const avatarColors = ['var(--blue)', 'var(--amber)', 'var(--green)', 'var(--purple)'];

  const toggleColumn = (col) => {
    setHiddenColumns(prev => prev.includes(col) ? prev.filter(c => c !== col) : [...prev, col]);
  };

  // Filter projects
  const filtered = projects.filter(p => {
    if (statusFilter !== 'all' && p.status !== statusFilter) return false;
    if (searchTerm && !p.project_name.toLowerCase().includes(searchTerm.toLowerCase()) && !p.project_code.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  const handleExportCSV = () => {
    try {
      const headers = ['Project Code', 'Project Name', 'Client', 'Contract Value', 'Planned Budget', 'Expenses', 'Budget Used %', 'Status'];
      const rows = filtered.map(p => [
        p.project_code || 'N/A',
        p.project_name || 'N/A',
        p.client_name || 'N/A',
        p.contract_value || 0,
        p.planned_budget || 0,
        p.total_expenses || 0,
        p.budget_used_percent || 0,
        p.status || 'N/A'
      ]);
      
      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      ].join('\n');
      
      const encodedUri = encodeURI("data:text/csv;charset=utf-8," + csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `projects_portfolio_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      alert("Failed to export CSV: " + err.message);
    }
  };

  return (
    <div className="section-card" style={{ padding: 24 }}>
      {/* Header & Controls */}
      <div className="section-header" style={{ marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
        <div className="section-title" style={{ margin: 0 }}>{title}</div>
        
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          {/* Search */}
          <div className="global-search" style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              placeholder="Search projects..." 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              style={{ background: 'var(--bg-dark)', border: '1px solid var(--border-dark)', color: 'var(--text-primary)', padding: '6px 12px 6px 30px', borderRadius: 6, fontSize: 13, width: 200 }}
            />
          </div>
          
          {/* Status Filter */}
          <select 
            className="form-select" 
            style={{ width: 130, padding: '6px 10px', fontSize: 13 }}
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="ongoing">Ongoing</option>
            <option value="planned">Planned</option>
            <option value="on_hold">On Hold</option>
            <option value="completed">Completed</option>
          </select>
          
          <div style={{ position: 'relative' }}>
            <button className={`btn btn-ghost btn-sm ${showColumnMenu ? 'active' : ''}`} title="Columns" onClick={() => setShowColumnMenu(!showColumnMenu)} style={{ color: showColumnMenu ? 'var(--amber)' : '', borderColor: showColumnMenu ? 'var(--amber)' : '' }}>
              <SlidersHorizontal size={14} />
            </button>
            {showColumnMenu && (
              <div style={{ position: 'absolute', top: '100%', right: 0, marginTop: 4, background: 'var(--surface-dark)', border: '1px solid var(--border-dark)', borderRadius: 8, padding: 8, zIndex: 100, minWidth: 160, boxShadow: '0 4px 20px rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', padding: '4px 8px', marginBottom: 4 }}>Toggle Columns</div>
                {['Contract Value', 'Planned Budget', 'Expenses', 'Budget Used', 'Status', 'Profit Status'].map(col => (
                  <label key={col} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 8px', cursor: 'pointer', fontSize: 13, color: 'var(--text-primary)', borderRadius: 4, background: 'transparent' }} onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-hover)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <input type="checkbox" checked={!hiddenColumns.includes(col)} onChange={() => toggleColumn(col)} style={{ accentColor: 'var(--amber)' }} />
                    {col}
                  </label>
                ))}
              </div>
            )}
          </div>
          <button className="btn btn-ghost btn-sm" title="Export CSV" onClick={handleExportCSV}><Download size={14} /></button>
          
          <div style={{ display: 'flex', background: 'var(--bg-dark)', borderRadius: 6, padding: 4, border: '1px solid var(--border-dark)', marginLeft: 8 }}>
            <button 
              onClick={() => setViewMode('grid')}
              style={{ padding: '4px 8px', borderRadius: 4, background: viewMode === 'grid' ? 'var(--surface-hover)' : 'transparent', color: viewMode === 'grid' ? 'var(--text-primary)' : 'var(--text-muted)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
            >
              <LayoutGrid size={14} />
            </button>
            <button 
              onClick={() => setViewMode('list')}
              style={{ padding: '4px 8px', borderRadius: 4, background: viewMode === 'list' ? 'var(--surface-hover)' : 'transparent', color: viewMode === 'list' ? 'var(--text-primary)' : 'var(--text-muted)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
            >
              <ListIcon size={14} />
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'list' ? (
        <div className="table-responsive fade-in" style={{ margin: '0 -24px -24px -24px' }}>
          <table className="data-table">
          <thead>
            <tr>
              <th style={{ width: 40 }}><input type="checkbox" /></th>
              <th>Project Name</th>
              {!hiddenColumns.includes('Contract Value') && <th>Contract Value</th>}
              {!hiddenColumns.includes('Planned Budget') && <th>Planned Budget</th>}
              {!hiddenColumns.includes('Expenses') && <th>Expenses</th>}
              {!hiddenColumns.includes('Budget Used') && <th>Budget Used</th>}
              {!hiddenColumns.includes('Status') && <th>Status</th>}
              {!hiddenColumns.includes('Profit Status') && <th>Profit Status</th>}
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              // Skeleton Loader
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={`skel-${i}`}>
                  <td><input type="checkbox" disabled /></td>
                  <td><div className="skeleton-line" style={{ width: '80%' }} /></td>
                  {!hiddenColumns.includes('Contract Value') && <td><div className="skeleton-line" style={{ width: '60%' }} /></td>}
                  {!hiddenColumns.includes('Planned Budget') && <td><div className="skeleton-line" style={{ width: '60%' }} /></td>}
                  {!hiddenColumns.includes('Expenses') && <td><div className="skeleton-line" style={{ width: '60%' }} /></td>}
                  {!hiddenColumns.includes('Budget Used') && <td><div className="skeleton-line" style={{ width: '100%' }} /></td>}
                  {!hiddenColumns.includes('Status') && <td><div className="skeleton-line" style={{ width: '50%' }} /></td>}
                  {!hiddenColumns.includes('Profit Status') && <td><div className="skeleton-line" style={{ width: '70%' }} /></td>}
                  <td></td>
                </tr>
              ))
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={9} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>
                  No projects match your filters.
                </td>
              </tr>
            ) : (
              filtered.map(p => {
                const budgetUsed = parseFloat(p.budget_used_percent) || 0;
                const budgetStatus = p.budget_status || 'green';
                const currentProfit = parseFloat(p.current_profit) || 0;
                const plannedProfit = parseFloat(p.planned_profit) || 0;
                
                return (
                  <tr key={p.project_id}>
                    <td><input type="checkbox" /></td>
                    <td onClick={() => navigate(`/projects/${p.project_id}`)} style={{ cursor: 'pointer' }}>
                      <div style={{ color: 'var(--text-primary)', fontWeight: 500, fontSize: 14 }}>{p.project_name}</div>
                      <span className="mono" style={{ fontSize: 11, color: 'var(--amber)' }}>{p.project_code}</span>
                    </td>
                    {!hiddenColumns.includes('Contract Value') && <td className="mono" style={{ color: 'var(--text-secondary)' }}>{fmt(p.contract_value)}</td>}
                    {!hiddenColumns.includes('Planned Budget') && <td className="mono" style={{ color: 'var(--blue)' }}>{fmt(p.planned_budget)}</td>}
                    {!hiddenColumns.includes('Expenses') && <td className="mono" style={{ color: 'var(--red)' }}>{fmt(p.total_expenses)}</td>}
                    {!hiddenColumns.includes('Budget Used') && (
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div className="progress-bar-wrap" style={{ width: 80, height: 4, background: 'var(--border-dark)', borderRadius: 2, overflow: 'hidden' }}>
                            <div
                              style={{ 
                                height: '100%', 
                                width: `${Math.min(budgetUsed, 100)}%`, 
                                background: `var(--${budgetStatus === 'orange' ? 'amber' : budgetStatus})`,
                                transition: 'width 1s cubic-bezier(0.4, 0, 0.2, 1)'
                              }}
                            />
                          </div>
                          <span style={{ fontSize: 12, fontWeight: 600 }}>{budgetUsed}%</span>
                        </div>
                      </td>
                    )}
                    {!hiddenColumns.includes('Status') && (
                      <td>
                        <span className={`badge ${p.status === 'ongoing' ? 'badge-green' : p.status === 'planned' ? 'badge-blue' : 'badge-muted'}`}>
                          {p.status}
                        </span>
                      </td>
                    )}
                    {!hiddenColumns.includes('Profit Status') && (
                      <td>
                        <span className={`badge ${currentProfit >= plannedProfit ? 'badge-green' : 'badge-red'}`} style={{ gap: 4 }}>
                          <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'currentColor' }} />
                          {currentProfit >= plannedProfit ? 'On Track' : 'At Risk'}
                        </span>
                      </td>
                    )}
                    <td>
                      <div className="row-actions">
                        <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/projects/${p.project_id}/edit`)}><Edit2 size={14} /></button>
                        <button className="btn btn-ghost btn-sm"><MoreVertical size={14} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      ) : (
        <div className="fade-in" style={{ padding: '8px 0' }}>
          {loading ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
              {[1,2,3,4].map(i => <div key={`grid-skel-${i}`} className="skeleton-card skeleton-block" style={{ height: 200 }}></div>)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <FolderKanban size={48} style={{ color: 'var(--border-dark)', marginBottom: 16 }} />
              <h3 style={{ marginBottom: 8 }}>No Projects Found</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Try adjusting your filters or search term.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
              {filtered.map((p, index) => {
                const budgetUsed = parseFloat(p.budget_used_percent) || 0;
                const budgetStatus = p.budget_status || 'green';
                const currentProfit = parseFloat(p.current_profit_margin) || 0;
                const plannedProfit = parseFloat(p.planned_profit_margin) || 0;
                
                return (
                  <div key={p.project_id} className="kpi-card" style={{ animationDelay: `${(index % 10) * 0.05}s` }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                      <span className="mono" style={{ fontSize: 11, color: 'var(--amber)', background: 'var(--amber-glow)', padding: '2px 8px', borderRadius: 4 }}>
                        {p.project_code}
                      </span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, position: 'relative' }}>
                        <span className={`badge ${p.status === 'ongoing' ? 'badge-green' : p.status === 'planned' ? 'badge-blue' : 'badge-muted'}`}>{p.status}</span>
                        <button 
                          className="btn btn-ghost btn-sm" 
                          style={{ padding: 2, height: 'auto', border: 'none' }}
                          onClick={(e) => { e.stopPropagation(); setActiveDropdown(activeDropdown === p.project_id ? null : p.project_id); }}
                        >
                          <MoreVertical size={14} />
                        </button>
                        
                        {activeDropdown === p.project_id && (
                          <>
                            <div 
                              style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 90 }} 
                              onClick={(e) => { e.stopPropagation(); setActiveDropdown(null); }} 
                            />
                            <div 
                              style={{ 
                                position: 'absolute', top: '100%', right: 0, marginTop: 4, 
                                background: 'var(--surface-dark)', border: '1px solid var(--border-dark)', 
                                borderRadius: 8, padding: 4, zIndex: 100, minWidth: 140, 
                                boxShadow: '0 4px 20px rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column' 
                              }}
                            >
                              <button 
                                className="btn btn-ghost" 
                                style={{ justifyContent: 'flex-start', padding: '6px 12px', fontSize: 13, height: 'auto', borderRadius: 4 }}
                                onClick={(e) => { e.stopPropagation(); navigate(`/projects/${p.project_id}/edit`); setActiveDropdown(null); }}
                              >
                                <Edit2 size={14} style={{ marginRight: 8, color: 'var(--text-muted)' }} /> Edit Project
                              </button>
                              <button 
                                className="btn btn-ghost" 
                                style={{ justifyContent: 'flex-start', padding: '6px 12px', fontSize: 13, height: 'auto', borderRadius: 4, color: 'var(--red)' }}
                                onClick={async (e) => { 
                                  e.stopPropagation(); 
                                  setActiveDropdown(null); 
                                  if (window.confirm(`Are you sure you want to delete "${p.project_name}"? This action cannot be undone and will delete all associated data.`)) {
                                    try {
                                      await api.delete(`/projects/${p.project_id}`);
                                      window.location.reload();
                                    } catch (err) {
                                      alert('Failed to delete project: ' + (err.response?.data?.error || err.message));
                                    }
                                  }
                                }}
                              >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 8 }}><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg> 
                                Delete Project
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                    
                    <div onClick={() => navigate(`/projects/${p.project_id}`)} style={{ cursor: 'pointer' }}>
                      <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4, lineHeight: 1.3 }}>
                        {p.project_name}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 20 }}>{p.client_name || 'Internal'}</div>
                      
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 16 }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                          <span style={{ color: 'var(--text-muted)' }}>Contract Value</span>
                          <span className="mono" style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{fmt(p.contract_value)}</span>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'flex-end' }}>
                          <span style={{ color: 'var(--text-muted)' }}>Profit Margin</span>
                          <span className="mono" style={{ color: currentProfit >= plannedProfit ? 'var(--green)' : 'var(--red)', display: 'flex', alignItems: 'center', gap: 4 }}>
                            {currentProfit >= plannedProfit ? 'On Track' : 'At Risk'}
                          </span>
                        </div>
                      </div>

                      <div style={{ marginBottom: 16 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 6 }}>
                          <span style={{ color: 'var(--text-muted)' }}>Budget Used</span>
                          <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{budgetUsed}%</span>
                        </div>
                        <div className="progress-bar-wrap" style={{ height: 4, background: 'var(--border-dark)', borderRadius: 2, overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${Math.min(budgetUsed, 100)}%`, background: `var(--${budgetStatus === 'orange' ? 'amber' : budgetStatus})` }} />
                        </div>
                      </div>

                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
