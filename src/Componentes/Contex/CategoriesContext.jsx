import React, { useState, useEffect, createContext, useContext } from "react";
import axios from "axios";

const CategoriesContext = createContext();
const CATEGORIES_API =
  "https://papayawhip-koala-105915.hostingersite.com/wp-json/wc/v3/products/categories";

export const CategoriesProvider = ({ children }) => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notification, setNotification] = useState(null);

  // 🔔 Mostrar notificaciones
  const showNotification = (message, type) => {
    setNotification({ message, type }); // type: 'success' o 'error'
    setTimeout(() => setNotification(null), 3000);
  };

  // ⚠️ Manejo de errores detallado
  const handleApiError = (error) => {
    if (error.response) {
      console.error("Error del servidor:", error.response.data);
      showNotification(`Error: ${error.response.data.message}`, "error");
    } else if (error.request) {
      console.error("No se recibió respuesta del servidor:", error.request);
      showNotification("No se recibió respuesta del servidor.", "error");
    } else {
      console.error("Error al configurar la solicitud:", error.message);
      showNotification("Error en la solicitud.", "error");
    }
  };

  // 🔄 Obtener todas las categorías de WooCommerce
  const fetchCategories = async () => {
    try {
      setLoading(true);
      let page = 1;
      const perPage = 50; // Máximo permitido por la API
      let allCategories = [];
      let hasMoreData = true;

      while (hasMoreData) {
        const response = await axios.get(
          CATEGORIES_API,
          {
            params: { page, per_page: perPage },
          }
        );

        allCategories = [...allCategories, ...response.data];

        if (response.data.length < perPage) {
          hasMoreData = false;
        } else {
          page++;
        }
      }

      setCategories(allCategories);
      setError(null);
    } catch (error) {
      setError("Error al cargar categorías.");
      handleApiError(error);
    } finally {
      setLoading(false);
    }
  };

  // ➕ Crear una nueva categoría
  const createCategory = async (categoryName) => {
    showNotification(
      "La creación de categorías debe hacerse desde el backend seguro.",
      "error"
    );
  };

  // ➕ Crear una subcategoría
  const createSubcategory = async (subcategoryName, parentId) => {
    showNotification(
      "La creación de subcategorías debe hacerse desde el backend seguro.",
      "error"
    );
  };

  // ❌ Eliminar una categoría
  const deleteCategory = async (categoryId) => {
    showNotification(
      "La eliminación de categorías debe hacerse desde el backend seguro.",
      "error"
    );
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  return (
    <CategoriesContext.Provider
      value={{
        categories,
        loading,
        error,
        notification,
        createCategory,
        createSubcategory,
        deleteCategory,
      }}
    >
      {children}
    </CategoriesContext.Provider>
  );
};

export const useCategories = () => useContext(CategoriesContext);
