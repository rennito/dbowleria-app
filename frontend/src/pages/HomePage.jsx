import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

const res = await fetch(`${API_BASE_URL}/conversion?monto=${totalMxn}&moneda=USD`);
const MAX_TOPPINGS = 4;

const BASES = [
  { nombre: 'Macarrón', precio: 120, icono: '🍝', desc: 'Clásico y rendidor, ideal para salsas cremosas o chipotle.' },
  { nombre: 'Fetuccini', precio: 130, icono: '🍜', desc: 'Cinta amplia que absorbe a la perfección cada gota de sabor.' },
  { nombre: 'Fussili', precio: 125, icono: '🌀', desc: 'Espirales frescos que atrapan toppings y aderezos en cada bocado.' },
  { nombre: 'Spaguetti', precio: 120, icono: '🍝', desc: 'Tradicional, ligero y versátil para combinar con tus favoritos.' },
];

const PROTEINAS = [
  { valor: 'Pollo', label: '🍗 Pollo' },
  { valor: 'Camaron', label: '🍤 Camarón' },
  { valor: 'Res', label: '🥩 Res' },
  { valor: 'Tenders', label: '🍗 Tenders' },
];

const SALSAS = [
  { valor: 'Chipotle', label: '🌶️ Chipotle' },
  { valor: 'Quesos', label: '🧀 Quesos' },
  { valor: 'Poblana', label: '🫑 Poblana' },
  { valor: 'Pomodoro', label: '🍅 Pomodoro' },
  { valor: 'Pesto', label: '🌿 Pesto' },
];

const TOPPINGS = [
  { valor: 'Tocino', label: '🥓 Tocino' },
  { valor: 'Salchicha', label: '🌭 Salchicha' },
  { valor: 'Champiñones', label: '🍄 Champiñones' },
  { valor: 'Brocoli', label: '🥦 Brócoli' },
  { valor: 'Elotitos', label: '🌽 Elotitos' },
  { valor: 'Mozarella', label: '🧀 Mozarella' },
  { valor: 'Espinacas', label: '🍃 Espinacas' },
  { valor: 'Pimientos', label: '🫑 Pimientos' },
  { valor: 'Cebollín', label: '🌱 Cebollín' },
  { valor: 'Col Morada', label: '🥗 Col Morada' },
];

function alertaBonita(titulo, texto, icono = 'warning') {
  return Swal.fire({
    title: titulo,
    text: texto,
    icon: icono,
    confirmButtonText: 'Entendido',
    confirmButtonColor: '#1e5e22',
    background: '#ffffff',
    color: '#1a202c',
  });
}

function toastBonito(mensaje, icono = 'success') {
  const Toast = Swal.mixin({
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    timer: 2500,
    timerProgressBar: true,
  });
  return Toast.fire({ icon: icono, title: mensaje });
}

