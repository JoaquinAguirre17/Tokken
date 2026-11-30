import React from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../../Componentes/Contex/CartContex";
import "./Carrito.css";

const Carrito = () => {

  const navigate =
    useNavigate();

  const {
    cartItems,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
    cartTotal,
  } = useCart();

  // =====================================================
  // FORMATEAR DINERO
  // =====================================================

  const formatMoney = (value) => {

    return Number(value || 0)
      .toLocaleString("es-AR", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      });

  };

  // =====================================================
  // OBTENER COLOR
  // =====================================================

  const getColor = (item) => {

    return (
      item?.color ||
      item?.variant?.color ||
      item?.variant?.options?.color ||
      ""
    );

  };

  // =====================================================
  // CARRITO VACÍO
  // =====================================================

  if (cartItems.length === 0) {

    return (
      <main className="cart-container">

        <div className="cart-header">

          <span className="cart-line"></span>

          <div className="cart-header-center">

            <span className="cart-overline">
              TOKKEN
            </span>

            <h1 className="cart-title">
              Mi carrito
            </h1>

            <p className="cart-subtitle">
              Revisá tus productos antes de continuar
            </p>

          </div>

          <span className="cart-line"></span>

        </div>

        <div className="cart-empty">

          <div className="cart-empty-icon">
            🛒
          </div>

          <h2>
            Tu carrito está vacío
          </h2>

          <p>
            Todavía no agregaste ningún producto.
          </p>

          <button
            type="button"
            className="cart-btn cart-btn-primary"
            onClick={() => navigate("/")}
          >
            Ver productos
          </button>

        </div>

      </main>
    );
  }

  // =====================================================
  // CARRITO
  // =====================================================

  return (

    <main className="cart-container">

      {/* =================================================
          HEADER
      ================================================= */}

      <header className="cart-header">

        <span className="cart-line"></span>

        <div className="cart-header-center">

          <span className="cart-overline">
            TOKKEN
          </span>

          <h1 className="cart-title">
            Mi carrito
          </h1>

          <p className="cart-subtitle">

            {cartItems.length}{" "}

            {cartItems.length === 1
              ? "producto"
              : "productos"}{" "}

            en tu carrito

          </p>

        </div>

        <span className="cart-line"></span>

      </header>


      {/* =================================================
          CONTENIDO
      ================================================= */}

      <div className="cart-content">

        {/* =================================================
            PRODUCTOS
        ================================================= */}

        <section className="cart-products">

          <div className="cart-products-header">

            <h2>
              Productos
            </h2>

            <button
              type="button"
              className="cart-clear"
              onClick={clearCart}
            >
              Vaciar carrito
            </button>

          </div>


          {cartItems.map((item, index) => {

            const subtotal =
              Number(item.price || 0) *
              Number(item.quantity || 0);

            const color =
              getColor(item);

            const itemKey =
              `${item.id}-${item.variantId || "sin-variante"}-${index}`;

            return (

              <article
                className="cart-item"
                key={itemKey}
              >

                {/* =======================================
                    IMAGEN
                ======================================= */}

                <div className="cart-item-image-container">

                  {item.image ? (

                    <img
                      src={item.image}
                      alt={
                        color
                          ? `${item.title} ${color}`
                          : item.title
                      }
                      className="cart-item-image"
                    />

                  ) : (

                    <div className="cart-item-no-image">
                      Sin imagen
                    </div>

                  )}

                </div>


                {/* =======================================
                    INFORMACIÓN
                ======================================= */}

                <div className="cart-item-info">

                  <h3 className="cart-item-title">
                    {item.title}
                  </h3>


                  {/* COLOR */}

                  {color && (

                    <div className="cart-item-color">

                      <span>
                        Color:
                      </span>

                      <strong>
                        {color}
                      </strong>

                    </div>

                  )}


                  {/* SKU VARIANTE */}

                  {item.variantSku && (

                    <div className="cart-item-variant-sku">

                      SKU:
                      {" "}
                      {item.variantSku}

                    </div>

                  )}


                  <p className="cart-item-price">

                    $
                    {formatMoney(
                      item.price
                    )}

                  </p>


                  <p className="cart-item-stock">

                    {item.stock > 0
                      ? `Stock disponible: ${item.stock}`
                      : "Stock no disponible"}

                  </p>

                </div>


                {/* =======================================
                    CANTIDAD
                ======================================= */}

                <div className="cart-item-quantity">

                  <span className="cart-quantity-label">
                    Cantidad
                  </span>

                  <div className="quantity-controls">

                    <button
                      type="button"
                      className="quantity-btn"
                      onClick={() =>
                        decreaseQuantity(
                          item.id,
                          item.variantId
                        )
                      }
                      aria-label="Disminuir cantidad"
                    >
                      −
                    </button>


                    <span className="quantity-value">
                      {item.quantity}
                    </span>


                    <button
                      type="button"
                      className="quantity-btn"
                      onClick={() =>
                        increaseQuantity(
                          item.id,
                          item.variantId
                        )
                      }
                      disabled={
                        item.stock > 0 &&
                        item.quantity >= item.stock
                      }
                      aria-label="Aumentar cantidad"
                    >
                      +
                    </button>

                  </div>

                </div>


                {/* =======================================
                    SUBTOTAL
                ======================================= */}

                <div className="cart-item-subtotal">

                  <span>
                    Subtotal
                  </span>

                  <strong>
                    $
                    {formatMoney(
                      subtotal
                    )}
                  </strong>

                </div>


                {/* =======================================
                    ELIMINAR
                ======================================= */}

                <button
                  type="button"
                  className="cart-remove"
                  onClick={() =>
                    removeFromCart(
                      item.id,
                      item.variantId
                    )
                  }
                  aria-label={
                    `Eliminar ${item.title}${
                      color
                        ? ` ${color}`
                        : ""
                    }`
                  }
                  title="Eliminar producto"
                >
                  🗑️
                </button>

              </article>

            );

          })}

        </section>


        {/* =================================================
            RESUMEN
        ================================================= */}

        <aside className="cart-summary">

          <div className="cart-summary-header">

            <span>
              RESUMEN
            </span>

            <h2>
              Tu pedido
            </h2>

          </div>


          <div className="cart-summary-row">

            <span>
              Productos
            </span>

            <strong>

              {cartItems.reduce(
                (total, item) =>
                  total +
                  Number(
                    item.quantity || 0
                  ),
                0
              )}

            </strong>

          </div>


          <div className="cart-summary-row">

            <span>
              Subtotal
            </span>

            <strong>
              $
              {formatMoney(cartTotal)}
            </strong>

          </div>


          <div className="cart-summary-separator"></div>


          <div className="cart-summary-total">

            <span>
              Total
            </span>

            <strong>
              $
              {formatMoney(cartTotal)}
            </strong>

          </div>


          <button
            type="button"
            className="cart-btn cart-btn-primary cart-checkout-btn"
            onClick={() =>
              navigate("/checkout")
            }
          >
            Continuar compra
          </button>


          <button
            type="button"
            className="cart-btn cart-btn-secondary"
            onClick={() =>
              navigate("/")
            }
          >
            Seguir comprando
          </button>

        </aside>

      </div>

    </main>

  );

};

export default Carrito;