import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { esAdmin, usuario, cerrarSesion } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    cerrarSesion();
    navigate('/login');
  };

  return (
    <nav className="navbar" aria-label="Navegación principal">
      <div className="container nav-container">
        <Link to="/" className="nav-logo">🥗 D’bowleria</Link>
        <ul className="nav-links">
          <li><Link to="/">Inicio</Link></li>
          <li><a href="/#armar-bowl" className="nav-cta">Arma tu Bowl</a></li>
          {esAdmin ? (
            <>
              <li><Link to="/admin">Panel KDS ({usuario?.nombre || 'Admin'})</Link></li>
              <li>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="logout-btn"
                  style={{ padding: '6px 12px', fontSize: '0.85rem', cursor: 'pointer' }}
                >
                  Salir
                </button>
              </li>
            </>
          ) : (
            <li><Link to="/login">Admin</Link></li>
          )}
        </ul>
      </div>
    </nav>
  );
}