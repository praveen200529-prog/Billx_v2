import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { fmt } from '../components/KPICard';
import ProjectsTable from '../components/ProjectsTable';
import { 
  FolderKanban, Plus, LayoutGrid, List as ListIcon, 
  Search, SlidersHorizontal, MoreVertical, FileText, Download
} from 'lucide-react';

export default function ProjectsList() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [viewMode, setViewMode] = useState('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    api.get('/projects').then(r => setProjects(r.data.data || [])).finally(() => setLoading(false));
  }, []);

  const filtered = projects.filter(p => {
    if (statusFilter !== 'all' && p.status !== statusFilter) return false;
    if (searchTerm && !p.project_name.toLowerCase().includes(searchTerm.toLowerCase()) && !p.project_code.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  const handleExportCSV = () => {
    const headers = ['Project Code', 'Project Name', 'Client', 'Contract Value', 'Planned Budget', 'Expenses', 'Budget Used %', 'Status'];
    const rows = filtered.map(p => [
      p.project_code,
      p.project_name,
      p.client_name || '',
      p.contract_value || 0,
      p.planned_budget || 0,
      p.total_expenses || 0,
      p.budget_used_percent || 0,
      p.status
    ]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `projects_portfolio_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Mock Avatar colors
  const avatarColors = ['var(--blue)', 'var(--amber)', 'var(--green)', 'var(--purple)'];

  return (
    <div className="fade-in">
      {/* Header */}
      <div className="page-header stagger-1">
        <div>
          <div className="page-title">Projects</div>
          <div className="page-subtitle">{projects.length} projects total</div>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/projects/new')}>
          <Plus size={14} /> New Project
        </button>
      </div>

      <div className="stagger-2">
        <ProjectsTable 
          projects={projects} 
          loading={loading} 
          title="All Projects" 
          defaultView="grid" 
        />
      </div>
    </div>
  );
}
