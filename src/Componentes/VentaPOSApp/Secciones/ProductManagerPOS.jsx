
// ProductManagerPOS.jsx

import React, {
  useEffect,
  useMemo,
  useState
} from "react";

import "./ProductManagerPOS.css";

import ImportExportExcel
  from "../../ImportExportExcel/ImportExportExcel";


const API_URL =
  "https://tokkenback2.onrender.com/api/products";


/* =====================================================
   FORMULARIO VACÍO
===================================================== */

const emptyForm = {

  sku: "",

  slug: "",

  title: "",

  description: "",

  brand: "",

  category: "",

  tags: "",

  featured: false,


  pricing: {

    currency: "ARS",

    list: "",

    sale: "",

    taxIncluded: true

  },


  variants: [

    {

      sku: "",

      options: {

        color: ""

      },

      image: {

        source: "url",

        url: "",

        existing: false

      },

      stock: 0,

      stockMinimo: 0,

      stockIdeal: 0

    }

  ],


  images: [

    {

      source: "url",

      url: "",

      alt: "",

      existing: false

    }

  ],


  inventory: [

    {

      store: "",

      qty: ""

    }

  ],


  seo: {

    metaTitle: "",

    metaDesc: ""

  },


  status: "active"

};


/* =====================================================
   HELPERS
===================================================== */

const cloneEmptyForm = () =>
  JSON.parse(
    JSON.stringify(emptyForm)
  );


const unitPrice = (p) =>
  p?.pricing?.sale ??
  p?.pricing?.list ??
  p?.variants?.[0]?.price ??
  0;


const unitStock = (p) => {

  if (
    Array.isArray(p?.variants) &&
    p.variants.length > 0
  ) {

    return p.variants.reduce(
      (total, v) =>
        total +
        Number(v.stock || 0),
      0
    );

  }

  return (
    p?.inventory?.reduce(
      (total, item) =>
        total +
        Number(item.qty || 0),
      0
    ) || 0
  );

};


/* =====================================================
   URL IMAGEN DE VARIANTE
===================================================== */

const getVariantImageUrl = (
  productId,
  variant
) => {

  if (!variant?.image) {
    return "";
  }


  /* ==========================================
     IMAGEN EXTERNA
  ========================================== */

  if (
    variant.image.source === "url"
  ) {

    return (
      variant.image.url ||
      ""
    );

  }


  /* ==========================================
     IMAGEN MONGO
  ========================================== */

  if (
    variant.image.source === "mongo" &&
    variant._id
  ) {

    return (
      `${API_URL}/${productId}/variant/${variant._id}/image`
    );

  }


  return "";

};


/* =====================================================
   IMAGEN PRINCIPAL DEL PRODUCTO
===================================================== */

const firstImage = (product) => {

  if (
    !Array.isArray(product?.images) ||
    product.images.length === 0
  ) {

    return "";

  }


  const first =
    product.images[0];


  /* ==========================================
     STRING
  ========================================== */

  if (
    typeof first === "string"
  ) {

    return first.startsWith("/")
      ? `https://tokkenback2.onrender.com${first}`
      : first;

  }


  /* ==========================================
     IMAGEN MONGO
  ========================================== */

  if (
    first?.source === "mongo" &&
    (product._id || product.id)
  ) {

    return (
      `${API_URL}/${product._id || product.id}/image/0`
    );

  }


  /* ==========================================
     URL RELATIVA
  ========================================== */

  if (
    first?.url?.startsWith("/")
  ) {

    return (
      `https://tokkenback2.onrender.com${first.url}`
    );

  }


  /* ==========================================
     URL NORMAL
  ========================================== */

  if (
    first?.url
  ) {

    return first.url;

  }


  return "";

};


/* =====================================================
   CATEGORÍAS
===================================================== */

const CATEGORIAS = {

  Telefonia: [

    "Fundas",

    "Vidrios",

    "Cargadores",

    "Cables",

    "Auriculares",

    "Power Banks",

    "Soportes",

    "Adaptadores",

    "Dispositivos moviles"

  ],


  Gamer: [

    "Auriculares Gamer",

    "Joysticks",

    "Periféricos",

    "Accesorios Gamer"

  ],


  Electronica: [

    "Parlantes",

    "Proyectores",

    "Relojes",

    "Micrófonos",

    "Iluminación",

    "Cámaras",

    "Computación",

    "Almacenamiento",

    "Cables"

  ],


  Accesorios: [

    "Llaveros",

    "Juguetes Popit",

    "Soportes",

    "Selfie sticks",

    "Pilas",

    "Repuestos para wearables",

    "Organizadores",

    "Mates y botellas"

  ],


  Jugueteria: [

    "Juguetes",

    "Juegos de mesa",

    "Para dibujar y pintar",

    "Lego y bloques de construcción",

    "Belleza y maquillaje",

    "Accesorios para el cabello",

    "Juegos electrónicos"

  ]

};


/* =====================================================
   COMPONENTE
===================================================== */

