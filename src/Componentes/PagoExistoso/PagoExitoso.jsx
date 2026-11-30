import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useCart } from "../Contex/CartContex";
import "./PagoExitoso.css";

const API = "https://tokkenback2.onrender.com/api";

const PagoExitoso = () => {

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const { clearCart } = useCart();

  const [estado, setEstado] = useState("verificando");
  const [orden, setOrden] = useState(null);
  const [error, setError] = useState("");

  /* =====================================================
     PARÁMETROS MERCADO PAGO
  ===================================================== */

  const status =
    searchParams.get("status");

  const collectionStatus =
    searchParams.get("collection_status");

  const paymentId =
    searchParams.get("payment_id") ||
    searchParams.get("collection_id");

  const externalReference =
    searchParams.get("external_reference");

  const preferenceId =
    searchParams.get("preference_id");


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
     BUSCAR ORDEN
  ===================================================== */

  useEffect(() => {

    let cancelado = false;

    const verificarPago = async () => {

      try {


        /* =================================================
           VALIDAR EXTERNAL REFERENCE
        ================================================= */

        if (!externalReference) {

          throw new Error(
            "Mercado Pago no devolvió la referencia del pedido."
          );

        }


        /* =================================================
           CONSULTAR ORDEN POR EXTERNAL REFERENCE
        ================================================= */

        const response =
          await fetch(
            `${API}/orders/web/reference/${encodeURIComponent(
              externalReference
            )}`
          );


        const data =
          await response.json();


        console.log(
          "📦 RESPUESTA ORDEN:",
          data
        );


        if (!response.ok || !data.ok) {

          throw new Error(
            data.message ||
            "No se pudo obtener el comprobante."
          );

        }


        const webOrder =
          data.order;


        if (!webOrder) {

          throw new Error(
            "No se encontró la orden."
          );

        }


        if (cancelado) {
          return;
        }


        setOrden(webOrder);


        /* =================================================
           PAGO APROBADO
        ================================================= */

        if (
          webOrder.status === "paid"
        ) {

          console.log(
            "✅ PAGO APROBADO"
          );


          setEstado("exitoso");


          /*
           * IMPORTANTE:
           *
           * Limpiamos el carrito DESPUÉS
           * de haber obtenido correctamente
           * la orden.
           */

          clearCart();


          /*
           * Limpiar datos temporales
           */

          sessionStorage.removeItem(
            "checkoutPedido"
          );

          sessionStorage.removeItem(
            "webOrderId"
          );

          sessionStorage.removeItem(
            "webOrderNumber"
          );


          return;

        }


        /* =================================================
           PAGO PENDIENTE
        ================================================= */

        if (
          webOrder.status === "pending_payment"
        ) {

          setEstado("pendiente");

          return;

        }


        /* =================================================
           PAGO RECHAZADO
        ================================================= */

        if (
          webOrder.status === "payment_rejected"
        ) {

          setEstado("rechazado");

          return;

        }


        /*
         * Todavía procesándose
         */

        setEstado("verificando");

      } catch (err) {

        console.error(
          "❌ ERROR PAGO EXITOSO:",
          err
        );


        if (cancelado) {
          return;
        }


        setError(
          err?.message ||
          "No pudimos obtener el comprobante."
        );


        setEstado("error");

      }

    };


    verificarPago();


    return () => {
      cancelado = true;
    };


  }, [
    externalReference,
    status,
    collectionStatus,
    paymentId,
    preferenceId,
    clearCart
  ]);


  /* =====================================================
     DESCARGAR / IMPRIMIR COMPROBANTE
  ===================================================== */

  const descargarComprobante = () => {

    window.print();

  };


  /* =====================================================
     VERIFICANDO
  ===================================================== */

  if (
    estado === "verificando"
  ) {

    return (

      <main className="pago-exitoso-page">

        <section className="pago-verificando">

          <div className="pago-spinner">
            ⏳
          </div>

          <h1>
            Verificando tu pago...
          </h1>

          <p>
            Estamos confirmando la operación
            con Mercado Pago.
          </p>

        </section>

      </main>

    );

  }


  /* =====================================================
     ERROR
  ===================================================== */

  if (
    estado === "error"
  ) {

    return (

      <main className="pago-exitoso-page">

        <section className="pago-error">

          <div className="pago-error-icon">
            ⚠️
          </div>

          <h1>
            No pudimos obtener tu comprobante
          </h1>

          <p>
            {error}
          </p>

          <button
            onClick={() =>
              navigate("/")
            }
          >
            Volver al inicio
          </button>

        </section>

      </main>

    );

  }


  /* =====================================================
     PAGO PENDIENTE
  ===================================================== */

  if (
    estado === "pendiente"
  ) {

    return (

      <main className="pago-exitoso-page">

        <section className="pago-pendiente">

          <div className="pago-pendiente-icon">
            🟡
          </div>

          <h1>
            Pago pendiente
          </h1>

          <p>
            Tu pago todavía está siendo procesado.
          </p>

          {orden?.orderNumber && (

            <p className="numero-pedido">
              Pedido:{" "}
              <strong>
                {orden.orderNumber}
              </strong>
            </p>

          )}

          <button
            onClick={() =>
              navigate("/")
            }
          >
            Volver al inicio
          </button>

        </section>

      </main>

    );

  }


  /* =====================================================
     PAGO RECHAZADO
  ===================================================== */

  if (
    estado === "rechazado"
  ) {

    return (

      <main className="pago-exitoso-page">

        <section className="pago-rechazado">

          <div className="pago-rechazado-icon">
            ❌
          </div>

          <h1>
            Pago rechazado
          </h1>

          <p>
            El pago no pudo ser aprobado.
          </p>

          <button
            onClick={() =>
              navigate("/carrito")
            }
          >
            Volver al carrito
          </button>

        </section>

      </main>

    );

  }


  /* =====================================================
     COMPROBANTE
  ===================================================== */

  if (
    estado === "exitoso" &&
    orden
  ) {

    const items =
      Array.isArray(orden.items)
        ? orden.items
        : [];


    const subtotal =
      Number(
        orden.totals?.subtotal || 0
      );


    const shipping =
      Number(
        orden.totals?.shipping || 0
      );


    const total =
      Number(
        orden.totals?.total || 0
      );


    return (

      <main className="pago-exitoso-page">

        <section
          className="comprobante"
          id="comprobante"
        >

          {/* =================================================
              CABECERA
          ================================================= */}

          <header className="comprobante-header">

            <div className="comprobante-logo">
              TOKKEN
            </div>

            <div className="comprobante-ok">
              <span>
                ✓
              </span>

              <div>
                <strong>
                  Pago aprobado
                </strong>

                <small>
                  Compra realizada correctamente
                </small>
              </div>
            </div>

          </header>


          {/* =================================================
              INFORMACIÓN DEL PEDIDO
          ================================================= */}

          <div className="comprobante-info">

            <div>

              <span>
                Nº DE PEDIDO
              </span>

              <strong>
                {orden.orderNumber}
              </strong>

            </div>


            <div>

              <span>
                FECHA
              </span>

              <strong>

                {orden.paidAt
                  ? new Date(
                      orden.paidAt
                    ).toLocaleString(
                      "es-AR"
                    )
                  : new Date(
                      orden.createdAt
                    ).toLocaleString(
                      "es-AR"
                    )}

              </strong>

            </div>


            {paymentId && (

              <div>

                <span>
                  ID DE PAGO
                </span>

                <strong>
                  {paymentId}
                </strong>

              </div>

            )}

          </div>


          {/* =================================================
              CLIENTE
          ================================================= */}

          <section className="comprobante-section">

            <h2>
              Datos del cliente
            </h2>

            <div className="cliente-grid">

              <div>

                <span>
                  Nombre
                </span>

                <strong>

                  {orden.customer?.name}{" "}

                  {orden.customer?.surname}

                </strong>

              </div>


              <div>

                <span>
                  Email
                </span>

                <strong>
                  {orden.customer?.email}
                </strong>

              </div>


              <div>

                <span>
                  Teléfono
                </span>

                <strong>
                  {orden.customer?.phone}
                </strong>

              </div>

            </div>

          </section>


          {/* =================================================
              ENTREGA
          ================================================= */}

          <section className="comprobante-section">

            <h2>
              Forma de entrega
            </h2>

            <div className="entrega-box">

              <div className="entrega-icon">

                {orden.delivery?.type === "delivery"
                  ? "🚚"
                  : "🏪"}

              </div>

              <div>

                <strong>

                  {orden.delivery?.type === "delivery"
                    ? "Envío a domicilio"
                    : "Retiro en el local"}

                </strong>


                {orden.delivery?.type === "delivery" && (

                  <p>

                    {orden.delivery?.address}

                    {orden.delivery?.city &&
                      `, ${orden.delivery.city}`}

                    {orden.delivery?.postalCode &&
                      ` (${orden.delivery.postalCode})`}

                  </p>

                )}

                {orden.delivery?.notes && (

                  <p>
                    <strong>
                      Nota:
                    </strong>{" "}
                    {orden.delivery.notes}
                  </p>

                )}

              </div>

            </div>

          </section>


          {/* =================================================
              PRODUCTOS
          ================================================= */}

          <section className="comprobante-section">

            <div className="productos-title">

              <h2>
                Productos comprados
              </h2>

              <span>
                {items.length}{" "}
                {items.length === 1
                  ? "producto"
                  : "productos"}
              </span>

            </div>


            <div className="comprobante-productos">

              {items.map(
                (item, index) => {

                  const quantity =
                    Number(
                      item.quantity || 0
                    );


                  const price =
                    Number(
                      item.price || 0
                    );


                  const itemTotal =
                    Number(
                      item.subtotal ??
                      price * quantity
                    );


                  return (

                    <article
                      className="comprobante-producto"
                      key={
                        item.productId ||
                        item._id ||
                        index
                      }
                    >

                      <div className="producto-imagen">

                        {item.image ? (

                          <img
                            src={item.image}
                            alt={item.title}
                          />

                        ) : (

                          <div className="sin-imagen">
                            TOKKEN
                          </div>

                        )}

                      </div>


                      <div className="producto-datos">

                        <strong>
                          {item.title}
                        </strong>

                        {item.sku && (

                          <small>
                            SKU: {item.sku}
                          </small>

                        )}

                        <span>

                          {quantity}{" "}
                          {quantity === 1
                            ? "unidad"
                            : "unidades"}

                          {" × "}

                          $
                          {formatMoney(
                            price
                          )}

                        </span>

                      </div>


                      <strong className="producto-total">

                        $
                        {formatMoney(
                          itemTotal
                        )}

                      </strong>

                    </article>

                  );

                }
              )}

            </div>

          </section>


          {/* =================================================
              TOTALES
          ================================================= */}

          <section className="comprobante-totales">

            <div>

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


            <div>

              <span>
                Envío
              </span>

              <strong>

                {shipping > 0
                  ? `$${formatMoney(
                      shipping
                    )}`
                  : "Gratis"}

              </strong>

            </div>


            <div className="total-final">

              <span>
                TOTAL PAGADO
              </span>

              <strong>
                $
                {formatMoney(
                  total
                )}
              </strong>

            </div>

          </section>


          {/* =================================================
              MERCADO PAGO
          ================================================= */}

          <div className="comprobante-pago">

            <span>
              ✓
            </span>

            <div>

              <strong>
                Pago procesado por Mercado Pago
              </strong>

              {orden.mercadoPago?.paymentMethodId && (

                <small>

                  Medio de pago:{" "}
                  {orden.mercadoPago.paymentMethodId}

                </small>

              )}

            </div>

          </div>


          {/* =================================================
              PIE
          ================================================= */}

          <footer className="comprobante-footer">

            <strong>
              ¡Gracias por tu compra!
            </strong>

            <p>
              Conservá este comprobante como
              constancia de tu compra.
            </p>

          </footer>

        </section>


        {/* =================================================
            BOTONES
        ================================================= */}

        <div className="comprobante-actions">

          <button
            className="btn-descargar"
            onClick={
              descargarComprobante
            }
          >
            🖨️ Descargar / Imprimir comprobante
          </button>


          <button
            className="btn-inicio"
            onClick={() =>
              navigate("/")
            }
          >
            ← Volver al inicio
          </button>

        </div>

      </main>

    );

  }


  return null;

};

export default PagoExitoso;