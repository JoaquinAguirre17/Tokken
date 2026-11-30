
import React, { useState } from "react";
import "./Caja.css";

const API =
  "https://tokkenback2.onrender.com/api";


/* =====================================================
   FORMATO MONEDA
===================================================== */

const formatARS = (value) => {

  return new Intl.NumberFormat(
    "es-AR",
    {
      style: "currency",
      currency: "ARS",
      maximumFractionDigits: 0
    }
  ).format(
    Number(value) || 0
  );

};


/* =====================================================
   COMPONENTE
===================================================== */

export default function CierreCaja() {

  const [modo, setModo] =
    useState("dia");

  const [fecha, setFecha] =
    useState("");

  const [mes, setMes] =
    useState("");

  const [anio, setAnio] =
    useState(
      new Date().getFullYear()
    );

  const [data, setData] =
    useState(null);

  const [loading, setLoading] =
    useState(false);


  /* =====================================================
     OBTENER VENTAS DEL DÍA
  ===================================================== */

  const obtenerVentasDia =
    async () => {

      if (!fecha) {

        alert(
          "Seleccioná una fecha"
        );

        return;

      }

      setLoading(true);

      try {

        const res =
          await fetch(
            `${API}/orders/cierre-caja?fecha=${fecha}`
          );


        const json =
          await res.json();


        if (!res.ok) {

          throw new Error(
            json.error ||
            json.message ||
            "Error obteniendo ventas"
          );

        }


        setData(json);

      } catch (error) {

        console.error(
          "❌ Error cierre:",
          error
        );

        alert(
          error.message
        );

      } finally {

        setLoading(false);

      }

    };


  /* =====================================================
     OBTENER VENTAS DEL MES
  ===================================================== */

  const obtenerVentasMes =
    async () => {

      if (!mes || !anio) {

        alert(
          "Seleccioná mes y año"
        );

        return;

      }

      setLoading(true);

      try {

        const res =
          await fetch(
            `${API}/orders/cierre-mes?mes=${mes}&anio=${anio}`
          );


        const json =
          await res.json();


        if (!res.ok) {

          throw new Error(
            json.error ||
            json.message ||
            "Error obteniendo ventas"
          );

        }


        setData(json);

      } catch (error) {

        console.error(
          "❌ Error cierre mensual:",
          error
        );

        alert(
          error.message
        );

      } finally {

        setLoading(false);

      }

    };


  /* =====================================================
     OBTENER VENTAS
  ===================================================== */

  const obtenerVentas =
    () => {

      if (
        modo === "dia"
      ) {

        obtenerVentasDia();

      } else {

        obtenerVentasMes();

      }

    };


  /* =====================================================
     EXPORTAR EXCEL
  ===================================================== */

  const exportarExcel =
    async () => {

      if (!data) return;

      try {

        const res =
          await fetch(
            `${API}/orders/export-excel`,
            {

              method:
                "POST",

              headers: {
                "Content-Type":
                  "application/json"
              },

              body:
                JSON.stringify(
                  data
                )

            }
          );


        if (!res.ok) {

          throw new Error(
            "No se pudo generar el Excel"
          );

        }


        const blob =
          await res.blob();


        const url =
          window.URL.createObjectURL(
            blob
          );


        const a =
          document.createElement(
            "a"
          );


        a.href =
          url;


        a.download =
          "reporte_ventas.xlsx";


        document.body.appendChild(
          a
        );


        a.click();


        a.remove();


        window.URL.revokeObjectURL(
          url
        );


      } catch (error) {

        console.error(
          "❌ Error exportando:",
          error
        );

        alert(
          error.message
        );

      }

    };


  /* =====================================================
     ELIMINAR VENTA
  ===================================================== */

  const eliminarVenta =
    async (id) => {

      const confirmar =
        window.confirm(
          "¿Seguro que querés eliminar esta venta?"
        );


      if (!confirmar) return;


      try {

        const res =
          await fetch(
            `${API}/orders/${id}`,
            {
              method:
                "DELETE"
            }
          );


        const json =
          await res.json();


        if (!res.ok) {

          throw new Error(
            json.error ||
            json.message ||
            "Error al eliminar"
          );

        }


        alert(
          "Venta eliminada"
        );


        /*
         * RECARGAR EL CIERRE
         */

        obtenerVentas();


      } catch (error) {

        console.error(
          "❌ Error eliminando:",
          error
        );

        alert(
          error.message
        );

      }

    };


  /* =====================================================
     RENDER
  ===================================================== */

  return (

    <div className="tokken-cierre-container">


      <h2 className="tokken-cierre-title">
        Dashboard de Ventas
      </h2>


      {/* =================================================
          CONTROLES
      ================================================= */}

      <div className="tokken-cierre-controls">


        <select
          className="tokken-cierre-input"
          value={modo}
          onChange={
            (e) =>
              setModo(
                e.target.value
              )
          }
        >

          <option value="dia">
            Ventas por día
          </option>

          <option value="mes">
            Ventas por mes
          </option>

        </select>


        {/* =========================
            DÍA
        ========================= */}

        {modo === "dia" && (

          <input
            type="date"
            className="tokken-cierre-input"
            value={fecha}
            onChange={
              (e) =>
                setFecha(
                  e.target.value
                )
            }
          />

        )}


        {/* =========================
            MES
        ========================= */}

        {modo === "mes" && (

          <>

            <select
              className="tokken-cierre-input"
              value={mes}
              onChange={
                (e) =>
                  setMes(
                    e.target.value
                  )
              }
            >

              <option value="">
                Mes
              </option>


              {Array.from(
                {
                  length: 12
                },
                (_, i) => (

                  <option
                    key={
                      i + 1
                    }
                    value={
                      i + 1
                    }
                  >

                    {
                      new Date(
                        0,
                        i
                      ).toLocaleString(
                        "es-AR",
                        {
                          month:
                            "long"
                        }
                      )
                    }

                  </option>

                )
              )}

            </select>


            <input
              className="tokken-cierre-input"
              type="number"
              value={anio}
              onChange={
                (e) =>
                  setAnio(
                    e.target.value
                  )
              }
            />

          </>

        )}


        {/* =========================
            OBTENER
        ========================= */}

        <button
          className="tokken-cierre-btn"
          onClick={
            obtenerVentas
          }
          disabled={
            loading
          }
        >

          {loading
            ? "Cargando..."
            : "Obtener ventas"
          }

        </button>


        {/* =========================
            EXCEL
        ========================= */}

        {data && (

          <button
            className="tokken-cierre-btn tokken-cierre-excel"
            onClick={
              exportarExcel
            }
          >
            Exportar Excel
          </button>

        )}

      </div>


      {/* =================================================
          DASHBOARD
      ================================================= */}

      {data && (

        <>


          {/* =================================================
              RESUMEN
          ================================================= */}

          <div className="tokken-cierre-resumen">


            <div className="tokken-cierre-card">

              <h4>
                Total vendido
              </h4>

              <p>
                {formatARS(
                  data?.resumen?.total
                )}
              </p>

            </div>


            <div className="tokken-cierre-card">

              <h4>
                Comisiones
              </h4>

              <p>
                {formatARS(
                  data?.resumen?.comisiones
                )}
              </p>

            </div>


            <div className="tokken-cierre-card">

              <h4>
                Ventas
              </h4>

              <p>
                {data?.resumen?.cantidadVentas || 0}
              </p>

            </div>


            <div className="tokken-cierre-card">

              <h4>
                Total ingresos
              </h4>

              <p>
                {formatARS(
                  data?.resumen?.totalIngresos
                )}
              </p>

            </div>

          </div>


          {/* =================================================
              RESÚMENES
          ================================================= */}

          <div className="tokken-cierre-grid">


            {/* =================================================
                POR VENDEDOR
            ================================================= */}

            <div className="tokken-cierre-box">

              <h4>
                Por vendedor
              </h4>


              {Object.entries(
                data?.porVendedor || {}
              ).map(
                ([v, total]) => (

                  <p key={v}>

                    {v}:{" "}

                    {formatARS(
                      total
                    )}

                  </p>

                )
              )}

            </div>


            {/* =================================================
                POR MEDIO DE PAGO
            ================================================= */}

            <div className="tokken-cierre-box">

              <h4>
                Por medio de pago
              </h4>


              {Object.entries(
                data?.porMedioPago || {}
              ).map(
                ([medio, monto]) => (

                  <p key={medio}>

                    {medio}:{" "}

                    <strong>
                      {formatARS(
                        monto
                      )}
                    </strong>

                  </p>

                )
              )}


              {/* =========================
                  PAGOS COMBINADOS
              ========================= */}

              {data?.porMedioPagoCombinado &&
                Object.entries(
                  data.porMedioPagoCombinado
                ).map(
                  ([medio, monto]) => (

                    <p
                      key={
                        `combinado-${medio}`
                      }
                      style={{
                        marginLeft:
                          "15px",
                        fontSize:
                          "0.9em",
                        opacity:
                          0.8
                      }}
                    >

                      ↳ {medio}:{" "}

                      {formatARS(
                        monto
                      )}

                    </p>

                  )
                )}

            </div>


            {/* =================================================
                POR HORA
            ================================================= */}

            <div className="tokken-cierre-box">

              <h4>
                Ventas por hora
              </h4>


              {Object.entries(
                data?.porHora || {}
              ).map(
                ([hora, monto]) => (

                  <p key={hora}>

                    {hora}:00 -{" "}

                    {formatARS(
                      monto
                    )}

                  </p>

                )
              )}

            </div>

          </div>


          {/* =================================================
              VENTAS POR DÍA
          ================================================= */}

          {modo === "mes" &&
            data?.porDia && (

              <div className="tokken-cierre-box tokken-cierre-dia">

                <h4>
                  Ventas por día
                </h4>


                {Object.entries(
                  data.porDia
                )
                  .sort(
                    (a, b) =>
                      new Date(
                        a[0]
                      ) -
                      new Date(
                        b[0]
                      )
                  )
                  .map(
                    ([dia, total]) => (

                      <div
                        className="tokken-dia-row"
                        key={dia}
                      >

                        <span>
                          {
                            new Date(
                              dia
                            ).toLocaleDateString()
                          }
                        </span>


                        <span>
                          {formatARS(
                            total
                          )}
                        </span>

                      </div>

                    )
                  )}

              </div>

            )}


          {/* =================================================
              PRODUCTOS INGRESADOS
          ================================================= */}

          {data?.productosIngresados
            ?.length > 0 && (

              <div className="tokken-cierre-box tokken-cierre-ingresos">

                <h4>
                  Productos ingresados
                </h4>


                <table className="tokken-cierre-tabla">

                  <thead>

                    <tr>

                      <th>
                        Producto
                      </th>

                      <th>
                        Cantidad
                      </th>

                      <th>
                        Fecha y Hora
                      </th>

                    </tr>

                  </thead>


                  <tbody>

                    {data.productosIngresados.map(
                      (
                        item,
                        index
                      ) => (

                        <tr
                          key={index}
                        >

                          <td>
                            {item.nombre}
                          </td>

                          <td>
                            {item.cantidad}
                          </td>

                          <td>
                            {item.fecha}
                          </td>

                        </tr>

                      )
                    )}

                  </tbody>

                </table>

              </div>

            )}


          {/* =================================================
              TABLA DE VENTAS
          ================================================= */}

          <table className="tokken-cierre-tabla">

            <thead>

              <tr>

                <th>
                  Producto
                </th>

                <th>
                  Vendedor
                </th>

                <th>
                  Medio
                </th>

                <th>
                  Descuento
                </th>

                <th>
                  Monto
                </th>

                <th>
                  Hora
                </th>

                <th>
                  Acciones
                </th>

              </tr>

            </thead>


            <tbody>

              {data?.ventas?.map(
                (
                  venta,
                  index
                ) => (

                  <tr
                    key={
                      venta.id ||
                      index
                    }
                  >

                    <td>
                      {venta.producto}
                    </td>


                    <td>
                      {venta.vendedor}
                    </td>


                    {/* =========================
                        MEDIO DE PAGO
                    ========================= */}

                    <td>

                      {venta.medioPago}


                      {/* =========================
                          DETALLE PAGO COMBINADO
                      ========================= */}

                      {venta.pagos &&
                        venta.pagos.length > 0 && (

                          <div
                            style={{
                              marginTop:
                                "5px",
                              fontSize:
                                "12px"
                            }}
                          >

                            {venta.pagos.map(
                              (
                                pago,
                                indexPago
                              ) => (

                                <div
                                  key={
                                    indexPago
                                  }
                                >

                                  {pago.method}:

                                  {" "}

                                  <strong>

                                    {formatARS(
                                      pago.amount
                                    )}

                                  </strong>

                                </div>

                              )
                            )}

                          </div>

                        )}

                    </td>


                    <td>
                      {venta.descuento}%
                    </td>


                    <td>

                      <strong>

                        {formatARS(
                          venta.monto
                        )}

                      </strong>

                    </td>


                    <td>
                      {venta.hora}
                    </td>


                    <td>

                      <button
                        className="tokken-delete-btn"
                        onClick={() =>
                          eliminarVenta(
                            venta.id
                          )
                        }
                      >

                        Eliminar

                      </button>

                    </td>

                  </tr>

                )
              )}

            </tbody>

          </table>

        </>

      )}

    </div>

  );

}