export default function ProductManagerPOS() {


  const [items, setItems] =
    useState([]);


  const [query, setQuery] =
    useState("");


  const [loading, setLoading] =
    useState(false);


  const [saving, setSaving] =
    useState(false);


  const [error, setError] =
    useState("");


  const [form, setForm] =
    useState(
      cloneEmptyForm()
    );


  const [editingId, setEditingId] =
    useState(null);


  const [alertas, setAlertas] =
    useState([]);


  const [modalOpen, setModalOpen] =
    useState(false);


  /*
  ===========================================
  ARCHIVOS NUEVOS DE IMÁGENES GENERALES
  ===========================================
  */

  const [imageFiles, setImageFiles] =
    useState([]);


  /*
  ===========================================
  ARCHIVOS NUEVOS DE VARIANTES

  variantImageFiles[0]
  corresponde a variants[0]
  ===========================================
  */

  const [
    variantImageFiles,
    setVariantImageFiles
  ] =
    useState([]);


  const [page, setPage] =
    useState(1);


  const [perPage] =
    useState(10);


  /* =====================================================
     CARGAR PRODUCTOS
  ===================================================== */

  const loadProducts =
    async () => {

      setLoading(true);

      setError("");

      try {

        const res =
          await fetch(
            API_URL
          );


        if (!res.ok) {

          throw new Error(
            `HTTP ${res.status}`
          );

        }


        const data =
          await res.json();


        setItems(

          Array.isArray(data)

            ? data

            : data.products || []

        );

      } catch (e) {

        console.error(
          e
        );

        setError(
          "No se pudieron cargar los productos."
        );

      } finally {

        setLoading(
          false
        );

      }

    };


  useEffect(
    () => {

      loadProducts();

    },
    []
  );


  /* =====================================================
     FILTRADO
  ===================================================== */

  const filtered =
    useMemo(
      () => {

        const q =
          query
            .trim()
            .toLowerCase();


        if (!q) {

          return items;

        }


        return items.filter(
          p =>

            (
              p.title || ""
            )
              .toLowerCase()
              .includes(q)

            ||

            (
              p.brand || ""
            )
              .toLowerCase()
              .includes(q)

            ||

            (
              p.category || ""
            )
              .toLowerCase()
              .includes(q)

            ||

            (
              Array.isArray(
                p.tags
              )

                ? p.tags.join(",")

                : String(
                    p.tags || ""
                  )

            )
              .toLowerCase()
              .includes(q)

        );

      },
      [
        items,
        query
      ]
    );


  /* =====================================================
     SET PATH
  ===================================================== */

  const setPath =
    (path, value) => {

      setForm(
        prev => {

          const copy =
            structuredClone
              ? structuredClone(prev)
              : JSON.parse(
                  JSON.stringify(prev)
                );


          const keys =
            path.split(".");


          let obj =
            copy;


          for (
            let i = 0;
            i < keys.length - 1;
            i++
          ) {

            obj[
              keys[i]
            ] =
              obj[
                keys[i]
              ] ?? {};

            obj =
              obj[
                keys[i]
              ];

          }


          obj[
            keys.at(-1)
          ] =
            value;


          return copy;

        }
      );

    };


  /* =====================================================
     AGREGAR FILA
  ===================================================== */

  const addRow =
    (key, row) => {

      setForm(
        prev => ({

          ...prev,

          [key]: [

            ...prev[key],

            row

          ]

        })
      );

    };


  /* =====================================================
     ELIMINAR FILA
  ===================================================== */

  const removeRow =
    (key, idx) => {

      setForm(
        prev => ({

          ...prev,

          [key]:
            prev[key].filter(
              (_, i) =>
                i !== idx
            )

        })
      );


      /*
      Si eliminamos una imagen,
      también eliminamos el archivo
      correspondiente.
      */

      if (
        key === "images"
      ) {

        setImageFiles(
          prev =>
            prev.filter(
              (_, i) =>
                i !== idx
            )
        );

      }


      /*
      Si eliminamos una variante,
      también eliminamos su archivo.
      */

      if (
        key === "variants"
      ) {

        setVariantImageFiles(
          prev =>
            prev.filter(
              (_, i) =>
                i !== idx
            )
        );

      }

    };


  /* =====================================================
     RESET
  ===================================================== */

  const resetForm =
    () => {

      setForm(
        cloneEmptyForm()
      );

      setEditingId(
        null
      );

      setImageFiles(
        []
      );

      setVariantImageFiles(
        []
      );

      setError(
        ""
      );

    };


  /* =====================================================
     EDITAR PRODUCTO
  ===================================================== */

  const fillFormForEdit =
    (doc) => {

      setImageFiles(
        []
      );

      setVariantImageFiles(
        []
      );


      setEditingId(
        doc._id ||
        doc.id
      );


      setForm({

        sku:
          doc.sku || "",


        slug:
          doc.slug || "",


        title:
          doc.title || "",


        description:
          doc.description || "",


        brand:
          doc.brand || "",


        category:
          doc.category || "",


        tags:

          Array.isArray(
            doc.tags
          )

            ? doc.tags.join(", ")

            : doc.tags || "",


        featured:
          !!doc.featured,


        pricing: {

          currency:
            doc.pricing?.currency ||
            "ARS",

          list:
            doc.pricing?.list ??
            "",

          sale:
            doc.pricing?.sale ??
            "",

          taxIncluded:
            !!doc.pricing?.taxIncluded

        },


        /* ==========================================
           VARIANTES
        ========================================== */

        variants:

          doc.variants?.length > 0

            ?

            doc.variants.map(
              v => ({

                sku:
                  v.sku || "",


                options: {

                  color:
                    v.options?.color ||
                    ""

                },


                image:

                  v.image

                    ?

                    {

                      source:
                        v.image.source ||
                        "url",


                      url:
                        getVariantImageUrl(
                          doc._id ||
                          doc.id,
                          v
                        ),


                      existing:
                        v.image.source ===
                        "mongo"

                    }

                    :

                    {

                      source:
                        "url",

                      url:
                        "",

                      existing:
                        false

                    },


                stock:
                  v.stock ?? 0,


                stockMinimo:
                  v.stockMinimo ?? 0,


                stockIdeal:
                  v.stockIdeal ?? 0

              })
            )

            :

            cloneEmptyForm()
              .variants,


        /* ==========================================
           IMÁGENES GENERALES
        ========================================== */

        images:

          doc.images?.length > 0

            ?

            doc.images.map(
              (img, index) => ({

                source:
                  img.source ||
                  "url",


                url:

                  img.source === "mongo"

                    ?

                    `${API_URL}/${doc._id || doc.id}/image/${index}`

                    :

                    img.url || "",


                alt:
                  img.alt ||
                  doc.title ||
                  "",


                /*
                Indica que ya existe
                en Mongo y debe conservarse
                si no se reemplaza.
                */

                existing:
                  img.source ===
                  "mongo"

              })
            )

            :

            cloneEmptyForm()
              .images,


        /* ==========================================
           INVENTARIO
        ========================================== */

        inventory:

          doc.inventory?.length > 0

            ?

            doc.inventory.map(
              it => ({

                store:
                  it.store || "",

                qty:
                  it.qty ?? ""

              })
            )

            :

            cloneEmptyForm()
              .inventory,


        seo: {

          metaTitle:
            doc.seo?.metaTitle ||
            "",

          metaDesc:
            doc.seo?.metaDesc ||
            ""

        },


        status:
          doc.status ||
          "active"

      });

    };


  /* =====================================================
     SUBIR IMAGEN GENERAL
  ===================================================== */

  const handleImageUpload =
    (e, idx) => {

      const file =
        e.target.files?.[0];


      if (!file) {
        return;
      }


      setImageFiles(
        prev => {

          const arr =
            [...prev];

          arr[idx] =
            file;

          return arr;

        }
      );

    };


  /* =====================================================
     SUBIR IMAGEN DE VARIANTE
  ===================================================== */

  const handleVariantImageUpload =
    (e, idx) => {

      const file =
        e.target.files?.[0];


      if (!file) {
        return;
      }


      console.log(
        "IMAGEN VARIANTE:",
        idx,
        file
      );


      setVariantImageFiles(
        prev => {

          const arr =
            [...prev];

          arr[idx] =
            file;

          return arr;

        }
      );

    };


  /* =====================================================
     ACTUALIZAR VARIANTE
  ===================================================== */

  const updateVariant =
    (idx, field, value) => {

      setForm(
        prev => {

          const variants =
            [...prev.variants];


          variants[idx] = {

            ...variants[idx],

            [field]:
              value

          };


          return {

            ...prev,

            variants

          };

        }
      );

    };


  /* =====================================================
     ACTUALIZAR COLOR
  ===================================================== */

  const updateVariantColor =
    (idx, value) => {

      setForm(
        prev => {

          const variants =
            [...prev.variants];


          variants[idx] = {

            ...variants[idx],

            options: {

              ...(
                variants[idx]
                  .options || {}
              ),

              color:
                value

            }

          };


          return {

            ...prev,

            variants

          };

        }
      );

    };


  /* =====================================================
     ACTUALIZAR URL IMAGEN VARIANTE
  ===================================================== */

  const updateVariantImageUrl =
    (idx, value) => {

      setForm(
        prev => {

          const variants =
            [...prev.variants];


          variants[idx] = {

            ...variants[idx],

            image: {

              source:
                "url",

              url:
                value,

              existing:
                false

            }

          };


          return {

            ...prev,

            variants

          };

        }
      );


      /*
      Si se escribe una URL nueva,
      quitamos el archivo local
      de esa variante.
      */

      setVariantImageFiles(
        prev => {

          const arr =
            [...prev];

          arr[idx] =
            undefined;

          return arr;

        }
      );

    };


  /* =====================================================
     SUBMIT
  ===================================================== */

  const handleSubmit =
    async (e) => {

      e.preventDefault();

      setSaving(
        true
      );

      setError(
        ""
      );


      try {


        /* ==========================================
           VALIDACIÓN
        ========================================== */

        if (
          !form.title.trim()
        ) {

          throw new Error(
            "El título es obligatorio."
          );

        }


        if (
          form.pricing.list === "" ||
          Number.isNaN(
            Number(
              form.pricing.list
            )
          )
        ) {

          throw new Error(
            "El precio de lista es obligatorio."
          );

        }


        /* ==========================================
           PAYLOAD
        ========================================== */

        const payload = {

          sku:
            form.sku ||
            undefined,


          slug:
            form.slug ||
            undefined,


          title:
            form.title.trim(),


          description:
            form.description ||
            "",


          brand:
            form.brand ||
            "",


          category:
            form.category ||
            "",


          tags:

            form.tags

              ?

              form.tags
                .split(",")
                .map(
                  tag =>
                    tag.trim()
                )
                .filter(
                  Boolean
                )

              :

              [],


          featured:
            !!form.featured,


          pricing: {

            currency:
              form.pricing.currency ||
              "ARS",


            list:
              Number(
                form.pricing.list
              ),


            sale:

              form.pricing.sale !== ""

                ?

                Number(
                  form.pricing.sale
                )

                :

                undefined,


            taxIncluded:
              !!form.pricing.taxIncluded

          },


          /* ==========================================
             VARIANTES
          ========================================== */

          variants:

            form.variants.map(
              v => {

                let image;


                /*
                Imagen por URL externa
                */

                if (
                  v.image?.source === "url" &&
                  v.image?.url &&
                  !v.image.url.includes(
                    "/api/products/"
                  )
                ) {

                  image = {

                    source:
                      "url",

                    url:
                      v.image.url,

                    alt:
                      `${form.title} ${v.options?.color || ""}`
                        .trim()

                  };

                }


                /*
                Imagen existente en Mongo.
                Enviamos una referencia
                para que updateProduct
                pueda conservarla.
                */

                else if (
                  v.image?.existing
                ) {

                  image = {

                    source:
                      "mongo",

                    existing:
                      true

                  };

                }


                else {

                  image =
                    undefined;

                }


                return {

                  sku:
                    v.sku ||
                    undefined,


                  options: {

                    color:
                      v.options?.color ||
                      ""

                  },


                  image,


                  stock:
                    Number(
                      v.stock || 0
                    ),


                  stockMinimo:
                    Number(
                      v.stockMinimo || 0
                    ),


                  stockIdeal:
                    Number(
                      v.stockIdeal || 0
                    )

                };

              }
            ),


          /* ==========================================
             IMÁGENES GENERALES
          ========================================== */

          images:

            form.images

              .filter(
                img => {

                  /*
                  URL externa válida
                  */

                  if (
                    img.source === "url" &&
                    img.url &&
                    !img.url.includes(
                      "/api/products/"
                    )
                  ) {

                    return true;

                  }


                  /*
                  Imagen Mongo existente
                  */

                  if (
                    img.existing
                  ) {

                    return true;

                  }


                  return false;

                }
              )

              .map(
                img => {

                  /*
                  URL externa
                  */

                  if (
                    img.source === "url" &&
                    img.url &&
                    !img.url.includes(
                      "/api/products/"
                    )
                  ) {

                    return {

                      source:
                        "url",

                      url:
                        img.url,

                      alt:
                        img.alt || ""

                    };

                  }


                  /*
                  Mongo existente
                  */

                  if (
                    img.existing
                  ) {

                    return {

                      source:
                        "mongo",

                      existing:
                        true,

                      alt:
                        img.alt || ""

                    };

                  }


                  return null;

                }
              )

              .filter(
                Boolean
              ),


          /* ==========================================
             INVENTARIO
          ========================================== */

          inventory:

            form.inventory

              .filter(
                item =>
                  item.store
              )

              .map(
                item => ({

                  store:
                    item.store,

                  qty:
                    Number(
                      item.qty || 0
                    )

                })
              ),


          /* ==========================================
             SEO
          ========================================== */

          seo: {

            metaTitle:
              form.seo.metaTitle ||
              "",

            metaDesc:
              form.seo.metaDesc ||
              ""

          },


          status:
            form.status ||
            "active"

        };


        console.log(
          "PAYLOAD:",
          payload
        );


        /* ==========================================
           FORMDATA
        ========================================== */

        const formData =
          new FormData();


        formData.append(

          "product",

          JSON.stringify(
            payload
          )

        );


        /* ==========================================
           IMÁGENES GENERALES NUEVAS
        ========================================== */

        imageFiles.forEach(
          file => {

            if (!file) {
              return;
            }


            formData.append(
              "images",
              file
            );

          }
        );


        /* ==========================================
           IMÁGENES DE VARIANTES NUEVAS
        ========================================== */

        variantImageFiles.forEach(
          (file, idx) => {

            if (!file) {
              return;
            }


            /*
            El backend detecta:

            variant_0_
            variant_1_
            variant_2_
            */

            const renamedFile =
              new File(

                [file],

                `variant_${idx}_${file.name}`,

                {

                  type:
                    file.type

                }

              );


            formData.append(

              "images",

              renamedFile

            );

          }
        );


        /* ==========================================
           DEBUG
        ========================================== */

        console.log(
          "========== FORMDATA =========="
        );


        for (
          const pair
          of formData.entries()
        ) {

          console.log(
            pair[0],
            pair[1]
          );

        }


        /* ==========================================
           URL Y MÉTODO
        ========================================== */

        const url =
          editingId

            ?

            `${API_URL}/${editingId}`

            :

            API_URL;


        const method =
          editingId

            ? "PUT"

            : "POST";


        /* ==========================================
           REQUEST
        ========================================== */

        const res =
          await fetch(
            url,
            {

              method,

              body:
                formData

            }
          );


        if (!res.ok) {

          const data =
            await res.json()
              .catch(
                () => null
              );


          throw new Error(

            data?.error ||

            data?.detail ||

            "No se pudo guardar el producto."

          );

        }


        const data =
          await res.json();


        console.log(
          "RESPUESTA BACK:",
          data
        );


        await loadProducts();


        resetForm();


      } catch (error) {

        console.error(
          "ERROR GUARDANDO PRODUCTO:",
          error
        );


        setError(
          error.message ||
          "No se pudo guardar el producto."
        );

      } finally {

        setSaving(
          false
        );

      }

    };


  /* =====================================================
     ELIMINAR
  ===================================================== */

  const handleDelete =
    async (id) => {

      if (
        !window.confirm(
          "¿Eliminar este producto?"
        )
      ) {
        return;
      }


      try {

        const res =
          await fetch(

            `${API_URL}/${id}`,

            {

              method:
                "DELETE"

            }

          );


        if (!res.ok) {

          throw new Error(
            `HTTP ${res.status}`
          );

        }


        await loadProducts();


        if (
          editingId === id
        ) {

          resetForm();

        }


      } catch (e) {

        console.error(
          e
        );


        setError(
          "No se pudo eliminar el producto."
        );

      }

    };


  /* =====================================================
     STOCK BAJO
  ===================================================== */

  const revisarStock =
    () => {

      const nuevasAlertas =
        [];


      items.forEach(
        producto => {

          (
            producto.variants ||
            []
          ).forEach(
            v => {

              if (

                Number(
                  v.stock ?? 0
                )

                <=

                Number(
                  v.stockMinimo ?? 0
                )

              ) {

                const faltante =
                  Math.max(

                    0,

                    Number(
                      v.stockIdeal ?? 0
                    )

                    -

                    Number(
                      v.stock ?? 0
                    )

                  );


                nuevasAlertas.push({

                  producto:
                    producto.title,

                  variante:
                    v.options?.color ||
                    "sin color",

                  faltante

                });

              }

            }
          );

        }
      );


      setAlertas(
        nuevasAlertas
      );

    };


  useEffect(
    () => {

      revisarStock();

    },
    [items]
  );


  /* =====================================================
     PAGINACIÓN
  ===================================================== */

  const totalPages =
    Math.max(

      1,

      Math.ceil(
        filtered.length /
        perPage
      )

    );


  const paginated =
    useMemo(
      () => {

        const start =
          (page - 1) *
          perPage;


        return filtered.slice(
          start,
          start + perPage
        );

      },
      [
        filtered,
        page,
        perPage
      ]
    );


  useEffect(
    () => {

      if (
        page > totalPages
      ) {

        setPage(
          totalPages
        );

      }

    },
    [
      page,
      totalPages
    ]
  );


  useEffect(
    () => {

      setPage(
        1
      );

    },
    [query]
  );


  /* =====================================================
     RENDER
  ===================================================== */

  return (

    <div className="posgm">


      {/* =================================================
          CABECERA
      ================================================= */}

      <div className="posgm-head">

        <h2 className="posgm-title">
          Gestión de productos
        </h2>


        <div className="posgm-actions">

          <input

            className="
              posgm-input
              posgm-search
            "

            placeholder="
              Buscar por título,
              marca,
              categoría o tag…
            "

            value={
              query
            }

            onChange={
              e =>
                setQuery(
                  e.target.value
                )
            }

          />


          <button

            type="button"

            className="
              posgm-btn
              posgm-btn-ghost
            "

            onClick={
              loadProducts
            }

            disabled={
              loading
            }

          >

            {
              loading

                ? "Cargando…"

                : "Refrescar"
            }

          </button>


          <button

            type="button"

            className="
              posgm-btn
              posgm-btn-primary
            "

            onClick={
              resetForm
            }

          >

            Nuevo

          </button>

        </div>


        {
          error && (

            <div className="
              posgm-alert
              posgm-alert-err
            ">

              {error}

            </div>

          )
        }


        <div className="posgm-grid">


          {/* =================================================
              LISTA
          ================================================= */}

          <div className="posgm-card">

            <div className="posgm-table-wrap">

              <table className="posgm-table">

                <thead>

                  <tr>

                    <th>
                      Producto
                    </th>

                    <th>
                      Precio
                    </th>

                    <th>
                      Stock
                    </th>

                    <th
                      style={{
                        width: 140
                      }}
                    >
                      Acciones
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {
                    paginated.map(
                      p => {

                        const id =
                          p._id ||
                          p.id;


                        const price =
                          unitPrice(
                            p
                          );


                        const stock =
                          unitStock(
                            p
                          );


                        const img =
                          firstImage(
                            p
                          );


                        return (

                          <tr
                            key={id}
                          >

                            <td>

                              <div className="posgm-prod">

                                <div

                                  className="
                                    posgm-thumb
                                  "

                                  style={{
                                    backgroundImage:
                                      img
                                        ? `url(${img})`
                                        : "none"
                                  }}

                                />


                                <div className="
                                  posgm-prod-info
                                ">

                                  <div className="
                                    posgm-name
                                  ">

                                    {p.title}

                                  </div>


                                  <div className="
                                    posgm-sub
                                  ">

                                    {p.brand}

                                    {" • "}

                                    {p.category}

                                  </div>

                                </div>

                              </div>

                            </td>


                            <td>

                              $
                              {Number(
                                price || 0
                              ).toLocaleString()}

                            </td>


                            <td>

                              {Number(
                                stock || 0
                              ).toLocaleString()}

                            </td>


                            <td className="
                              posgm-row-actions
                            ">

                              <button

                                type="button"

                                className="
                                  posgm-btn
                                  posgm-btn-ghost
                                "

                                onClick={() =>
                                  fillFormForEdit(
                                    p
                                  )
                                }

                              >

                                Editar

                              </button>


                              <button

                                type="button"

                                className="
                                  posgm-btn
                                  posgm-btn-danger
                                "

                                onClick={() =>
                                  handleDelete(
                                    id
                                  )
                                }

                              >

                                Borrar

                              </button>

                            </td>

                          </tr>

                        );

                      }
                    )
                  }


                  {
                    paginated.length === 0 && (

                      <tr>

                        <td
                          colSpan="4"
                          className="
                            posgm-empty
                          "
                        >

                          Sin resultados

                        </td>

                      </tr>

                    )
                  }

                </tbody>

              </table>


              {/* =============================================
                  PAGINACIÓN
              ============================================== */}

              <div className="
                posgm-pagination
              ">

                <button

                  type="button"

                  className="
                    posgm-btn
                    posgm-btn-ghost
                  "

                  disabled={
                    page === 1
                  }

                  onClick={() =>
                    setPage(
                      p => p - 1
                    )
                  }

                >

                  Anterior

                </button>


                <span>

                  Página {page}
                  {" de "}
                  {totalPages}

                </span>


                <button

                  type="button"

                  className="
                    posgm-btn
                    posgm-btn-ghost
                  "

                  disabled={
                    page === totalPages
                  }

                  onClick={() =>
                    setPage(
                      p => p + 1
                    )
                  }

                >

                  Siguiente

                </button>

              </div>

            </div>

          </div>


          {/* =================================================
              FORMULARIO
          ================================================= */}

          <div className="posgm-card">

            <form

              onSubmit={
                handleSubmit
              }

              className="
                posgm-form
              "

            >

              <div className="
                posgm-form-head
              ">

                <h3>

                  {
                    editingId

                      ? "Editar producto"

                      : "Crear producto"
                  }

                </h3>


                {
                  editingId && (

                    <span className="
                      posgm-tag
                    ">

                      ID: {editingId}

                    </span>

                  )
                }

              </div>


              {/* =============================================
                  INFORMACIÓN
              ============================================== */}

              <div className="
                posgm-grid-2
              ">

                <div className="
                  posgm-field
                ">

                  <label className="
                    posgm-label
                  ">
                    Título *
                  </label>


                  <input

                    className="
                      posgm-input
                    "

                    required

                    value={
                      form.title
                    }

                    onChange={
                      e =>
                        setPath(
                          "title",
                          e.target.value
                        )
                    }

                  />

                </div>


                <div className="
                  posgm-field
                ">

                  <label className="
                    posgm-label
                  ">
                    Slug
                  </label>


                  <input

                    className="
                      posgm-input
                    "

                    value={
                      form.slug
                    }

                    onChange={
                      e =>
                        setPath(
                          "slug",
                          e.target.value
                        )
                    }

                    placeholder="
                      parlante-soul-xk50
                    "

                  />

                </div>

              </div>


              <div className="
                posgm-field
              ">

                <label className="
                  posgm-label
                ">
                  Descripción
                </label>


                <textarea

                  className="
                    posgm-textarea
                  "

                  value={
                    form.description
                  }

                  onChange={
                    e =>
                      setPath(
                        "description",
                        e.target.value
                      )
                  }

                />

              </div>


              {/* =============================================
                  CATEGORÍAS
              ============================================== */}

              <div className="
                posgm-grid-3
              ">

                <div className="
                  posgm-field
                ">

                  <label className="
                    posgm-label
                  ">
                    Marca
                  </label>


                  <input

                    className="
                      posgm-input
                    "

                    value={
                      form.brand
                    }

                    onChange={
                      e =>
                        setPath(
                          "brand",
                          e.target.value
                        )
                    }

                    placeholder="
                      Ej: Soul,
                      Remax,
                      Samsung...
                    "

                  />

                </div>


                <div className="
                  posgm-field
                ">

                  <label className="
                    posgm-label
                  ">
                    Categoría
                  </label>


                  <select

                    className="
                      posgm-select
                    "

                    value={
                      form.category
                    }

                    onChange={
                      e => {

                        const nuevaCategoria =
                          e.target.value;


                        setForm(
                          prev => ({

                            ...prev,

                            category:
                              nuevaCategoria,

                            tags:
                              ""

                          })
                        );

                      }
                    }

                  >

                    <option value="">
                      Seleccionar categoría
                    </option>


                    {
                      Object.keys(
                        CATEGORIAS
                      ).map(
                        categoria => (

                          <option
                            key={categoria}
                            value={categoria}
                          >

                            {categoria}

                          </option>

                        )
                      )
                    }

                  </select>

                </div>


                <div className="
                  posgm-field
                ">

                  <label className="
                    posgm-label
                  ">
                    Subcategoría
                  </label>


                  <select

                    className="
                      posgm-select
                    "

                    value={
                      form.tags
                    }

                    disabled={
                      !form.category
                    }

                    onChange={
                      e =>
                        setPath(
                          "tags",
                          e.target.value
                        )
                    }

                  >

                    <option value="">

                      {
                        form.category

                          ?

                          "Seleccionar subcategoría"

                          :

                          "Primero seleccioná una categoría"
                      }

                    </option>


                    {
                      (
                        CATEGORIAS[
                          form.category
                        ] || []
                      ).map(
                        subcategoria => (

                          <option
                            key={subcategoria}
                            value={subcategoria}
                          >

                            {subcategoria}

                          </option>

                        )
                      )
                    }

                  </select>

                </div>

              </div>


              {/* =============================================
                  PRECIO
              ============================================== */}

              <h4 className="posgm-sub">
                Precio
              </h4>


              <div className="
                posgm-grid-3
              ">

                <div className="
                  posgm-field
                ">

                  <label className="
                    posgm-label
                  ">
                    Moneda
                  </label>


                  <select

                    className="
                      posgm-select
                    "

                    value={
                      form.pricing.currency
                    }

                    onChange={
                      e =>
                        setPath(
                          "pricing.currency",
                          e.target.value
                        )
                    }

                  >

                    <option value="ARS">
                      ARS
                    </option>

                    <option value="USD">
                      USD
                    </option>

                  </select>

                </div>


                <div className="
                  posgm-field
                ">

                  <label className="
                    posgm-label
                  ">
                    Lista *
                  </label>


                  <input

                    className="
                      posgm-input
                    "

                    type="number"

                    required

                    min="0"

                    value={
                      form.pricing.list
                    }

                    onChange={
                      e =>
                        setPath(
                          "pricing.list",
                          e.target.value
                        )
                    }

                  />

                </div>


                <div className="
                  posgm-field
                ">

                  <label className="
                    posgm-label
                  ">
                    Oferta
                  </label>


                  <input

                    className="
                      posgm-input
                    "

                    type="number"

                    min="0"

                    value={
                      form.pricing.sale
                    }

                    onChange={
                      e =>
                        setPath(
                          "pricing.sale",
                          e.target.value
                        )
                    }

                  />

                </div>

              </div>


              {/* =============================================
                  VARIANTES
              ============================================== */}

              <h4 className="posgm-sub">
                Variantes por color
              </h4>


              <div className="
                posgm-repeat
              ">

                {
                  form.variants.map(
                    (v, idx) => (

                      <div

                        key={idx}

                        className="
                          posgm-repeat-item
                        "

                        style={{
                          display: "grid",
                          gap: "15px"
                        }}

                      >

                        <div className="
                          posgm-grid-5
                        ">

                          <div className="
                            posgm-field
                          ">

                            <label className="
                              posgm-label
                            ">
                              SKU
                            </label>


                            <input

                              className="
                                posgm-input
                              "

                              value={
                                v.sku
                              }

                              placeholder="
                                Automático
                              "

                              onChange={
                                e =>
                                  updateVariant(
                                    idx,
                                    "sku",
                                    e.target.value
                                  )
                              }

                            />

                          </div>


                          <div className="
                            posgm-field
                          ">

                            <label className="
                              posgm-label
                            ">
                              Color
                            </label>


                            <input

                              className="
                                posgm-input
                              "

                              value={
                                v.options?.color ||
                                ""
                              }

                              placeholder="
                                Rojo,
                                Azul,
                                Negro...
                              "

                              onChange={
                                e =>
                                  updateVariantColor(
                                    idx,
                                    e.target.value
                                  )
                              }

                            />

                          </div>


                          <div className="
                            posgm-field
                          ">

                            <label className="
                              posgm-label
                            ">
                              Stock
                            </label>


                            <input

                              className="
                                posgm-input
                              "

                              type="number"

                              value={
                                v.stock
                              }

                              onChange={
                                e =>
                                  updateVariant(
                                    idx,
                                    "stock",
                                    e.target.value
                                  )
                              }

                            />

                          </div>


                          <div className="
                            posgm-field
                          ">

                            <label className="
                              posgm-label
                            ">
                              Stock mínimo
                            </label>


                            <input

                              className="
                                posgm-input
                              "

                              type="number"

                              value={
                                v.stockMinimo
                              }

                              onChange={
                                e =>
                                  updateVariant(
                                    idx,
                                    "stockMinimo",
                                    e.target.value
                                  )
                              }

                            />

                          </div>


                          <div className="
                            posgm-field
                          ">

                            <label className="
                              posgm-label
                            ">
                              Stock ideal
                            </label>


                            <input

                              className="
                                posgm-input
                              "

                              type="number"

                              value={
                                v.stockIdeal
                              }

                              onChange={
                                e =>
                                  updateVariant(
                                    idx,
                                    "stockIdeal",
                                    e.target.value
                                  )
                              }

                            />

                          </div>

                        </div>


                        {/* =====================================
                            IMAGEN VARIANTE
                        ====================================== */}

                        <div
                          style={{
                            border:
                              "1px solid #ddd",

                            padding:
                              "15px",

                            borderRadius:
                              "10px"
                          }}
                        >

                          <h5>
                            Imagen del color
                          </h5>


                          <div className="
                            posgm-grid-2
                          ">

                            <div className="
                              posgm-field
                            ">

                              <label className="
                                posgm-label
                              ">
                                URL de imagen
                              </label>


                              <input

                                className="
                                  posgm-input
                                "

                                value={
                                  v.image?.url ||
                                  ""
                                }

                                placeholder="
                                  https://...
                                "

                                onChange={
                                  e =>
                                    updateVariantImageUrl(
                                      idx,
                                      e.target.value
                                    )
                                }

                              />

                            </div>


                            <div className="
                              posgm-field
                            ">

                              <label className="
                                posgm-label
                              ">
                                Subir imagen
                              </label>


                              <input

                                type="file"

                                accept="image/*"

                                capture="environment"

                                onChange={
                                  e =>
                                    handleVariantImageUpload(
                                      e,
                                      idx
                                    )
                                }

                              />

                            </div>

                          </div>


                          {/* PREVIEW */}

                          <div
                            style={{
                              marginTop:
                                "15px"
                            }}
                          >

                            {
                              variantImageFiles[idx]

                                ?

                                <img

                                  src={
                                    URL.createObjectURL(
                                      variantImageFiles[idx]
                                    )
                                  }

                                  alt={
                                    v.options?.color ||
                                    "Variante"
                                  }

                                  style={{
                                    width:
                                      "120px",

                                    height:
                                      "120px",

                                    objectFit:
                                      "cover",

                                    borderRadius:
                                      "10px",

                                    border:
                                      "1px solid #ddd"
                                  }}

                                />

                                :

                                v.image?.url

                                  ?

                                  <img

                                    src={
                                      v.image.url
                                    }

                                    alt={
                                      v.options?.color ||
                                      "Variante"
                                    }

                                    style={{
                                      width:
                                        "120px",

                                      height:
                                        "120px",

                                      objectFit:
                                        "cover",

                                      borderRadius:
                                        "10px",

                                      border:
                                        "1px solid #ddd"
                                    }}

                                  />

                                  :

                                  null
                            }

                          </div>

                        </div>


                        <div className="
                          posgm-row-tools
                        ">

                          {
                            form.variants.length > 1 && (

                              <button

                                type="button"

                                className="
                                  posgm-btn
                                  posgm-btn-ghost
                                "

                                onClick={() =>
                                  removeRow(
                                    "variants",
                                    idx
                                  )
                                }

                              >

                                Quitar variante

                              </button>

                            )
                          }

                        </div>

                      </div>

                    )
                  )
                }


                <button

                  type="button"

                  className="
                    posgm-btn
                    posgm-btn-ghost
                  "

                  onClick={() =>
                    addRow(

                      "variants",

                      {

                        sku: "",

                        options: {

                          color: ""

                        },

                        image: {

                          source:
                            "url",

                          url: "",

                          existing:
                            false

                        },

                        stock: 0,

                        stockMinimo: 0,

                        stockIdeal: 0

                      }

                    )
                  }

                >

                  + Agregar variante

                </button>

              </div>


              {/* =============================================
                  IMÁGENES GENERALES
              ============================================== */}

              <h4 className="posgm-sub">
                Imágenes generales
              </h4>


              <div className="
                posgm-repeat
              ">

                {
                  form.images.map(
                    (im, idx) => (

                      <div

                        key={idx}

                        className="
                          posgm-repeat-item
                          posgm-grid-2
                        "

                      >

                        <div className="
                          posgm-field
                        ">

                          <label className="
                            posgm-label
                          ">
                            URL
                          </label>


                          <input

                            className="
                              posgm-input
                            "

                            value={
                              im.url ||
                              ""
                            }

                            onChange={
                              e => {

                                const value =
                                  e.target.value;


                                setForm(
                                  prev => {

                                    const images =
                                      [
                                        ...prev.images
                                      ];


                                    images[idx] = {

                                      ...images[idx],

                                      source:
                                        "url",

                                      url:
                                        value,

                                      existing:
                                        false

                                    };


                                    return {

                                      ...prev,

                                      images

                                    };

                                  }
                                );

                              }
                            }

                            placeholder="
                              https://...
                            "

                          />

                        </div>


                        <div className="
                          posgm-field
                        ">

                          <label className="
                            posgm-label
                          ">
                            Alt
                          </label>


                          <input

                            className="
                              posgm-input
                            "

                            value={
                              im.alt ||
                              ""
                            }

                            onChange={
                              e => {

                                const value =
                                  e.target.value;


                                setForm(
                                  prev => {

                                    const images =
                                      [
                                        ...prev.images
                                      ];


                                    images[idx] = {

                                      ...images[idx],

                                      alt:
                                        value

                                    };


                                    return {

                                      ...prev,

                                      images

                                    };

                                  }
                                );

                              }
                            }

                          />

                        </div>


                        <div className="
                          posgm-field
                        ">

                          <label className="
                            posgm-label
                          ">
                            Subir foto
                          </label>


                          <input

                            type="file"

                            accept="image/*"

                            capture="environment"

                            onChange={
                              e =>
                                handleImageUpload(
                                  e,
                                  idx
                                )
                            }

                          />

                        </div>


                        {/* PREVIEW ARCHIVO NUEVO */}

                        {
                          imageFiles[idx]

                            ?

                            <div className="
                              posgm-field
                            ">

                              <img

                                src={
                                  URL.createObjectURL(
                                    imageFiles[idx]
                                  )
                                }

                                alt="Preview"

                                style={{
                                  width:
                                    "120px",

                                  height:
                                    "120px",

                                  objectFit:
                                    "cover",

                                  borderRadius:
                                    "8px"
                                }}

                              />

                            </div>

                            :

                            /* PREVIEW EXISTENTE */

                            im.url

                              ?

                              <div className="
                                posgm-field
                              ">

                                <img

                                  src={
                                    im.url
                                  }

                                  alt={
                                    im.alt ||
                                    "Imagen"
                                  }

                                  style={{
                                    width:
                                      "120px",

                                    height:
                                      "120px",

                                    objectFit:
                                      "cover",

                                    borderRadius:
                                      "8px"
                                  }}

                                />

                              </div>

                              :

                              null
                        }


                        <div className="
                          posgm-row-tools
                        ">

                          {
                            form.images.length > 1 && (

                              <button

                                type="button"

                                className="
                                  posgm-btn
                                  posgm-btn-ghost
                                "

                                onClick={() =>
                                  removeRow(
                                    "images",
                                    idx
                                  )
                                }

                              >

                                Quitar

                              </button>

                            )
                          }

                        </div>

                      </div>

                    )
                  )
                }


                <button

                  type="button"

                  className="
                    posgm-btn
                    posgm-btn-ghost
                  "

                  onClick={() =>
                    addRow(

                      "images",

                      {

                        source:
                          "url",

                        url: "",

                        alt: "",

                        existing:
                          false

                      }

                    )
                  }

                >

                  + Agregar imagen

                </button>

              </div>


              {/* =============================================
                  INVENTARIO
              ============================================== */}

              <h4 className="posgm-sub">
                Inventario
              </h4>


              <div className="
                posgm-repeat
              ">

                {
                  form.inventory.map(
                    (item, idx) => (

                      <div

                        key={idx}

                        className="
                          posgm-repeat-item
                          posgm-grid-2
                        "

                      >

                        <div className="
                          posgm-field
                        ">

                          <label className="
                            posgm-label
                          ">
                            Tienda
                          </label>


                          <input

                            className="
                              posgm-input
                            "

                            value={
                              item.store
                            }

                            onChange={
                              e => {

                                const value =
                                  e.target.value;


                                setForm(
                                  prev => {

                                    const inventory =
                                      [
                                        ...prev.inventory
                                      ];


                                    inventory[idx] = {

                                      ...inventory[idx],

                                      store:
                                        value

                                    };


                                    return {

                                      ...prev,

                                      inventory

                                    };

                                  }
                                );

                              }
                            }

                          />

                        </div>


                        <div className="
                          posgm-field
                        ">

                          <label className="
                            posgm-label
                          ">
                            Cantidad
                          </label>


                          <input

                            className="
                              posgm-input
                            "

                            type="number"

                            value={
                              item.qty
                            }

                            onChange={
                              e => {

                                const value =
                                  e.target.value;


                                setForm(
                                  prev => {

                                    const inventory =
                                      [
                                        ...prev.inventory
                                      ];


                                    inventory[idx] = {

                                      ...inventory[idx],

                                      qty:
                                        value

                                    };


                                    return {

                                      ...prev,

                                      inventory

                                    };

                                  }
                                );

                              }
                            }

                          />

                        </div>


                        <div className="
                          posgm-row-tools
                        ">

                          {
                            form.inventory.length > 1 && (

                              <button

                                type="button"

                                className="
                                  posgm-btn
                                  posgm-btn-ghost
                                "

                                onClick={() =>
                                  removeRow(
                                    "inventory",
                                    idx
                                  )
                                }

                              >

                                Quitar

                              </button>

                            )
                          }

                        </div>

                      </div>

                    )
                  )
                }


                <button

                  type="button"

                  className="
                    posgm-btn
                    posgm-btn-ghost
                  "

                  onClick={() =>
                    addRow(

                      "inventory",

                      {

                        store: "",

                        qty: ""

                      }

                    )
                  }

                >

                  + Agregar fila

                </button>

              </div>


              {/* =============================================
                  SEO Y ESTADO
              ============================================== */}

              <h4 className="posgm-sub">
                SEO & Estado
              </h4>


              <div className="
                posgm-grid-2
              ">

                <div className="
                  posgm-field
                ">

                  <label className="
                    posgm-label
                  ">
                    Meta Title
                  </label>


                  <input

                    className="
                      posgm-input
                    "

                    value={
                      form.seo.metaTitle
                    }

                    onChange={
                      e =>
                        setPath(
                          "seo.metaTitle",
                          e.target.value
                        )
                    }

                  />

                </div>


                <div className="
                  posgm-field
                ">

                  <label className="
                    posgm-label
                  ">
                    Meta Description
                  </label>


                  <input

                    className="
                      posgm-input
                    "

                    value={
                      form.seo.metaDesc
                    }

                    onChange={
                      e =>
                        setPath(
                          "seo.metaDesc",
                          e.target.value
                        )
                    }

                  />

                </div>

              </div>


              <div className="
                posgm-grid-2
              ">

                <div className="
                  posgm-field
                ">

                  <label className="
                    posgm-label
                  ">
                    Estado
                  </label>


                  <select

                    className="
                      posgm-select
                    "

                    value={
                      form.status
                    }

                    onChange={
                      e =>
                        setPath(
                          "status",
                          e.target.value
                        )
                    }

                  >

                    <option value="active">
                      active
                    </option>

                    <option value="draft">
                      draft
                    </option>

                    <option value="archived">
                      archived
                    </option>

                  </select>

                </div>


                <div className="
                  posgm-field
                  posgm-inline
                ">

                  <label className="
                    posgm-label
                  ">
                    Producto destacado
                  </label>


                  <label className="
                    posgm-switch
                  ">

                    <input

                      type="checkbox"

                      checked={
                        !!form.featured
                      }

                      onChange={
                        e =>
                          setPath(
                            "featured",
                            e.target.checked
                          )
                      }

                    />


                    <span className="
                      posgm-knob
                    " />

                  </label>


                  <span
                    style={{
                      marginLeft:
                        "10px"
                    }}
                  >

                    {
                      form.featured

                        ? "⭐ Destacado"

                        : "No destacado"
                    }

                  </span>

                </div>

              </div>


              {/* =============================================
                  IMPUESTOS
              ============================================== */}

              <div className="
                posgm-field
                posgm-inline
              ">

                <label className="
                  posgm-label
                ">
                  Impuestos incluidos
                </label>


                <label className="
                  posgm-switch
                ">

                  <input

                    type="checkbox"

                    checked={
                      !!form.pricing.taxIncluded
                    }

                    onChange={
                      e =>
                        setPath(
                          "pricing.taxIncluded",
                          e.target.checked
                        )
                    }

                  />


                  <span className="
                    posgm-knob
                  " />

                </label>

              </div>


              {/* =============================================
                  BOTONES
              ============================================== */}

              <div className="
                posgm-form-actions
              ">

                <button

                  type="button"

                  className="
                    posgm-btn
                    posgm-btn-ghost
                  "

                  onClick={
                    resetForm
                  }

                >

                  Limpiar

                </button>


                <button

                  type="submit"

                  className="
                    posgm-btn
                    posgm-btn-primary
                  "

                  disabled={
                    saving
                  }

                >

                  {
                    saving

                      ?

                      "Guardando…"

                      :

                      editingId

                        ?

                        "Guardar cambios"

                        :

                        "Crear producto"
                  }

                </button>

              </div>

            </form>

          </div>


          {/* =================================================
              EXCEL
          ================================================= */}

          <div className="componte1">

            <ImportExportExcel />

          </div>


          {/* =================================================
              ALERTAS
          ================================================= */}

          {
            alertas.length > 0 && (

              <>

                <div

                  className="
                    alerta-flotante
                  "

                  onClick={() =>
                    setModalOpen(
                      true
                    )
                  }

                  title="
                    Productos con stock bajo
                  "

                >

                  <img

                    src="
                      https://www.shutterstock.com/image-vector/out-stock-vector-sign-isolated-260nw-1960153762.jpg
                    "

                    alt="Alertas"

                    className="
                      alerta-icono
                    "

                  />


                  <span className="
                    alerta-contador
                  ">

                    {alertas.length}

                  </span>

                </div>


                {
                  modalOpen && (

                    <div

                      className="
                        modal-backdrop
                      "

                      onClick={() =>
                        setModalOpen(
                          false
                        )
                      }

                    >

                      <div

                        className="
                          modal-content
                        "

                        onClick={
                          e =>
                            e.stopPropagation()
                        }

                      >

                        <h3>
                          Productos con stock bajo
                        </h3>


                        <ul>

                          {
                            alertas.map(
                              (a, i) => (

                                <li
                                  key={i}
                                >

                                  {a.producto}

                                  {" ("}

                                  {a.variante}

                                  {") - Faltan "}

                                  {a.faltante}

                                  {" unidades"}

                                </li>

                              )
                            )
                          }

                        </ul>


                        <button

                          type="button"

                          className="
                            btn-whatsapp
                          "

                          onClick={() => {

                            const mensaje =
                              alertas

                                .map(
                                  a =>
                                    `(${a.faltante}) x ${a.producto} (${a.variante})`
                                )

                                .join(
                                  "\n"
                                );


                            window.open(

                              `https://wa.me/3516210828?text=${encodeURIComponent(
                                mensaje
                              )}`,

                              "_blank"

                            );

                          }}

                        >

                          Pedir todos por WhatsApp

                        </button>


                        <button

                          type="button"

                          className="
                            btn-cerrar
                          "

                          onClick={() =>
                            setModalOpen(
                              false
                            )
                          }

                        >

                          Cerrar

                        </button>

                      </div>

                    </div>

                  )
                }

              </>

            )
          }

        </div>

      </div>

    </div>

  );

}

