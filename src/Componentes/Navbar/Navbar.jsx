import React, { useState, useEffect, useRef } from "react";
import {
  Navbar,
  Container,
  Nav,
  Offcanvas,
  Dropdown,
  InputGroup,
  Form,
  Button,
  Spinner,
  ButtonGroup,
} from "react-bootstrap";
import { LinkContainer } from "react-router-bootstrap";
import { useNavigate } from "react-router-dom";
import "./Navbar.css";
import CardWidgetComponente from "../CardWidget/CardWidgetComponente";

const API_SEARCH =
  "https://tokkenback2.onrender.com/api/products/search";

function normalizeProduct(p) {
  const id = p?._id ?? p?.id ?? p?.handle ?? "";
  const title = p?.title ?? "";

  let image = "";

  if (Array.isArray(p?.images) && p.images.length) {
    const first = p.images[0];

    if (typeof first === "string") {
      image = first;
    } else if (first?.url) {
      image = first.url;
    }
  }

  const price =
    p?.pricing?.sale ??
    p?.pricing?.list ??
    (p?.variants?.[0]?.price
      ? Number(p.variants[0].price)
      : undefined);

  return {
    id,
    title,
    image,
    price,
  };
}

function NavbarOffcanvas() {
  const [show, setShow] = useState(false);
  const [query, setQuery] = useState("");
  const [resultados, setResultados] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const abortRef = useRef(null);

  const handleClose = () => {
    setShow(false);
  };

  const handleShow = () => {
    setShow(true);
  };

  const handleLinkClick = () => {
    setQuery("");
    setResultados([]);
    setOpen(false);
    handleClose();
  };

  const handleResultClick = (id) => {
    handleLinkClick();
    navigate(`/detalle/${id}`);
  };

  useEffect(() => {
    if (query.trim().length < 2) {
      setResultados([]);
      setLoading(false);
      return;
    }

    if (abortRef.current) {
      abortRef.current.abort();
    }

    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError("");

    const timeout = setTimeout(async () => {
      try {
        const url =
          `${API_SEARCH}?query=${encodeURIComponent(
            query.trim()
          )}`;

        const res = await fetch(url, {
          signal: controller.signal,
        });

        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }

        const data = await res.json();

        const raw = Array.isArray(data)
          ? data
          : Array.isArray(data?.products)
            ? data.products
            : Array.isArray(data?.items)
              ? data.items
              : [];

        setResultados(
          raw
            .map(normalizeProduct)
            .filter((p) => p.id)
            .slice(0, 6)
        );
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Error al buscar:", err);
          setError(
            "No se pudieron cargar los productos."
          );
          setResultados([]);
        }
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [query]);

  return (
    <Navbar
      expand="lg"
      className="custom-navbar"
    >
      <Container
        fluid
        className="navbar-container px-3"
      >

        {/* LOGO */}
        <Navbar.Brand
          href="/"
          className="custom-brand"
        >
          <img
            src="/img/logo3.png"
            alt="Tokken"
            className="logo"
          />
        </Navbar.Brand>

        {/* BOTÓN MOBILE */}
        <Navbar.Toggle
          aria-controls="offcanvasNavbar"
          onClick={handleShow}
          className="navbar-toggle-custom"
        >
          <span></span>
          <span></span>
          <span></span>
        </Navbar.Toggle>

        {/* OFFCANVAS */}
        <Navbar.Offcanvas
          id="offcanvasNavbar"
          placement="end"
          show={show}
          onHide={handleClose}
          className="custom-offcanvas"
        >

          <Offcanvas.Header closeButton>
            <Offcanvas.Title>
              <span className="offcanvas-title">
                TOKKEN
              </span>
            </Offcanvas.Title>
          </Offcanvas.Header>

          <Offcanvas.Body>

            <Nav className="nav-contenido">

              {/* CATEGORÍAS */}
              <div className="categoriass">

                <DropdownMenu
                  title="Telefonia"
                  categories={[
                    "Fundas",
                    "Vidrios",
                    "Cargadores",
                    "Cables",
                    "Auriculares",
                    "Power Banks",
                    "Soportes",
                    "Adaptadores",
                    "Dispositivos moviles",
                  ]}
                  onClick={handleLinkClick}
                />

                <DropdownMenu
                  title="Gamer"
                  categories={[
                    "Auriculares Gamer",
                    "Joysticks",
                    "Periféricos",
                    "Accesorios Gamer"
                  ]}
                  onClick={handleLinkClick}
                />

                <DropdownMenu
                  title="Electronica"
                  categories={[
                    "Parlantes",
                    "Proyectores",
                    "Relojes",
                    "Micrófonos",
                    "Iluminación",
                    "Cámaras",
                    "Computación",
                    "Almacenamiento",
                    "Cables",
                  ]}
                  onClick={handleLinkClick}
                />

                <DropdownMenu
                  title="Accesorios"
                  categories={[
                    "Llavero",
                    "Juguetes Popit",
                    "Soportes",
                    "Selfie sticks",
                    "Pilas",
                    "Repuestos para wearables",
                    "Organizadores",
                    "Mates y botellas",
                  ]}
                  onClick={handleLinkClick}
                />
                <DropdownMenu
                  title="Jugueteria"
                  categories={[
                    "Juguetes",
                    "Juegos de mesa",
                    "Para dibujar y pintar",
                    "lego y bloques de construcción",
                    "Belleza y maquillaje",
                    "Accesorios para el cabello",
                    "Juegos electrónicos",

                  ]}
                  onClick={handleLinkClick}
                />
              </div>

              {/* BUSCADOR + CARRITO */}
              <div className="buscadorycarrito">

                <div className="buscador">

                  <Form
                    className="search-form"
                    role="search"
                    onSubmit={(e) =>
                      e.preventDefault()
                    }
                  >

                    <InputGroup>

                      <InputGroup.Text className="search-icon">
                        <i className="fas fa-search"></i>
                      </InputGroup.Text>

                      <Form.Control
                        type="search"
                        placeholder="Buscar productos..."
                        aria-label="Buscar"
                        value={query}
                        onChange={(e) =>
                          setQuery(e.target.value)
                        }
                        onFocus={() =>
                          setOpen(true)
                        }
                        onBlur={() =>
                          setTimeout(
                            () => setOpen(false),
                            180
                          )
                        }
                      />

                    </InputGroup>

                    {/* RESULTADOS */}
                    {open &&
                      query.trim().length >= 2 && (
                        <div className="resultados-lista-navbar">

                          {loading && (
                            <div className="search-loading">
                              <Spinner
                                animation="border"
                                size="sm"
                              />
                              <span>
                                Buscando...
                              </span>
                            </div>
                          )}

                          {!loading &&
                            resultados.length === 0 &&
                            !error && (
                              <div className="search-empty">
                                No se encontraron
                                productos.
                              </div>
                            )}

                          {resultados.map((p) => (

                            <div
                              key={p.id}
                              className="resultado-item-navbar"
                              onMouseDown={(e) => {
                                e.preventDefault();
                                handleResultClick(
                                  p.id
                                );
                              }}
                            >

                              <div className="resultado-img-container">

                                {p.image ? (
                                  <img
                                    src={p.image}
                                    alt={p.title}
                                    className="resultado-img-navbar"
                                  />
                                ) : (
                                  <div className="resultado-placeholder">
                                    <i className="fas fa-image"></i>
                                  </div>
                                )}

                              </div>

                              <div className="resultado-info-navbar">

                                <span className="resultado-title-navbar">
                                  {p.title}
                                </span>

                                <span className="resultado-precio-navbar">
                                  {p.price != null
                                    ? `$${Number(
                                      p.price
                                    ).toLocaleString(
                                      "es-AR"
                                    )}`
                                    : "Consultar"}
                                </span>

                              </div>

                              <i className="fas fa-chevron-right resultado-arrow"></i>

                            </div>

                          ))}

                        </div>
                      )}

                  </Form>

                  {error && (
                    <div className="search-error">
                      {error}
                    </div>
                  )}

                </div>

                {/* CARRITO */}
                <div className="carrito">
                  <CardWidgetComponente
                    onClick={handleLinkClick}
                  />
                </div>

              </div>

            </Nav>

          </Offcanvas.Body>
        </Navbar.Offcanvas>

      </Container>
    </Navbar>
  );
}


/* ================================
   DROPDOWN DE CATEGORÍAS
================================ */

function DropdownMenu({
  title,
  categories,
  onClick,
}) {
  const slug = title
    .toLowerCase()
    .replace(/\s+/g, "-");

  return (
    <div className="boton-categorias">

      <ButtonGroup className="split-btn-group">

        <LinkContainer
          to={`/${slug}`}
          onClick={onClick}
        >
          <Button className="split-dropdown-btn">
            <span>{title}</span>
          </Button>
        </LinkContainer>

        <Dropdown>

          <Dropdown.Toggle
            className="split-dropdown-toggle"
            id={`dropdown-${title}`}
          />

          <Dropdown.Menu>

            {categories.map(
              (category, index) => {

                const categorySlug =
                  category
                    .toLowerCase()
                    .replace(/\s+/g, "-")
                    .replace(
                      /[^\w-]/g,
                      ""
                    );

                return (
                  <LinkContainer
                    key={index}
                    to={`/${slug}/${categorySlug}`}
                    onClick={onClick}
                  >
                    <Dropdown.Item>
                      <i className="fas fa-angle-right"></i>
                      {category}
                    </Dropdown.Item>
                  </LinkContainer>
                );
              }
            )}

          </Dropdown.Menu>

        </Dropdown>

      </ButtonGroup>

    </div>
  );
}

export default NavbarOffcanvas;