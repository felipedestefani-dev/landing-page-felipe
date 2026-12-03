// Preencha com seus dados reais. Deixe vazio o que ainda não tiver.
const site = {
  email: "",
  whatsapp: "5519989599014",
  instagram: "linhaacriativadigital",
  linkedin: "",
};

const header = document.querySelector(".header");
const toggle = document.querySelector(".menu-toggle");
const menu = document.querySelector("#menu");
const menuLabel = toggle.querySelector(".sr-only");
const directList = document.querySelector("#direct-list");

function setMenu(open) {
  document.body.classList.toggle("nav-open", open);
  toggle.setAttribute("aria-expanded", String(open));
  menuLabel.textContent = open ? "Fechar menu" : "Abrir menu";
  if (open) header.classList.remove("is-away");
}

toggle.addEventListener("click", () => {
  setMenu(!document.body.classList.contains("nav-open"));
});

menu.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link) return;
  const id = link.getAttribute("href");
  const target = id && id.startsWith("#") ? document.querySelector(id) : null;
  setMenu(false);
  if (!target) return;
  event.preventDefault();
  target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenu(false);
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 820) setMenu(false);
});

const progress = document.querySelector(".scroll-progress");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

let lastScrollY = window.scrollY;

function onScroll() {
  const y = window.scrollY;
  const menuOpen = document.body.classList.contains("nav-open");
  header.classList.toggle("is-scrolled", y > 8);
  if (menuOpen && Math.abs(y - lastScrollY) > 8) setMenu(false);
  if (menuOpen || y < 64) header.classList.remove("is-away");
  else if (y > lastScrollY + 8) header.classList.add("is-away");
  else if (y < lastScrollY - 8) header.classList.remove("is-away");
  lastScrollY = y;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.setProperty("--progress", max > 0 ? String(window.scrollY / max) : "0");
}

function splitWords(element) {
  let index = 0;
  const walk = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const parts = child.textContent.split(/( +)/);
        const fragment = document.createDocumentFragment();
        parts.forEach((part) => {
          if (!part) return;
          if (/^ +$/.test(part)) {
            fragment.append(part);
            return;
          }
          const word = document.createElement("span");
          word.className = "word";
          word.style.setProperty("--i", String(index++));
          word.textContent = part;
          fragment.append(word);
        });
        child.replaceWith(fragment);
      } else if (child.nodeType === Node.ELEMENT_NODE && child.tagName !== "BR") {
        walk(child);
      }
    });
  };
  walk(element);
}

if (!reduceMotion) {
  document.querySelectorAll("[data-words]").forEach(splitWords);
}

document.querySelectorAll(".stagger").forEach((list) => {
  [...list.children].forEach((child, i) => child.style.setProperty("--i", String(i)));
});

const scrollLists = [...document.querySelectorAll("[data-scroll-in]")];

function updateScrollIn() {
  const vh = window.innerHeight;
  scrollLists.forEach((list) => {
    const columns = getComputedStyle(list).gridTemplateColumns.split(" ").length;
    const listTop = list.getBoundingClientRect().top;
    [...list.children].forEach((item, i) => {
      const last = item.classList.contains("project-last");
      const delay = last ? 0 : (i % columns) * 0.06 * vh;
      const span = vh * (last ? 0.55 : 0.32);
      const top = listTop + item.offsetTop - list.offsetTop;
      const raw = (vh - top - delay) / span;
      const p = Math.min(1, Math.max(0, raw));
      item.style.setProperty("--p", (1 - (1 - p) ** 3).toFixed(3));
    });
  });
}

if (!reduceMotion && scrollLists.length) {
  let scrollInFrame = 0;
  const queueScrollIn = () => {
    if (scrollInFrame) return;
    scrollInFrame = requestAnimationFrame(() => {
      scrollInFrame = 0;
      updateScrollIn();
    });
  };
  updateScrollIn();
  window.addEventListener("scroll", queueScrollIn, { passive: true });
  window.addEventListener("resize", queueScrollIn);
}

