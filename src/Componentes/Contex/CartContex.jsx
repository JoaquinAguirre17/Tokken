import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const CartContext = createContext();

const CART_STORAGE_KEY = "tokken_cart";

// =====================================================
// OBTENER ID DEL PRODUCTO
// =====================================================

const getProductId = (product) => {
  return String(
    product?._id ||
    product?.id ||
    ""
  );
};

// =====================================================
// OBTENER ID DE VARIANTE
// =====================================================

const getVariantId = (product) => {
  return String(
    product?.variantId ||
    product?.variant?._id ||
    product?.variant?.sku ||
    product?.variantSku ||
    ""
  );
};

// =====================================================
// OBTENER COLOR
// =====================================================

const getColor = (product) => {
  return (
    product?.color ||
    product?.variant?.color ||
    product?.variant?.options?.color ||
    ""
  );
};

// =====================================================
// COMPARAR PRODUCTOS
//
// IMPORTANTE:
// MISMO PRODUCTO + MISMA VARIANTE = MISMO ITEM
//
// MISMO PRODUCTO + DISTINTO COLOR = DISTINTO ITEM
// =====================================================

const sameProduct = (a, b) => {
  if (!a || !b) return false;

  const productIdA = getProductId(a);
  const productIdB = getProductId(b);

  const variantIdA = getVariantId(a);
  const variantIdB = getVariantId(b);

  return (
    productIdA === productIdB &&
    variantIdA === variantIdB
  );
};

// =====================================================
// OBTENER IMAGEN
// =====================================================

const getImage = (product) => {
  // Imagen directa
  if (
    typeof product?.image === "string" &&
    product.image
  ) {
    return product.image;
  }

  // Objeto image
  if (
    product?.image?.url
  ) {
    return product.image.url;
  }

  // Variante
  if (
    product?.variant?.image?.url
  ) {
    return product.variant.image.url;
  }

  // Variante image como string
  if (
    typeof product?.variant?.image === "string"
  ) {
    return product.variant.image;
  }

  // Array de imágenes
  if (
    Array.isArray(product?.images) &&
    product.images.length > 0
  ) {
    const first = product.images[0];

    if (typeof first === "string") {
      return first;
    }

    if (first?.url) {
      return first.url;
    }
  }

  return "";
};

// =====================================================
// NORMALIZAR PRODUCTO
// =====================================================

const normalizeProduct = (product) => {
  if (!product) return null;

  const id = getProductId(product);

  const title =
    product?.title ||
    product?.name ||
    "Producto";

  // ===================================================
  // VARIANTE SELECCIONADA
  // ===================================================

  const selectedVariant =
    product?.variant ||
    null;

  // ===================================================
  // IMAGEN
  // ===================================================

  const image =
    getImage(product);

  // ===================================================
  // PRECIO
  // ===================================================

  const price =
    product?.price ??
    selectedVariant?.price ??
    product?.pricing?.sale ??
    product?.pricing?.list ??
    0;

  // ===================================================
  // STOCK
  // ===================================================

  const stock =
    selectedVariant?.stock ??
    product?.stock ??
    product?.variants?.[0]?.stock ??
    0;

  // ===================================================
  // VARIANT ID
  // ===================================================

  const variantId =
    product?.variantId ||
    selectedVariant?._id ||
    selectedVariant?.sku ||
    product?.variantSku ||
    null;

  // ===================================================
  // VARIANT SKU
  // ===================================================

  const variantSku =
    product?.variantSku ||
    selectedVariant?.sku ||
    null;

  // ===================================================
  // COLOR
  // ===================================================

  const color =
    getColor(product);

  return {
    id,

    title,

    description:
      product?.description || "",

    image,

    price:
      Number(price) || 0,

    stock:
      Number(stock) || 0,

    brand:
      product?.brand || "",

    category:
      product?.category || "",

    sku:
      product?.sku || "",

    tags:
      Array.isArray(product?.tags)
        ? product.tags
        : [],

    // ================================================
    // VARIANTE
    // ================================================

    variant:
      selectedVariant,

    variantId,

    variantSku,

    color,

    // ================================================
    // MODIFICADORES
    // ================================================

    selectedModifiers:
      product?.selectedModifiers || {},

    // ================================================
    // PRODUCTO ORIGINAL
    // ================================================

    _raw:
      product,
  };
};

