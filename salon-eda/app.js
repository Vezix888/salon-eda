const FALLBACK_PRICING = {
  genders: {
    damskie: { label: "Damskie", multiplier: 1.0, addRange: [0, 0] },
    meskie: { label: "Męskie", multiplier: 0.78, addRange: [-10, 0] },
    dzieciece: { label: "Dziecięce", multiplier: 0.65, addRange: [-15, 0] },
  },
  lengths: [
    { id: "bardzo-krotkie", label: "Bardzo krótkie", multiplier: 0.85 },
    { id: "krotkie", label: "Krótkie", multiplier: 1.0 },
    { id: "srednie", label: "Średnie", multiplier: 1.2 },
    { id: "dlugie", label: "Długie", multiplier: 1.45 },
    { id: "za-barki", label: "Za barki", multiplier: 1.75 },
  ],
  hairTypes: [
    { id: "normalne", label: "Normalne", multiplier: 1.0, addRange: [0, 0] },
    {
      id: "cienkie",
      label: "Cienkie / delikatne",
      multiplier: 0.95,
      addRange: [0, 10],
    },
    { id: "geste", label: "Gęste", multiplier: 1.15, addRange: [20, 45] },
    { id: "krecone", label: "Kręcone", multiplier: 1.1, addRange: [15, 35] },
    { id: "falowane", label: "Falowane", multiplier: 1.05, addRange: [10, 25] },
    {
      id: "suche",
      label: "Suche / łamliwe",
      multiplier: 1.08,
      addRange: [15, 30],
    },
    {
      id: "farbowane",
      label: "Farbowane",
      multiplier: 1.1,
      addRange: [15, 35],
    },
    {
      id: "po-rozjasnianiu",
      label: "Po rozjaśnianiu",
      multiplier: 1.2,
      addRange: [25, 55],
    },
  ],
  departments: [
    {
      id: "fryzjerstwo",
      label: "Fryzjerstwo",
      usesHairOptions: true,
      services: [
        {
          id: "ciecie",
          name: "Cięcie / strzyżenie",
          min: 65,
          max: 95,
          scaleByLength: true,
          scaleByGender: true,
        },
        {
          id: "malowanie",
          name: "Malowanie / koloryzacja",
          min: 160,
          max: 240,
          scaleByLength: true,
          scaleByGender: true,
        },
        {
          id: "trwala",
          name: "Trwała ondulacja",
          min: 150,
          max: 220,
          scaleByLength: true,
          scaleByGender: true,
        },
        {
          id: "balejaz",
          name: "Balejaż / refleksy",
          min: 220,
          max: 340,
          scaleByLength: true,
          scaleByGender: true,
        },
        {
          id: "modelowanie",
          name: "Modelowanie / suszenie",
          min: 55,
          max: 85,
          scaleByLength: true,
          scaleByGender: true,
        },
        {
          id: "regeneracja",
          name: "Maska / ampułka SPA",
          min: 45,
          max: 75,
          scaleByLength: true,
          scaleByGender: false,
        },
      ],
    },
    {
      id: "manicure",
      label: "Manicure",
      usesHairOptions: false,
      services: [
        {
          id: "klasyczny",
          name: "Manicure klasyczny",
          min: 70,
          max: 95,
          scaleByLength: false,
          scaleByGender: false,
        },
        {
          id: "hybryda",
          name: "Manicure hybrydowy",
          min: 115,
          max: 145,
          scaleByLength: false,
          scaleByGender: false,
        },
        {
          id: "zel",
          name: "Uzupełnienie żelowe",
          min: 155,
          max: 195,
          scaleByLength: false,
          scaleByGender: false,
        },
      ],
    },
    {
      id: "solarium-spa",
      label: "Solarium / Spa",
      usesHairOptions: false,
      services: [
        {
          id: "solarium-10",
          name: "Solarium (10 min)",
          min: 25,
          max: 35,
          scaleByLength: false,
          scaleByGender: false,
        },
        {
          id: "spa-glowa",
          name: "Masaż skóry głowy i SPA",
          min: 65,
          max: 95,
          scaleByLength: false,
          scaleByGender: false,
        },
      ],
    },
  ],
};

const state = {
  dept: "fryzjerstwo",
  gender: "damskie",
  length: "srednie",
  hairType: "normalne",
  selectedServices: new Set(["ciecie"]),
};

let pricing = null;
let loadedFromJson = false;

