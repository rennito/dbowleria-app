import { useParams, Link } from 'react-router-dom';

export default function OrdenDetallePage() {
  const { id } = useParams();

  return (
    <section
      className="armar-bowl-section"
      style={{ minHeight: '75vh', display: 'flex', alignItems: 'center' }}
    >
      <div className="container" style={{ maxWidth: '600px', textAlign: 'center' }}>
        <div className="carrito-panel">
          <div style={{ fontSize: '3.5rem', marginBottom: '12px' }}>✅</div>
          <span className="section-tag">ORDEN REGISTRADA</span>
          <h2>¡Pedido #{id} Confirmado!</h2>
          <p style={{ color: 'var(--color-texto-suave)', margin: '12px 0 24px' }}>
            Tu orden con folio <strong>#{id}</strong> ya fue enviada a la cocina de{' '}
            <strong>D’bowleria</strong>.
          </p>
          <Link to="/" className="btn-hero-primary" style={{ display: 'inline-block' }}>
            Volver al Menú
          </Link>
        </div>
      </div>
    </section>
  );
}