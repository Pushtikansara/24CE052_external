import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Stethoscope, CalendarPlus, ClipboardList, UserCheck, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { user, role, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/', { replace: true });
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header">
      <div className="header-inner">
        <NavLink to={isAuthenticated ? (role === 'doctor' ? '/doctor' : '/my-appointments') : '/'} className="brand-link" onClick={closeMenu}>
          <span className="brand-icon" aria-hidden="true">
            <Stethoscope size={20} strokeWidth={2.2} />
          </span>
          <span className="brand-text">MediSlot</span>
        </NavLink>

        {isAuthenticated && (
          <>
            <button
              type="button"
              className="menu-toggle"
              aria-expanded={menuOpen}
              aria-controls="primary-navigation"
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
              <span>{menuOpen ? 'Close' : 'Menu'}</span>
            </button>

            <nav id="primary-navigation" className={`site-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Primary">
              <ul className="nav-list">
                {role !== 'doctor' && (
                  <>
                    <li>
                      <NavLink to="/book" className="nav-link" onClick={closeMenu}>
                        <CalendarPlus size={16} aria-hidden="true" />
                        <span>Book Appointment</span>
                      </NavLink>
                    </li>
                    <li>
                      <NavLink to="/my-appointments" className="nav-link" onClick={closeMenu}>
                        <ClipboardList size={16} aria-hidden="true" />
                        <span>My Appointments</span>
                      </NavLink>
                    </li>
                  </>
                )}
                {role === 'doctor' && (
                  <li>
                    <NavLink to="/doctor" className="nav-link" onClick={closeMenu}>
                      <UserCheck size={16} aria-hidden="true" />
                      <span>Doctor Panel</span>
                    </NavLink>
                  </li>
                )}
              </ul>

              <div className="nav-user">
                <div className="user-pill">
                  <span className="user-name">{user?.name || user?.email || 'User'}</span>
                  <span className="role-badge">{role === 'doctor' ? 'Doctor' : 'Patient'}</span>
                </div>
                <button type="button" className="btn-logout" onClick={handleLogout}>
                  <LogOut size={16} aria-hidden="true" />
                  <span>Logout</span>
                </button>
              </div>
            </nav>
          </>
        )}
      </div>
    </header>
  );
}
