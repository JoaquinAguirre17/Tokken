import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../Contex/CartContex";
import "./Checkout.css";

const API = "https://tokkenback2.onrender.com/api";
const ENVIO = 1500;

const Checkout = () => {

  const {
    cartItems = [],
    cartTotal = 0,
  } = useCart();

  const [tipoEntrega, setTipoEntrega] =
    useState("delivery");

  const [form, setForm] = useState({
    nombre: "",
    apellido: "",
    email: "",
    telefono: "",
    direccion: "",
    ciudad: "Córdoba",
    codigoPostal: "",
    notas: "",
  });

  const [error, setError] = useState("");

  const [procesandoPago, setProcesandoPago] =
    useState(false);


  /* =====================================================
     SUBTOTAL
  ===================================================== */

  const subtotal = useMemo(() => {

    return Math.round(
      Number(cartTotal || 0) * 100
    ) / 100;

  }, [cartTotal]);


  /* =====================================================
     ENVÍO
  ===================================================== */

  const costoEnvio =
    tipoEntrega === "delivery"
      ? ENVIO
      : 0;


  /* =====================================================
     TOTAL
  ===================================================== */

  const total = Math.round(
    (subtotal + costoEnvio) * 100
  ) / 100;


  /* =====================================================
     FORMATEAR DINERO
  ===================================================== */

  const formatMoney = (value) => {

    return Number(value || 0)
      .toLocaleString("es-AR", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      });

  };


  /* =====================================================
     CAMBIO INPUT
  ===================================================== */

  const handleChange = (e) => {

    const {
      name,
      value,
    } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (error) {
      setError("");
    }

  };


  /* =====================================================
     TIPO ENTREGA
  ===================================================== */

  const handleTipoEntrega = (tipo) => {

    if (
      tipo !== "delivery" &&
      tipo !== "pickup"
    ) {
      return;
    }

    setTipoEntrega(tipo);

    setError("");

  };


  /* =====================================================
     VALIDAR FORMULARIO
  ===================================================== */

  const validarFormulario = () => {

    if (!form.nombre.trim()) {

      setError(
        "Ingresá tu nombre."
      );

      return false;

    }


    if (!form.apellido.trim()) {

      setError(
        "Ingresá tu apellido."
      );

      return false;

    }


    if (!form.email.trim()) {

      setError(
        "Ingresá tu email."
      );

      return false;

    }


    const emailRegex =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


    if (
      !emailRegex.test(
        form.email.trim()
      )
    ) {

      setError(
        "Ingresá un email válido."
      );

      return false;

    }


    if (!form.telefono.trim()) {

      setError(
        "Ingresá tu teléfono."
      );

      return false;

    }


    /* =================================================
       DIRECCIÓN SOLO DELIVERY
    ================================================= */

    if (
      tipoEntrega === "delivery" &&
      !form.direccion.trim()
    ) {

      setError(
        "Ingresá una dirección de entrega."
      );

      return false;

    }


    return true;

  };


  /* =====================================================
     CREAR PEDIDO
  ===================================================== */

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (procesandoPago) {
      return;
    }

    setError("");


    /* =================================================
       CARRITO
    ================================================= */

    if (!cartItems.length) {

      setError(
        "Tu carrito está vacío."
      );

      return;

    }


    /* =================================================
       VALIDAR
    ================================================= */

    if (!validarFormulario()) {
      return;
    }


    try {

      setProcesandoPago(true);


      /* =================================================
         PRODUCTOS
      ================================================= */

      const productos =
        cartItems.map((item) => {

          const color =
            item?.color ||
            item?.variant?.color ||
            item?.variant?.options?.color ||
            "";

          const variantSku =
            item?.variantSku ||
            item?.variant?.sku ||
            "";

          return {

            id:
              item.id ||
              item._id,

            title:
              item.title,

            quantity:
              Number(
                item.quantity || 0
              ),

            price:
              Number(
                item.price || 0
              ),

            image:
              item.image || "",

            sku:
              item.sku || "",

            brand:
              item.brand || "",

            category:
              item.category || "",

            // ==========================================
            // VARIANTE
            // ==========================================

            variantId:
              item.variantId ||
              null,

            variantSku:
              variantSku ||
              null,

            color:
              color ||
              null,

            variant:
              item.variant || null,
          };
        });
      /* =================================================
         VALIDAR PRODUCTOS
      ================================================= */

      for (const producto of productos) {

        if (!producto.id) {

          throw new Error(
            `El producto "${producto.title}" no tiene ID.`
          );

        }


        if (
          !Number.isInteger(
            producto.quantity
          ) ||
          producto.quantity <= 0
        ) {

          throw new Error(
            `Cantidad inválida para ${producto.title}.`
          );

        }

      }


      /* =================================================
         CUSTOMER
      ================================================= */

      const customer = {

        name:
          form.nombre.trim(),

        surname:
          form.apellido.trim(),

        email:
          form.email
            .trim()
            .toLowerCase(),

        phone:
          form.telefono.trim(),

      };


      /* =================================================
         DELIVERY
      ================================================= */

      const delivery = {

        type:
          tipoEntrega,

        address:
          tipoEntrega === "delivery"
            ? form.direccion.trim()
            : "",

        city:
          tipoEntrega === "delivery"
            ? form.ciudad.trim()
            : "",

        postalCode:
          tipoEntrega === "delivery"
            ? form.codigoPostal.trim()
            : "",

        notes:
          form.notas.trim(),

        shippingCost:
          costoEnvio,

      };


      /* =================================================
         GUARDAR CHECKOUT LOCAL
      ================================================= */

      const pedidoLocal = {

        customer,

        delivery,

        items:
          productos,

        subtotal,

        shippingCost:
          costoEnvio,

        total,

        fecha:
          new Date().toISOString(),

      };


      sessionStorage.setItem(
        "checkoutPedido",
        JSON.stringify(
          pedidoLocal
        )
      );


      /* =================================================
         DEBUG
      ================================================= */

      console.log(
        "===================================="
      );

      console.log(
        "🛒 CREANDO PEDIDO WEB"
      );

      console.log(
        "📦 Productos:",
        productos
      );

      console.log(
        "👤 Cliente:",
        customer
      );

      console.log(
        "🚚 Entrega:",
        delivery
      );

      console.log(
        "💰 Subtotal:",
        subtotal
      );

      console.log(
        "🚚 Envío:",
        costoEnvio
      );

      console.log(
        "💳 Total:",
        total
      );

      console.log(
        "===================================="
      );


      /* =================================================
         BACKEND
      ================================================= */

      const response =
        await fetch(
          `${API}/orders/web-mp`,
          {

            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body:
              JSON.stringify({

                items:
                  productos,

                customer,

                delivery,

                shippingCost:
                  costoEnvio,

              }),

          }
        );


      /* =================================================
         RESPUESTA
      ================================================= */

      const data =
        await response.json();


      console.log(
        "💳 RESPUESTA BACKEND:",
        data
      );


      if (
        !response.ok ||
        !data.ok
      ) {

        throw new Error(
          data.message ||
          "No se pudo iniciar el pago."
        );

      }


      /* =================================================
         GUARDAR ORDEN
      ================================================= */

      if (data.orderId) {

        sessionStorage.setItem(
          "webOrderId",
          String(data.orderId)
        );

      }


      if (data.orderNumber) {

        sessionStorage.setItem(
          "webOrderNumber",
          String(data.orderNumber)
        );

      }


      /* =================================================
         MERCADO PAGO
      ================================================= */

      /*
         IMPORTANTE:

         Para producción usamos ÚNICAMENTE:

         data.initPoint

         NO usamos:

         data.sandboxInitPoint
      */

      const paymentUrl =
        data.initPoint;


      if (
        !paymentUrl ||
        typeof paymentUrl !== "string"
      ) {

        console.error(
          "❌ RESPUESTA MP SIN INIT POINT:",
          data
        );

        throw new Error(
          "Mercado Pago no devolvió una URL de pago."
        );

      }


      console.log(
        "🚀 REDIRIGIENDO A MERCADO PAGO:"
      );

      console.log(
        paymentUrl
      );


      /* =================================================
         REDIRECCIÓN
      ================================================= */

      window.location.assign(
        paymentUrl
      );


    } catch (err) {

      console.error(
        "❌ ERROR CHECKOUT:",
        err
      );


      setError(
        err?.message ||
        "No se pudo iniciar el pago."
      );


      setProcesandoPago(false);

    }

  };


  /* =====================================================
     CARRITO VACÍO
  ===================================================== */

  if (!cartItems.length) {

    return (

      <main className="checkout-container">

        <div className="checkout-empty">

          <div className="checkout-empty-icon">
            🛒
          </div>

          <h2>
            Tu carrito está vacío
          </h2>

          <p>
            Agregá productos antes de
            continuar con la compra.
          </p>

          <Link
            to="/productos"
            className="checkout-back-button"
          >
            Ver productos
          </Link>

        </div>

      </main>

    );

  }


  /* =====================================================
     RENDER
  ===================================================== */

  return (

    <main className="checkout-container">

      <header className="checkout-header">

        <span className="checkout-line"></span>

        <div className="checkout-header-center">

          <span className="checkout-overline">
            TOKKEN
          </span>

          <h1>
            Finalizar compra
          </h1>

          <p>
            Completá tus datos para continuar
          </p>

        </div>

        <span className="checkout-line"></span>

      </header>


      {error && (

        <div className="checkout-error">

          <span>
            ⚠
          </span>

          {error}

        </div>

      )}


      <form
        className="checkout-layout"
        onSubmit={handleSubmit}
      >

        <div className="checkout-main">

          {/* =================================================
              DATOS PERSONALES
          ================================================= */}

          <section className="checkout-card">

            <div className="checkout-card-header">

              <span className="checkout-number">
                01
              </span>

              <div>

                <h2>
                  Datos personales
                </h2>

                <p>
                  Información de contacto
                </p>

              </div>

            </div>


            <div className="checkout-grid">

              <div className="checkout-field">

                <label>
                  Nombre *
                </label>

                <input
                  type="text"
                  name="nombre"
                  value={form.nombre}
                  onChange={handleChange}
                  placeholder="Tu nombre"
                  autoComplete="given-name"
                />

              </div>


              <div className="checkout-field">

                <label>
                  Apellido *
                </label>

                <input
                  type="text"
                  name="apellido"
                  value={form.apellido}
                  onChange={handleChange}
                  placeholder="Tu apellido"
                  autoComplete="family-name"
                />

              </div>


              <div className="checkout-field">

                <label>
                  Email *
                </label>

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="ejemplo@email.com"
                  autoComplete="email"
                />

              </div>


              <div className="checkout-field">

                <label>
                  Teléfono *
                </label>

                <input
                  type="tel"
                  name="telefono"
                  value={form.telefono}
                  onChange={handleChange}
                  placeholder="351..."
                  autoComplete="tel"
                />

              </div>

            </div>

          </section>


          {/* =================================================
              ENTREGA
          ================================================= */}

          <section className="checkout-card">

            <div className="checkout-card-header">

              <span className="checkout-number">
                02
              </span>

              <div>

                <h2>
                  Forma de entrega
                </h2>

                <p>
                  Elegí cómo recibir tu pedido
                </p>

              </div>

            </div>


            <div className="checkout-delivery-options">

              <button
                type="button"
                className={`checkout-delivery-option ${tipoEntrega === "delivery"
                  ? "active"
                  : ""
                  }`}
                onClick={() =>
                  handleTipoEntrega("delivery")
                }
              >

                <span className="checkout-delivery-icon">
                  🚚
                </span>

                <span className="checkout-delivery-info">

                  <strong>
                    Envío a domicilio
                  </strong>

                  <small>
                    Recibí tu pedido en tu domicilio
                  </small>

                </span>

                <span className="checkout-delivery-price">

                  $
                  {formatMoney(ENVIO)}

                </span>

              </button>


              <button
                type="button"
                className={`checkout-delivery-option ${tipoEntrega === "pickup"
                  ? "active"
                  : ""
                  }`}
                onClick={() =>
                  handleTipoEntrega("pickup")
                }
              >

                <span className="checkout-delivery-icon">
                  🏪
                </span>

                <span className="checkout-delivery-info">

                  <strong>
                    Retiro en el local
                  </strong>

                  <small>
                    Retirá tu pedido personalmente
                  </small>

                </span>

                <span className="checkout-delivery-price free">
                  GRATIS
                </span>

              </button>

            </div>


            {/* =================================================
                DIRECCIÓN SOLO DELIVERY
            ================================================= */}

            {tipoEntrega === "delivery" && (

              <div className="checkout-address">

                <div className="checkout-field">

                  <label>
                    Dirección *
                  </label>

                  <input
                    type="text"
                    name="direccion"
                    value={form.direccion}
                    onChange={handleChange}
                    placeholder="Calle y número"
                    autoComplete="street-address"
                  />

                </div>


                <div className="checkout-grid">

                  <div className="checkout-field">

                    <label>
                      Ciudad
                    </label>

                    <input
                      type="text"
                      name="ciudad"
                      value={form.ciudad}
                      onChange={handleChange}
                    />

                  </div>


                  <div className="checkout-field">

                    <label>
                      Código postal
                    </label>

                    <input
                      type="text"
                      name="codigoPostal"
                      value={form.codigoPostal}
                      onChange={handleChange}
                      placeholder="5000"
                    />

                  </div>

                </div>

              </div>

            )}


            <div className="checkout-field checkout-notes">

              <label>
                Notas del pedido
              </label>

              <textarea
                name="notas"
                value={form.notas}
                onChange={handleChange}
                placeholder="Indicaciones para tu pedido..."
                rows="4"
              />

            </div>

          </section>

        </div>


        {/* =================================================
            RESUMEN
        ================================================= */}

        <aside className="checkout-summary">

          <div className="checkout-summary-header">

            <div>

              <span className="checkout-summary-overline">
                TU PEDIDO
              </span>

              <h2>
                Resumen
              </h2>

            </div>

            <span className="checkout-items-count">

              {cartItems.length}{" "}

              {cartItems.length === 1
                ? "producto"
                : "productos"}

            </span>

          </div>


          <div className="checkout-products">

            {cartItems.map(
              (item, index) => {

                const precio =
                  Number(
                    item.price || 0
                  );

                const cantidad =
                  Number(
                    item.quantity || 0
                  );

                const importe =
                  precio * cantidad;


                return (

                  <div
                    className="checkout-product"
                    key={`${item.id || item._id}-${index}`}
                  >

                    <div className="checkout-product-image">

                      {item.image ? (

                        <img
                          src={item.image}
                          alt={item.title}
                        />

                      ) : (

                        <span>
                          Sin imagen
                        </span>

                      )}

                    </div>


                    <div className="checkout-product-info">

                      <strong>
                        {item.title}
                      </strong>

                      <span>

                        {cantidad}{" "}

                        {cantidad === 1
                          ? "unidad"
                          : "unidades"}

                      </span>

                      <small>

                        $
                        {formatMoney(
                          precio
                        )}
                        {" "}c/u

                      </small>

                    </div>


                    <strong className="checkout-product-price">

                      $
                      {formatMoney(
                        importe
                      )}

                    </strong>

                  </div>

                );

              }
            )}

          </div>


          <div className="checkout-summary-divider"></div>


          <div className="checkout-summary-row">

            <span>
              Subtotal
            </span>

            <strong>
              $
              {formatMoney(subtotal)}
            </strong>

          </div>


          <div className="checkout-summary-row">

            <span>
              Envío
            </span>

            <strong
              className={
                costoEnvio === 0
                  ? "checkout-free"
                  : ""
              }
            >

              {costoEnvio === 0
                ? "Gratis"
                : `$${formatMoney(
                  costoEnvio
                )}`}

            </strong>

          </div>


          <div className="checkout-summary-divider"></div>


          <div className="checkout-total">

            <span>
              Total
            </span>

            <strong>
              $
              {formatMoney(total)}
            </strong>

          </div>


          <button
            type="submit"
            className="checkout-submit"
            disabled={procesandoPago}
          >

            {procesandoPago ? (

              <span>
                Redirigiendo a Mercado Pago...
              </span>

            ) : (

              <>
                Continuar al pago

                <span>
                  →
                </span>
              </>

            )}

          </button>


          <Link
            to="/carrito"
            className="checkout-back-cart"
          >
            ← Volver al carrito
          </Link>


          <div className="checkout-security">

            <span>
              🔒
            </span>

            <p>

              Tus datos están protegidos.
              <br />

              Compra segura con Mercado Pago.

            </p>

          </div>

        </aside>

      </form>

    </main>

  );

};

export default Checkout;