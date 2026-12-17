"use strict";

const header = document.querySelector("[data-header]");
const hero = document.querySelector("[data-hero]");
const menu = document.querySelector("[data-menu]");
const menuButton = document.querySelector("[data-menu-button]");
const menuIcon = menuButton.querySelector("use");
const backTop = document.querySelector("[data-back-top]");
const assistantButton = document.querySelector("[data-open-assistant]");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const desktopStack = matchMedia("(min-width: 960px) and (prefers-reduced-motion: no-preference)");
const mobileMenu = matchMedia("(max-width: 720px)");

header.classList.add("is-enhanced");

function setMenu(open) {
  header.classList.toggle("menu-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  menuIcon.setAttribute("href", open ? "#i-close" : "#i-menu");
}

menuButton.addEventListener("click", () => {
  setMenu(menuButton.getAttribute("aria-expanded") !== "true");
});
menu.addEventListener("click", event => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && header.classList.contains("menu-open")) {
    setMenu(false);
    menuButton.focus();
  }
});
document.addEventListener("pointerdown", event => {
  if (!header.contains(event.target) && header.classList.contains("menu-open")) {
    setMenu(false);
  }
});
mobileMenu.addEventListener("change", () => setMenu(false));

const range = document.querySelector("[data-range]");
const categoryIndex = range.querySelector("[data-category-index]");
const chapters = Array.from(range.querySelectorAll("[data-category]"));
const cards = Array.from(range.querySelectorAll("[data-card]"));
const categoryLinks = Array.from(range.querySelectorAll("[data-category-link]"));
let activeCategory = -1;

const stackPositions = [
  { x: "0%", y: "0%", angle: "0deg", scale: "1", opacity: "1" },
  { x: "8%", y: "-6%", angle: "16deg", scale: ".87", opacity: "1" },
  { x: "-9%", y: "-3%", angle: "-24deg", scale: ".78", opacity: "1" },
  { x: "8%", y: "7%", angle: "33deg", scale: ".71", opacity: ".95" },
  { x: "-7%", y: "8%", angle: "-35deg", scale: ".65", opacity: ".9" },
];

function setActiveCategory(index) {
  if (index === activeCategory) return;
  activeCategory = index;
  categoryLinks.forEach((link, position) => {
    if (position === index) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
  const indexBounds = categoryIndex.getBoundingClientRect();
  const activeBounds = categoryLinks[index].getBoundingClientRect();
  if (activeBounds.left < indexBounds.left || activeBounds.right > indexBounds.right) {
    categoryIndex.scrollLeft += activeBounds.left + activeBounds.width / 2 -
      (indexBounds.left + indexBounds.width / 2);
  }
  cards.forEach((card, position) => {
    const rank = (position - index + cards.length) % cards.length;
    const placement = stackPositions[rank];
    for (const [property, value] of Object.entries(placement)) {
      card.style.setProperty(`--${property}`, value);
    }
    card.style.setProperty("--depth", String(cards.length - rank));
  });
}

let updatePending = false;
function updateScroll() {
  updatePending = false;
  const headerBottom = header.offsetHeight;
  const heroBottom = hero.getBoundingClientRect().bottom;
  const indexHeight = categoryIndex.offsetHeight;
  if (!reducedMotion.matches) {
    assistantButton.style.setProperty("--assistant-turn", `${Math.max(0, window.scrollY) * .22}deg`);
  }
  header.classList.toggle("is-solid", heroBottom <= headerBottom + 24);
  backTop.hidden = heroBottom > innerHeight / 3;
  const readingLine = headerBottom + indexHeight + Math.min(120, innerHeight * .18);
  let index = 0;
  chapters.forEach((chapter, position) => {
    if (chapter.getBoundingClientRect().top <= readingLine) index = position;
  });
  setActiveCategory(index);
}

function scheduleUpdate() {
  if (updatePending) return;
  updatePending = true;
  requestAnimationFrame(updateScroll);
}

function setRangeMode() {
  range.classList.toggle("is-enhanced", desktopStack.matches);
  scheduleUpdate();
}

setActiveCategory(0);
setRangeMode();
updateScroll();
window.addEventListener("scroll", scheduleUpdate, { passive: true });
window.addEventListener("resize", scheduleUpdate);
desktopStack.addEventListener("change", setRangeMode);
reducedMotion.addEventListener("change", scheduleUpdate);

if ("ResizeObserver" in window) {
  const indexObserver = new ResizeObserver(() => {
    range.style.setProperty("--range-index-height", `${categoryIndex.offsetHeight}px`);
    scheduleUpdate();
  });
  indexObserver.observe(categoryIndex);
}

if ("IntersectionObserver" in window) {
  const revealed = new WeakSet();
  const chapterObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting || desktopStack.matches || reducedMotion.matches) return;
      revealed.add(entry.target);
      chapterObserver.unobserve(entry.target);
      entry.target.classList.add("is-entering");
    });
  }, { threshold: .22 });

  function observeChapters() {
    chapterObserver.disconnect();
    if (desktopStack.matches || reducedMotion.matches) return;
    chapters.forEach((chapter, position) => {
      if (revealed.has(chapter)) return;
      if (position % 2 !== 0) {
        chapter.style.setProperty("--reveal-from", "12px");
        chapter.style.setProperty("--reveal-angle", "1.2deg");
      }
      chapterObserver.observe(chapter);
    });
  }

  desktopStack.addEventListener("change", observeChapters);
  reducedMotion.addEventListener("change", observeChapters);
  observeChapters();
}

