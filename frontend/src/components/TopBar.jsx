import { useLocation, Link } from 'react-router-dom';
import { Search, Plus, Bell, ChevronRight, FolderKanban, Receipt, DollarSign, Users } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';

export default function TopBar() {
  const location = useLocation();
  const searchRef = useRef(null);
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [showSearch, setShowSearch] = useState(false);

  // Focus search on '/' press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === '/' && document.activeElement !== searchRef.current && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === 'Escape') {
        setShowSearch(false);
        setShowQuickAdd(false);
        searchRef.current?.blur();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Generate Breadcrumbs
  const pathnames = location.pathname.split('/').filter(x => x);
  
  return (
    <div className="top-bar">
      <div className="top-bar-left">
        <div className="breadcrumbs">
          <Link to="/dashboard" className="breadcrumb-link">Dashboard</Link>
          {pathnames.length > 0 && pathnames[0] !== 'dashboard' && pathnames.map((value, index) => {
            const isLast = index === pathnames.length - 1;
            const to = `/${pathnames.slice(0, index + 1).join('/')}`;
            const label = value.length > 20 ? value.substring(0, 8) + '...' : value.charAt(0).toUpperCase() + value.slice(1);
            return (
              <span key={to} className="breadcrumb-segment">
                <ChevronRight size={14} className="breadcrumb-separator" />
                {isLast ? (
                  <span className="breadcrumb-current">{label}</span>
                ) : (
                  <Link to={to} className="breadcrumb-link">{label}</Link>
                )}
              </span>
            );
          })}
        </div>
      </div>

      <div className="top-bar-right">
        <div className="global-search">
          <Search size={16} className="search-icon" />
          <input 
            type="text" 
            placeholder="Search (Press /)" 
            ref={searchRef}
            onFocus={() => setShowSearch(true)}
            onBlur={() => setTimeout(() => setShowSearch(false), 200)}
          />
          {showSearch && (
            <div className="dropdown-menu search-results">
              <div className="dropdown-item muted" style={{ fontSize: 12 }}>Recent Pages</div>
              <div className="dropdown-item">Skyline Tower</div>
              <div className="dropdown-item">River Bridge Project</div>
            </div>
          )}
        </div>

        <div className="quick-add-container">
          <button className="top-bar-btn" onClick={() => setShowQuickAdd(!showQuickAdd)} title="Quick Add">
            <Plus size={18} />
          </button>
          {showQuickAdd && (
            <div className="dropdown-menu quick-add-menu">
              <div className="dropdown-item"><FolderKanban size={14} /> New Project</div>
              <div className="dropdown-item"><Receipt size={14} /> New RA Bill</div>
              <div className="dropdown-item"><DollarSign size={14} /> Record Payment</div>
              <div className="dropdown-item"><Users size={14} /> Add Investor</div>
            </div>
          )}
        </div>

        <button className="top-bar-btn bell-btn" title="Notifications">
          <Bell size={18} />
          <span className="bell-badge animate-pulse">3</span>
        </button>
      </div>
    </div>
  );
}
