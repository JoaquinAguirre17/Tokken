import React from "react";
import { Link } from "react-router-dom";
import { useCart } from "../../Componentes/Contex/CartContex";
import "./CardWidgetComponente.css";

const CardWidgetComponente = () => {
  const { totalItems } = useCart();

  return (
    <Link
      to="/carrito"
      className="cart-widget"
      aria-label={`Carrito de compras. ${totalItems} productos`}
    >
      <div className="cart-icon-container">

        <i className="fas fa-shopping-cart"></i>

        {totalItems > 0 && (
          <span className="cart-counter">
            {totalItems > 99 ? "99+" : totalItems}
          </span>
        )}

      </div>
    </Link>
  );
};

export default CardWidgetComponente;