const assistant = document.querySelector("#asistente");
const assistantBody = document.querySelector("[data-assistant-body]");
const invitation = document.querySelector("#invitacion");
const invitationButton = document.querySelector("[data-community]");
const whatsapp = "https://wa.me/34678076212";
const communityMessage = "Hola, me gustaría recibir el enlace de la comunidad de Magatzem Adrover.";
const directions = "https://www.google.com/maps/dir/?api=1&destination=39.4011021%2C3.2040811";
const visitAddress = "Carrer de Cala Llonga, 4, 07669 Calonge, Santanyí.";

function whatsappLink(message) {
  return `${whatsapp}?text=${encodeURIComponent(message)}`;
}

const categoryNames = categoryLinks.map(link => ({
  id: link.dataset.categoryLink,
  label: link.textContent.trim(),
  message: chapters.find(chapter => chapter.id === link.dataset.categoryLink)
    .querySelector("[data-category-contact]").getAttribute("href"),
}));

const assistantViews = {
  start: {
    prompt: "¿Qué necesitas?",
    options: [
      { label: "Encontrar un producto", next: "products" },
      { label: "Preparar una visita", next: "visit" },
      { label: "Consultar el horario", next: "hours" },
      { label: "Comunidad de WhatsApp", next: "community" },
    ],
  },
  products: {
    prompt: "¿En qué sección quieres buscar?",
    options: [
      ...categoryNames.map(category => ({ label: category.label, next: category.id })),
      { label: "Consultar otra cosa por WhatsApp", link: whatsappLink("Hola, estoy buscando un producto. ¿Me podéis ayudar?") },
    ],
  },
  visit: {
    prompt: "Estamos en Calonge. ¿Qué te resulta más útil?",
    detail: visitAddress,
    options: [
      { label: "Abrir indicaciones", link: directions },
      { label: "Consultar el horario", next: "hours" },
      { label: "Llamar a la tienda", link: "tel:+34971167125" },
    ],
  },
  hours: {
    prompt: "Horario del almacén",
    detail: "De lunes a viernes, 08:00–13:00 y 15:30–18:30. Sábado, 08:00–13:00. Domingo, cerrado.",
    options: [
      { label: "Ver ubicación", next: "visit" },
      { label: "Consultar un festivo", link: whatsappLink("Hola, ¿me podéis confirmar el horario en festivo?") },
    ],
  },
  community: {
    prompt: "Comunidad de WhatsApp",
    detail: "Compartiremos novedades y avisos del almacén. Puedes pedirnos el enlace de invitación por WhatsApp.",
    options: [
      { label: "Pedir el enlace de la comunidad", link: whatsappLink(communityMessage) },
      { label: "Ver la sección de la comunidad", link: "#comunidad" },
    ],
  },
};

for (const category of categoryNames) {
  assistantViews[category.id] = {
    prompt: category.label,
    detail: chapters.find(chapter => chapter.id === category.id).querySelector(".chapter-copy p").textContent,
    options: [
      { label: "Ver esta sección", link: `#${category.id}` },
      { label: "Preguntar por WhatsApp", link: category.message },
    ],
  };
}

function addArrow(element, external) {
  const namespace = "http://www.w3.org/2000/svg";
  const icon = document.createElementNS(namespace, "svg");
  const use = document.createElementNS(namespace, "use");
  icon.setAttribute("class", "icon");
  icon.setAttribute("aria-hidden", "true");
  use.setAttribute("href", external ? "#i-out" : "#i-right");
  icon.append(use);
  element.append(icon);
}

function renderAssistant(step, history = []) {
  const view = assistantViews[step];
  const prompt = document.createElement("p");
  prompt.textContent = view.prompt;
  prompt.tabIndex = -1;
  const choices = document.createElement("div");
  choices.className = "assistant-actions";
  assistantBody.replaceChildren(prompt);

  if (view.detail) {
    const detail = document.createElement("p");
    detail.textContent = view.detail;
    assistantBody.append(detail);
  }

  for (const option of view.options) {
    const control = document.createElement(option.link ? "a" : "button");
    const external = option.link?.startsWith("https:");
    control.textContent = option.label;
    addArrow(control, external);
    if (option.link) {
      control.href = option.link;
      if (external) {
        control.target = "_blank";
        control.rel = "noopener";
      }
      if (option.link.startsWith("#")) {
        control.addEventListener("click", () => assistant.close());
      }
    } else {
      control.type = "button";
      control.addEventListener("click", () => renderAssistant(option.next, [...history, step]));
    }
    choices.append(control);
  }
  assistantBody.append(choices);

  if (history.length) {
    const back = document.createElement("button");
    back.className = "assistant-back";
    back.type = "button";
    back.textContent = "Volver";
    back.addEventListener("click", () => renderAssistant(history.at(-1), history.slice(0, -1)));
    assistantBody.append(back);
  }
  if (assistant.open) prompt.focus({ preventScroll: true });
}

if (typeof assistant.showModal === "function") {
  assistantButton.hidden = false;
  assistantButton.addEventListener("click", () => {
    renderAssistant("start");
    assistant.showModal();
    assistantBody.querySelector("p").focus({ preventScroll: true });
  });
  invitationButton.addEventListener("click", event => {
    event.preventDefault();
    invitation.showModal();
  });
  for (const dialog of [assistant, invitation]) {
    dialog.addEventListener("click", event => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    });
  }
}
