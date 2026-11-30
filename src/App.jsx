import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation
} from "react-router-dom";

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min";
import "./App.css";

// ==========================================
// COMPONENTES
// ==========================================

import Home from "./Componentes/HOME/Home.jsx";

import NavbarOffcanvas
  from "./Componentes/Navbar/Navbar.jsx";

import {
  CartProvider
} from "./Componentes/Contex/CartContex.jsx";

import Productos
  from "./Componentes/Productos/Productos.jsx";

import Login
  from "./Componentes/Login/Login.jsx";

import {
  CategoriesProvider
} from "./Componentes/Contex/CategoriesContext.jsx";

import DetalleProducto
  from "./Componentes/DetalleProducto/DetalleProducto.jsx";

import Carrito
  from "./Componentes/Carrito/Carrito.jsx";

import OrdenControl
  from "./Componentes/OrdenControl/OrdenControl.jsx";

import Footer
  from "./Componentes/Footer/Foteer.jsx";

import VentaPOSApp
  from "./Componentes/VentaPOSApp/VentaPOSApp.jsx";

import CrearProductos
  from "./Componentes/CrearProductos/CrearProductos.jsx";

import ProtectedRoute
  from "./Componentes/Auth/ProtectedRoute.jsx";

import Checkout
  from "./Componentes/Checkout/Checkout.jsx";

import PagoExitoso
  from "./Componentes/PagoExistoso/PagoExitoso.jsx";


// ==========================================
// CONTENIDO DE LA APP
// ==========================================

function AppContent() {

  const location = useLocation();

  // ========================================
  // POS
  // ========================================

  const isPOS =
    location.pathname.startsWith("/venta");


  // ========================================
  // PAGO
  // ========================================

  const isPaymentPage =
    location.pathname.startsWith("/pago");


  return (

    <>

      {/* ====================================
          NAVBAR
      ==================================== */}

      {!isPOS && !isPaymentPage && (
        <NavbarOffcanvas />
      )}


      {/* ====================================
          RUTAS
      ==================================== */}

      <Routes>

        {/* ==================================
            HOME
        ================================== */}

        <Route
          path="/"
          element={<Home />}
        />


        {/* ==================================
            LOGIN
        ================================== */}

        <Route
          path="/login"
          element={<Login />}
        />


        {/* ==================================
            CARRITO
        ================================== */}

        <Route
          path="/carrito"
          element={<Carrito />}
        />


        {/* ==================================
            PRODUCTOS
        ================================== */}

        <Route
          path="/productos"
          element={<Productos />}
        />


        {/* ==================================
            CREAR PRODUCTO
        ================================== */}

        <Route
          path="/crear-producto"
          element={

            <ProtectedRoute
              roles={[
                "admin",
                "owner",
                "vendedor"
              ]}
            >

              <CrearProductos />

            </ProtectedRoute>

          }
        />


        {/* ==================================
            CATEGORÍA
        ================================== */}

        <Route
          path="/:category"
          element={<Productos />}
        />


        {/* ==================================
            SUBCATEGORÍA
        ================================== */}

        <Route
          path="/:category/:subcategory"
          element={<Productos />}
        />


        {/* ==================================
            DETALLE PRODUCTO
        ================================== */}

        <Route
          path="/detalle/:id"
          element={<DetalleProducto />}
        />


        {/* ==================================
            POS
        ================================== */}

        <Route
          path="/venta/*"
          element={

            <ProtectedRoute
              roles={[
                "admin",
                "owner",
                "vendedor"
              ]}
            >

              <VentaPOSApp />

            </ProtectedRoute>

          }
        />


        {/* ==================================
            ORDEN CONTROL
        ================================== */}

        <Route
          path="/orden-control/:draftOrderId"
          element={<OrdenControl />}
        />


        {/* ==================================
            CHECKOUT
        ================================== */}

        <Route
          path="/checkout"
          element={<Checkout />}
        />


        {/* ==================================
            MERCADO PAGO - ÉXITO
        ================================== */}

        <Route
          path="/pago/exito"
          element={<PagoExitoso />}
        />


        {/* ==================================
            COMPATIBILIDAD
        ================================== */}

        {/*
          Dejamos también /pago/exitoso por
          compatibilidad con versiones anteriores.
        */}

        <Route
          path="/pago/exitoso"
          element={<PagoExitoso />}
        />


        {/* ==================================
            MERCADO PAGO - PENDIENTE
        ================================== */}

        <Route
          path="/pago/pendiente"
          element={

            <div
              style={{
                maxWidth: "700px",
                margin: "100px auto",
                padding: "40px",
                textAlign: "center"
              }}
            >

              <div
                style={{
                  fontSize: "70px",
                  marginBottom: "20px"
                }}
              >
                🟡
              </div>

              <h1>
                Pago pendiente
              </h1>

              <p>
                Estamos esperando la confirmación
                de Mercado Pago.
              </p>

            </div>

          }
        />


        {/* ==================================
            MERCADO PAGO - ERROR
        ================================== */}

        <Route
          path="/pago/error"
          element={

            <div
              style={{
                maxWidth: "700px",
                margin: "100px auto",
                padding: "40px",
                textAlign: "center"
              }}
            >

              <div
                style={{
                  fontSize: "70px",
                  marginBottom: "20px"
                }}
              >
                ❌
              </div>

              <h1>
                Pago rechazado
              </h1>

              <p>
                No se pudo completar el pago.
              </p>

            </div>

          }
        />


        {/* ==================================
            404
        ================================== */}

        <Route
          path="*"
          element={

            <h2
              style={{
                textAlign: "center",
                marginTop: "20px"
              }}
            >
              Página no encontrada
            </h2>

          }
        />

      </Routes>


      {/* ====================================
          FOOTER
      ==================================== */}

      {!isPOS && !isPaymentPage && (
        <Footer />
      )}

    </>

  );

}


// ==========================================
// APP
// ==========================================

function App() {

  return (

    <Router>

      <CartProvider>

        <CategoriesProvider>

          <AppContent />

        </CategoriesProvider>

      </CartProvider>

    </Router>

  );

}


export default App;