const els = {
  themeToggle: document.getElementById("themeToggle"),
  deptButtons: document.getElementById("deptButtons"),
  hairOptions: document.getElementById("hairOptions"),
  genderButtons: Array.from(
    document.querySelectorAll(".gender-switch__btn[data-gender]"),
  ),
  lengthButtons: document.getElementById("lengthButtons"),
  hairTypeButtons: document.getElementById("hairTypeButtons"),
  toggleAllServices: document.getElementById("toggleAllServices"),
  servicesList: document.getElementById("servicesList"),
  selectedSummary: document.getElementById("selectedSummary"),
  priceRange: document.getElementById("priceRange"),
  sourceNote: document.getElementById("sourceNote"),
  copyQuote: document.getElementById("copyQuote"),
  copyStatus: document.getElementById("copyStatus"),
  galleryButtons: Array.from(document.querySelectorAll("[data-gallery]")),
  galleryImages: Array.from(document.querySelectorAll(".gallery__image")),
};

const galleryPhotos = {
  salon: [
    { src: "salon1.jpg", alt: "Salon fryzjerski - zdjęcie 1" },
    { src: "salon2.jpg", alt: "Salon fryzjerski - zdjęcie 2" },
    { src: "salon3.jpg", alt: "Salon fryzjerski - zdjęcie 3" },
  ],
  realizacje: [
    { src: "fryz1.jpg", alt: "Realizacja fryzjerska - zdjęcie 1" },
    { src: "fryz2.jpg", alt: "Realizacja fryzjerska - zdjęcie 2" },
    { src: "fryz3.jpg", alt: "Realizacja fryzjerska - zdjęcie 3" },
  ],
};

function renderGallery(category) {
  const photos = galleryPhotos[category];
  if (!photos) return;

  els.galleryImages.forEach((image, index) => {
    image.classList.remove("is-changing");
    image.src = photos[index].src;
    image.alt = photos[index].alt;
    requestAnimationFrame(() => image.classList.add("is-changing"));
  });
  els.galleryButtons.forEach((button) => {
    const isActive = button.dataset.gallery === category;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

els.galleryButtons.forEach((button) => {
  button.addEventListener("click", () => renderGallery(button.dataset.gallery));
});

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("eda-theme", theme);
  els.themeToggle.textContent = `Motyw: ${theme === "dark" ? "Ciemny" : "Jasny"}`;
}

els.themeToggle.addEventListener("click", () => {
  const current =
    document.documentElement.getAttribute("data-theme") || "light";
  applyTheme(current === "light" ? "dark" : "light");
});

els.genderButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    state.gender = btn.dataset.gender;
    render();
  });
});

function renderChips(container, items, activeKey, onSelect) {
  container.innerHTML = "";
  items.forEach((item) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `chip ${item.id === activeKey ? "is-active" : ""}`;
    btn.textContent = item.label;
    btn.addEventListener("click", () => onSelect(item.id));
    container.appendChild(btn);
  });
}

function getActiveDept() {
  return (
    pricing.departments.find((d) => d.id === state.dept) ||
    pricing.departments[0]
  );
}

function calcServicePrice(srv, isHair) {
  const genderCfg = pricing.genders[state.gender] || {
    multiplier: 1,
    addRange: [0, 0],
  };
  const lengthCfg = pricing.lengths.find((l) => l.id === state.length) || {
    multiplier: 1,
  };
  const typeCfg = pricing.hairTypes.find((t) => t.id === state.hairType) || {
    multiplier: 1,
    addRange: [0, 0],
  };

  let min = srv.min;
  let max = srv.max;

  if (isHair) {
    if (srv.scaleByGender) {
      min *= genderCfg.multiplier;
      max *= genderCfg.multiplier;
    }
    if (srv.scaleByLength) {
      min *= lengthCfg.multiplier;
      max *= lengthCfg.multiplier;
    }
  }

  return { min: Math.round(min), max: Math.round(max) };
}

function computeQuote() {
  const dept = getActiveDept();
  const isHair = dept.usesHairOptions;
  const genderCfg = pricing.genders[state.gender] || { addRange: [0, 0] };
  const typeCfg = pricing.hairTypes.find((t) => t.id === state.hairType) || {
    addRange: [0, 0],
  };

  const chosen = dept.services.filter((s) => state.selectedServices.has(s.id));

  let minTotal = 0;
  let maxTotal = 0;

  const items = chosen.map((srv) => {
    const price = calcServicePrice(srv, isHair);
    minTotal += price.min;
    maxTotal += price.max;
    return { srv, ...price };
  });

  if (chosen.length > 0 && isHair) {
    minTotal = Math.max(
      0,
      minTotal + typeCfg.addRange[0] + genderCfg.addRange[0],
    );
    maxTotal = Math.max(
      minTotal,
      maxTotal + typeCfg.addRange[1] + genderCfg.addRange[1],
    );
  }

  return { dept, items, minTotal, maxTotal };
}

