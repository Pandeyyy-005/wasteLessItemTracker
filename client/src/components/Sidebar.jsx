import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Package, AlertTriangle, LogOut, History, Tag, User, Shield } from 'lucide-react';
import '../index.css';

const Sidebar = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;
    const isAdmin = user?.isAdmin || false;

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
    };

    const isActive = (path) => location.pathname === path ? 'active' : '';

    return (
        <div className="sidebar">
            <div className="sidebar-logo">
                <Link to="/" className="logo-link" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none', color: 'inherit' }}>
                    <img src="/wasteless-logo.png" alt="Wasteless" style={{ height: '28px', width: 'auto' }} />
                    <span style={{ marginLeft: '10px', fontWeight: 'bold', fontSize: '1.2rem' }}>Wasteless</span>
                </Link>
            </div>

            <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '5px' }}>
                <Link to="/dashboard" className={`nav-item ${isActive('/dashboard')}`}>
                    <LayoutDashboard size={20} /> Dashboard
                </Link>
                <Link to="/inventory" className={`nav-item ${isActive('/inventory')}`}>
                    <Package size={20} /> Inventory
                </Link>
                <Link to="/alerts" className={`nav-item ${isActive('/alerts')}`}>
                    <AlertTriangle size={20} /> Alerts
                </Link>
                <Link to="/usage-log" className={`nav-item ${isActive('/usage-log')}`}>
                    <History size={20} /> Usage Log
                </Link>
                <Link to="/categories" className={`nav-item ${isActive('/categories')}`}>
                    <Tag size={20} /> Categories
                </Link>
                <Link to="/profile" className={`nav-item ${isActive('/profile')}`}>
                    <User size={20} /> Profile
                </Link>
                {isAdmin && (
                    <Link to="/admin" className={`nav-item ${isActive('/admin')}`} style={{ color: '#d93025' }}>
                        <Shield size={20} /> Admin Panel
                    </Link>
                )}
            </nav>

            <div style={{ marginTop: 'auto', borderTop: '1px solid #eee', paddingTop: '10px' }}>
                <button onClick={handleLogout} className="nav-item" style={{ background: 'none', border: 'none', width: '100%', cursor: 'pointer', color: '#d93025' }}>
                    <LogOut size={20} /> Sign Out
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
