import { NavLink } from 'react-router-dom';
import { MdDashboard, MdPeople, MdEventNote } from 'react-icons/md';

const navItems = [
    { to: '/', label: 'Dashboard', icon: <MdDashboard /> },
    { to: '/employees', label: 'Employees', icon: <MdPeople /> },
    { to: '/attendance', label: 'Attendance', icon: <MdEventNote /> },
];

export default function Sidebar() {
    return (
        <aside className="sidebar">
            <div className="sidebar-logo">
                <NavLink to="/" className="sidebar-logo-inner">
                    <div className="logo-icon">🏢</div>
                    <div className="logo-text">
                        <span className="logo-title">HRMS Lite</span>
                        <span className="logo-subtitle">Admin Portal</span>
                    </div>
                </NavLink>
            </div>

            <nav className="sidebar-nav">
                <span className="nav-section-label">Main Menu</span>
                {navItems.map(({ to, label, icon }) => (
                    <NavLink
                        key={to}
                        to={to}
                        end={to === '/'}
                        className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                    >
                        <span className="nav-link-icon">{icon}</span>
                        {label}
                    </NavLink>
                ))}
            </nav>

            <div className="sidebar-footer">
                <p className="sidebar-footer-text">HRMS Lite v1.0</p>
            </div>
        </aside>
    );
}
