import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import ReactLoading from 'react-loading';
import './Productos.css';
import BotonComponente from '../Boton/BotonComponente';
import SEO from "../SEO/SEO";

const API_URL = 'https://tokkenback2.onrender.com/api/products';

/*
=========================================================
NORMALIZAR TEXTO
=========================================================

Esto permite comparar correctamente:

Power Banks
power banks
power-banks
POWER BANKS

y también:

Micrófonos
microfonos
micrófonos

Sin modificar lo que realmente está guardado
en la base de datos.
=========================================================
*/

function normalizeText(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}


/*
=========================================================
NORMALIZAR PRODUCTO
=========================================================
*/

function normalizeProduct(p) {

  const id = p._id ?? p.id ?? p.handle ?? '';

  const title = p.title ?? '';

  let image = '';

  // Imagen almacenada en Mongo
  if (p._id) {
    image = `${API_URL}/${p._id}/image/0`;
  }


  /*
  -------------------------------------------------------
  PRECIO
  -------------------------------------------------------
  */

  const price =
    p.pricing?.sale ??
    p.pricing?.list ??
    (
      p.variants?.[0]?.price
        ? Number(p.variants[0].price)
        : undefined
    );


  /*
  -------------------------------------------------------
  STOCK
  -------------------------------------------------------
  */

  const stock =
    p.variants?.[0]?.stock ??
    p.inventory?.[0]?.qty ??
    p.variants?.[0]?.inventory_quantity;


  /*
  -------------------------------------------------------
  CATEGORÍA
  -------------------------------------------------------
  */

  const category = (
    p.category ??
    p.product_type ??
    ''
  ).toString();


  /*
  -------------------------------------------------------
  TAGS
  -------------------------------------------------------

  En tu sistema los TAGS funcionan como
  subcategorías.
  -------------------------------------------------------
  */

  const tags = Array.isArray(p.tags)
    ? p.tags
        .map(t => String(t).trim())
        .filter(Boolean)

    : typeof p.tags === 'string'
      ? p.tags
          .split(',')
          .map(t => t.trim())
          .filter(Boolean)

      : [];


  return {
    id,
    title,
    image,
    price,
    stock,
    category,
    tags
  };
}


/*
=========================================================
COMPONENTE PRODUCTOS
=========================================================
*/

