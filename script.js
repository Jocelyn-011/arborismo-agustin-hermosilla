(() => {
  "use strict";

  const defaults = {
    WHATSAPP_NUMBER: "",
    WHATSAPP_DISPLAY: "+56 9 XXXX XXXX",
    SERVICE_AREA: "Región Metropolitana y otras regiones sujetas a evaluación",
  };

  const config = { ...defaults, ...(window.ARBORISTA_CONFIG || {}) };
  const byId = (id) => document.getElementById(id);
  const safeNumber = String(config.WHATSAPP_NUMBER || "").replace(/\D/g, "");
  const hasWhatsApp = safeNumber.length >= 8;
  const toast = byId("toast");
  let toastTimer;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 4500);
  }

  function openWhatsApp(message) {
    if (!hasWhatsApp) {
      showToast("Falta configurar el número laboral de WhatsApp en site-config.js.");
      return false;
    }
    window.open(`https://wa.me/${safeNumber}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
    return true;
  }

  const serviceArea = byId("service-area");
  if (serviceArea) serviceArea.textContent = config.SERVICE_AREA;
  const currentYear = byId("current-year");
  if (currentYear) currentYear.textContent = String(new Date().getFullYear());

  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = byId("nav-links");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const opening = !navLinks.classList.contains("is-open");
      navLinks.classList.toggle("is-open", opening);
      navToggle.setAttribute("aria-expanded", String(opening));
    });
    navLinks.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
      navLinks.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    }));
  }

  window.addEventListener("scroll", () => {
    document.querySelector(".site-header").classList.toggle("is-scrolled", window.scrollY > 22);
  }, { passive: true });

  document.querySelectorAll(".js-whatsapp").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const genericMessage = "Hola, quiero consultar por un servicio de arborismo.";
      if (openWhatsApp(genericMessage)) return;
      byId("cotiza").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  const galleryDialog = byId("work-gallery-dialog");
  const galleryThumbs = Array.from(document.querySelectorAll(".hero-gallery-thumb"));
  if (galleryDialog && galleryThumbs.length) {
    const galleryImage = byId("gallery-image");
    const galleryCaption = byId("gallery-caption");
    const galleryCount = byId("gallery-count");
    const previousButton = galleryDialog.querySelector("[data-gallery-prev]");
    const nextButton = galleryDialog.querySelector("[data-gallery-next]");
    const closeButton = galleryDialog.querySelector("[data-gallery-close]");
    let galleryIndex = 0;
    let galleryOpener = null;
    let touchStartX = null;

    function updateGallery(index) {
      galleryIndex = (index + galleryThumbs.length) % galleryThumbs.length;
      const thumb = galleryThumbs[galleryIndex];
      const image = thumb.querySelector("img");
      galleryImage.src = image.currentSrc || image.src;
      galleryImage.alt = thumb.dataset.alt || "";
      galleryCaption.textContent = thumb.dataset.caption || "";
      galleryCount.textContent = `Imagen ${galleryIndex + 1} de ${galleryThumbs.length}`;
    }

    function openGallery(index, opener) {
      galleryOpener = opener;
      updateGallery(index);
      if (!galleryDialog.open) galleryDialog.showModal();
      closeButton.focus();
    }

    function changeGallery(direction) {
      updateGallery(galleryIndex + direction);
    }

    galleryThumbs.forEach((thumb, index) => {
      thumb.addEventListener("click", () => openGallery(index, thumb));
    });
    previousButton.addEventListener("click", () => changeGallery(-1));
    nextButton.addEventListener("click", () => changeGallery(1));
    closeButton.addEventListener("click", () => galleryDialog.close());

    galleryDialog.addEventListener("click", (event) => {
      if (event.target === galleryDialog) galleryDialog.close();
    });
    galleryDialog.addEventListener("close", () => {
      galleryImage.removeAttribute("src");
      if (galleryOpener) galleryOpener.focus();
    });
    document.addEventListener("keydown", (event) => {
      if (!galleryDialog.open) return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        changeGallery(-1);
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        changeGallery(1);
      }
    });
    galleryDialog.addEventListener("touchstart", (event) => {
      touchStartX = event.changedTouches[0].clientX;
    }, { passive: true });
    galleryDialog.addEventListener("touchend", (event) => {
      if (touchStartX === null) return;
      const distance = event.changedTouches[0].clientX - touchStartX;
      touchStartX = null;
      if (Math.abs(distance) < 45) return;
      changeGallery(distance < 0 ? 1 : -1);
    }, { passive: true });
  }

  function validateForm(form) {
    let firstInvalid = null;
    form.querySelectorAll("[required]").forEach((field) => {
      const valid = field.type === "checkbox" ? field.checked : field.value.trim() !== "";
      field.setAttribute("aria-invalid", String(!valid));
      if (!valid && !firstInvalid) firstInvalid = field;
    });
    if (firstInvalid) firstInvalid.focus();
    return !firstInvalid;
  }

  function quoteMessage(data) {
    return [
      "*Nueva solicitud de cotización — Arborismo*",
      "",
      `*Nombre:* ${data.name}`,
      `*Teléfono:* ${data.phone}`,
      `*Comuna y región:* ${data.sector}`,
      `*Dirección:* ${data.address}`,
      `*Trabajo principal:* ${data.workType}`,
      `*Cantidad de árboles involucrados:* ${data.trees}`,
      "",
      "*Servicios complementarios*",
      `• Manejo de residuos: ${data.waste}`,
      `• Corte de pasto adicional: ${data.lawn}`,
      "",
      "*Descripción del terreno y trabajo*",
      data.description,
      "",
      "*Fotos para evaluación*",
      "Para agilizar la cotización, adjuntaré en este chat fotos del árbol, su base, la copa, los accesos y el entorno si las tengo.",
      "",
      "Entiendo que esta solicitud está sujeta a evaluación y no confirma una cotización ni una fecha de trabajo.",
    ].join("\n");
  }

  const form = byId("quote-form");
  const formStatus = byId("form-status");
  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      formStatus.textContent = "";
      formStatus.classList.remove("error");
      if (!validateForm(form)) {
        formStatus.textContent = "Revisa los campos obligatorios marcados antes de continuar.";
        formStatus.classList.add("error");
        return;
      }
      const data = Object.fromEntries(new FormData(form).entries());
      if (openWhatsApp(quoteMessage(data))) {
        formStatus.textContent = "Abrimos WhatsApp con tu solicitud ordenada. Envía el mensaje y adjunta 3 a 5 fotos para que el equipo evalúe mejor la faena.";
      } else {
        formStatus.textContent = "La solicitud está lista, pero falta configurar el número laboral de WhatsApp.";
        formStatus.classList.add("error");
      }
    });
  }
})();
