import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../App';
import {
  LayoutDashboard, FolderKanban, Upload, Building2, Settings, LogOut, ChevronDown, ChevronRight,
  Sun, Moon, ChevronLeft, Plus
} from 'lucide-react';
import { useState, useEffect } from 'react';
import api from '../api/axios';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [projects, setProjects] = useState([]);
  const [projectsOpen, setProjectsOpen] = useState(true);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [theme, setTheme] = useState(localStorage.getItem('billx_theme') || 'dark');

  useEffect(() => {
    api.get('/projects').then(r => setProjects(r.data.data?.slice(0, 5) || [])).catch(() => {});
  }, []);

  useEffect(() => {
    document.body.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (isCollapsed) {
      document.body.classList.add('sidebar-collapsed');
    } else {
      document.body.classList.remove('sidebar-collapsed');
    }
  }, [isCollapsed]);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    localStorage.setItem('billx_theme', newTheme);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    const parts = name.split(' ');
    if (parts.length > 1) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.substring(0, 2).toUpperCase();
  };

  return (
    <aside className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
      <button 
        className="sidebar-collapse-btn"
        onClick={() => setIsCollapsed(!isCollapsed)}
      >
        {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>

      <div className="sidebar-logo">
        <div className="logo-text">
          {isCollapsed ? 'B' : 'BillX V2'}
        </div>
        {!isCollapsed && <div className="logo-sub">Construction Intelligence</div>}
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/dashboard" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} title="Dashboard">
          <div className="nav-icon"><LayoutDashboard size={18} /></div>
          {!isCollapsed && <span className="nav-label">Dashboard</span>}
        </NavLink>

        <NavLink to="/projects" className={({ isActive }) => `nav-item ${isActive && location.pathname === '/projects' ? 'active' : ''}`} title="Projects">
          <div className="nav-icon"><FolderKanban size={18} /></div>
          {!isCollapsed && <span className="nav-label">Projects</span>}
        </NavLink>

        <NavLink to="/import" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} title="Import Excel">
          <div className="nav-icon"><Upload size={18} /></div>
          {!isCollapsed && <span className="nav-label">Import Excel</span>}
        </NavLink>
      </nav>

      {projects.length > 0 && (
        <div className="sidebar-section">
          {!isCollapsed ? (
            <div 
              className="sidebar-section-header" 
              onClick={() => setProjectsOpen(!projectsOpen)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                {projectsOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                <span className="sidebar-section-label" style={{ margin: 0, padding: 0 }}>Recent Projects</span>
              </div>
              <button className="nav-quick-add" onClick={(e) => { e.stopPropagation(); navigate('/projects/new'); }}>
                <Plus size={14} />
              </button>
            </div>
          ) : (
            <div className="sidebar-section-divider" />
          )}

          <div className={`sidebar-accordion ${projectsOpen && !isCollapsed ? 'open' : 'closed'}`}>
            <nav className="sidebar-nav" style={{ padding: '4px 0' }}>
              {projects.map(p => (
                <NavLink
                  key={p.project_id}
                  to={`/projects/${p.project_id}`}
                  className={({ isActive }) => `nav-item project-nav-item ${isActive ? 'active' : ''}`}
                  title={p.project_name}
                >
                  <div className="nav-icon">
                    <div style={{
                      width: 6, height: 6, borderRadius: '50%',
                      background: p.status === 'ongoing' ? 'var(--green)' : 'var(--amber)',
                    }} className={p.status === 'ongoing' ? 'pulse-once' : ''} />
                  </div>
                  {!isCollapsed && (
                    <span className="nav-label" style={{ fontSize: '12px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {p.project_code}
                    </span>
                  )}
                </NavLink>
              ))}
            </nav>
          </div>
          
          {isCollapsed && (
            <nav className="sidebar-nav" style={{ padding: '4px 0' }}>
              {projects.map(p => (
                <NavLink
                  key={p.project_id}
                  to={`/projects/${p.project_id}`}
                  className={({ isActive }) => `nav-item project-nav-item ${isActive ? 'active' : ''}`}
                  title={p.project_code}
                >
                  <div className="nav-icon">
                    <div style={{
                      width: 6, height: 6, borderRadius: '50%',
                      background: p.status === 'ongoing' ? 'var(--green)' : 'var(--amber)',
                    }} />
                  </div>
                </NavLink>
              ))}
            </nav>
          )}
        </div>
      )}

      <div className="sidebar-section">
        {!isCollapsed ? <div className="sidebar-section-label">Finance</div> : <div className="sidebar-section-divider" />}
        <nav className="sidebar-nav">
          <NavLink to="/organizations" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} title="Organizations">
            <div className="nav-icon"><Building2 size={18} /></div>
            {!isCollapsed && <span className="nav-label">Organizations</span>}
          </NavLink>
        </nav>
      </div>

      {(user?.role === 'super_admin' || user?.role === 'admin') && (
        <div className="sidebar-section">
          {!isCollapsed ? <div className="sidebar-section-label">Admin</div> : <div className="sidebar-section-divider" />}
          <nav className="sidebar-nav">
            <NavLink to="/admin" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} title="Admin Panel">
              <div className="nav-icon"><Settings size={18} /></div>
              {!isCollapsed && <span className="nav-label">Admin Panel</span>}
            </NavLink>
          </nav>
        </div>
      )}

      <div className="sidebar-footer">
        <div className="user-profile-row">
          <div className="user-avatar">{getInitials(user?.name)}</div>
          {!isCollapsed && (
            <div className="user-info">
              <div className="user-name">{user?.name}</div>
              <div className="user-role">{user?.role?.replace('_', ' ')} · {user?.org_name?.split(' ')[0]}</div>
            </div>
          )}
        </div>
        
        <div className="footer-actions">
          <button className="theme-toggle-btn" onClick={toggleTheme} title="Toggle Theme">
            <div className="nav-icon">{theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}</div>
            {!isCollapsed && <span className="nav-label">{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>}
          </button>
          
          <button className="logout-btn" onClick={handleLogout} title="Logout">
            <div className="nav-icon"><LogOut size={16} /></div>
            {!isCollapsed && <span className="nav-label">Logout</span>}
          </button>
        </div>
      </div>
    </aside>
  );
}
