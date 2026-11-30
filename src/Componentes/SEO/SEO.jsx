import { useEffect } from "react";

const DEFAULT_DESCRIPTION =
  "Celulares, accesorios, electronica y productos gamer en Cordoba.";

function setMeta(selector, attribute, value) {
  let element = document.head.querySelector(selector);

  if (!element) {
    element = document.createElement("meta");
    document.head.appendChild(element);
  }

  element.setAttribute(attribute, value);
}

export default function SEO({
  title,
  description = DEFAULT_DESCRIPTION,
  image,
  type = "website",
  noindex = false,
  jsonLd,
}) {
  useEffect(() => {
    const pageTitle = title
      ? `${title} | TOKKEN CBA`
      : "TOKKEN CBA";
    const canonical =
      `${window.location.origin}${window.location.pathname}`;

    document.title = pageTitle;
    document.documentElement.lang = "es-AR";

    setMeta('meta[name="description"]', "name", "description");
    setMeta('meta[name="description"]', "content", description);

    setMeta('meta[name="robots"]', "name", "robots");
    setMeta(
      'meta[name="robots"]',
      "content",
      noindex ? "noindex, follow" : "index, follow"
    );

    setMeta('meta[property="og:type"]', "property", "og:type");
    setMeta('meta[property="og:type"]', "content", type);

    setMeta('meta[property="og:title"]', "property", "og:title");
    setMeta('meta[property="og:title"]', "content", pageTitle);

    setMeta(
      'meta[property="og:description"]',
      "property",
      "og:description"
    );
    setMeta(
      'meta[property="og:description"]',
      "content",
      description
    );

    setMeta('meta[property="og:url"]', "property", "og:url");
    setMeta('meta[property="og:url"]', "content", canonical);

    setMeta('meta[name="twitter:card"]', "name", "twitter:card");
    setMeta(
      'meta[name="twitter:card"]',
      "content",
      "summary_large_image"
    );

    setMeta(
      'meta[name="twitter:title"]',
      "name",
      "twitter:title"
    );
    setMeta(
      'meta[name="twitter:title"]',
      "content",
      pageTitle
    );

    setMeta(
      'meta[name="twitter:description"]',
      "name",
      "twitter:description"
    );
    setMeta(
      'meta[name="twitter:description"]',
      "content",
      description
    );

    if (image) {
      setMeta('meta[property="og:image"]', "property", "og:image");
      setMeta('meta[property="og:image"]', "content", image);
      setMeta(
        'meta[name="twitter:image"]',
        "name",
        "twitter:image"
      );
      setMeta(
        'meta[name="twitter:image"]',
        "content",
        image
      );
    }

    let canonicalElement =
      document.head.querySelector('link[rel="canonical"]');

    if (!canonicalElement) {
      canonicalElement = document.createElement("link");
      canonicalElement.setAttribute("rel", "canonical");
      document.head.appendChild(canonicalElement);
    }

    canonicalElement.setAttribute("href", canonical);

    let jsonLdElement =
      document.head.querySelector("#seo-jsonld");

    if (jsonLd) {
      if (!jsonLdElement) {
        jsonLdElement = document.createElement("script");
        jsonLdElement.id = "seo-jsonld";
        jsonLdElement.type = "application/ld+json";
        document.head.appendChild(jsonLdElement);
      }

      jsonLdElement.textContent = JSON.stringify(jsonLd);
    } else if (jsonLdElement) {
      jsonLdElement.remove();
    }
  }, [title, description, image, type, noindex, jsonLd]);

  return null;
}