// =====================================================
// PROVIDER
// =====================================================

export const CartProvider = ({ children }) => {

  // ===================================================
  // CARRITO INICIAL
  // ===================================================

  const [cartItems, setCartItems] = useState(() => {

    try {

      const savedCart =
        localStorage.getItem(
          CART_STORAGE_KEY
        );

      if (!savedCart) {
        return [];
      }

      const parsedCart =
        JSON.parse(savedCart);

      return Array.isArray(parsedCart)
        ? parsedCart
        : [];

    } catch (error) {

      console.error(
        "❌ ERROR RECUPERANDO CARRITO:",
        error
      );

      localStorage.removeItem(
        CART_STORAGE_KEY
      );

      return [];
    }
  });

  // ===================================================
  // GUARDAR CARRITO
  // ===================================================

  useEffect(() => {

    try {

      localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify(cartItems)
      );

    } catch (error) {

      console.error(
        "❌ ERROR GUARDANDO CARRITO:",
        error
      );

    }

  }, [cartItems]);

  // ===================================================
  // AGREGAR PRODUCTO
  // ===================================================

  const addToCart = useCallback(
    (product, quantity = 1) => {

      const normalizedProduct =
        normalizeProduct(product);

      if (!normalizedProduct) {
        return;
      }

      if (!normalizedProduct.id) {

        console.error(
          "❌ No se puede agregar producto: falta ID",
          product
        );

        return;
      }

      if (
        normalizedProduct.stock <= 0
      ) {

        console.warn(
          "⚠️ Variante sin stock:",
          normalizedProduct.title,
          normalizedProduct.color
        );

        return;
      }

      const requestedQuantity =
        Number(quantity);

      if (
        !Number.isFinite(requestedQuantity) ||
        requestedQuantity <= 0
      ) {
        return;
      }

      setCartItems(
        (currentItems) => {

          const existingIndex =
            currentItems.findIndex(
              (item) =>
                sameProduct(
                  item,
                  normalizedProduct
                )
            );

          // =========================================
          // YA EXISTE MISMA VARIANTE
          // =========================================

          if (
            existingIndex !== -1
          ) {

            const updatedItems =
              [...currentItems];

            const existing =
              updatedItems[
                existingIndex
              ];

            const newQuantity =
              Number(
                existing.quantity || 0
              ) +
              requestedQuantity;

            const finalQuantity =
              existing.stock > 0
                ? Math.min(
                    newQuantity,
                    existing.stock
                  )
                : newQuantity;

            updatedItems[
              existingIndex
            ] = {

              ...existing,

              quantity:
                finalQuantity,

              // Actualizar datos por si cambiaron
              price:
                normalizedProduct.price,

              stock:
                normalizedProduct.stock,

              image:
                normalizedProduct.image,

              color:
                normalizedProduct.color,

              variant:
                normalizedProduct.variant,

              variantId:
                normalizedProduct.variantId,

              variantSku:
                normalizedProduct.variantSku,
            };

            return updatedItems;
          }

          // =========================================
          // NUEVA VARIANTE
          // =========================================

          const finalQuantity =
            normalizedProduct.stock > 0
              ? Math.min(
                  requestedQuantity,
                  normalizedProduct.stock
                )
              : requestedQuantity;

          return [
            ...currentItems,
            {
              ...normalizedProduct,
              quantity:
                finalQuantity,
            },
          ];
        }
      );
    },
    []
  );

  // ===================================================
  // AUMENTAR CANTIDAD
  // ===================================================

  const increaseQuantity = useCallback(
    (id, variantId = null) => {

      setCartItems(
        (currentItems) =>

          currentItems.map(
            (item) => {

              const sameId =
                String(item.id) ===
                String(id);

              const sameVariant =
                variantId === null ||
                String(
                  item.variantId || ""
                ) ===
                String(variantId);

              if (
                !sameId ||
                !sameVariant
              ) {
                return item;
              }

              const newQuantity =
                Number(
                  item.quantity || 0
                ) + 1;

              if (
                item.stock > 0 &&
                newQuantity >
                  item.stock
              ) {
                return item;
              }

              return {
                ...item,
                quantity:
                  newQuantity,
              };
            }
          )
      );
    },
    []
  );

  // ===================================================
  // DISMINUIR CANTIDAD
  // ===================================================

  const decreaseQuantity = useCallback(
    (id, variantId = null) => {

      setCartItems(
        (currentItems) =>

          currentItems
            .map(
              (item) => {

                const sameId =
                  String(item.id) ===
                  String(id);

                const sameVariant =
                  variantId === null ||
                  String(
                    item.variantId || ""
                  ) ===
                  String(variantId);

                if (
                  !sameId ||
                  !sameVariant
                ) {
                  return item;
                }

                return {
                  ...item,
                  quantity:
                    Number(
                      item.quantity || 0
                    ) - 1,
                };
              }
            )
            .filter(
              (item) =>
                Number(
                  item.quantity || 0
                ) > 0
            )
      );
    },
    []
  );

  // ===================================================
  // ELIMINAR
  // ===================================================

  const removeFromCart = useCallback(
    (id, variantId = null) => {

      setCartItems(
        (currentItems) =>

          currentItems.filter(
            (item) => {

              const sameId =
                String(item.id) ===
                String(id);

              const sameVariant =
                variantId === null ||
                String(
                  item.variantId || ""
                ) ===
                String(variantId);

              // Si coincide producto + variante
              // lo eliminamos
              return !(
                sameId &&
                sameVariant
              );
            }
          )
      );
    },
    []
  );

  // ===================================================
  // VACIAR CARRITO
  // ===================================================

  const clearCart = useCallback(() => {

    setCartItems([]);

    localStorage.removeItem(
      CART_STORAGE_KEY
    );

  }, []);

  // ===================================================
  // CAMBIAR CANTIDAD
  // ===================================================

  const updateQuantity = useCallback(
    (
      id,
      quantity,
      variantId = null
    ) => {

      const newQuantity =
        Number(quantity);

      if (
        !Number.isFinite(
          newQuantity
        ) ||
        newQuantity <= 0
      ) {

        removeFromCart(
          id,
          variantId
        );

        return;
      }

      setCartItems(
        (currentItems) =>

          currentItems.map(
            (item) => {

              const sameId =
                String(item.id) ===
                String(id);

              const sameVariant =
                variantId === null ||
                String(
                  item.variantId || ""
                ) ===
                String(variantId);

              if (
                !sameId ||
                !sameVariant
              ) {
                return item;
              }

              const finalQuantity =
                item.stock > 0
                  ? Math.min(
                      newQuantity,
                      item.stock
                    )
                  : newQuantity;

              return {
                ...item,
                quantity:
                  finalQuantity,
              };
            }
          )
      );
    },
    [removeFromCart]
  );

  // ===================================================
  // TOTAL ITEMS
  // ===================================================

  const totalItems = useMemo(() => {

    return cartItems.reduce(
      (total, item) =>
        total +
        Number(
          item.quantity || 0
        ),
      0
    );

  }, [cartItems]);

  // ===================================================
  // TOTAL
  // ===================================================

  const cartTotal = useMemo(() => {

    return cartItems.reduce(
      (total, item) => {

        return (
          total +
          Number(
            item.price || 0
          ) *
          Number(
            item.quantity || 0
          )
        );

      },
      0
    );

  }, [cartItems]);

  // ===================================================
  // CONTEXT VALUE
  // ===================================================

  const value = useMemo(
    () => ({

      cartItems,

      addToCart,

      addItem:
        addToCart,

      increaseQuantity,

      decreaseQuantity,

      updateQuantity,

      removeFromCart,

      clearCart,

      totalItems,

      cartTotal,

    }),
    [
      cartItems,
      addToCart,
      increaseQuantity,
      decreaseQuantity,
      updateQuantity,
      removeFromCart,
      clearCart,
      totalItems,
      cartTotal,
    ]
  );

  // ===================================================
  // PROVIDER
  // ===================================================

  return (
    <CartContext.Provider
      value={value}
    >
      {children}
    </CartContext.Provider>
  );
};

// =====================================================
// HOOK
// =====================================================

export const useCart = () => {

  const context =
    useContext(CartContext);

  if (!context) {

    throw new Error(
      "useCart debe utilizarse dentro de CartProvider"
    );
  }

  return context;
};

export default CartContext;