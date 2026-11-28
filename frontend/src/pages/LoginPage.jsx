import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [cargando, setCargando] = useState(false);
  const { iniciarSesion } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setCargando(true);

    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Credenciales incorrectas');
      if (data.usuario?.rol !== 'admin') {
        throw new Error('Acceso denegado: Tu cuenta no tiene rol de administrador.');
      }

      iniciarSesion(data.token, data.usuario);
      await Swal.fire({
        title: 'Bienvenido',
        text: `Sesión iniciada como ${data.usuario.nombre}`,
        icon: 'success',
        confirmButtonColor: '#1e5e22',
      });
      navigate('/admin');
    } catch (err) {
      Swal.fire({
        title: 'Error de acceso',
        text: err.message,
        icon: 'error',
        confirmButtonColor: '#1e5e22',
      });
    } finally {
      setCargando(false);
    }
  };

  return (
    <section
      className="armar-bowl-section"
      style={{ minHeight: '80vh', display: 'flex', alignItems: 'center' }}
    >
      <div className="container" style={{ maxWidth: '420px' }}>
        <div className="carrito-panel" style={{ borderTop: '6px solid var(--color-primario)' }}>
          <h2 style={{ fontSize: '1.6rem', marginBottom: '6px' }}>🥗 Acceso Admin</h2>
          <p style={{ color: 'var(--color-texto-suave)', marginBottom: '20px', fontSize: '0.92rem' }}>
            Inicia sesión con tu cuenta administrativa para gestionar pedidos.
          </p>
          <form onSubmit={handleSubmit} className="checkout-form">
            <input
              type="email"
              placeholder="Correo electrónico"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button type="submit" className="btn-submit" disabled={cargando}>
              {cargando ? 'Verificando...' : 'Iniciar Sesión'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}