function render() {
  if (!pricing) return;
  const dept = getActiveDept();
  const isHair = dept.usesHairOptions;

  renderChips(els.deptButtons, pricing.departments, state.dept, (id) => {
    state.dept = id;
    const nextDept = getActiveDept();
    state.selectedServices = new Set(
      nextDept.services.slice(0, 1).map((s) => s.id),
    );
    render();
  });

  els.hairOptions.style.display = isHair ? "block" : "none";

  els.genderButtons.forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.gender === state.gender);
  });

  if (isHair) {
    renderChips(els.lengthButtons, pricing.lengths, state.length, (id) => {
      state.length = id;
      render();
    });
    renderChips(
      els.hairTypeButtons,
      pricing.hairTypes,
      state.hairType,
      (id) => {
        state.hairType = id;
        render();
      },
    );
  }

  const allSelected =
    dept.services.length > 0 &&
    dept.services.every((srv) => state.selectedServices.has(srv.id));
  els.toggleAllServices.textContent = allSelected
    ? "Odznacz wszystko"
    : "Zaznacz wszystko";

  els.servicesList.innerHTML = "";
  dept.services.forEach((srv) => {
    const checked = state.selectedServices.has(srv.id);
    const price = calcServicePrice(srv, isHair);

    const label = document.createElement("label");
    label.className = `service-card ${checked ? "is-checked" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = checked;
    checkbox.addEventListener("change", () => {
      if (state.selectedServices.has(srv.id))
        state.selectedServices.delete(srv.id);
      else state.selectedServices.add(srv.id);
      render();
    });

    const tags = [];
    if (isHair && srv.scaleByGender) tags.push("płeć");
    if (isHair && srv.scaleByLength) tags.push("długość/rodzaj");

    const text = document.createElement("span");
    text.innerHTML = `<strong>${srv.name}</strong><span class="service-card__meta">${price.min}–${price.max} zł${tags.length ? ` · ${tags.join(", ")}` : ""}</span>`;

    label.append(checkbox, text);
    els.servicesList.appendChild(label);
  });

  const { items, minTotal, maxTotal } = computeQuote();

  els.selectedSummary.innerHTML = "";
  if (items.length === 0) {
    els.selectedSummary.innerHTML = `<div class="summary__row"><span>Brak zaznaczonych usług</span><span>—</span></div>`;
  } else {
    if (isHair) {
      const g = pricing.genders[state.gender]?.label || state.gender;
      const l = pricing.lengths.find((x) => x.id === state.length)?.label;
      const t = pricing.hairTypes.find((x) => x.id === state.hairType)?.label;
      els.selectedSummary.innerHTML += `<div class="summary__row"><span>Profil</span><span>${g} · ${l} · ${t}</span></div>`;
    }
    items.forEach(({ srv, min, max }) => {
      els.selectedSummary.innerHTML += `<div class="summary__row"><span>+ ${srv.name}</span><span>${min}–${max} zł</span></div>`;
    });
  }

  els.priceRange.textContent =
    items.length === 0 ? "0 zł" : `${minTotal}–${maxTotal} zł`;
  els.sourceNote.textContent = loadedFromJson
    ? "Cennik wczytany z pliku cennik.json."
    : "Cennik wczytany awaryjnie z pamięci (na serwerze/Live Server używa cennik.json).";
}

els.toggleAllServices.addEventListener("click", () => {
  const dept = getActiveDept();
  const allSelected =
    dept.services.length > 0 &&
    dept.services.every((srv) => state.selectedServices.has(srv.id));

  if (allSelected) {
    dept.services.forEach((srv) => state.selectedServices.delete(srv.id));
  } else {
    dept.services.forEach((srv) => state.selectedServices.add(srv.id));
  }
  render();
});

els.copyQuote.addEventListener("click", async () => {
  const { dept, items, minTotal, maxTotal } = computeQuote();
  const names = items.map((i) => i.srv.name).join(", ") || "brak";
  const text = `Salon Eda — wycena orientacyjna (${dept.label}): ${names} | ok. ${minTotal}–${maxTotal} zł`;
  try {
    await navigator.clipboard.writeText(text);
    els.copyStatus.textContent = "Skopiowano wycenę do schowka.";
  } catch {
    els.copyStatus.textContent = text;
  }
});

async function init() {
  const savedTheme = localStorage.getItem("eda-theme") || "light";
  applyTheme(savedTheme);

  try {
    const res = await fetch("./cennik.json");
    if (!res.ok) throw new Error("HTTP error");
    pricing = await res.json();
    loadedFromJson = true;
  } catch {
    pricing = FALLBACK_PRICING;
    loadedFromJson = false;
  }
  render();
}

init();
