import React, {
  useState,
  useEffect,
  useRef
} from "react";

import toast, {
  Toaster
} from "react-hot-toast";

import { useAuth } from "../../Contex/AuthContext";

import "./Venta.css";


const API_BASE =
  "https://tokkenback2.onrender.com/api";

const API_PRODUCTS =
  `${API_BASE}/products`;

const API_ORDERS =
  `${API_BASE}/orders`;


/* =====================================================
   CATEGORÍAS
===================================================== */

const CATEGORIAS = [

  {
    value: "",
    label: "Todas las categorías"
  },

  {
    value: "telefonia",
    label: "Telefonía"
  },

  {
    value: "gamer",
    label: "Gamer"
  },

  {
    value: "electronica",
    label: "Electrónica"
  },

  {
    value: "accesorios",
    label: "Accesorios"
  }

];


/* =====================================================
   OBTENER IMAGEN
===================================================== */
/* =====================================================
   OBTENER IMAGEN GENERAL
===================================================== */

const getImageUrl = (image) => {

  if (!image) {
    return "";
  }

  // Imagen como string
  if (typeof image === "string") {

    if (image.startsWith("/")) {

      return `https://tokkenback2.onrender.com${image}`;

    }

    return image;

  }

  // Imagen como objeto con URL
  if (image.url) {

    if (image.url.startsWith("/")) {

      return `https://tokkenback2.onrender.com${image.url}`;

    }

    return image.url;

  }

  return "";

};


/* =====================================================
   IMAGEN DE VARIANTE
===================================================== */

/* =====================================================
   IMAGEN DE VARIANTE
===================================================== */

const getVariantImage = (
  variant,
  product
) => {

  if (!variant || !product) {
    return "";
  }

  /* ===================================================
     1. IMAGEN DE VARIANTE POR URL
  =================================================== */

  if (
    variant.image?.source === "url" &&
    variant.image?.url
  ) {

    return getImageUrl(
      variant.image
    );

  }


  /* ===================================================
     2. IMAGEN DE VARIANTE GUARDADA EN MONGO
     
     Backend:
     
     GET
     /products/:id/variant/:variantId/image
  =================================================== */

  if (
    variant.image?.source === "mongo"
  ) {

    const productId =
      product.id ||
      product._id;

    const variantId =
      variant._id ||
      variant.id ||
      variant.sku;

    if (
      productId &&
      variantId
    ) {

      return `${API_PRODUCTS}/${productId}/variant/${variantId}/image`;

    }

  }


  /* ===================================================
     3. COMPATIBILIDAD CON imageUrl
  =================================================== */

  if (
    variant.imageUrl
  ) {

    return getImageUrl(
      variant.imageUrl
    );

  }


  /* ===================================================
     4. COMPATIBILIDAD CON imageIndex
  =================================================== */

  if (
    variant.imageIndex !== undefined &&
    Array.isArray(product.images)
  ) {

    const image =
      product.images[
        Number(
          variant.imageIndex
        )
      ];

    return getImageUrl(
      image
    );

  }


  /* ===================================================
     5. COMPATIBILIDAD CON variant.images
  =================================================== */

  if (
    Array.isArray(
      variant.images
    ) &&
    variant.images.length > 0
  ) {

    const image =
      variant.images[0];

    // URL
    if (
      image?.source === "url" &&
      image?.url
    ) {

      return getImageUrl(
        image
      );

    }

    // Mongo
    if (
      image?.source === "mongo"
    ) {

      const productId =
        product.id ||
        product._id;

      const variantId =
        variant._id ||
        variant.id ||
        variant.sku;

      if (
        productId &&
        variantId
      ) {

        return `${API_PRODUCTS}/${productId}/variant/${variantId}/image`;

      }

    }

    return getImageUrl(
      image
    );

  }


  /* ===================================================
     6. SI NO TIENE IMAGEN DE VARIANTE
     
     Recién acá usamos la imagen general.
  =================================================== */

  if (
    Array.isArray(product.images) &&
    product.images.length > 0
  ) {

    return getImageUrl(
      product.images[0]
    );

  }


  return "";

};

/* =====================================================
   NORMALIZAR PRODUCTO
===================================================== */

function normalizeProduct(p) {

  const variants =
    Array.isArray(
      p?.variants
    )
      ? p.variants
      : [];


  /*
   * Precio general
   */

  const price =

    Number(
      p?.pricing?.sale
    ) ||

    Number(
      p?.pricing?.list
    ) ||

    Number(
      variants?.[0]?.price
    ) ||

    0;


  /*
   * Stock
   */

  const stock =

    variants.length > 0

      ? variants.reduce(
          (
            total,
            v
          ) =>

            total +
            Number(
              v?.stock || 0
            ),

          0
        )

      : 0;


  /*
   * Imagen
   */

  const image =
    getImageUrl(
      p?.images?.[0]
    );


  return {

    id:
      p?._id,

    title:
      p?.title || "",

    category:
      (
        p?.category || ""
      ).toLowerCase(),

    image,

    price,

    stock,

    variants,

    brand:
      p?.brand || "",

    sku:
      p?.sku || ""

  };

}