export default function HomePage() {
  const navigate = useNavigate();

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('dbowleria_cart')) || [];
    } catch {
      return [];
    }
  });

  // Estado del modal de configuración
  const [modalAbierto, setModalAbierto] = useState(false);
  const [baseActual, setBaseActual] = useState('');
  const [precioActual, setPrecioActual] = useState(120);
  const [proteina, setProteina] = useState('Pollo');
  const [salsa, setSalsa] = useState('Chipotle');
  const [toppingsSel, setToppingsSel] = useState([]);

  // Estado de conversión USD
  const [textoUsd, setTextoUsd] = useState('');

  // Estado del formulario de checkout
  const [nombreCliente, setNombreCliente] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [direccion, setDireccion] = useState('');
  const [referencia, setReferencia] = useState('');
  const [enviando, setEnviando] = useState(false);

  const totalMxn = cart.reduce((acc, item) => acc + Number(item.precio || 0), 0);

  useEffect(() => {
    localStorage.setItem('dbowleria_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    let cancelado = false;

    async function consultarUsd() {
      if (totalMxn <= 0) {
        setTextoUsd('');
        return;
      }
      try {
        const res = await fetch(`${API_BASE_URL}/conversion?monto=${totalMxn}&moneda=USD`);
        if (!res.ok) throw new Error('Error conversión');
        const data = await res.json();
        if (!cancelado && typeof data.montoConvertido === 'number') {
          setTextoUsd(`Ref. aprox.: $${data.montoConvertido.toFixed(2)} USD (${data.fechaReferencia})`);
        }
      } catch {
        if (!cancelado) setTextoUsd('');
      }
    }

    consultarUsd();
    return () => {
      cancelado = true;
    };
  }, [totalMxn]);

  const abrirModal = (baseObj) => {
    setBaseActual(baseObj.nombre);
    setPrecioActual(baseObj.precio);
    setProteina('Pollo');
    setSalsa('Chipotle');
    setToppingsSel([]);
    setModalAbierto(true);
  };

  const toggleTopping = (valor) => {
    if (toppingsSel.includes(valor)) {
      setToppingsSel((prev) => prev.filter((t) => t !== valor));
      return;
    }
    if (toppingsSel.length >= MAX_TOPPINGS) {
      alertaBonita(
        'Límite alcanzado',
        `Puedes seleccionar un máximo de ${MAX_TOPPINGS} toppings incluidos.`,
        'warning'
      );
      return;
    }
    setToppingsSel((prev) => [...prev, valor]);
  };

  const agregarAlCarrito = () => {
    if (toppingsSel.length > MAX_TOPPINGS) {
      alertaBonita(
        'Límite alcanzado',
        `Puedes seleccionar un máximo de ${MAX_TOPPINGS} toppings incluidos.`,
        'warning'
      );
      return;
    }

    const nuevoItem = {
      id: Date.now(),
      base: baseActual,
      proteina,
      salsa,
      toppings: toppingsSel,
      precio: precioActual,
    };

    setCart((prev) => [...prev, nuevoItem]);
    setModalAbierto(false);
    toastBonito(`${baseActual} agregado al carrito`, 'success');
  };

  const eliminarItem = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
    toastBonito('Platillo eliminado del carrito', 'info');
  };

  const confirmarPedido = async (e) => {
    e.preventDefault();

    if (cart.length === 0) {
      alertaBonita('Carrito vacío', 'Agrega al menos un platillo antes de confirmar tu pedido.', 'info');
      return;
    }

    setEnviando(true);
    const ordenPayload = {
      nombreCliente: nombreCliente.trim(),
      whatsapp: whatsapp.trim(),
      direccion: direccion.trim(),
      referencia: referencia.trim(),
      total: totalMxn,
      items: cart.map((item) => ({
        base: item.base,
        proteina: item.proteina,
        salsa: item.salsa,
        toppings: item.toppings.join(', '),
        precio: item.precio,
      })),
    };

    try {
      const res = await fetch(`${API_BASE_URL}/pedidos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ordenPayload),
      });
      const data = await res.json();

      if (!res.ok) {
        const detalle = Array.isArray(data.errores)
          ? data.errores.map((err) => err.msg).join('\n')
          : data.error || 'No se pudo registrar el pedido.';
        alertaBonita('Revisa los datos del pedido', detalle, 'error');
        return;
      }

      setCart([]);
      localStorage.removeItem('dbowleria_cart');
      setNombreCliente('');
      setWhatsapp('');
      setDireccion('');
      setReferencia('');

      await alertaBonita(
        '¡Pedido confirmado!',
        `Gracias por tu pedido, ${ordenPayload.nombreCliente}. Tu orden #${data.idPedido} ya quedó registrada.`,
        'success'
      );

      navigate(`/orden/${data.idPedido}`);
    } catch {
      alertaBonita(
        'Sin conexión con el servidor',
        'No se pudo conectar con el backend en Node.js (puerto 3000). Verifica que esté encendido.',
        'error'
      );
    } finally {
      setEnviando(false);
    }
  };

  return (
    <>
      <header className="header" role="banner" id="inicio">
        <div className="hero-glow" aria-hidden="true"></div>
        <div className="container hero-content">
          <span className="hero-badge">✨ Fresh Bowls & Pastas al Momento</span>
          <h1 className="logo">D’bowleria</h1>
          <p className="slogan">Fresco, nutritivo y a tu gusto. ¡Arma tu bowl y disfruta tu estilo!</p>
          <p className="descripcion">
            Restaurante especializado en bowls y pastas personalizadas con ingredientes frescos y preparaciones al momento.
          </p>
          <div className="hero-actions">
            <a href="#armar-bowl" className="btn-hero-primary">Empezar a Armar</a>
            <a href="#mision-vision" className="btn-hero-secondary">Conoce D’bowleria</a>
          </div>

          <section className="mision-vision" id="mision-vision" aria-label="Misión y Visión">
            <article className="mv-card">
              <div className="mv-icon">🎯</div>
              <h2>Nuestra Misión</h2>
              <p>Brindar una alternativa de alimentación balanceada, rápida y deliciosa, diseñada a la medida de cada cliente.</p>
            </article>
            <article className="mv-card">
              <div className="mv-icon">🚀</div>
              <h2>Nuestra Visión</h2>
              <p>Ser la bowlería referente por frescura, calidad en ingredientes y experiencia ágil en cada orden.</p>
            </article>
          </section>
        </div>
      </header>

      <main id="main-content">
        <section className="armar-bowl-section" id="armar-bowl">
          <div className="container">
            <span className="section-tag">MENÚ INTERACTIVO</span>
            <h2>Arma tu Platillo</h2>
            <p className="subtitulo-seccion">Selecciona tu base favorita, personalízala y agrégala al carrito.</p>

            <div className="pedido-layout">
              <div className="productos-grid">
                {BASES.map((base) => (
                  <div className="product-card" key={base.nombre}>
                    <span className="product-price-tag">${base.precio}</span>
                    <div className="product-icon">{base.icono}</div>
                    <h3>{base.nombre}</h3>
                    <p className="product-desc">{base.desc}</p>
                    <button
                      type="button"
                      className="btn-personalizar"
                      onClick={() => abrirModal(base)}
                    >
                      Personalizar
                    </button>
                  </div>
                ))}
              </div>

              <aside className="carrito-panel" aria-label="Carrito de compras">
                <div className="carrito-header">
                  <h3>🛒 Mi Carrito</h3>
                  <span className="carrito-sub">Tu orden al momento</span>
                </div>

                <div className="carrito-items">
                  {cart.length === 0 ? (
                    <p className="carrito-vacio">No hay platillos agregados aún.</p>
                  ) : (
                    cart.map((item) => (
                      <div className="carrito-item-card" key={item.id}>
                        <div className="carrito-item-info">
                          <strong>{item.base}</strong>
                          <small>Prot: {item.proteina} | Salsa: {item.salsa}</small>
                          <small>
                            Toppings: {item.toppings.length > 0 ? item.toppings.join(', ') : 'Ninguno'}
                          </small>
                          <span className="item-precio">${item.precio}</span>
                        </div>
                        <button
                          type="button"
                          className="btn-eliminar-item"
                          onClick={() => eliminarItem(item.id)}
                          aria-label="Eliminar platillo"
                        >
                          ❌
                        </button>
                      </div>
                    ))
                  )}
                </div>

                <div className="carrito-total">
                  <span>Total:</span>
                  <span id="total-precio">${totalMxn}</span>
                </div>
                {textoUsd && (
                  <div style={{ fontSize: '0.85rem', color: '#4a5568', marginBottom: '12px', textAlign: 'right' }}>
                    {textoUsd}
                  </div>
                )}

                <form onSubmit={confirmarPedido} className="checkout-form">
                  <input
                    type="text"
                    placeholder="Nombre completo"
                    value={nombreCliente}
                    onChange={(e) => setNombreCliente(e.target.value)}
                    required
                  />
                  <input
                    type="tel"
                    placeholder="WhatsApp (ej. 6681234567)"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    required
                  />
                  <input
                    type="text"
                    placeholder="Dirección de entrega"
                    value={direccion}
                    onChange={(e) => setDireccion(e.target.value)}
                    required
                  />
                  <input type="text" value="Los Mochis" readOnly />
                  <input
                    type="text"
                    placeholder="Referencia (color de casa, entre calles)"
                    value={referencia}
                    onChange={(e) => setReferencia(e.target.value)}
                  />
                  <button type="submit" className="btn-confirmar" disabled={enviando}>
                    {enviando ? 'Enviando...' : 'Confirmar Pedido'}
                  </button>
                </form>
              </aside>
            </div>
          </div>
        </section>
      </main>

      {modalAbierto && (
        <div
          className="modal-overlay"
          style={{ display: 'flex' }}
          onClick={(e) => {
            if (e.target.classList.contains('modal-overlay')) setModalAbierto(false);
          }}
        >
          <div className="modal-content">
            <div className="modal-top">
              <h2>Configura tu {baseActual}</h2>
              <button
                type="button"
                className="modal-close-x"
                onClick={() => setModalAbierto(false)}
                aria-label="Cerrar modal"
              >
                ✕
              </button>
            </div>

            <div className="modal-section">
              <h4>1. Proteína Principal <span className="hint-tag">Elige 1 incluida</span></h4>
              <div className="opciones-grid">
                {PROTEINAS.map((p) => (
                  <label
                    key={p.valor}
                    className={`opcion-pill ${proteina === p.valor ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="proteina"
                      value={p.valor}
                      checked={proteina === p.valor}
                      onChange={() => setProteina(p.valor)}
                    />
                    <span>{p.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="modal-section">
              <h4>2. Salsa o Crema Principal <span className="hint-tag">Elige 1 incluida</span></h4>
              <div className="opciones-grid">
                {SALSAS.map((s) => (
                  <label
                    key={s.valor}
                    className={`opcion-pill ${salsa === s.valor ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="salsa"
                      value={s.valor}
                      checked={salsa === s.valor}
                      onChange={() => setSalsa(s.valor)}
                    />
                    <span>{s.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="modal-section">
              <div className="section-title-row">
                <h4>3. Elige tus Toppings <span className="hint-tag">Máximo 4 incluidos</span></h4>
                <span className={`counter-badge ${toppingsSel.length >= MAX_TOPPINGS ? 'limit-reached' : ''}`}>
                  {toppingsSel.length} / {MAX_TOPPINGS}
                </span>
              </div>
              <div className="opciones-grid toppings-grid">
                {TOPPINGS.map((t) => {
                  const checked = toppingsSel.includes(t.valor);
                  return (
                    <label
                      key={t.valor}
                      className={`opcion-pill ${checked ? 'selected' : ''}`}
                    >
                      <input
                        type="checkbox"
                        value={t.valor}
                        checked={checked}
                        onChange={() => toggleTopping(t.valor)}
                      />
                      <span>{t.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="modal-acciones">
              <button type="button" className="btn-agregar-carrito" onClick={agregarAlCarrito}>
                Agregar al Carrito (${precioActual})
              </button>
              <button type="button" className="btn-cancelar" onClick={() => setModalAbierto(false)}>
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}