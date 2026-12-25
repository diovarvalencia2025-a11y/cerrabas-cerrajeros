(() => {
  const header = document.getElementById("siteHeader");
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");

  const onScroll = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 36);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  menuToggle.addEventListener("click", () => {
    const open = mobileDrawer.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  });

  // Navegación por pestañas (igual que la estructura original de Cerrabas)
  const TABS = ["inicio", "sobre", "servicios", "productos", "galeria", "contacto"];
  const navTabs = document.querySelectorAll(".nav-tab");
  const drawerTabs = document.querySelectorAll(".drawer-tab");
  const panels = document.querySelectorAll(".tab-panel");

  const setTab = (tabId, pushHash = true) => {
    const target = TABS.includes(tabId) ? tabId : "inicio";

    navTabs.forEach((btn) => {
      const active = btn.dataset.tab === target;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    drawerTabs.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.tabLink === target);
    });

    panels.forEach((panel) => {
      panel.classList.toggle("is-active", panel.dataset.panel === target);
    });

    mobileDrawer.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menú");

    if (pushHash) {
      try {
        window.location.hash = target;
      } catch (_) {
        // Fallback silencioso en file://
      }
    }

    window.scrollTo({ top: 0, behavior: "auto" });
  };

  navTabs.forEach((btn) => {
    btn.addEventListener("click", () => setTab(btn.dataset.tab));
  });

  document.querySelectorAll("[data-tab-link]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      setTab(el.dataset.tabLink);
    });
  });

  const initialHash = window.location.hash.replace("#", "").toLowerCase();
  if (TABS.includes(initialHash)) {
    setTab(initialHash, false);
  }

  window.addEventListener("hashchange", () => {
    const nextHash = window.location.hash.replace("#", "").toLowerCase();
    if (TABS.includes(nextHash)) {
      setTab(nextHash, false);
    }
  });

  // Filtros de productos
  const filterButtons = document.querySelectorAll(".filter-pill");
  const productItems = document.querySelectorAll(".product-item");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.filter;
      filterButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
      productItems.forEach((item) => {
        const show = target === "todos" || item.dataset.category === target;
        item.classList.toggle("is-hidden", !show);
      });
    });
  });

  // Validación del formulario con errores por campo
  const form = document.getElementById("contactForm");
  const statusEl = document.getElementById("formStatus");

  const setFieldError = (id, message) => {
    const err = document.getElementById(`err-${id}`);
    if (err) err.textContent = message;
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const nombre = document.getElementById("nombre").value.trim();
    const telefono = document.getElementById("telefono").value.trim();
    const servicio = document.getElementById("servicio").value;
    const mensaje = document.getElementById("mensaje").value.trim();
    const privacidad = document.getElementById("privacidad").checked;

    setFieldError("nombre", "");
    setFieldError("telefono", "");
    setFieldError("mensaje", "");
    setFieldError("privacidad", "");
    statusEl.hidden = true;

    let valid = true;
    if (!nombre) {
      setFieldError("nombre", "Indica tu nombre.");
      valid = false;
    }
    if (!telefono) {
      setFieldError("telefono", "Indica un teléfono de contacto.");
      valid = false;
    }
    if (!mensaje) {
      setFieldError("mensaje", "Describe brevemente qué necesitas.");
      valid = false;
    }
    if (!privacidad) {
      setFieldError("privacidad", "Acepta la Política de privacidad para continuar.");
      valid = false;
    }

    if (!valid) return;

    const subject = encodeURIComponent(`Consulta web: ${servicio}`);
    const body = encodeURIComponent(
      `Nombre: ${nombre}\nTeléfono: ${telefono}\nServicio: ${servicio}\n\n${mensaje}`
    );

    statusEl.hidden = false;
    statusEl.innerHTML = `Solicitud lista para enviar. <a href="mailto:cerrajeria@cerrabas.com?subject=${subject}&body=${body}" style="text-decoration:underline;font-weight:600;">Abrir en tu correo</a> o llama al <a href="tel:+34944492793" style="text-decoration:underline;font-weight:600;">944 492 793</a>.`;
  });

  // Modal legal
  const LEGAL = {
    aviso: {
      title: "Aviso legal",
      html: `
        <p><strong>Titular:</strong> Cerrabas Cerrajeros</p>
        <p><strong>Dirección:</strong> Nagusia 34 (Frente al Ambulatorio), 48970 Basauri, Bizkaia</p>
        <p><strong>Teléfono:</strong> 944 492 793 · <strong>Correo:</strong> cerrajeria@cerrabas.com</p>
        <p>Los datos fiscales definitivos (razón social y NIF/CIF) se añadirán al publicar en el dominio oficial del cliente.</p>
      `
    },
    privacidad: {
      title: "Política de privacidad",
      html: `
        <p>Los datos facilitados mediante el formulario o correo electrónico se utilizan exclusivamente para responder a tu consulta o presupuesto conforme al RGPD y la LOPDGDD.</p>
        <p>Puedes ejercer tus derechos de acceso, rectificación o supresión escribiendo a cerrajeria@cerrabas.com.</p>
      `
    },
    cookies: {
      title: "Política de cookies",
      html: `
        <p>Este sitio utiliza únicamente recursos técnicos necesarios para su funcionamiento y la carga del mapa de ubicación en la sección de Contacto.</p>
      `
    }
  };

  const modal = document.getElementById("legalModal");
  const modalTitle = document.getElementById("legalModalTitle");
  const modalBody = document.getElementById("legalModalBody");
  const modalClose = document.getElementById("legalModalClose");

  const closeModal = () => {
    modal.hidden = true;
    modal.setAttribute("aria-hidden", "true");
  };

  document.querySelectorAll("[data-legal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const entry = LEGAL[btn.dataset.legal] || LEGAL.aviso;
      modalTitle.textContent = entry.title;
      modalBody.innerHTML = entry.html;
      modal.hidden = false;
      modal.setAttribute("aria-hidden", "false");
    });
  });

  modalClose.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });

  // Control de reproducción del vídeo de fondo del Hero
  const heroVideo = document.getElementById("heroVideo");
  const heroVideoToggle = document.getElementById("heroVideoToggle");

  if (heroVideo && heroVideoToggle) {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      heroVideo.pause();
      heroVideoToggle.textContent = "Reproducir vídeo";
      heroVideoToggle.setAttribute("aria-label", "Reproducir vídeo de fondo");
      heroVideoToggle.setAttribute("aria-pressed", "true");
    }

    heroVideoToggle.addEventListener("click", () => {
      if (heroVideo.paused) {
        heroVideo.play().catch(() => {});
        heroVideoToggle.textContent = "Pausar vídeo";
        heroVideoToggle.setAttribute("aria-label", "Pausar vídeo de fondo");
        heroVideoToggle.setAttribute("aria-pressed", "false");
      } else {
        heroVideo.pause();
        heroVideoToggle.textContent = "Reproducir vídeo";
        heroVideoToggle.setAttribute("aria-label", "Reproducir vídeo de fondo");
        heroVideoToggle.setAttribute("aria-pressed", "true");
      }
    });
  }

  const yearEl = document.getElementById("currentYear");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
