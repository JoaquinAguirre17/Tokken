import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Home.css";
import "bootstrap/dist/css/bootstrap.min.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import SEO from "../SEO/SEO";

const API_URL = "https://tokkenback2.onrender.com/api/products";

const Home = () => {
  const [productosDestacados, setProductosDestacados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* =====================================================
     OBTENER IMAGEN DEL PRODUCTO
  ===================================================== */

  const getProductImage = (product, index = 0) => {
    if (!product?.images || !Array.isArray(product.images)) {
      return "/img/producto-placeholder.jpg";
    }

    const image = product.images[index];

    if (!image) {
      return "/img/producto-placeholder.jpg";
    }

    // Imagen guardada como URL
    if (image.url) {
      return image.url.startsWith("/")
        ? `https://tokkenback2.onrender.com${image.url}`
        : image.url;
    }

    // Imagen almacenada en MongoDB
    if (image.source === "mongo") {
      return `${API_URL}/${product._id}/image/${index}`;
    }

    return "/img/producto-placeholder.jpg";
  };

  /* =====================================================
     CARGAR PRODUCTOS DESTACADOS
  ===================================================== */

  useEffect(() => {
    const fetchProductosDestacados = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(API_URL);

        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }

        const data = await res.json();

        const productos = Array.isArray(data)
          ? data
          : data.products || [];

        const destacados = productos.filter(
          (product) =>
            product.featured === true &&
            product.status === "active"
        );

        setProductosDestacados(destacados);
      } catch (err) {
        console.error(
          "Error al obtener productos destacados:",
          err
        );

        setError(
          "No se pudieron cargar los productos destacados."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProductosDestacados();
  }, []);

  /* =====================================================
     PRECIO
  ===================================================== */

  const getPrice = (product) => {
    return (
      product?.pricing?.sale ??
      product?.pricing?.list ??
      product?.variants?.[0]?.price ??
      0
    );
  };

  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString("es-AR");
  };

  return (
    <>
      <SEO
        title="Tecnologia, celulares y accesorios"
        description="Compra celulares, accesorios, electronica y productos gamer. Envios y atencion personalizada en Cordoba."
        image={`${window.location.origin}/img/ImagenPortada.jpg`}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Store",
          name: "TOKKEN CBA",
          address: {
            "@type": "PostalAddress",
            addressLocality: "Córdoba",
            addressRegion: "Córdoba",
            addressCountry: "AR",
          },
          telephone: "+54-351-518-1404",
          email: "tokkencba@gmail.com",
          sameAs: [
            "https://www.instagram.com/tokkencba",
            "https://www.tiktok.com/@tokkencba",
          ],
        }}
      />
      <div className="home-container">

      {/* =================================================
          HERO
      ================================================= */}

      <section className="hero">

        <div className="hero-overlay"></div>

        <div className="hero-content">

          <span className="hero-badge">
            TECNOLOGÍA & ACCESORIOS
          </span>

          <h1>
            Todo lo que necesitás,
            <br />
            <span>en un solo lugar.</span>
          </h1>

          <p>
            Celulares, accesorios, electrónica y productos
            gamer al mejor precio.
          </p>

          <div className="hero-buttons">

            <Link
              to="/productos"
              className="hero-btn hero-btn-primary"
            >
              Ver productos
              <i className="fas fa-arrow-right"></i>
            </Link>

            <a
              href="https://wa.me/3515181404"
              target="_blank"
              rel="noopener noreferrer"
              className="hero-btn hero-btn-outline"
            >
              <i className="fab fa-whatsapp"></i>
              Consultanos
            </a>

            </div>

        </div>

        <div className="hero-scroll">
          <span>Descubrí más</span>
          <i className="fas fa-chevron-down"></i>
        </div>

      </section>


      {/* =================================================
          CATEGORÍAS
      ================================================= */}

      <section className="categorias-section">

        <div className="container">

          <div className="section-heading">

            <span className="section-label">
              EXPLORÁ TOKKEN
            </span>

            <h2>
              Comprá por categoría
            </h2>

            <p>
              Encontrá rápidamente lo que estás buscando.
            </p>

          </div>


          <div className="categorias-grid">

            <Link
              to="/telefonia"
              className="categoria-card categoria-telefonia"
            >

              <div className="categoria-icon">
                <i className="fas fa-mobile-alt"></i>
              </div>

              <div>
                <h3>Telefonía</h3>
                <p>Celulares y accesorios</p>
              </div>

              <i className="fas fa-arrow-right categoria-arrow"></i>

            </Link>


            <Link
              to="/gamer"
              className="categoria-card categoria-gamer"
            >

              <div className="categoria-icon">
                <i className="fas fa-gamepad"></i>
              </div>

              <div>
                <h3>Gamer</h3>
                <p>Todo para tu setup</p>
              </div>

              <i className="fas fa-arrow-right categoria-arrow"></i>

            </Link>


            <Link
              to="/electronica"
              className="categoria-card categoria-electronica"
            >

              <div className="categoria-icon">
                <i className="fas fa-microchip"></i>
              </div>

              <div>
                <h3>Electrónica</h3>
                <p>Tecnología para todos</p>
              </div>

              <i className="fas fa-arrow-right categoria-arrow"></i>

            </Link>


            <Link
              to="/accesorios"
              className="categoria-card categoria-accesorios"
            >

              <div className="categoria-icon">
                <i className="fas fa-headphones"></i>
              </div>

              <div>
                <h3>Accesorios</h3>
                <p>Complementá tus dispositivos</p>
              </div>

              <i className="fas fa-arrow-right categoria-arrow"></i>

            </Link>

          </div>

        </div>

      </section>


      {/* =================================================
          BENEFICIOS
      ================================================= */}

      <section className="beneficios-section">

        <div className="container">

          <div className="beneficios-grid">

            <div className="beneficio">

              <div className="beneficio-icon">
                <i className="fas fa-truck"></i>
              </div>

              <div>
                <h4>Envíos a todo el país</h4>
                <p>Recibí tu compra donde estés</p>
              </div>

            </div>


            <div className="beneficio">

              <div className="beneficio-icon">
                <i className="fas fa-credit-card"></i>
              </div>

              <div>
                <h4>Medios de pago</h4>
                <p>Elegí cómo querés pagar</p>
              </div>

            </div>


            <div className="beneficio">

              <div className="beneficio-icon">
                <i className="fas fa-headset"></i>
              </div>

              <div>
                <h4>Atención personalizada</h4>
                <p>Estamos para ayudarte</p>
              </div>

            </div>

          </div>

        </div>

      </section>


      {/* =================================================
          PRODUCTOS DESTACADOS
      ================================================= */}

      <section className="destacados-section">

        <div className="container">

          <div className="section-heading destacados-heading">

            <div>

              <span className="section-label">
                SELECCIÓN TOKKEN
              </span>

              <h2>
                Productos destacados
              </h2>

              <p>
                Algunos de nuestros productos favoritos.
              </p>

            </div>

            <Link
              to="/productos"
              className="ver-todos"
            >
              Ver todos
              <i className="fas fa-arrow-right"></i>
            </Link>

          </div>


          {loading && (

            <div className="productos-loading">

              <div className="spinner-border"></div>

              <p>
                Cargando productos...
              </p>

            </div>

          )}


          {!loading && error && (

            <div className="productos-error">

              <i className="fas fa-exclamation-circle"></i>

              <p>{error}</p>

            </div>

          )}


          {!loading &&
            !error &&
            productosDestacados.length === 0 && (

              <div className="productos-vacios">

                <i className="fas fa-box-open"></i>

                <h3>
                  Próximamente
                </h3>

                <p>
                  Estamos preparando nuestros productos destacados.
                </p>

              </div>

            )}


          {!loading &&
            !error &&
            productosDestacados.length > 0 && (

              <div className="productos-grid">

                {productosDestacados.map((product, index) => {

                  const price = getPrice(product);

                  const image = getProductImage(
                    product,
                    0
                  );

                  return (

                    <article
                      key={product._id || product.id}
                      className="producto-card"
                    >

                      <div className="producto-image-container">

                        <span className="producto-badge">
                          ⭐ DESTACADO
                        </span>

                        <img
                          src={image}
                          alt={
                            product.images?.[0]?.alt ||
                            product.title
                          }
                          className="producto-image"
                          onError={(e) => {
                            e.currentTarget.src =
                              "/img/producto-placeholder.jpg";
                          }}
                        />

                      </div>


                      <div className="producto-info">

                        <span className="producto-category">
                          {product.category ||
                            "Tecnología"}
                        </span>

                        <h3>
                          {product.title}
                        </h3>

                        {product.brand && (

                          <p className="producto-brand">
                            {product.brand}
                          </p>

                        )}

                        <div className="producto-bottom">

                          <div className="producto-price">

                            <small>
                              Precio
                            </small>

                            <strong>
                              ${formatPrice(price)}
                            </strong>

                          </div>


                          <Link
                            to={`/detalle/${product._id}`}
                            className="producto-btn"
                          >
                            Ver producto
                            <i className="fas fa-arrow-right"></i>
                          </Link>

                        </div>

                      </div>

                    </article>

                  );

                })}

              </div>

            )}

        </div>

      </section>


      {/* =================================================
          CTA WHATSAPP
      ================================================= */}

      <section className="cta-section">

        <div className="container">

          <div className="cta-content">

            <div className="cta-icon">
              <i className="fab fa-whatsapp"></i>
            </div>

            <div className="cta-text">

              <span>
                ¿TENÉS ALGUNA DUDA?
              </span>

              <h2>
                Hablá con nosotros
              </h2>

              <p>
                Consultanos por disponibilidad,
                precios o cualquier producto.
              </p>

            </div>

            <a
              href="https://wa.me/3515181404"
              target="_blank"
              rel="noopener noreferrer"
              className="cta-btn"
            >
              Escribir por WhatsApp
              <i className="fas fa-arrow-right"></i>
            </a>

          </div>

        </div>

      </section>


      {/* =================================================
          REDES + MAPA
      ================================================= */}

      <section className="mapa-redes">

        <div className="container">

          <div className="mapa-redes-grid">

            {/* REDES */}

            <div className="redes-content">

              <span className="section-label">
                SEGUINOS
              </span>

              <h2>
                Estamos en redes
              </h2>

              <p>
                Seguinos para conocer novedades,
                promociones y nuevos productos.
              </p>


              <div className="social-icons">

                <a
                  href="https://www.instagram.com/tokkencba/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="social-icon"
                >
                  <i className="fab fa-instagram"></i>
                </a>


                <a
                  href="https://wa.me/3515181404"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  className="social-icon"
                >
                  <i className="fab fa-whatsapp"></i>
                </a>


                <a
                  href="https://www.tiktok.com/@tokkencba"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok"
                  className="social-icon"
                >
                  <i className="fab fa-tiktok"></i>
                </a>

              </div>


              <div className="ubicacion">

                <i className="fas fa-location-dot"></i>

                <div>

                  <strong>
                    Encontranos en Córdoba
                  </strong>

                  <span>
                    Visitanos en nuestro local
                  </span>

                </div>

              </div>

            </div>


            {/* MAPA */}

            <div className="map-container">

              <iframe
                className="mapa-iframe"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3404.633526372419!2d-64.16961142468325!3d-31.424221596629597!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x9432a38767974ff3%3A0x5a306effac1451c6!2sTOKKEN%20CBA!5e0!3m2!1ses-419!2sar!4v1744311385873!5m2!1ses-419!2sar"
                width="100%"
                height="450"
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Ubicación Tokken CBA"
              />

            </div>

          </div>

        </div>

      </section>

      </div>
    </>
  );
};

export default Home;