if (finePointer) {
  document.querySelectorAll("[data-spotlight]").forEach((group) => {
    const cards = [...group.querySelectorAll(".glow")];
    group.addEventListener("pointermove", (event) => {
      cards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--x", `${event.clientX - rect.left}px`);
        card.style.setProperty("--y", `${event.clientY - rect.top}px`);
      });
    });
  });
}

if (finePointer && !reduceMotion) {
  document.querySelectorAll("[data-magnetic]").forEach((el) => {
    el.addEventListener("pointermove", (event) => {
      const rect = el.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      el.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
    });
    el.addEventListener("pointerleave", () => {
      el.style.transform = "";
    });
  });
}

const flowSteps = [...document.querySelectorAll(".flow-step")];

if (flowSteps.length) {
  const updateFlow = () => {
    const line = window.innerHeight * 0.45;
    let scene = 0;
    flowSteps.forEach((step, index) => {
      if (step.getBoundingClientRect().top <= line) scene = index;
    });
    flowSteps.forEach((step, index) => step.classList.toggle("is-active", index === scene));
  };

  let flowTicking = false;
  const requestFlow = () => {
    if (flowTicking) return;
    flowTicking = true;
    requestAnimationFrame(() => {
      flowTicking = false;
      updateFlow();
    });
  };

  window.addEventListener("scroll", requestFlow, { passive: true });
  window.addEventListener("resize", requestFlow);
  updateFlow();
}

onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

const navLinks = [...document.querySelectorAll(".nav-links a[href^='#']:not(.btn)")];
const sections = [...document.querySelectorAll("main section[id]")];

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const id = `#${entry.target.id}`;
      navLinks.forEach((link) => {
        link.classList.toggle("is-active", link.getAttribute("href") === id);
      });
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);

sections.forEach((section) => sectionObserver.observe(section));

const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  },
  { threshold: 0.05 }
);

document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

function addChannel(list, href, label, value, blank, kind) {
  const item = document.createElement("li");
  const link = document.createElement("a");
  link.href = href;
  if (kind) link.className = kind;
  if (blank) {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }
  if (kind === "is-ghost") {
    link.insertAdjacentHTML(
      "afterbegin",
      '<svg class="ig-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4.5" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="12" r="3.4" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="17.2" cy="6.8" r="0.9" fill="currentColor"/></svg>'
    );
  }
  const name = document.createElement("strong");
  name.textContent = label;
  const detail = document.createElement("span");
  detail.textContent = value;
  link.append(name, detail);
  item.append(link);
  list.append(item);
}

function whatsappHref() {
  if (!site.whatsapp) return "";
  const digits = site.whatsapp.replace(/\D/g, "");
  const texto = "Oi! Quero fazer um orçamento de site.";
  return `https://wa.me/${digits}?text=${encodeURIComponent(texto)}`;
}

const orcamento = whatsappHref();

document.querySelectorAll("[data-whatsapp]").forEach((link) => {
  if (!orcamento) return;
  link.href = orcamento;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
});

const channels = [];

if (site.email) {
  channels.push({
    href: `mailto:${site.email}`,
    label: "E-mail",
    value: site.email,
    blank: false,
  });
}

if (orcamento) {
  channels.push({
    href: orcamento,
    label: "Faça seu orçamento",
    value: "",
    blank: true,
  });
}

if (site.instagram) {
  const user = site.instagram.replace(/^@/, "").trim();
  channels.push({
    href: `https://www.instagram.com/${user}/`,
    label: "Instagram",
    value: `@${user}`,
    blank: true,
    kind: "is-ghost",
  });
}

if (site.linkedin) {
  const url = site.linkedin.startsWith("http")
    ? site.linkedin
    : `https://www.linkedin.com/in/${site.linkedin.replace(/^@/, "").trim()}`;
  channels.push({
    href: url,
    label: "LinkedIn",
    value: "Ver perfil",
    blank: true,
  });
}

if (channels.length && directList) {
  directList.hidden = false;
  channels.forEach((channel) => {
    addChannel(directList, channel.href, channel.label, channel.value, channel.blank, channel.kind);
  });
}
