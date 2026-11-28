import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
const LIMITE_POR_PAGINA = 6;

export default function AdminPage() {
  const { token, usuario, cerrarSesion } = useAuth();
  const navigate = useNavigate();

  const [pedidos, setPedidos] = useState([]);
  const [estadoFiltro, setEstadoFiltro] = useState('');
  const [paginaActual, setPaginaActual] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [cargando, setCargando] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const cargarPedidos = useCallback(async () => {
    setCargando(true);
    setErrorMsg('');

    let url = `${API_URL}/pedidos?page=${paginaActual}&limit=${LIMITE_POR_PAGINA}`;
    if (estadoFiltro) {
      url += `&estado=${encodeURIComponent(estadoFiltro)}`;
    }

    try {
      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (res.status === 401 || res.status === 403) {
        cerrarSesion();
        navigate('/login', { replace: true });
        return;
      }

      if (!res.ok) throw new Error('Error al consultar pedidos');

      const data = await res.json();
      setPedidos(data.datos || []);
      setTotalPaginas(data.totalPaginas || 1);
    } catch {
      setErrorMsg('No se pudieron cargar los pedidos. Verifica que el backend en Node.js esté activo.');
    } finally {
      setCargando(false);
    }
  }, [token, paginaActual, estadoFiltro, cerrarSesion, navigate]);

  useEffect(() => {
    cargarPedidos();
  }, [cargarPedidos]);

  const cambiarEstado = async (idOrden, nuevoEstado) => {
    try {
      const res = await fetch(
        `${API_URL}/pedidos/${idOrden}/estado?estado=${encodeURIComponent(nuevoEstado)}`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (res.status === 401 || res.status === 403) {
        cerrarSesion();
        navigate('/login', { replace: true });
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        Swal.fire({
          title: 'Error',
          text: data.error || 'No se pudo actualizar el estado.',
          icon: 'error',
          confirmButtonColor: '#1e5e22',
        });
        return;
      }

      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'success',
        title: `Orden #${idOrden} → ${nuevoEstado}`,
        showConfirmButton: false,
        timer: 2000,
      });
      cargarPedidos();
    } catch {
      Swal.fire({
        title: 'Error de red',
        text: 'No se pudo comunicar con el servidor.',
        icon: 'error',
        confirmButtonColor: '#1e5e22',
      });
    }
  };

  const pendientes = pedidos.filter((p) => p.estado === 'Pendiente').length;
  const preparando = pedidos.filter((p) => p.estado === 'En Preparación').length;
  const entregados = pedidos.filter((p) => p.estado === 'Entregado').length;

  return (
    <main className="armar-bowl-section" style={{ minHeight: '85vh' }}>
      <div className="container">
        <div style={{ marginBottom: '1.25rem' }}>
          <span className="section-tag">COCINA (KDS)</span>
          <h2 style={{ textAlign: 'left', marginBottom: '4px' }}>Panel de Pedidos</h2>
          <p style={{ color: 'var(--color-texto-suave)' }}>
            Sesión activa: <strong>{usuario?.nombre || 'Admin'}</strong>
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
            gap: '1rem',
            marginBottom: '1.25rem',
          }}
        >
          <div className="carrito-panel" style={{ padding: '1rem' }}>
            <small style={{ color: 'var(--color-texto-suave)', fontWeight: 700 }}>EN VISTA</small>
            <strong style={{ fontSize: '1.5rem', color: 'var(--color-primario)' }}>{pedidos.length}</strong>
          </div>
          <div className="carrito-panel" style={{ padding: '1rem' }}>
            <small style={{ color: 'var(--color-texto-suave)', fontWeight: 700 }}>PENDIENTES</small>
            <strong style={{ fontSize: '1.5rem', color: 'var(--color-secundario)' }}>{pendientes}</strong>
          </div>
          <div className="carrito-panel" style={{ padding: '1rem' }}>
            <small style={{ color: 'var(--color-texto-suave)', fontWeight: 700 }}>EN PREPARACIÓN</small>
            <strong style={{ fontSize: '1.5rem', color: '#0284c7' }}>{preparando}</strong>
          </div>
          <div className="carrito-panel" style={{ padding: '1rem' }}>
            <small style={{ color: 'var(--color-texto-suave)', fontWeight: 700 }}>ENTREGADOS</small>
            <strong style={{ fontSize: '1.5rem', color: '#16a34a' }}>{entregados}</strong>
          </div>
        </div>

        <div
          className="carrito-panel"
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            padding: '1rem 1.25rem',
            marginBottom: '1.5rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <label htmlFor="filtro-estado"><strong>Estado:</strong></label>
            <select
              id="filtro-estado"
              value={estadoFiltro}
              onChange={(e) => {
                setPaginaActual(1);
                setEstadoFiltro(e.target.value);
              }}
              style={{ padding: '0.5rem 0.8rem', borderRadius: '8px', border: '1.5px solid var(--color-borde)' }}
            >
              <option value="">Todos</option>
              <option value="Pendiente">Pendiente</option>
              <option value="En Preparación">En Preparación</option>
              <option value="Entregado">Entregado</option>
            </select>
            <button
              type="button"
              onClick={cargarPedidos}
              className="btn-personalizar"
              style={{ width: 'auto', padding: '0.5rem 0.9rem' }}
            >
              🔄 Actualizar
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <button
              type="button"
              disabled={paginaActual <= 1}
              onClick={() => setPaginaActual((p) => Math.max(p - 1, 1))}
              className="btn-submit"
              style={{ marginTop: 0, padding: '0.5rem 0.9rem', fontSize: '0.9rem' }}
            >
              ⬅ Anterior
            </button>
            <span style={{ fontWeight: 700, margin: '0 0.4rem' }}>
              Página {paginaActual} de {totalPaginas}
            </span>
            <button
              type="button"
              disabled={paginaActual >= totalPaginas}
              onClick={() => setPaginaActual((p) => p + 1)}
              className="btn-submit"
              style={{ marginTop: 0, padding: '0.5rem 0.9rem', fontSize: '0.9rem' }}
            >
              Siguiente ➡
            </button>
          </div>
        </div>

        {cargando ? (
          <p>Cargando pedidos...</p>
        ) : errorMsg ? (
          <p style={{ color: '#b91c1c', fontWeight: 700 }}>{errorMsg}</p>
        ) : pedidos.length === 0 ? (
          <p>No hay pedidos con este filtro.</p>
        ) : (
          <div className="productos-grid">
            {pedidos.map((pedido) => {
              const cliente = pedido.nombre_cliente || pedido.nombreCliente;
              return (
                <div className="product-card" key={pedido.id} style={{ textAlign: 'left', alignItems: 'stretch' }}>
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        borderBottom: '1px solid var(--color-borde)',
                        paddingBottom: '0.5rem',
                        marginBottom: '0.75rem',
                      }}
                    >
                      <strong>Orden #{pedido.id}</strong>
                      <span className="product-price-tag" style={{ position: 'static' }}>
                        {pedido.estado}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.9rem', marginBottom: '0.3rem' }}>
                      <strong>Cliente:</strong> {cliente}
                    </p>
                    <p style={{ fontSize: '0.9rem', marginBottom: '0.3rem' }}>
                      <strong>WhatsApp:</strong> {pedido.whatsapp}
                    </p>
                    <p style={{ fontSize: '0.9rem', marginBottom: '0.6rem' }}>
                      <strong>Dirección:</strong> {pedido.direccion}
                    </p>
                    <div
                      style={{
                        background: '#f8faf9',
                        border: '1px solid var(--color-borde)',
                        borderRadius: '10px',
                        padding: '0.65rem',
                        fontSize: '0.85rem',
                        marginBottom: '0.75rem',
                      }}
                    >
                      <strong>Bowls:</strong>
                      <ul style={{ margin: '0.35rem 0 0 1.1rem' }}>
                        {(pedido.items || []).map((item, idx) => (
                          <li key={item.id || idx}>
                            1x {item.base} ({item.proteina}, {item.salsa}) — ${item.precio}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <p style={{ fontWeight: 800, color: 'var(--color-primario)', fontSize: '1.05rem' }}>
                      Total: ${Number(pedido.total).toFixed(2)}
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                    <button
                      type="button"
                      className="btn-personalizar"
                      style={{ background: '#0284c7' }}
                      onClick={() => cambiarEstado(pedido.id, 'En Preparación')}
                    >
                      A Preparación
                    </button>
                    <button
                      type="button"
                      className="btn-confirmar"
                      style={{ marginTop: 0, padding: '10px 12px', fontSize: '0.9rem' }}
                      onClick={() => cambiarEstado(pedido.id, 'Entregado')}
                    >
                      Entregado
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}