/* =====================================================
   COMPONENTE
===================================================== */

export default function Venta() {


  /* =====================================================
     PRODUCTOS
  ===================================================== */

  const [
    productos,
    setProductos
  ] = useState([]);


  const [
    loading,
    setLoading
  ] = useState(true);


  const [
    busqueda,
    setBusqueda
  ] = useState("");


  const [
    categoria,
    setCategoria
  ] = useState("");


  /* =====================================================
     CARRITO
  ===================================================== */

  const [
    carrito,
    setCarrito
  ] = useState([]);


  /* =====================================================
     MÉTODO DE PAGO
  ===================================================== */

  const [
    metodoPago,
    setMetodoPago
  ] = useState("Efectivo");


  const [
    cuotas,
    setCuotas
  ] = useState(1);


  /* =====================================================
     DESCUENTO
  ===================================================== */

  const [
    descuento,
    setDescuento
  ] = useState(0);


  /* =====================================================
     PAGOS COMBINADOS
  ===================================================== */

  const [
    pagosCombinados,
    setPagosCombinados
  ] = useState([

    {
      metodo:
        "Efectivo",

      monto:
        0

    }

  ]);


  /* =====================================================
     PAGINACIÓN
  ===================================================== */

  const [
    page,
    setPage
  ] = useState(1);


  const perPage = 8;


  /* =====================================================
     MODALES
  ===================================================== */

  const [
    modal,
    setModal
  ] = useState(false);


  const [
    productoVariantes,
    setProductoVariantes
  ] = useState(null);


  const inputRef =
    useRef(null);


  /* =====================================================
     AUTH
  ===================================================== */

  const {
    sessionId,
    user
  } = useAuth();


  const vendedor =
    user?.name ||
    user?.username ||
    "Desconocido";


  /* =====================================================
     FORMATO MONEDA
  ===================================================== */

  const formatARS =
    (value) =>

      new Intl.NumberFormat(
        "es-AR",
        {

          style:
            "currency",

          currency:
            "ARS",

          maximumFractionDigits:
            0

        }
      ).format(
        Number(value || 0)
      );


  /* =====================================================
     DESCUENTOS
===================================================== */

  const PromoFundaYvidrio =
    16.6666666667;

  const PromoFundayHidrigel =
    16.6666666667;


  /*
   * IMPORTANTE:
   *
   * Como ambas promociones tienen
   * el mismo porcentaje, NO conviene
   * usar solamente el número como key
   * para distinguirlas.
   *
   * Por eso las manejamos por índice
   * al mostrar el nombre.
   */

  const descuentos = [

    0,

    5,

    10,

    PromoFundaYvidrio,

    PromoFundayHidrigel,

    20,

    25,

    30

  ];


  /* =====================================================
     CARGAR PRODUCTOS
  ===================================================== */

  useEffect(() => {


    const fetchProducts =
      async () => {

        try {

          const res =
            await fetch(
              API_PRODUCTS
            );


          if (!res.ok) {

            throw new Error(
              `HTTP ${res.status}`
            );

          }


          const data =
            await res.json();


          const raw =
            Array.isArray(data)

              ? data

              : data.products || [];


          setProductos(
            raw.map(
              normalizeProduct
            )
          );


        } catch (
          error
        ) {

          console.error(
            "Error productos:",
            error
          );


          toast.error(
            "No se pudieron cargar los productos"
          );


        } finally {

          setLoading(
            false
          );

        }

      };


    fetchProducts();

  }, []);


  /* =====================================================
     FILTRO
  ===================================================== */

  const resultadosFiltrados =
    productos.filter(
      (p) =>

        (
          categoria === "" ||
          p.category === categoria
        )

        &&

        p.title
          .toLowerCase()
          .includes(
            busqueda.toLowerCase()
          )

        &&

        p.stock > 0
    );


  /* =====================================================
     PAGINACIÓN
  ===================================================== */

  const totalPages =
    Math.max(
      1,
      Math.ceil(
        resultadosFiltrados.length /
        perPage
      )
    );


  const paginated =
    resultadosFiltrados.slice(
      (page - 1) * perPage,
      page * perPage
    );


  useEffect(() => {

    setPage(1);

  }, [
    busqueda,
    categoria
  ]);


  useEffect(() => {

    if (
      page > totalPages
    ) {

      setPage(
        totalPages
      );

    }

  }, [
    page,
    totalPages
  ]);


  /* =====================================================
     SELECCIONAR PRODUCTO
  ===================================================== */

  const seleccionarProducto =
    (prod) => {


      if (
        prod.stock <= 0
      ) {

        toast.error(
          "Producto sin stock"
        );

        return;

      }


      const variantesConStock =
        (
          prod.variants || []
        ).filter(
          v =>
            Number(
              v?.stock || 0
            ) > 0
        );


      const tieneColores =
        variantesConStock.some(
          v =>
            v?.options?.color
        );


      if (
        variantesConStock.length > 1 &&
        tieneColores
      ) {

        setProductoVariantes(
          prod
        );

        return;

      }


      const variante =
        variantesConStock[0] ||
        prod.variants?.[0];


      if (!variante) {

        toast.error(
          "El producto no tiene una variante disponible"
        );

        return;

      }


      agregarProducto(
        prod,
        variante
      );

    };


  /* =====================================================
     AGREGAR PRODUCTO
  ===================================================== */

  const agregarProducto =
    (
      prod,
      variant
    ) => {


      if (!variant) {

        toast.error(
          "Seleccioná una variante"
        );

        return;

      }


      const stock =
        Number(
          variant.stock || 0
        );


      if (
        stock <= 0
      ) {

        toast.error(
          `Sin stock de ${
            variant?.options?.color ||
            "esta variante"
          }`
        );

        return;

      }


      const color =
        variant?.options?.color ||
        "";


      const variantSku =
        variant?.sku ||
        "";


      const precio =

        Number(
          variant?.price
        ) ||

        Number(
          prod?.price
        ) ||

        0;


      setCarrito(
        prev => {


          const existe =
            prev.find(
              p =>

                p.id === prod.id &&

                p.variantSku ===
                variantSku
            );


          if (existe) {


            if (
              existe.cantidad >=
              stock
            ) {

              toast.error(
                `Stock máximo disponible: ${stock}`
              );

              return prev;

            }


            return prev.map(
              p =>

                p.id === prod.id &&
                p.variantSku ===
                variantSku

                  ? {

                      ...p,

                      cantidad:
                        p.cantidad + 1

                    }

                  : p
            );

          }


          return [

            ...prev,

            {

              id:
                prod.id,

              title:
                prod.title,

              precio,

              cantidad:
                1,

              stock,

              color,

              variantSku,

              image:
                getVariantImage(
                  variant,
                  prod
                )

            }

          ];

        }
      );


      toast.success(
        color
          ? `${prod.title} - ${color}`
          : prod.title
      );


      setProductoVariantes(
        null
      );

    };


  /* =====================================================
     ELIMINAR PRODUCTO
  ===================================================== */

  const eliminarProducto =
    (
      id,
      variantSku
    ) => {

      setCarrito(
        prev =>

          prev.filter(
            p =>

              !(
                p.id === id &&
                p.variantSku ===
                variantSku
              )
          )
      );

    };


  /* =====================================================
     ACTUALIZAR CANTIDAD
  ===================================================== */

  const actualizarCantidad =
    (
      id,
      variantSku,
      cant
    ) => {


      const n =
        parseInt(cant);


      if (
        isNaN(n) ||
        n < 1
      ) {

        return;

      }


      setCarrito(
        prev =>

          prev.map(
            p => {

              if (
                p.id !== id ||
                p.variantSku !==
                variantSku
              ) {

                return p;

              }


              return {

                ...p,

                cantidad:
                  Math.min(
                    n,
                    p.stock
                  )

              };

            }
          )
      );

    };


  /* =====================================================
     TOTAL SIN DESCUENTO
  ===================================================== */

  const totalSinDesc =
    carrito.reduce(
      (
        a,
        p
      ) =>

        a +
        p.precio *
        p.cantidad,

      0
    );


  /* =====================================================
     SUBTOTAL CON DESCUENTO
  ===================================================== */

  const subtotal =
    Math.round(

      totalSinDesc -

      (
        totalSinDesc *
        descuento /
        100
      )

    );


  /* =====================================================
     RECARGO CRÉDITO
  ===================================================== */

  let porcentajeRecargo =
    0;


  if (
    metodoPago ===
    "Crédito"
  ) {


    if (
      cuotas === 3
    ) {

      porcentajeRecargo =
        10;

    }


    if (
      cuotas === 6
    ) {

      porcentajeRecargo =
        20;

    }

  }


  /* =====================================================
     TOTAL FINAL
  ===================================================== */

  const total =
    Number(

      (
        subtotal +

        (
          subtotal *
          porcentajeRecargo /
          100
        )

      ).toFixed(0)

    );


  /* =====================================================
     TOTAL PAGOS COMBINADOS
  ===================================================== */

  const totalPagadoCombinado =
    pagosCombinados.reduce(
      (
        totalPagado,
        pago
      ) =>

        totalPagado +
        Number(
          pago.monto || 0
        ),

      0
    );


  /* =====================================================
     SALDO COMBINADO
  ===================================================== */

  const saldoCombinado =
    total -
    totalPagadoCombinado;


  /* =====================================================
     AGREGAR PAGO COMBINADO
  ===================================================== */

  const agregarPagoCombinado =
    () => {

      setPagosCombinados(
        prev => [

          ...prev,

          {

            metodo:
              "Transferencia",

            monto:
              0

          }

        ]
      );

    };


  /* =====================================================
     ELIMINAR PAGO COMBINADO
  ===================================================== */

  const eliminarPagoCombinado =
    (index) => {

      setPagosCombinados(
        prev =>

          prev.filter(
            (
              _,
              i
            ) =>
              i !== index
          )
      );

    };


  /* =====================================================
     ACTUALIZAR PAGO COMBINADO
  ===================================================== */

  const actualizarPagoCombinado =
    (
      index,
      campo,
      valor
    ) => {


      setPagosCombinados(
        prev =>

          prev.map(
            (
              pago,
              i
            ) =>

              i === index

                ? {

                    ...pago,

                    [campo]:

                      campo ===
                      "monto"

                        ? Number(
                            valor
                          )

                        : valor

                  }

                : pago
          )
      );

    };


  /* =====================================================
     CAMBIAR MÉTODO DE PAGO
  ===================================================== */

  const cambiarMetodoPago =
    (metodo) => {


      setMetodoPago(
        metodo
      );


      /*
       * Si deja de ser crédito,
       * quitamos las cuotas.
       */

      if (
        metodo !==
        "Crédito"
      ) {

        setCuotas(
          1
        );

      }


      /*
       * Si entra a combinado
       * y todavía no hay pagos,
       * creamos uno.
       */

      if (
        metodo ===
        "Combinado"
      ) {

        setPagosCombinados(
          prev =>

            prev.length > 0

              ? prev

              : [

                  {
                    metodo:
                      "Efectivo",

                    monto:
                      total

                  }

                ]
        );

      }

    };


  /* =====================================================
     CONFIRMAR VENTA
  ===================================================== */

  const confirmarVenta =
    async () => {


      /* -----------------------------------------------
         CARRITO
      ----------------------------------------------- */

      if (
        carrito.length === 0
      ) {

        toast.error(
          "Carrito vacío"
        );

        return;

      }


      /* -----------------------------------------------
         STOCK
      ----------------------------------------------- */

      for (
        const p of carrito
      ) {


        if (
          p.cantidad >
          p.stock
        ) {

          toast.error(

            `Stock insuficiente: ${
              p.title
            } ${
              p.color
                ? `- ${p.color}`
                : ""
            }`

          );

          return;

        }

      }


      /* -----------------------------------------------
         VALIDAR PAGOS COMBINADOS
      ----------------------------------------------- */

      if (
        metodoPago ===
        "Combinado"
      ) {


        /*
         * Necesitamos al menos
         * dos medios de pago.
         */

        if (
          pagosCombinados.length <
          2
        ) {

          toast.error(
            "Agregá al menos dos medios de pago"
          );

          return;

        }


        /*
         * Todos deben tener
         * un monto válido.
         */

        const hayMontoInvalido =
          pagosCombinados.some(
            pago =>

              !Number.isFinite(
                Number(
                  pago.monto
                )
              ) ||

              Number(
                pago.monto
              ) <= 0
          );


        if (
          hayMontoInvalido
        ) {

          toast.error(
            "Todos los medios de pago deben tener un monto mayor a $0"
          );

          return;

        }


        /*
         * Validamos que no haya
         * dos pagos con el mismo
         * método.
         */

        const metodos =
          pagosCombinados.map(
            pago =>
              pago.metodo
          );


        const metodosUnicos =
          new Set(
            metodos
          );


        if (
          metodosUnicos.size !==
          metodos.length
        ) {

          toast.error(
            "No podés repetir el mismo medio de pago"
          );

          return;

        }


        /*
         * Tolerancia para evitar
         * problemas de decimales.
         */

        const diferencia =
          Math.abs(
            totalPagadoCombinado -
            total
          );


        if (
          diferencia > 0.01
        ) {


          if (
            totalPagadoCombinado <
            total
          ) {

            toast.error(

              `Falta pagar ${
                formatARS(
                  total -
                  totalPagadoCombinado
                )
              }`

            );

          } else {

            toast.error(

              `El pago supera el total por ${
                formatARS(
                  totalPagadoCombinado -
                  total
                )
              }`

            );

          }


          return;

        }

      }


      /* =================================================
         ARMAR PAGOS
      ================================================= */

      const pagos =

        metodoPago ===
        "Combinado"

          ?

          pagosCombinados.map(
            pago => ({

              metodo:
                pago.metodo,

              monto:
                Number(
                  pago.monto
                )

            })
          )

          :

          [

            {

              metodo:
                metodoPago,

              monto:
                total

            }

          ];


      /* =================================================
         ARMAR VENTA
      ================================================= */

      const venta = {

        productos:

          carrito.map(
            p => ({

              productId:
                p.id,

              title:
                p.title,

              precio:
                p.precio,

              cantidad:
                p.cantidad,

              variantSku:
                p.variantSku,

              color:
                p.color

            })
          ),


        /*
         * Se mantiene para
         * compatibilidad con
         * tu sistema actual.
         */

        metodoPago,


        /*
         * NUEVO:
         * detalle de los pagos.
         */

        pagos,


        cuotas,


        vendedor,


        total,


        descuentoPorcentaje:
          descuento,


        tags: [

          "pos"

        ],


        fecha:
          new Date()
            .toISOString(),


        sessionId

      };


      console.log(
        "================================"
      );


      console.log(
        "VENTA POS"
      );


      console.log(
        "================================"
      );


      console.log(
        "VENTA ENVIADA:",
        venta
      );


      try {


        const resp =
          await fetch(
            API_ORDERS,
            {

              method:
                "POST",

              headers: {

                "Content-Type":
                  "application/json"

              },

              body:
                JSON.stringify(
                  venta
                )

            }
          );


        const data =
          await resp.json();


        console.log(
          "RESPUESTA ORDEN:",
          data
        );


        if (
          !resp.ok
        ) {

          throw new Error(

            data?.message ||

            "Error registrando venta"

          );

        }


        toast.success(
          "Venta registrada correctamente"
        );


        /* -----------------------------------------------
           LIMPIAR
        ----------------------------------------------- */

        setCarrito(
          []
        );


        setModal(
          false
        );


        setBusqueda(
          ""
        );


        setDescuento(
          0
        );


        setMetodoPago(
          "Efectivo"
        );


        setCuotas(
          1
        );


        setPagosCombinados([

          {

            metodo:
              "Efectivo",

            monto:
              0

          }

        ]);


        /* -----------------------------------------------
           RECARGAR PRODUCTOS
        ----------------------------------------------- */

        try {


          const productsRes =
            await fetch(
              API_PRODUCTS
            );


          const productsData =
            await productsRes.json();


          const raw =

            Array.isArray(
              productsData
            )

              ? productsData

              : productsData.products ||
                [];


          setProductos(
            raw.map(
              normalizeProduct
            )
          );


        } catch (
          refreshError
        ) {

          console.error(
            "Error actualizando productos:",
            refreshError
          );

        }


        inputRef
          .current
          ?.focus();


      } catch (
        error
      ) {


        console.error(
          "ERROR VENTA:",
          error
        );


        toast.error(

          error.message ||

          "Error registrando venta"

        );

      }

    };


  /* =====================================================
     RENDER
  ===================================================== */

  return (

    <div className="venta-app">


      <Toaster
        position="top-right"
      />


      <div className="venta-layout">


        {/* =================================================
            PRODUCTOS
        ================================================= */}

        <div className="venta-sistema">


          <h2 className="venta-title">

            Sistema de Venta

          </h2>


          <div className="venta-filtros">


            <input
              ref={inputRef}
              className="venta-input"
              placeholder="Buscar producto..."
              value={busqueda}
              onChange={
                e =>
                  setBusqueda(
                    e.target.value
                  )
              }
            />


            <select
              className="venta-select"
              value={categoria}
              onChange={
                e =>
                  setCategoria(
                    e.target.value
                  )
              }
            >

              {CATEGORIAS.map(
                c => (

                  <option
                    key={
                      c.value
                    }
                    value={
                      c.value
                    }
                  >

                    {c.label}

                  </option>

                )
              )}

            </select>


          </div>


          {loading ? (

            <p className="venta-loading">

              Cargando...

            </p>

          ) : (

            <>


              <div className="venta-resultados">


                {paginated.map(
                  p => (

                    <div
                      key={
                        p.id
                      }
                      className="venta-producto"
                      onClick={() =>
                        seleccionarProducto(
                          p
                        )
                      }
                    >


                      <img
                        src={
                          p.image
                        }
                        className="venta-producto-img"
                        alt={
                          p.title
                        }
                      />


                      <div className="venta-producto-info">


                        <p>

                          {p.title}

                        </p>


                        <b>

                          {formatARS(
                            p.price
                          )}

                        </b>


                        <small className="venta-producto-stock">

                          Stock{" "}

                          {p.stock}

                        </small>


                        {p.variants?.some(
                          v =>
                            v?.options?.color
                        ) && (

                          <small
                            style={{
                              display:
                                "block",

                              marginTop:
                                "4px",

                              opacity:
                                0.7
                            }}
                          >

                            Elegir color

                          </small>

                        )}


                      </div>


                    </div>

                  )
                )}


              </div>


              <div className="venta-pagination">


                <button
                  className="venta-btn-page"
                  disabled={
                    page === 1
                  }
                  onClick={() =>
                    setPage(
                      p =>
                        p - 1
                    )
                  }
                >

                  ◀ Anterior

                </button>


                <span className="venta-page-info">

                  Página{" "}

                  {page}

                  {" "}de{" "}

                  {totalPages}

                </span>


                <button
                  className="venta-btn-page"
                  disabled={
                    page ===
                    totalPages
                  }
                  onClick={() =>
                    setPage(
                      p =>
                        p + 1
                    )
                  }
                >

                  Siguiente ▶

                </button>


              </div>


            </>

          )}


        </div>


        {/* =================================================
            CARRITO
        ================================================= */}

        <div className="venta-carrito-container">


          <h3 className="venta-carrito-title">

            🛒 Carrito

          </h3>


          <div className="venta-carrito-header">

            <span>
              Producto
            </span>

            <span>
              Cant.
            </span>

            <span>
              Total
            </span>

          </div>


          <div className="venta-carrito-lista">


            {carrito.map(
              p => (

                <div
                  key={`${p.id}-${p.variantSku}`}
                  className="venta-carrito-item"
                >


                  <div className="venta-carrito-nombre">


                    {p.image && (

                      <img
                        src={
                          p.image
                        }
                        alt={
                          p.title
                        }
                        style={{
                          width:
                            "40px",

                          height:
                            "40px",

                          objectFit:
                            "cover",

                          borderRadius:
                            "6px",

                          marginRight:
                            "8px"
                        }}
                      />

                    )}


                    <div>


                      <div>

                        {p.title}

                      </div>


                      {p.color && (

                        <small
                          style={{
                            display:
                              "block",

                            opacity:
                              0.75
                          }}
                        >

                          Color:{" "}

                          <strong>

                            {p.color}

                          </strong>

                        </small>

                      )}


                    </div>


                  </div>


                  <input
                    className="venta-carrito-cantidad"
                    type="number"
                    min="1"
                    max={
                      p.stock
                    }
                    value={
                      p.cantidad
                    }
                    onChange={
                      e =>
                        actualizarCantidad(
                          p.id,
                          p.variantSku,
                          e.target.value
                        )
                    }
                  />


                  <div className="venta-carrito-total">

                    {formatARS(
                      p.precio *
                      p.cantidad
                    )}

                  </div>


                  <button
                    className="venta-carrito-delete"
                    onClick={() =>
                      eliminarProducto(
                        p.id,
                        p.variantSku
                      )
                    }
                  >

                    ✕

                  </button>


                </div>

              )
            )}


          </div>


          <div className="venta-carrito-footer">


            <button
              className="venta-btn-vaciar"
              onClick={() =>
                setCarrito(
                  []
                )
              }
            >

              Vaciar carrito

            </button>


            <div className="venta-carrito-total-general">

              Total:{" "}

              {formatARS(
                total
              )}

            </div>


          </div>


          {/* =================================================
              DESCUENTO
          ================================================= */}

          <select
            className="venta-descuento"
            value={
              descuento
            }
            onChange={
              e =>
                setDescuento(
                  Number(
                    e.target.value
                  )
                )
            }
          >


            {descuentos.map(
              (
                d,
                index
              ) => (


                <option
                  key={
                    `${d}-${index}`
                  }
                  value={
                    d
                  }
                >


                  {index === 3

                    ? `Promo Funda y Vidrio (${d}%)`

                    : index === 4

                      ? `Promo Funda y Hidrogel (${d}%)`

                      : `${d}% descuento`

                  }


                </option>


              )
            )}


          </select>


          {/* =================================================
              MÉTODO DE PAGO
          ================================================= */}

          <div className="metodos-pago">


            <p className="metodos-title">

              Método de pago

            </p>


            <div className="metodos-grid">


              {[

                "Efectivo",

                "Transferencia",

                "Débito",

                "Crédito",

                "QR Openpay",

                "Combinado"

              ].map(
                m => (


                  <button
                    key={
                      m
                    }
                    onClick={() =>
                      cambiarMetodoPago(
                        m
                      )
                    }
                    className={
                      `metodo-btn ${
                        metodoPago === m
                          ? "activo"
                          : ""
                      }`
                    }
                  >

                    {m}

                  </button>


                )
              )}


            </div>


          </div>


          {/* =================================================
              PAGOS COMBINADOS
          ================================================= */}

          {metodoPago ===
            "Combinado" && (


            <div
              className="pagos-combinados"
              style={{
                marginTop:
                  "15px",

                padding:
                  "15px",

                border:
                  "1px solid #ddd",

                borderRadius:
                  "10px"
              }}
            >


              <h4>

                Pago combinado

              </h4>


              <p
                style={{
                  fontSize:
                    "14px",

                  opacity:
                    0.75
                }}
              >

                Dividí el total entre
                diferentes medios de pago.

              </p>


              {pagosCombinados.map(
                (
                  pago,
                  index
                ) => (


                  <div
                    key={
                      index
                    }
                    style={{
                      display:
                        "grid",

                      gridTemplateColumns:
                        "1fr 1fr auto",

                      gap:
                        "8px",

                      marginBottom:
                        "10px",

                      alignItems:
                        "center"
                    }}
                  >


                    <select
                      className="venta-select"
                      value={
                        pago.metodo
                      }
                      onChange={
                        e =>
                          actualizarPagoCombinado(
                            index,
                            "metodo",
                            e.target.value
                          )
                      }
                    >


                      <option value="Efectivo">

                        Efectivo

                      </option>


                      <option value="Transferencia">

                        Transferencia

                      </option>


                      <option value="Débito">

                        Débito

                      </option>


                      <option value="Crédito">

                        Crédito

                      </option>


                      <option value="QR Openpay">

                        QR Openpay

                      </option>


                    </select>


                    <input
                      type="number"
                      min="0"
                      className="venta-input"
                      placeholder="Monto"
                      value={
                        pago.monto
                      }
                      onChange={
                        e =>
                          actualizarPagoCombinado(
                            index,
                            "monto",
                            e.target.value
                          )
                      }
                    />


                    {pagosCombinados.length > 1 && (


                      <button
                        type="button"
                        className="venta-carrito-delete"
                        onClick={() =>
                          eliminarPagoCombinado(
                            index
                          )
                        }
                      >

                        ✕

                      </button>


                    )}


                  </div>


                )
              )}


              <button
                type="button"
                className="venta-btn-page"
                onClick={
                  agregarPagoCombinado
                }
              >

                + Agregar medio de pago

              </button>


              {/* -----------------------------------------
                  RESUMEN
              ----------------------------------------- */}

              <div
                style={{
                  marginTop:
                    "15px",

                  paddingTop:
                    "10px",

                  borderTop:
                    "1px solid #ddd"
                }}
              >


                <p>

                  Total venta:{" "}

                  <strong>

                    {formatARS(
                      total
                    )}

                  </strong>

                </p>


                <p>

                  Total abonado:{" "}

                  <strong>

                    {formatARS(
                      totalPagadoCombinado
                    )}

                  </strong>

                </p>


                <p
                  style={{
                    marginBottom:
                      0,

                    fontWeight:
                      "bold",

                    color:
                      saldoCombinado === 0
                        ? "green"
                        : "red"
                  }}
                >

                  {saldoCombinado === 0

                    ? "✓ Pago completo"

                    : saldoCombinado > 0

                      ? `Falta pagar ${formatARS(
                          saldoCombinado
                        )}`

                      : `Excede el total en ${formatARS(
                          Math.abs(
                            saldoCombinado
                          )
                        )}`

                  }

                </p>


              </div>


            </div>


          )}


          {/* =================================================
              CUOTAS
          ================================================= */}

          {metodoPago ===
            "Crédito" && (


            <div className="venta-cuotas">


              <label>

                Cuotas

              </label>


              <select
                className="venta-select"
                value={
                  cuotas
                }
                onChange={
                  e =>
                    setCuotas(
                      Number(
                        e.target.value
                      )
                    )
                }
              >


                <option value={1}>

                  1 cuota (sin recargo)

                </option>


                <option value={3}>

                  3 cuotas (+10%)

                </option>


                <option value={6}>

                  6 cuotas (+20%)

                </option>


              </select>


            </div>


          )}


          {/* =================================================
              TOTAL
          ================================================= */}

          <div className="venta-total">


            <h2>

              Total:{" "}

              {formatARS(
                total
              )}

            </h2>


            {metodoPago ===
              "Crédito" && (


              <small>

                Recargo aplicado:{" "}

                {porcentajeRecargo}%

              </small>


            )}


          </div>


          {/* =================================================
              CONFIRMAR
          ================================================= */}

          <button
            className="venta-btn-confirmar"
            onClick={() =>
              setModal(
                true
              )
            }
            disabled={
              carrito.length ===
              0
            }
          >

            Confirmar Venta

          </button>


        </div>


      </div>


      {/* =================================================
          MODAL VARIANTES
      ================================================= */}

      {productoVariantes && (


        <div
          className="venta-modal-overlay"
          onClick={() =>
            setProductoVariantes(
              null
            )
          }
        >


          <div
            className="venta-modal"
            onClick={
              e =>
                e.stopPropagation()
            }
          >


            <h3>

              {productoVariantes.title}

            </h3>


            <p
              style={{
                marginBottom:
                  "15px"
              }}
            >

              Seleccioná el color
              disponible:

            </p>


            <div
              style={{
                display:
                  "grid",

                gridTemplateColumns:
                  "repeat(auto-fit, minmax(120px, 1fr))",

                gap:
                  "10px"
              }}
            >


              {(
                productoVariantes.variants ||
                []
              )

                .filter(
                  v =>
                    Number(
                      v?.stock || 0
                    ) > 0
                )

                .map(
                  (
                    variant,
                    index
                  ) => {


                    const color =
                      variant?.options?.color ||
                      "Sin color";


                    const image =
                      getVariantImage(
                        variant,
                        productoVariantes
                      );


                    return (


                      <button
                        key={
                          variant?.sku ||
                          index
                        }
                        type="button"
                        onClick={() =>
                          agregarProducto(
                            productoVariantes,
                            variant
                          )
                        }
                        style={{
                          border:
                            "1px solid #ddd",

                          borderRadius:
                            "10px",

                          padding:
                            "10px",

                          background:
                            "#fff",

                          cursor:
                            "pointer",

                          textAlign:
                            "center"
                        }}
                      >


                        {image && (


                          <img
                            src={
                              image
                            }
                            alt={
                              color
                            }
                            style={{
                              width:
                                "80px",

                              height:
                                "80px",

                              objectFit:
                                "contain",

                              display:
                                "block",

                              margin:
                                "0 auto 8px"
                            }}
                          />


                        )}


                        <strong
                          style={{
                            display:
                              "block"
                          }}
                        >

                          {color}

                        </strong>


                        <small
                          style={{
                            display:
                              "block",

                            marginTop:
                              "5px"
                          }}
                        >

                          Stock:{" "}

                          {variant.stock}

                        </small>


                        {variant?.sku && (


                          <small
                            style={{
                              display:
                                "block",

                              marginTop:
                                "4px",

                              opacity:
                                0.6,

                              fontSize:
                                "10px"
                            }}
                          >

                            {variant.sku}

                          </small>


                        )}


                      </button>


                    );

                  }
                )}


            </div>


            <div
              className="venta-modal-actions"
              style={{
                marginTop:
                  "20px"
              }}
            >


              <button
                className="venta-btn-cancelar"
                onClick={() =>
                  setProductoVariantes(
                    null
                  )
                }
              >

                Cancelar

              </button>


            </div>


          </div>


        </div>


      )}


      {/* =================================================
          MODAL CONFIRMAR VENTA
      ================================================= */}

      {modal && (


        <div className="venta-modal-overlay">


          <div className="venta-modal">


            <h3>

              Confirmar venta

            </h3>


            <div className="venta-modal-info">


              <p>

                <b>

                  Vendedor:

                </b>{" "}

                {vendedor}

              </p>


              <p>

                <b>

                  Total:

                </b>{" "}

                {formatARS(
                  total
                )}

              </p>


              <p>

                <b>

                  Productos:

                </b>{" "}

                {carrito.length}

              </p>


              {/* -----------------------------------------
                  MOSTRAR PAGOS COMBINADOS
              ----------------------------------------- */}

              {metodoPago ===
                "Combinado" && (


                <div
                  style={{
                    marginTop:
                      "15px",

                    padding:
                      "12px",

                    border:
                      "1px solid #ddd",

                    borderRadius:
                      "8px"
                  }}
                >


                  <p>

                    <b>

                      Medios de pago:

                    </b>

                  </p>


                  {pagosCombinados.map(
                    (
                      pago,
                      index
                    ) => (


                      <p
                        key={
                          index
                        }
                        style={{
                          margin:
                            "5px 0"
                        }}
                      >

                        {pago.metodo}:{" "}

                        <strong>

                          {formatARS(
                            pago.monto
                          )}

                        </strong>

                      </p>


                    )
                  )}


                  <hr />


                  <p>

                    <b>

                      Total abonado:

                    </b>{" "}

                    {formatARS(
                      totalPagadoCombinado
                    )}

                  </p>


                  <p
                    style={{
                      color:
                        saldoCombinado === 0
                          ? "green"
                          : "red",

                      fontWeight:
                        "bold"
                    }}
                  >

                    {saldoCombinado === 0

                      ? "✓ Pago completo"

                      : `Saldo pendiente: ${formatARS(
                          saldoCombinado
                        )}`

                    }

                  </p>


                </div>


              )}


            </div>


            <div className="venta-modal-actions">


              <button
                className="venta-btn-cancelar"
                onClick={() =>
                  setModal(
                    false
                  )
                }
              >

                Cancelar

              </button>


              <button
                className="venta-btn-confirmar-modal"
                onClick={
                  confirmarVenta
                }
              >

                Confirmar

              </button>


            </div>


          </div>


        </div>


      )}


    </div>

  );

}