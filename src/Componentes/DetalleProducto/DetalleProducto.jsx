// src/DetalleProducto/DetalleProducto.jsx

import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useCart } from "../Contex/CartContex";
import ReactLoading from "react-loading";
import "./DetalleProducto.css";
import BotonComponente from "../Boton/BotonComponente";
import SEO from "../SEO/SEO";

const API_BASE =
  "https://tokkenback2.onrender.com/api/products";

const DetalleProducto = () => {

  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selectedVariant, setSelectedVariant] =
    useState(null);

  const [quantity, setQuantity] = useState(1);

  const { addItem } = useCart();

  // ======================================================
  // OBTENER IMAGEN DE PRODUCTO / VARIANTE
  // ======================================================

  const getImageUrl = (
    image,
    productId,
    index = 0
  ) => {

    if (!image) return "";

    // ------------------------------------------
    // STRING
    // ------------------------------------------

    if (typeof image === "string") {
      return image;
    }

    // ------------------------------------------
    // URL
    // ------------------------------------------

    if (image.url) {
      return image.url;
    }

    // ------------------------------------------
    // IMAGEN GUARDADA EN MONGO
    // ------------------------------------------

    if (image.source === "mongo") {

      return `${API_BASE}/${productId}/image/${index}`;

    }

    return "";
  };

  // ======================================================
  // OBTENER IMAGEN DE UNA VARIANTE
  // ======================================================
  const getVariantImage = (
    variant,
    productId
  ) => {

    if (!variant) return "";

    // ==========================================
    // IMAGEN POR URL
    // ==========================================

    if (
      variant.image?.source === "url" &&
      variant.image?.url
    ) {

      return variant.image.url;

    }

    // ==========================================
    // IMAGEN GUARDADA EN MONGO
    // ==========================================

    if (
      variant.image?.source === "mongo"
    ) {

      const variantId =
        variant._id ||
        variant.id ||
        variant.sku;

      if (!variantId) {
        return "";
      }

      return `${API_BASE}/${productId}/variant/${variantId}/image`;

    }

    // ==========================================
    // URL DIRECTA
    // ==========================================

    if (
      variant.image?.url
    ) {

      return variant.image.url;

    }

    // ==========================================
    // COMPATIBILIDAD CON variant.images
    // ==========================================

    if (
      Array.isArray(variant.images) &&
      variant.images.length > 0
    ) {

      const image =
        variant.images[0];

      if (typeof image === "string") {
        return image;
      }

      if (image?.url) {
        return image.url;
      }

      if (
        image?.source === "mongo"
      ) {

        const variantId =
          variant._id ||
          variant.id ||
          variant.sku;

        if (!variantId) {
          return "";
        }

        return `${API_BASE}/${productId}/variant/${variantId}/image`;

      }

    }

    return "";

  };

  // ======================================================
  // NORMALIZAR PRODUCTO
  // ======================================================

  const normalize = (p) => {

    if (!p) return null;

    const pid =
      p._id ||
      p.id ||
      "";

    const title =
      p.title ||
      "Producto sin título";

    const description =
      p.description ||
      "No hay descripción disponible.";

    // ====================================================
    // IMAGEN PRINCIPAL
    // ====================================================

    let image = "";

    if (
      Array.isArray(p.images) &&
      p.images.length > 0
    ) {

      image = getImageUrl(
        p.images[0],
        pid,
        0
      );

    }

    // ====================================================
    // VARIANTES
    // ====================================================

    const variants =
      Array.isArray(p.variants)
        ? p.variants.map((variant, index) => {

          const variantImage =
            getVariantImage(
              variant,
              pid
            );

          return {

            ...variant,

            _index: index,

            id:
              variant._id ||
              variant.sku ||
              `variant-${index}`,

            sku:
              variant.sku ||
              "",

            // ==========================================
            // COLOR
            // Soporta:
            // options.color
            // y también color directamente
            // ==========================================

            color:
              variant?.options?.color ||
              variant?.color ||
              "",

            stock:
              Number(
                variant.stock ??
                variant.inventory_quantity ??
                0
              ),

            price:
              Number(
                variant.price ??
                p.pricing?.sale ??
                p.pricing?.list ??
                0
              ),

            image:
              variantImage

          };

        })
        : [];
    // ====================================================
    // VARIANTE INICIAL
    // ====================================================

    const firstVariant =
      variants.length > 0
        ? variants[0]
        : null;

    // ====================================================
    // PRECIO GENERAL
    // ====================================================

    const price =
      firstVariant?.price ||
      Number(
        p.pricing?.sale ??
        p.pricing?.list ??
        0
      );

    // ====================================================
    // PRECIO LISTA
    // ====================================================

    const listPrice =
      Number(
        p.pricing?.list ??
        price
      );

    // ====================================================
    // STOCK
    // ====================================================

    const stock =
      firstVariant
        ? firstVariant.stock
        : Number(
          p.variants?.[0]?.stock ??
          0
        );

    return {

      _raw: p,

      id: String(pid),

      title,

      description,

      image,

      price,

      listPrice,

      stock,

      variants,

      variantPrice:
        firstVariant?.price,

      variantId:
        firstVariant?.id ||
        null,

      variantObj:
        firstVariant,

      brand:
        p.brand || "",

      category:
        p.category || "",

      sku:
        p.sku || "",

      tags:
        Array.isArray(p.tags)
          ? p.tags
          : [],

      hasOffer:
        p.pricing?.sale != null &&
        Number(p.pricing.sale) <
        Number(p.pricing.list)

    };

  };

  // ======================================================
  // OBTENER PRODUCTO
  // ======================================================

  useEffect(() => {

    let abort = false;

    const fetchProduct = async () => {

      setLoading(true);
      setError(null);
      setProduct(null);

      try {

        const res =
          await fetch(
            `${API_BASE}/${encodeURIComponent(id)}`
          );

        if (!res.ok) {

          throw new Error(
            "No se encontró el producto."
          );

        }

        const data =
          await res.json();

        const rawProduct =
          data?.product ||
          data;

        const normalized =
          normalize(rawProduct);

        if (!abort) {

          setProduct(normalized);

          // ------------------------------------------
          // Seleccionar primera variante
          // ------------------------------------------

          if (
            normalized?.variants?.length
          ) {

            setSelectedVariant(
              normalized.variants[0]
            );

          }

          setLoading(false);

        }

      } catch (err) {

        console.error(
          "Error obteniendo producto:",
          err
        );

        if (!abort) {

          setError(
            err.message ||
            "Error cargando producto"
          );

          setLoading(false);

        }

      }

    };

    fetchProduct();

    return () => {
      abort = true;
    };

  }, [id]);

  // ======================================================
  // CAMBIAR COLOR
  // ======================================================

  const handleVariantChange = (
    variant
  ) => {

    if (!variant) return;

    setSelectedVariant(
      variant
    );

    // Reiniciar cantidad
    setQuantity(1);

  };

  // ======================================================
  // DATOS ACTUALES DEL PRODUCTO
  // ======================================================

  const currentVariant =
    selectedVariant ||
    product?.variants?.[0] ||
    null;

  const stock =
    Number(
      currentVariant?.stock ??
      product?.stock ??
      0
    );

  const price =
    Number(
      currentVariant?.price ??
      product?.price ??
      0
    );

  const listPrice =
    Number(
      product?.listPrice ??
      price
    );

  // ======================================================
  // IMAGEN ACTUAL
  // ======================================================

  const currentImage =
    currentVariant?.image ||
    product?.image ||
    "";

  // ======================================================
  // SKU ACTUAL
  // ======================================================

  const currentSKU =
    currentVariant?.sku ||
    product?.sku ||
    "";

  // ======================================================
  // AGREGAR AL CARRITO
  // ======================================================

  const handleAddToCart = () => {

    if (!product) return;

    // ------------------------------------------
    // VALIDAR VARIANTE
    // ------------------------------------------

    if (
      product.variants?.length > 0 &&
      !currentVariant
    ) {

      alert(
        "Seleccioná un color."
      );

      return;

    }

    // ------------------------------------------
    // VALIDAR STOCK
    // ------------------------------------------

    if (stock <= 0) {

      alert(
        "Este producto no tiene stock disponible."
      );

      return;

    }

    if (quantity > stock) {

      alert(
        `Solo hay ${stock} unidades disponibles.`
      );

      return;

    }

    // ------------------------------------------
    // PRODUCTO PARA CARRITO
    // ------------------------------------------

    const productoParaCarrito = {

      id:
        product.id,

      title:
        product.title,

      price:
        price,

      image:
        currentImage,

      stock:
        stock,

      _maxStock:
        stock,

      brand:
        product.brand || "",

      category:
        product.category || "",

      // SKU GENERAL
      sku:
        product.sku || "",

      // =================================================
      // INFORMACIÓN DE LA VARIANTE
      // =================================================

      variantId:
        currentVariant?.id ||
        currentVariant?._id ||
        currentVariant?.sku ||
        null,

      variant:
        currentVariant
          ? {
            ...currentVariant
          }
          : null,

      variantSku:
        currentVariant?.sku ||
        null,

      color:
        currentVariant?.color ||
        null,

      // Producto original
      _raw:
        product._raw

    };

    // ------------------------------------------
    // AGREGAR
    // ------------------------------------------

    addItem(
      productoParaCarrito,
      quantity
    );

    // ------------------------------------------
    // MENSAJE
    // ------------------------------------------

    const colorMessage =
      currentVariant?.color
        ? ` (${currentVariant.color})`
        : "";

    alert(
      `Se añadieron ${quantity} ${quantity === 1
        ? "unidad"
        : "unidades"
      } de "${product.title}"${colorMessage} al carrito.`
    );

  };

  // ======================================================
  // CANTIDAD
  // ======================================================

  const handleQuantityChange = (
    e
  ) => {

    const value =
      Number(e.target.value);

    if (!isNaN(value)) {

      setQuantity(
        Math.max(
          1,
          Math.min(
            stock || 1,
            value
          )
        )
      );

    }

  };

  const handleIncrease = () => {

    if (
      quantity < stock
    ) {

      setQuantity(
        prev => prev + 1
      );

    }

  };

  const handleDecrease = () => {

    if (
      quantity > 1
    ) {

      setQuantity(
        prev => prev - 1
      );

    }

  };

  // ======================================================
  // LOADING
  // ======================================================

  if (loading) {

    return (

      <div className="detalle-loading">

        <ReactLoading
          type="spin"
          color="#00d9ff"
          height={70}
          width={70}
        />

        <p>
          Cargando producto...
        </p>

      </div>

    );

  }

  // ======================================================
  // ERROR
  // ======================================================

  if (error) {

    return (

      <div className="detalle-error">

        <i className="fas fa-exclamation-circle"></i>

        <h2>
          No pudimos encontrar el producto
        </h2>

        <p>
          {error}
        </p>

        <Link
          to="/productos"
          className="detalle-back-btn"
        >
          Ver productos
        </Link>

      </div>

    );

  }

  if (!product) {

    return (

      <div className="detalle-error">

        <h2>
          Producto no encontrado
        </h2>

        <Link
          to="/productos"
          className="detalle-back-btn"
        >
          Volver a productos
        </Link>

      </div>

    );

  }

  // ======================================================
  // RENDER
  // ======================================================

  return (
    <>
      <SEO
        title={product.title}
        description={
          String(product.description || "")
            .replace(/<[^>]*>/g, " ")
            .replace(/\s+/g, " ")
            .trim()
            .slice(0, 160) ||
          `Compra ${product.title} en TOKKEN CBA.`
        }
        image={product.image || undefined}
        type="product"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.title,
          description:
            String(product.description || "")
              .replace(/<[^>]*>/g, " ")
              .replace(/\s+/g, " ")
              .trim()
              .slice(0, 500),
          image: product.image ? [product.image] : undefined,
          sku: product._raw?.sku || product.id,
          brand: product._raw?.brand
            ? {
                "@type": "Brand",
                name: product._raw.brand,
              }
            : undefined,
          offers: {
            "@type": "Offer",
            priceCurrency: "ARS",
            price: product.price,
            availability:
              product.stock > 0
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
            url:
              `${window.location.origin}${window.location.pathname}`,
          },
        }}
      />
      <div className="detalle-page">

      {/* ==================================================
          BREADCRUMB
      ================================================== */}

      <div className="detalle-breadcrumb">

        <Link to="/">
          Inicio
        </Link>

        <span>
          /
        </span>

        <Link to="/productos">
          Productos
        </Link>

        <span>
          /
        </span>

        <strong>
          {product.title}
        </strong>

      </div>

      {/* ==================================================
          PRODUCTO
      ================================================== */}

      <main className="detalle-producto-container">

        {/* =================================================
            IMAGEN
        ================================================= */}

        <section className="detalle-producto-image-section">

          <div className="detalle-producto-image-card">

            {product.hasOffer && (

              <div className="detalle-offer-badge">
                OFERTA
              </div>

            )}

            {currentImage ? (

              <img
                src={currentImage}
                alt={
                  currentVariant?.color
                    ? `${product.title} ${currentVariant.color}`
                    : product.title
                }
                className="detalle-producto-img"
              />

            ) : (

              <div className="detalle-producto-placeholder">

                <i className="fas fa-image"></i>

                <span>
                  Sin imagen
                </span>

              </div>

            )}

          </div>

        </section>

        {/* =================================================
            INFORMACIÓN
        ================================================= */}

        <section className="detalle-producto-info">

          {product.category && (

            <span className="detalle-category">
              {product.category}
            </span>

          )}

          <h1 className="detalle-producto-title">
            {product.title}
          </h1>

          {product.brand && (

            <p className="detalle-brand">

              Marca:{" "}

              <strong>
                {product.brand}
              </strong>

            </p>

          )}

          <div className="detalle-divider"></div>

          {/* =================================================
              DESCRIPCIÓN
          ================================================= */}

          <div className="detalle-description-box">

            <h3>
              Descripción
            </h3>

            <p className="detalle-producto-description">
              {product.description}
            </p>

          </div>

          {/* =================================================
              COLORES
          ================================================= */}

          {product.variants?.length > 0 && (

            <div className="detalle-variantes">

              <h3>
                Color
              </h3>

              <div className="detalle-colores">

                {product.variants.map(
                  (variant) => {

                    const active =
                      currentVariant?.id ===
                      variant.id;

                    const sinStock =
                      Number(
                        variant.stock || 0
                      ) <= 0;

                    return (

                      <button
                        key={variant.id}
                        type="button"
                        disabled={sinStock}
                        onClick={() =>
                          handleVariantChange(
                            variant
                          )
                        }
                        className={`detalle-color-btn ${active
                          ? "activo"
                          : ""
                          } ${sinStock
                            ? "sin-stock"
                            : ""
                          }`}
                      >

                        {variant.image ? (

                          <img
                            src={
                              variant.image
                            }
                            alt={
                              variant.color ||
                              "Color"
                            }
                          />

                        ) : (

                          <span className="detalle-color-placeholder">
                            <i className="fas fa-palette"></i>
                          </span>

                        )}

                        <span>

                          {variant.color ||
                            `Color ${variant._index + 1
                            }`}

                        </span>

                      </button>

                    );

                  }
                )}

              </div>

              {currentVariant?.color && (

                <p className="detalle-color-seleccionado">

                  Color seleccionado:

                  {" "}

                  <strong>
                    {currentVariant.color}
                  </strong>

                </p>

              )}

            </div>

          )}

          {/* =================================================
              PRECIO
          ================================================= */}

          <div className="detalle-price-box">

            {listPrice > price && (

              <span className="detalle-old-price">

                $
                {listPrice.toLocaleString(
                  "es-AR"
                )}

              </span>

            )}

            <div className="detalle-price">

              $
              {price.toLocaleString(
                "es-AR"
              )}

            </div>

            {listPrice > price && (

              <span className="detalle-save">

                Ahorrás $

                {(
                  listPrice - price
                ).toLocaleString(
                  "es-AR"
                )}

              </span>

            )}

          </div>

          {/* =================================================
              STOCK
          ================================================= */}

          <div
            className={`detalle-stock ${stock > 0
              ? "stock-ok"
              : "stock-out"
              }`}
          >

            <i
              className={`fas ${stock > 0
                ? "fa-check-circle"
                : "fa-times-circle"
                }`}
            ></i>

            {stock > 0

              ? `Stock disponible: ${stock}`

              : "Producto sin stock"}

          </div>

          {/* =================================================
              COMPRA
          ================================================= */}

          {stock > 0 && (

            <div className="detalle-buy-box">

              <div className="detalle-quantity">

                <span>
                  Cantidad
                </span>

                <div className="quantity-controls">

                  <button
                    type="button"
                    onClick={
                      handleDecrease
                    }
                    disabled={
                      quantity <= 1
                    }
                  >
                    −
                  </button>

                  <input
                    type="number"
                    value={quantity}
                    min="1"
                    max={stock}
                    onChange={
                      handleQuantityChange
                    }
                  />

                  <button
                    type="button"
                    onClick={
                      handleIncrease
                    }
                    disabled={
                      quantity >= stock
                    }
                  >
                    +
                  </button>

                </div>

              </div>

              {quantity === stock && (

                <p className="stock-warning">
                  Llegaste al stock máximo disponible.
                </p>

              )}

              <BotonComponente
                nombre="Añadir al carrito"
                onClick={
                  handleAddToCart
                }
                disabled={
                  stock === 0
                }
              />

            </div>

          )}

          {/* =================================================
              BENEFICIOS
          ================================================= */}

          <div className="detalle-beneficios">

            <div className="detalle-beneficio">

              <i className="fas fa-truck"></i>

              <div>

                <strong>
                  Envíos a todo el país
                </strong>

                <span>
                  Recibí tu compra donde estés
                </span>

              </div>

            </div>

            <div className="detalle-beneficio">

              <i className="fas fa-credit-card"></i>

              <div>

                <strong>
                  Todos los medios de pago
                </strong>

                <span>
                  Comprá de forma segura
                </span>

              </div>

            </div>

            <div className="detalle-beneficio">

              <i className="fas fa-headset"></i>

              <div>

                <strong>
                  Atención personalizada
                </strong>

                <span>
                  Estamos para ayudarte
                </span>

              </div>

            </div>

          </div>

          {/* =================================================
              SKU
          ================================================= */}

          {currentSKU && (

            <div className="detalle-sku">

              SKU: {currentSKU}

            </div>

          )}

        </section>

      </main>

    </div>
    </>

  );

};

export default DetalleProducto;