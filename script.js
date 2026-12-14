(() => {
  "use strict";

  const defaults = {
    WHATSAPP_NUMBER: "",
    WHATSAPP_DISPLAY: "+56 9 XXXX XXXX",
    BOOKING_URL: "",
    WORKING_DAYS: [1, 2, 3, 4, 5],
    BLOCKED_DATES: [],
    SERVICE_AREA: "Región Metropolitana",
  };

  const config = { ...defaults, ...(window.ARBORISTA_CONFIG || {}) };
  const monthNames = [
    "enero", "febrero", "marzo", "abril", "mayo", "junio",
    "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
  ];
  const weekdayNames = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

  const byId = (id) => document.getElementById(id);
  const formatISO = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };
  const stripTime = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const safeNumber = String(config.WHATSAPP_NUMBER || "").replace(/\D/g, "");
  const hasWhatsApp = safeNumber.length >= 8;

  let selectedDate = "";
  const today = stripTime(new Date());
  let visibleMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  const calendarDays = byId("calendar-days");
  const calendarMonth = byId("calendar-month");
  const previousMonth = byId("previous-month");
  const nextMonth = byId("next-month");
  const selectedDateLabel = byId("selected-date-label");
  const clearDateButton = byId("clear-date");
  const availabilityMessage = byId("availability-message");
  const toast = byId("toast");
  let toastTimer;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 4500);
  }

  function isSameMonth(first, second) {
    return first.getFullYear() === second.getFullYear() && first.getMonth() === second.getMonth();
  }

  function isAvailable(date) {
    const isoDate = formatISO(date);
    return date >= today && config.WORKING_DAYS.includes(date.getDay()) && !config.BLOCKED_DATES.includes(isoDate);
  }

  function formatSelectedDate(isoDate) {
    if (!isoDate) return "Aún no seleccionas una fecha";
    const [year, month, day] = isoDate.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return `${weekdayNames[date.getDay()]}, ${day} de ${monthNames[month - 1]} de ${year}`;
  }

  function updateSelectedDate() {
    selectedDateLabel.textContent = formatSelectedDate(selectedDate);
    clearDateButton.disabled = !selectedDate;
  }

  function setSelectedDate(isoDate) {
    selectedDate = isoDate;
    updateSelectedDate();
    renderCalendar();
    if (isoDate) {
      byId("cotiza").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function renderCalendar() {
    const year = visibleMonth.getFullYear();
    const month = visibleMonth.getMonth();
    calendarMonth.textContent = `${monthNames[month]} ${year}`;
    previousMonth.disabled = visibleMonth.getFullYear() === today.getFullYear() && visibleMonth.getMonth() === today.getMonth();
    calendarDays.innerHTML = "";

    // Calendar starts on Monday: JavaScript Sunday=0 becomes six blank cells.
    const firstDay = new Date(year, month, 1);
    const blankDays = (firstDay.getDay() + 6) % 7;
    for (let index = 0; index < blankDays; index += 1) {
      const empty = document.createElement("span");
      empty.className = "calendar-day empty";
      empty.setAttribute("aria-hidden", "true");
      calendarDays.append(empty);
    }

    const lastDate = new Date(year, month + 1, 0).getDate();
    for (let day = 1; day <= lastDate; day += 1) {
      const date = new Date(year, month, day);
      const isoDate = formatISO(date);
      const available = isAvailable(date);
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = String(day);
      button.className = `calendar-day ${available ? "available" : "unavailable"}${selectedDate === isoDate ? " selected" : ""}`;
      button.disabled = !available;
      button.setAttribute("aria-label", `${weekdayNames[date.getDay()]} ${day} de ${monthNames[month]}${available ? ", disponible" : ", no disponible"}`);
      if (available) button.addEventListener("click", () => setSelectedDate(isoDate));
      calendarDays.append(button);
    }
  }

  previousMonth.addEventListener("click", () => {
    visibleMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() - 1, 1);
    renderCalendar();
  });
  nextMonth.addEventListener("click", () => {
    visibleMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 1);
    renderCalendar();
  });
  clearDateButton.addEventListener("click", () => setSelectedDate(""));

  const bookingLink = byId("external-booking-link");
  if (String(config.BOOKING_URL || "").trim()) {
    bookingLink.href = config.BOOKING_URL.trim();
    bookingLink.classList.remove("is-hidden");
    availabilityMessage.textContent = "Puedes indicar una fecha tentativa o revisar la agenda del equipo.";
  } else {
    availabilityMessage.textContent = "Selecciona una fecha tentativa. La confirmación llega por WhatsApp, sin pago online en esta etapa.";
  }
  byId("service-area").textContent = config.SERVICE_AREA;
  byId("current-year").textContent = String(new Date().getFullYear());
  renderCalendar();
  updateSelectedDate();

  // Mobile navigation
  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = byId("nav-links");
  navToggle.addEventListener("click", () => {
    const opening = !navLinks.classList.contains("is-open");
    navLinks.classList.toggle("is-open", opening);
    navToggle.setAttribute("aria-expanded", String(opening));
  });
  navLinks.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
    navLinks.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  }));
  window.addEventListener("scroll", () => document.querySelector(".site-header").classList.toggle("is-scrolled", window.scrollY > 22), { passive: true });

  function openWhatsApp(message) {
    if (!hasWhatsApp) {
      showToast("Falta configurar el número laboral de WhatsApp en calendar-config.js.");
      return false;
    }
    window.open(`https://wa.me/${safeNumber}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
    return true;
  }

  document.querySelectorAll(".js-whatsapp").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const genericMessage = "Hola, quiero consultar por un servicio de arborismo en la Región Metropolitana.";
      if (openWhatsApp(genericMessage)) return;
      byId("cotiza").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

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
    const preferredDate = selectedDate ? formatSelectedDate(selectedDate) : "Sin fecha tentativa";
    return [
      "*Nueva solicitud de cotización — Arborismo*",
      "",
      `*Nombre:* ${data.name}`,
      `*Teléfono:* ${data.phone}`,
      `*Comuna (Región Metropolitana):* ${data.sector}`,
      `*Dirección:* ${data.address}`,
      `*Cantidad de árboles:* ${data.trees}`,
      `*Trabajo principal:* ${data.workType}`,
      "",
      "*Servicios complementarios*",
      `• Leña: ${data.firewood}`,
      `• Corte de pasto: ${data.lawn}`,
      `• Arreglo de palmeras: ${data.palms}`,
      "",
      `*Fecha tentativa:* ${preferredDate}`,
      "",
      "*Descripción del terreno y trabajo*",
      data.description,
      "",
      "*Fotos para evaluación*",
      "Para agilizar la cotización, adjuntaré en este chat fotos del árbol, su base, la copa, los accesos y el entorno si las tengo.",
      "",
      "Entiendo que esta solicitud está sujeta a evaluación y no confirma una reserva ni un precio definitivo.",
    ].join("\n");
  }

  const form = byId("quote-form");
  const formStatus = byId("form-status");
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
    const message = quoteMessage(data);
    if (openWhatsApp(message)) {
      formStatus.textContent = "Abrimos WhatsApp con tu solicitud ordenada. Envía el mensaje y adjunta 3 a 5 fotos para que el equipo evalúe mejor la faena.";
    } else {
      formStatus.textContent = "La solicitud está lista, pero falta configurar el número laboral de WhatsApp.";
      formStatus.classList.add("error");
    }
  });
})();
