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

  const heroCarousel = document.querySelector("[data-hero-carousel]");
  const heroSlides = Array.from(document.querySelectorAll("[data-hero-slide]"));
  if (heroCarousel && heroSlides.length) {
    const heroStatus = byId("hero-carousel-status");
    const previousHeroButton = document.querySelector("[data-hero-previous]");
    const nextHeroButton = document.querySelector("[data-hero-next]");
    const heroDots = Array.from(document.querySelectorAll("[data-hero-to]"));
    let heroIndex = 0;
    let heroTouchStartX = null;

    function updateHeroSlide(index) {
      heroIndex = (index + heroSlides.length) % heroSlides.length;
      heroSlides.forEach((slide, slideIndex) => {
        const active = slideIndex === heroIndex;
        slide.classList.toggle("is-active", active);
        slide.setAttribute("aria-hidden", String(!active));
      });
      heroDots.forEach((dot, dotIndex) => {
        const active = dotIndex === heroIndex;
        dot.classList.toggle("is-active", active);
        if (active) dot.setAttribute("aria-current", "true");
        else dot.removeAttribute("aria-current");
      });
      if (heroStatus) {
        heroStatus.textContent = `Faena ${heroIndex + 1} de ${heroSlides.length} · ${heroSlides[heroIndex].dataset.heroTitle}`;
      }
    }

    function changeHeroSlide(direction) {
      updateHeroSlide(heroIndex + direction);
    }

    previousHeroButton.addEventListener("click", () => changeHeroSlide(-1));
    nextHeroButton.addEventListener("click", () => changeHeroSlide(1));
    heroDots.forEach((dot) => {
      dot.addEventListener("click", () => updateHeroSlide(Number(dot.dataset.heroTo)));
    });
    heroCarousel.addEventListener("touchstart", (event) => {
      heroTouchStartX = event.changedTouches[0].clientX;
    }, { passive: true });
    heroCarousel.addEventListener("touchend", (event) => {
      if (heroTouchStartX === null) return;
      const distance = event.changedTouches[0].clientX - heroTouchStartX;
      heroTouchStartX = null;
      if (Math.abs(distance) < 45) return;
      changeHeroSlide(distance < 0 ? 1 : -1);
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