const Productos = () => {

  const {
    category,
    subcategory
  } = useParams();


  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState(null);


  /*
  =======================================================
  OBTENER PRODUCTOS
  =======================================================
  */

  useEffect(() => {

    let abort = false;


    const fetchProducts = async () => {

      setLoading(true);

      setError(null);


      try {

        const res = await fetch(API_URL);


        if (!res.ok) {

          const text =
            await res.text().catch(() => '');

          throw new Error(
            `HTTP ${res.status} ${res.statusText} – ${text.slice(0, 120)}`
          );

        }


        const data = await res.json();


        /*
        -------------------------------------------------
        Puede venir como:

        [
          ...
        ]

        o:

        {
          products: [...]
        }
        -------------------------------------------------
        */

        const raw = Array.isArray(data)
          ? data
          : Array.isArray(data.products)
            ? data.products
            : [];


        /*
        -------------------------------------------------
        NORMALIZAR PRODUCTOS
        -------------------------------------------------
        */

        let normalized =
          raw.map(normalizeProduct);


        /*
        =================================================
        FILTRO POR CATEGORÍA
        =================================================

        Ejemplo:

        URL:
        /telefonia

        category:
        "telefonia"

        Producto:
        "Telefonia"

        Ambos terminan siendo:

        "telefonia"
        =================================================
        */

        if (category) {

          const categoryNormalizada =
            normalizeText(category);


          normalized =
            normalized.filter(p => {

              const categoriaProducto =
                normalizeText(p.category);


              return (
                categoriaProducto ===
                categoryNormalizada
              );

            });

        }


        /*
        =================================================
        FILTRO POR SUBCATEGORÍA
        =================================================

        Ejemplo:

        URL:
        /telefonia/power-banks

        URL recibida:
        "power-banks"

        TAG:
        "Power Banks"

        Ambos se convierten en:

        "power banks"

        Por eso coinciden.
        =================================================
        */

        if (subcategory) {

          const subcategoryNormalizada =
            normalizeText(subcategory);


          normalized =
            normalized.filter(p => {

              return p.tags.some(tag => {

                const tagNormalizado =
                  normalizeText(tag);


                return (
                  tagNormalizado ===
                  subcategoryNormalizada
                );

              });

            });

        }


        /*
        -------------------------------------------------
        GUARDAR RESULTADO
        -------------------------------------------------
        */

        if (!abort) {

          setProducts(normalized);

        }

      } catch (err) {

        console.error(
          'Error al obtener productos:',
          err
        );


        if (!abort) {

          setError(
            `Error al cargar productos. Detalles: ${err.message}`
          );

        }

      } finally {

        if (!abort) {

          setLoading(false);

        }

      }

    };


    fetchProducts();


    return () => {

      abort = true;

    };

  }, [category, subcategory]);


  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {

    return (

      <div className="productos-loading">

        <div className="productos-loading-box">

          <ReactLoading
            type="spin"
            color="#007bff"
            height={70}
            width={70}
          />

          <p>
            Cargando productos...
          </p>

        </div>

      </div>

    );

  }


  // ==========================================
  // ERROR
  // ==========================================

  if (error) {

    return (

      <div className="productos-error">

        <div className="productos-error-box">

          <div className="productos-error-icon">
            ⚠
          </div>

          <h3>
            Ocurrió un problema
          </h3>

          <p>
            {error}
          </p>

          <button
            className="productos-retry"
            onClick={() =>
              window.location.reload()
            }
          >
            Reintentar
          </button>

        </div>

      </div>

    );

  }


  // ==========================================
  // TÍTULO
  // ==========================================

  const titulo = subcategory
    ? subcategory.replace(/-/g, ' ')
    : category
      ? category
      : 'Productos';


  return (
    <>
      <SEO
        title={
          subcategory
            ? `${titulo} - ${category || "Catalogo"}`
            : titulo
        }
        description={
          `Explora ${titulo.toLowerCase()} en TOKKEN CBA. Productos con disponibilidad, precios actualizados y atencion personalizada.`
        }
      />
      <main className="productos-container">


      {/* =====================================
          HEADER
      ===================================== */}

      <header className="productos-header">

        <span className="productos-line"></span>

        <div className="productos-header-center">

          <span className="productos-overline">
            TOKKEN
          </span>

          <h2 className="productos-title">
            {titulo}
          </h2>

          <p className="productos-subtitle">
            Descubrí nuestros productos
          </p>

        </div>

        <span className="productos-line"></span>

      </header>


      {/* =====================================
          SIN PRODUCTOS
      ===================================== */}

      {products.length === 0 ? (

        <div className="no-products-message">

          <div className="no-products-icon">
            🔍
          </div>

          <h3>
            No encontramos productos
          </h3>

          <p>
            No hay productos disponibles en
            esta categoría o subcategoría.
          </p>

        </div>

      ) : (


        /* =====================================
           GRID
        ===================================== */

        <div className="products-grid">

          {products.map((p) => (

            <article
              className="product-card"
              key={p.id}
            >


              {/* BADGE STOCK */}

              {typeof p.stock === 'number' &&
                p.stock > 0 &&
                p.stock <= 5 && (

                  <span className="product-stock-badge">
                    Últimas unidades
                  </span>

                )}


              {typeof p.stock === 'number' &&
                p.stock === 0 && (

                  <span className="product-stock-badge sin-stock">
                    Sin stock
                  </span>

                )}


              {/* =================================
                  IMAGEN
              ================================= */}

              <div className="product-image-container">

                {p.image ? (

                  <img
                    className="product-image"
                    src={p.image}
                    alt={p.title}
                    loading="lazy"

                    onError={(e) => {

                      console.error(
                        'Error cargando imagen:',
                        p.title,
                        p.image
                      );

                    }}

                  />

                ) : (

                  <div className="product-image-placeholder">
                    Sin imagen
                  </div>

                )}

              </div>


              {/* =================================
                  INFORMACIÓN
              ================================= */}

              <div className="product-details">


                {/* CATEGORÍA */}

                <span className="product-category">

                  {p.category || 'Producto'}

                </span>


                {/* NOMBRE */}

                <h5 className="product-name">

                  {p.title}

                </h5>


                {/* SEPARADOR */}

                <div className="product-separator"></div>


                {/* PRECIO */}

                <p className="product-price">

                  {p.price !== undefined
                    ? `$${Number(p.price).toLocaleString('es-AR')}`
                    : 'Consultar'}

                </p>


                {/* STOCK */}

                <p
                  className={
                    typeof p.stock === 'number' &&
                    p.stock > 0
                      ? 'product-stock disponible'
                      : 'product-stock agotado'
                  }
                >

                  {typeof p.stock === 'number'

                    ? p.stock > 0

                      ? `✓ ${p.stock} unidades disponibles`

                      : '✕ Producto agotado'

                    : 'Stock no disponible'}

                </p>


                {/* BOTÓN */}

                <div className="product-button-container">

                  <BotonComponente
                    nombre="Ver producto"
                    ruta={`/detalle/${p.id}`}
                  />

                </div>

              </div>

            </article>

          ))}

        </div>

      )}

      </main>
    </>

  );

};


export default Productos;