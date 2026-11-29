// app.js — Motor reativo Holo Dark Luxury: Histórico, 4 Fluxos WOW, Cyber-Agenda 360° e Chameleon Engine
import { UI_ICONS, WATERMARK_SVGS } from './icons.js';
import {
  THEME_DATA,
  SHOP_CONFIG,
  CALENDAR_SLOTS,
  normalizePhone,
  normalizeText,
  getClientProfileKey
} from './data.js';
import { HOLOGRAMS } from './holograms.js';

const STORAGE_KEY = 'agenda_pro_state_v6';
const LEGACY_KEYS = [
  'agendabarber_pro_appointments_v5',
  'agendabarber_pro_appointments_v4',
  'agendabarber_pro_appointments_v3',
  'navalha_pro_appointments_v2',
  'navalha_pro_appointments_v1'
];

const state = {
  theme: 'barber',
  activeCategory: 'all',
  botConfirmed: false,
  radarSentIds: new Set(),
  store: {
    byTheme: {
      barber: { appointments: [], clientProfiles: {} },
      salon: { appointments: [], clientProfiles: {} }
    }
  },
  appointments: [],
  clientProfiles: {},
  justEarnedLoyalty: false,
  calendar: {
    selectedDayId: 'dom',
    proFilter: 'all'
  },
  heroDeck: {
    active: 'agenda',
    selectedDayId: 'dom'
  },
  phone: {
    view: 'book', // 'book' | 'history'
    historySubtab: 'upcoming', // 'upcoming' | 'past'
    step: 1,
    serviceId: null,
    upsellIds: new Set(),
    professionalId: null,
    dayId: 'dom',
    slot: '17:00',
    clientName: '',
    clientPhone: '',
    lastTicket: null,
    reschedulingBookingId: null,
    repeatToast: ''
  },
  modalFilters: {
    query: '',
    dayId: 'all',
    time: 'all',
    barber: 'all',
    status: 'all'
  }
};

const formatBRL = (value) =>
  Number(value || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const maskPhoneBR = (raw) => {
  const digits = String(raw || '').replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
};

const getThemeData = () => THEME_DATA[state.theme];

function mapLegacyStatus(status) {
  if (status === 'done' || status === 'completed') return 'completed';
  if (status === 'canceled') return 'canceled';
  return 'confirmed';
}

function normalizeAppointment(raw, themeName) {
  const data = THEME_DATA[themeName];
  const dayObj =
    data.calendarDays.find((d) => d.id === raw.dayId || d.dayKey === raw.dayKey) ||
    data.calendarDays[0];
  const svcObj =
    data.services.find(
      (s) => s.id === raw.serviceId || normalizeText(raw.serviceName || raw.service).includes(normalizeText(s.shortName))
    ) || data.services[0];
  const proObj =
    data.professionals.find((p) => p.id === raw.barberId || p.name === (raw.barberName || raw.professional)) ||
    data.professionals[0];

  return {
    id: raw.id || `apt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    clientName: raw.clientName || raw.client || 'Cliente VIP',
    clientPhone: raw.clientPhone || raw.phone || '(11) 99876-5432',
    serviceId: raw.serviceId || svcObj.id,
    serviceName: raw.serviceName || raw.service || svcObj.shortName,
    extras: Array.isArray(raw.extras) ? raw.extras : [],
    barberId: raw.barberId || proObj.id,
    barberName: raw.barberName || raw.professional || proObj.name,
    dayKey: raw.dayKey || dayObj.dayKey,
    dayId: raw.dayId || dayObj.id,
    dayLabel: raw.dayLabel || dayObj.label,
    weekdayName: raw.weekdayName || dayObj.weekdayName,
    dateFormatted: raw.dateFormatted || dayObj.dateFormatted,
    time: raw.time || '17:00',
    price: Number(raw.price ?? raw.total ?? svcObj.price),
    status: mapLegacyStatus(raw.status),
    paymentTag: raw.paymentTag || raw.badge || (svcObj.requiresPix ? 'Pix Pago' : 'WhatsApp'),
    createdAt: raw.createdAt || Date.now(),
    isNewNow: Boolean(raw.isNewNow),
    isRescheduled: Boolean(raw.isRescheduled)
  };
}

function getFullServiceDisplay(apt) {
  const extras = Array.isArray(apt.extras) ? apt.extras : [];
  if (extras.length === 0) return apt.serviceName;
  const extraNames = extras.map((e) => e.name).join(' + ');
  if (normalizeText(apt.serviceName).includes(normalizeText(extras[0].name))) {
    return apt.serviceName;
  }
  return `${apt.serviceName} + ${extraNames}`;
}

/* =========================================================
   PERSISTÊNCIA LOCALSTORAGE (FONTE ÚNICA DA VERDADE + MIGRAÇÃO)
   ========================================================= */
function buildDefaultThemeState(themeName) {
  const data = THEME_DATA[themeName];
  return {
    appointments: structuredClone(data.initialAppointments).map((a) =>
      normalizeAppointment(a, themeName)
    ),
    clientProfiles: structuredClone(data.initialClientProfiles || {})
  };
}

function loadPersistentState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed?.byTheme?.barber && parsed?.byTheme?.salon) {
        state.store.byTheme.barber = {
          appointments: (parsed.byTheme.barber.appointments || []).map((a) =>
            normalizeAppointment(a, 'barber')
          ),
          clientProfiles: parsed.byTheme.barber.clientProfiles || {}
        };
        state.store.byTheme.salon = {
          appointments: (parsed.byTheme.salon.appointments || []).map((a) =>
            normalizeAppointment(a, 'salon')
          ),
          clientProfiles: parsed.byTheme.salon.clientProfiles || {}
        };
        return;
      }
    }
  } catch {
    // Fallback para seed inicial
  }

  state.store.byTheme.barber = buildDefaultThemeState('barber');
  state.store.byTheme.salon = buildDefaultThemeState('salon');

  // Migração segura de chaves antigas do localStorage
  for (const legacyKey of LEGACY_KEYS) {
    try {
      const rawLegacy = localStorage.getItem(legacyKey);
      if (!rawLegacy) continue;
      const parsedLegacy = JSON.parse(rawLegacy);
      if (!Array.isArray(parsedLegacy)) continue;
      const existingIds = new Set(state.store.byTheme.barber.appointments.map((a) => a.id));
      parsedLegacy.forEach((item) => {
        if (item && item.id && !existingIds.has(item.id) && String(item.id).startsWith('apt-17')) {
          state.store.byTheme.barber.appointments.unshift(normalizeAppointment(item, 'barber'));
        }
      });
      break;
    } catch {
      // Ignora chave corrompida
    }
  }
  savePersistentState();
}

function savePersistentState() {
  state.store.byTheme[state.theme] = {
    appointments: state.appointments,
    clientProfiles: state.clientProfiles
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.store));
  } catch {
    // Ignora falha silenciosa de quota
  }
}

/* =========================================================
   PERFIS DE CLIENTE, FICHA TÉCNICA & FIDELIDADE
   ========================================================= */
function findClientProfile(phone, name) {
  const byTel = getClientProfileKey(phone, '');
  if (byTel.startsWith('tel:') && state.clientProfiles[byTel]) {
    return { key: byTel, profile: state.clientProfiles[byTel] };
  }
  const byName = `name:${normalizeText(name)}`;
  if (state.clientProfiles[byName]) {
    return { key: byName, profile: state.clientProfiles[byName] };
  }
  const matchedEntry = Object.entries(state.clientProfiles).find(
    ([, prof]) => normalizeText(prof.name) === normalizeText(name)
  );
  if (matchedEntry) {
    return { key: matchedEntry[0], profile: matchedEntry[1] };
  }
  return null;
}

function upsertClientProfile(phone, name, updater) {
  const found = findClientProfile(phone, name);
  const key = found ? found.key : getClientProfileKey(phone, name);
  const current = found
    ? found.profile
    : {
        name: name || 'Cliente VIP',
        phone: phone || '',
        technicalNote: '',
        loyaltyCount: 0
      };
  const updated = { ...current, ...updater };
  state.clientProfiles[key] = updated;
  savePersistentState();
  return updated;
}

function getActiveClientIdentity() {
  const data = getThemeData();
  const customName = (state.phone.clientName || '').trim();
  const customPhone = (state.phone.clientPhone || '').trim();
  return {
    name: customName || data.activeDemoClient.name,
    phone: customPhone || data.activeDemoClient.phone
  };
}

function isAppointmentForClient(apt, identity) {
  const aptDigits = normalizePhone(apt.clientPhone);
  const idDigits = normalizePhone(identity.phone);
  if (aptDigits.length >= 8 && idDigits.length >= 8) {
    return aptDigits === idDigits;
  }
  return normalizeText(apt.clientName) === normalizeText(identity.name);
}

function getClientLoyaltyCount(identity) {
  const found = findClientProfile(identity.phone, identity.name);
  if (found && typeof found.profile.loyaltyCount === 'number') {
    return Math.max(0, Math.min(5, found.profile.loyaltyCount));
  }
  const completed = state.appointments.filter(
    (a) => a.status === 'completed' && isAppointmentForClient(a, identity)
  ).length;
  return Math.min(5, completed);
}

/* =========================================================
   MOTOR DE TEMA DINÂMICO (CHAMELEON ENGINE)
   ========================================================= */
function applyTheme(themeName) {
  state.theme = themeName;
  state.activeCategory = 'all';
  state.botConfirmed = false;
  state.radarSentIds.clear();
  state.justEarnedLoyalty = false;

  const bucket = state.store.byTheme[themeName];
  state.appointments = bucket.appointments;
  state.clientProfiles = bucket.clientProfiles;

  const data = getThemeData();
  document.body.setAttribute('data-theme', themeName);

  // Marca & Ícones
  document.title = `${data.brandFull} — Vitrine Holográfica & Cyber-Agenda 360°`;
  document.getElementById('brand-icon').innerHTML =
    themeName === 'barber' ? UI_ICONS.razorLogo : UI_ICONS.lotusLogo;
  document.getElementById('brand-main').textContent = data.brandMain;
  document.getElementById('brand-badge').textContent = data.brandBadge;
  document.getElementById('passport-logo-icon').innerHTML =
    themeName === 'barber' ? UI_ICONS.razorLogo : UI_ICONS.lotusLogo;
  document.getElementById('icon-history-btn').innerHTML = UI_ICONS.calendar;

  document.getElementById('passport-mini-holo').innerHTML =
    themeName === 'barber' ? HOLOGRAMS.miniBarber() : HOLOGRAMS.miniSalon();

  document.querySelectorAll('.niche-btn').forEach((btn) => {
    const isActive = btn.dataset.niche === themeName;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));
  });

  // Hero & Passaporte 3D
  document.getElementById('hero-badge').textContent = data.heroBadge;
  document.getElementById('hero-title').textContent = data.heroTitle;
  document.getElementById('hero-subtitle').textContent = data.heroSubtitle;
  document.getElementById('hero-cta-primary').querySelector('span').textContent = data.heroCtaPrimary;
  document.getElementById('hero-cta-secondary').querySelector('span').textContent = data.heroCtaSecondary;

  document.getElementById('passport-shop').textContent = data.shopName;
  document.getElementById('passport-label').textContent = data.passport.label;
  document.getElementById('passport-client').textContent = data.passport.client;
  document.getElementById('passport-service').textContent = data.passport.service;
  document.getElementById('passport-schedule').textContent = data.passport.schedule;
  document.getElementById('passport-pix').textContent = data.passport.pixBadge;
  document.getElementById('passport-serial').textContent = data.passport.serial;

  // Marcas d'água SVG Parallax
  const wm = WATERMARK_SVGS[themeName];
  document.getElementById('wm-left').innerHTML = wm.left;
  document.getElementById('wm-center').innerHTML = wm.center;
  document.getElementById('wm-right').innerHTML = wm.right;

  // Seção 2: Vitrine Holográfica
  document.getElementById('lookbook-title').textContent = data.lookbookTitle;
  renderCategoryFilters();
  renderHoloCards();

  // Seção 3: Cockpit Compacto
  document.getElementById('bento-calc-title').textContent = data.bento.calcTitle;
  document.getElementById('bento-calc-subtitle').textContent = data.bento.calcSubtitle;
  document.getElementById('calc-seats-label').textContent = data.bento.calcSeatsLabel;
  document.getElementById('calc-upsell-label').textContent = data.bento.upsellLabel;
  document.getElementById('bento-bot-title').textContent = data.bento.botTitle;
  document.getElementById('wa-bot-prompt').textContent = data.bento.botPrompt;
  document.getElementById('wa-bot-reply-text').textContent = data.bento.botReply;
  document.getElementById('bento-radar-title').textContent = data.bento.radarTitle;
  resetBotWidget();
  renderRadarList();
  updateCalculator();

  // Seção 4: Palco Duplo + Cyber-Agenda 360° + Cartão Black Fundador
  state.calendar.selectedDayId = data.calendarDays[0].id;
  state.calendar.proFilter = 'all';
  state.heroDeck.selectedDayId = data.calendarDays[0].id;
  state.phone.serviceId = data.services[0].id;
  state.phone.professionalId = data.professionals[0].id;
  state.phone.dayId = data.calendarDays[0].id;
  state.phone.slot = CALENDAR_SLOTS[4];
  state.phone.upsellIds.clear();
  state.phone.step = 1;
  state.phone.lastTicket = null;
  state.phone.reschedulingBookingId = null;
  state.phone.repeatToast = '';
  state.phone.clientName = '';
  state.phone.clientPhone = '';

  state.modalFilters = { query: '', dayId: 'all', time: 'all', barber: 'all', status: 'all' };

  renderHeroDeck();

  document.getElementById('phone-crest').innerHTML =
    themeName === 'barber' ? UI_ICONS.crestBarber : UI_ICONS.crestSalon;
  document.getElementById('phone-shop-name').textContent = data.shopName;
  document.getElementById('phone-shop-tag').textContent = `${data.shopTag} • Aberto agora`;
  document.getElementById('phone-tab-book-label').textContent = data.labels.bookTab;
  const bioSlug = themeName === 'barber' ? 'agendapro.vip/cortefino' : 'agendapro.vip/studiolumiere';
  document.getElementById('bio-url-pill').textContent = `🔗 ${bioSlug}`;
  document.getElementById('bio-fullscreen-url').textContent = bioSlug;
  document.getElementById('dash-shop-title').textContent = `Controle ${data.shopName}`;
  document.getElementById('dash-seats-label').textContent = data.dashSeatsLabel;

  renderPhoneApp();
  renderDashboard();

  // Plano Fundador R$ 80,00/mês
  document.getElementById('vip-badge').textContent = data.vipPlan.badge;
  document.getElementById('vip-title').textContent = data.vipPlan.title;
  document.getElementById('vip-founder-desc').textContent = data.vipPlan.subBenefit;
  document.getElementById('vip-anchor').textContent = data.vipPlan.anchorPrice;
  document.getElementById('vip-price').textContent = data.vipPlan.price;
  document.getElementById('vip-period').textContent = data.vipPlan.period;
  document.getElementById('vip-install-note').textContent = data.vipPlan.installNote;

  const vipCta = document.getElementById('vip-cta');
  vipCta.querySelector('span').textContent = data.vipPlan.cta;
  vipCta.href = `https://wa.me/${SHOP_CONFIG.whatsappNumber}?text=${encodeURIComponent(data.vipPlan.waText)}`;

  document.getElementById('vip-perks').innerHTML = data.vipPlan.perks
    .map((perk) => `<li>${perk}</li>`)
    .join('');

  document.getElementById('footer-brand').textContent =
    `${data.brandFull} © 2026 • Holo Dark Luxury`;
}

/* =========================================================
   HERO DECK DUPLO 3D
   ========================================================= */
function setHeroDeckActive(target) {
  state.heroDeck.active = target;
  renderHeroDeck();
}

function renderHeroDeck() {
  const data = getThemeData();
  const isAgenda = state.heroDeck.active === 'agenda';

  document.querySelectorAll('.deck-tab').forEach((tab) => {
    const active = tab.dataset.deckTarget === state.heroDeck.active;
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-selected', String(active));
  });

  const agendaCard = document.getElementById('hero-card-agenda');
  const passportCard = document.getElementById('hero-passport');

  agendaCard.classList.toggle('is-active', isAgenda);
  agendaCard.classList.toggle('is-back', !isAgenda);
  passportCard.classList.toggle('is-active', !isAgenda);
  passportCard.classList.toggle('is-back', isAgenda);

  const daysStrip = document.getElementById('hero-deck-days');
  daysStrip.innerHTML = data.calendarDays
    .map(
      (d) => `
      <button
        type="button"
        class="deck-day-btn ${d.id === state.heroDeck.selectedDayId ? 'active' : ''}"
        data-hero-day="${d.id}"
      >
        <span>${d.weekday}</span>
        <strong>${d.dateNum}</strong>
      </button>
    `
    )
    .join('');

  daysStrip.querySelectorAll('[data-hero-day]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      state.heroDeck.selectedDayId = btn.dataset.heroDay;
      renderHeroDeck();
    });
  });

  const selectedHeroDay =
    data.calendarDays.find((d) => d.id === state.heroDeck.selectedDayId) || data.calendarDays[0];
  const dayApts = state.appointments.filter(
    (a) => a.dateFormatted === selectedHeroDay.dateFormatted && a.status !== 'canceled'
  );
  const freeSlots = CALENDAR_SLOTS.filter((s) => !dayApts.some((a) => a.time === s));
  const freeCount = freeSlots.length || 1;
  const targetFreeSlot = freeSlots[0] || data.heroDeckFreeSlot;

  document.getElementById('deck-vagas-badge').textContent =
    `● ${freeCount} ${freeCount === 1 ? 'VAGA HOJE' : 'VAGAS HOJE'}`;

  const occ1 = dayApts[0]
    ? {
        time: dayApts[0].time,
        client: dayApts[0].clientName,
        service: dayApts[0].serviceName,
        badge: dayApts[0].paymentTag || 'Pix Pago'
      }
    : data.heroDeckSlots.occupied1;

  const occ2 = dayApts[1]
    ? {
        time: dayApts[1].time,
        client: dayApts[1].clientName,
        service: dayApts[1].serviceName,
        badge: dayApts[1].paymentTag || 'Confirmado'
      }
    : data.heroDeckSlots.occupied2;

  const slotsBox = document.getElementById('hero-deck-slots');
  slotsBox.innerHTML = `
    <div class="deck-slot-row">
      <span class="deck-slot-text"><strong>${occ1.time}</strong> • ${occ1.client} — ${occ1.service}</span>
      <span class="deck-slot-pill ${occ1.badge === 'WhatsApp' ? 'wa' : ''}">${occ1.badge}</span>
    </div>
    <div class="deck-slot-row">
      <span class="deck-slot-text"><strong>${occ2.time}</strong> • ${occ2.client} — ${occ2.service}</span>
      <span class="deck-slot-pill ${occ2.badge === 'WhatsApp' ? 'wa' : ''}">${occ2.badge}</span>
    </div>
    <button type="button" class="deck-slot-free" id="hero-deck-free-btn">
      <span>+ ${targetFreeSlot} • Horário Livre</span>
      <span>Agendar agora →</span>
    </button>
  `;

  document.getElementById('hero-deck-free-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    state.phone.view = 'book';
    state.phone.dayId = state.heroDeck.selectedDayId;
    state.phone.slot = targetFreeSlot;
    state.phone.lastTicket = null;
    state.phone.reschedulingBookingId = null;
    state.phone.step = 3;
    state.calendar.selectedDayId = state.heroDeck.selectedDayId;
    renderPhoneApp();
    renderCalendar();
    document.getElementById('palco-vivo').scrollIntoView({ behavior: 'smooth' });
  });
}

function initHeroDeck() {
  const agendaCard = document.getElementById('hero-card-agenda');
  const passportCard = document.getElementById('hero-passport');

  bindHoloTilt(agendaCard);
  bindHoloTilt(passportCard);

  document.querySelectorAll('.deck-tab').forEach((tab) => {
    tab.addEventListener('click', () => setHeroDeckActive(tab.dataset.deckTarget));
  });

  agendaCard.addEventListener('click', () => {
    if (state.heroDeck.active !== 'agenda') setHeroDeckActive('agenda');
  });
  passportCard.addEventListener('click', () => {
    if (state.heroDeck.active !== 'passport') setHeroDeckActive('passport');
  });
}

/* =========================================================
   EFEITO 3D HOLOGRÁFICO (MOUSE + TOQUE)
   ========================================================= */
function bindHoloTilt(element) {
  if (!element || element.dataset.holoBound === '1') return;
  element.dataset.holoBound = '1';

  const updateTilt = (clientX, clientY) => {
    const rect = element.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    const rotateY = (x - 0.5) * 16;
    const rotateX = (0.5 - y) * 14;

    element.classList.add('is-tilting');
    element.style.setProperty('--pointer-x', `${(x * 100).toFixed(1)}%`);
    element.style.setProperty('--pointer-y', `${(y * 100).toFixed(1)}%`);
    element.style.setProperty('--rotate-x', `${rotateX.toFixed(2)}deg`);
    element.style.setProperty('--rotate-y', `${rotateY.toFixed(2)}deg`);
  };

  const resetTilt = () => {
    element.classList.remove('is-tilting');
    element.style.setProperty('--rotate-x', '0deg');
    element.style.setProperty('--rotate-y', '0deg');
  };

  element.addEventListener('mousemove', (e) => updateTilt(e.clientX, e.clientY));
  element.addEventListener('mouseleave', resetTilt);
  element.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches[0]) updateTilt(e.touches[0].clientX, e.touches[0].clientY);
    },
    { passive: true }
  );
  element.addEventListener('touchend', resetTilt);
}

/* =========================================================
   SEÇÃO 2: VITRINE HOLOGRÁFICA
   ========================================================= */
function renderCategoryFilters() {
  const container = document.getElementById('category-filters');
  const { categories } = getThemeData();

  container.innerHTML = categories
    .map(
      (cat) => `
      <button
        type="button"
        class="filter-pill ${state.activeCategory === cat.id ? 'active' : ''}"
        data-category="${cat.id}"
        role="tab"
        aria-selected="${state.activeCategory === cat.id}"
      >
        ${cat.label}
      </button>
    `
    )
    .join('');

  container.querySelectorAll('.filter-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeCategory = btn.dataset.category;
      renderCategoryFilters();
      renderHoloCards();
    });
  });
}

function renderHoloCards() {
  const grid = document.getElementById('holo-cards-grid');
  const { services } = getThemeData();
  const filtered =
    state.activeCategory === 'all'
      ? services
      : services.filter((s) => s.category === state.activeCategory);

  grid.innerHTML = filtered
    .map((svc) => {
      const renderHolo = HOLOGRAMS[svc.hologramKey];
      const svgMarkup = renderHolo ? renderHolo() : '';

      return `
        <article class="holo-service-card holo-surface" data-service-id="${svc.id}">
          <div class="holo-rainbow"></div>
          <div class="holo-glare"></div>

          <div class="holo-card-top">
            <span class="holo-tag">${svc.tag}</span>
            <span class="holo-duration">${svc.duration}</span>
          </div>

          <div class="holo-stage">
            ${svgMarkup}
          </div>

          <h3 class="holo-card-title">${svc.name}</h3>

          <div class="holo-card-footer">
            <span class="holo-price">${formatBRL(svc.price)}</span>
            <button type="button" class="btn-holo-book" data-book-service="${svc.id}">
              Agendar este estilo →
            </button>
          </div>
        </article>
      `;
    })
    .join('');

  grid.querySelectorAll('.holo-surface').forEach(bindHoloTilt);

  grid.querySelectorAll('[data-book-service]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.phone.view = 'book';
      state.phone.serviceId = btn.dataset.bookService;
      state.phone.step = 2;
      state.phone.lastTicket = null;
      state.phone.reschedulingBookingId = null;
      state.phone.repeatToast = '';
      renderPhoneApp();
      document.getElementById('palco-vivo').scrollIntoView({ behavior: 'smooth' });
    });
  });
}

/* =========================================================
   SEÇÃO 3: COCKPIT COMPACTO
   ========================================================= */
function syncSliderFill(slider) {
  const min = Number(slider.min || 0);
  const max = Number(slider.max || 100);
  const val = Number(slider.value);
  const pct = ((val - min) / (max - min)) * 100;
  slider.style.background = `linear-gradient(90deg, var(--accent-1) ${pct}%, rgba(255, 255, 255, 0.14) ${pct}%)`;
}

function updateCalculator() {
  const data = getThemeData();
  const elCadeiras = document.getElementById('range-cadeiras');
  const elTicket = document.getElementById('range-ticket');
  const elFuros = document.getElementById('range-furos');

  [elCadeiras, elTicket, elFuros].forEach(syncSliderFill);

  const cadeiras = Number(elCadeiras.value);
  const ticket = Number(elTicket.value);
  const furos = Number(elFuros.value);

  const unit =
    cadeiras === 1 ? data.bento.calcSeatUnitSingular : data.bento.calcSeatUnitPlural;

  document.getElementById('val-cadeiras').textContent = `${cadeiras} ${unit}`;
  document.getElementById('val-ticket').textContent = `R$ ${ticket}`;
  document.getElementById('val-furos').textContent = `${furos} furos/sem`;

  const monthlyLoss = furos * 4 * ticket;
  const monthlyUpsellGain = cadeiras * 48 * 10;

  document.getElementById('calc-loss').textContent = formatBRL(monthlyLoss);
  document.getElementById('calc-gain').textContent = `+ ${formatBRL(monthlyUpsellGain)}`;
}

function resetBotWidget() {
  const reply = document.getElementById('wa-client-reply');
  const status = document.getElementById('wa-status-banner');
  const btn = document.getElementById('btn-trigger-bot');
  reply.hidden = true;
  status.classList.remove('confirmed');
  status.textContent = 'Aguardando resposta do cliente...';
  btn.textContent = 'Simular cliente respondendo "1"';
}

function triggerBotSimulation() {
  const data = getThemeData();
  const reply = document.getElementById('wa-client-reply');
  const status = document.getElementById('wa-status-banner');
  const btn = document.getElementById('btn-trigger-bot');

  state.botConfirmed = !state.botConfirmed;
  if (state.botConfirmed) {
    reply.hidden = false;
    status.classList.add('confirmed');
    status.textContent = data.bento.botConfirmed;
    btn.textContent = 'Reiniciar simulação';
  } else {
    resetBotWidget();
  }
}

function renderRadarList() {
  const list = document.getElementById('radar-list');
  const { radarClients } = getThemeData().bento;

  list.innerHTML = radarClients
    .map((client) => {
      const sent = state.radarSentIds.has(client.id);
      return `
        <div class="radar-item">
          <div>
            <strong>${client.name}</strong>
            <span>${client.info}</span>
          </div>
          <button
            type="button"
            class="btn-radar-send ${sent ? 'sent' : ''}"
            data-radar-id="${client.id}"
          >
            ${sent ? 'Enviado ✓' : 'Disparar Convite'}
          </button>
        </div>
      `;
    })
    .join('');

  list.querySelectorAll('[data-radar-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.radarSentIds.add(btn.dataset.radarId);
      renderRadarList();
    });
  });
}

/* =========================================================
   FLUXOS UX "WOW" #1, #3 E #4 NO SMARTPHONE DO CLIENTE
   ========================================================= */
function getClientBookings(identity) {
  return state.appointments
    .filter((a) => isAppointmentForClient(a, identity))
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

function repeatLastBooking(bookingId) {
  const data = getThemeData();
  const identity = getActiveClientIdentity();
  const target =
    (bookingId && state.appointments.find((a) => a.id === bookingId)) ||
    getClientBookings(identity).find((a) => a.status === 'completed') ||
    getClientBookings(identity)[0];

  if (!target) return;

  const svc = data.services.find((s) => s.id === target.serviceId) || data.services[0];
  const pro =
    data.professionals.find((p) => p.id === target.barberId || p.name === target.barberName) ||
    data.professionals[0];

  state.phone.reschedulingBookingId = null;
  state.phone.lastTicket = null;
  state.phone.serviceId = svc.id;
  state.phone.professionalId = pro.id;
  state.phone.clientName = target.clientName;
  state.phone.clientPhone = target.clientPhone;

  state.phone.upsellIds.clear();
  (target.extras || []).forEach((ex) => {
    const up = data.upsells.find(
      (u) => u.id === ex.id || normalizeText(u.short) === normalizeText(ex.name) || normalizeText(u.altShort) === normalizeText(ex.name)
    );
    if (up) state.phone.upsellIds.add(up.id);
  });

  state.phone.view = 'book';
  state.phone.step = 3;
  state.phone.repeatToast = 'Estilo e profissional carregados! Escolha apenas o novo dia e horário.';
  renderPhoneApp();
}

function startReschedule(bookingId) {
  const data = getThemeData();
  const target = state.appointments.find((a) => a.id === bookingId);
  if (!target) return;

  const svc = data.services.find((s) => s.id === target.serviceId) || data.services[0];
  const pro =
    data.professionals.find((p) => p.id === target.barberId || p.name === target.barberName) ||
    data.professionals[0];

  state.phone.reschedulingBookingId = target.id;
  state.phone.lastTicket = null;
  state.phone.repeatToast = '';
  state.phone.serviceId = svc.id;
  state.phone.professionalId = pro.id;
  state.phone.dayId = target.dayId;
  state.phone.slot = target.time;
  state.phone.clientName = target.clientName;
  state.phone.clientPhone = target.clientPhone;

  state.phone.upsellIds.clear();
  (target.extras || []).forEach((ex) => {
    const up = data.upsells.find(
      (u) => u.id === ex.id || normalizeText(u.short) === normalizeText(ex.name) || normalizeText(u.altShort) === normalizeText(ex.name)
    );
    if (up) state.phone.upsellIds.add(up.id);
  });

  state.phone.view = 'book';
  state.phone.step = 3;
  renderPhoneApp();
}

function cancelBooking(bookingId) {
  const target = state.appointments.find((a) => a.id === bookingId);
  if (!target || target.status === 'canceled') return;
  const wasCompleted = target.status === 'completed';
  target.status = 'canceled';
  target.isNewNow = false;

  if (wasCompleted) {
    const found = findClientProfile(target.clientPhone, target.clientName);
    if (found) {
      upsertClientProfile(target.clientPhone, target.clientName, {
        loyaltyCount: Math.max(0, (found.profile.loyaltyCount || 0) - 1)
      });
    }
  }

  if (state.phone.lastTicket && state.phone.lastTicket.id === bookingId) {
    state.phone.lastTicket = null;
    state.phone.step = 1;
  }
  if (state.phone.reschedulingBookingId === bookingId) {
    state.phone.reschedulingBookingId = null;
  }

  savePersistentState();
  renderPhoneApp();
  renderDashboard();
  renderHeroDeck();
}

function toggleCompleteBooking(bookingId) {
  const target = state.appointments.find((a) => a.id === bookingId);
  if (!target || target.status === 'canceled') return;

  const nextStatus = target.status === 'completed' ? 'confirmed' : 'completed';
  target.status = nextStatus;
  target.isNewNow = false;

  const found = findClientProfile(target.clientPhone, target.clientName);
  const currentLoyalty = found ? found.profile.loyaltyCount || 0 : 0;
  const nextLoyalty =
    nextStatus === 'completed'
      ? Math.min(5, currentLoyalty + 1)
      : Math.max(0, currentLoyalty - 1);

  upsertClientProfile(target.clientPhone, target.clientName, {
    loyaltyCount: nextLoyalty
  });

  if (nextStatus === 'completed') {
    const identity = getActiveClientIdentity();
    if (isAppointmentForClient(target, identity)) {
      state.justEarnedLoyalty = true;
    }
  }

  if (state.phone.lastTicket && state.phone.lastTicket.id === bookingId) {
    state.phone.lastTicket = null;
    state.phone.step = 1;
  }
  if (state.phone.reschedulingBookingId === bookingId) {
    state.phone.reschedulingBookingId = null;
  }

  savePersistentState();
  renderPhoneApp();
  renderDashboard();
  renderHeroDeck();
}

function renderPhoneApp() {
  const identity = getActiveClientIdentity();
  const clientBookings = getClientBookings(identity);
  const upcomingCount = clientBookings.filter((a) => a.status === 'confirmed').length;

  const badgeEl = document.getElementById('phone-upcoming-badge');
  badgeEl.textContent = String(upcomingCount);
  badgeEl.hidden = upcomingCount === 0;

  const isBook = state.phone.view === 'book';
  document.getElementById('phone-tab-book').classList.toggle('active', isBook);
  document.getElementById('phone-tab-book').setAttribute('aria-selected', String(isBook));
  document.getElementById('phone-tab-history').classList.toggle('active', !isBook);
  document.getElementById('phone-tab-history').setAttribute('aria-selected', String(!isBook));

  document.getElementById('phone-booking-view').hidden = !isBook;
  document.getElementById('phone-history-view').hidden = isBook;

  if (isBook) {
    renderPhoneStep();
  } else {
    renderPhoneHistoryView();
  }
}

function renderPhoneLoyaltyCard() {
  const data = getThemeData();
  const identity = getActiveClientIdentity();
  const count = getClientLoyaltyCount(identity);
  const stampIcon = state.theme === 'barber' ? UI_ICONS.crown : UI_ICONS.lotusLogo;
  const unitLabel = count === 1 ? data.labels.loyaltyUnitSingular : data.labels.loyaltyUnitPlural;
  const remaining = Math.max(0, 5 - count);

  const stampsHtml = Array.from({ length: 5 }, (_, idx) => {
    const earned = idx < count;
    const animateClass = earned && idx === count - 1 && state.justEarnedLoyalty ? 'just-earned' : '';
    return `<div class="loyalty-stamp ${earned ? 'is-earned' : ''} ${animateClass}" title="Selo ${idx + 1} de 5">${stampIcon}</div>`;
  }).join('');

  state.justEarnedLoyalty = false;

  const footerMsg =
    count >= 5
      ? `<div class="loyalty-reward-unlocked">${data.labels.loyaltyRewardUnlocked}</div>`
      : `<p class="loyalty-microcopy">${
          remaining === 1
            ? data.labels.loyaltyRewardMissing
            : `Faltam ${remaining} ${data.labels.loyaltyRewardProgress}`
        }</p>`;

  document.getElementById('phone-loyalty-card').innerHTML = `
    <div class="loyalty-head">
      <span class="loyalty-title">✦ CARTÃO FIDELIDADE VIP</span>
      <span class="loyalty-counter">${count} de 5 ${unitLabel}</span>
    </div>
    <div class="loyalty-stamps-grid">${stampsHtml}</div>
    ${footerMsg}
  `;
}

function renderPhoneHistoryView() {
  const data = getThemeData();
  const identity = getActiveClientIdentity();
  renderPhoneLoyaltyCard();

  document.querySelectorAll('.phone-subtab').forEach((tab) => {
    const active = tab.dataset.phoneSubtab === state.phone.historySubtab;
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-selected', String(active));
  });

  const allMine = getClientBookings(identity);
  const items =
    state.phone.historySubtab === 'upcoming'
      ? allMine.filter((a) => a.status === 'confirmed')
      : allMine.filter((a) => a.status === 'completed' || a.status === 'canceled');

  const listEl = document.getElementById('phone-history-list');
  if (items.length === 0) {
    listEl.innerHTML = `<p style="color:var(--text-muted);font-size:0.78rem;padding:12px 4px;text-align:center;">Nenhum registro nesta aba ainda.</p>`;
    return;
  }

  const statusLabels = {
    confirmed: 'Confirmado',
    completed: 'Concluído',
    canceled: 'Cancelado'
  };

  listEl.innerHTML = items
    .map((apt) => {
      const fullService = getFullServiceDisplay(apt);
      const actionsHtml =
        apt.status === 'confirmed'
          ? `
            <div class="phone-history-actions">
              <button type="button" class="btn-reschedule" data-reschedule-id="${apt.id}">
                Remarcar Horário
              </button>
              <button type="button" class="btn-client-cancel" data-client-cancel-id="${apt.id}">
                Cancelar
              </button>
            </div>
          `
          : apt.status === 'completed'
            ? `
              <div class="phone-history-actions">
                <button type="button" class="btn-quick-repeat" data-repeat-id="${apt.id}">
                  ${data.labels.repeatBtn}
                </button>
              </div>
            `
            : '';

      return `
        <div class="phone-history-card">
          <div class="phone-history-top">
            <span class="phone-history-date">${apt.weekdayName}, ${apt.dateFormatted} às ${apt.time}</span>
            <span class="status-pill ${apt.status}">${statusLabels[apt.status]}</span>
          </div>
          <div class="phone-history-service">${fullService}</div>
          <div class="phone-history-meta">
            <span>Com ${apt.barberName}</span>
            <strong style="color:var(--accent-1);font-family:'Space Grotesk',sans-serif;">${formatBRL(apt.price)}</strong>
          </div>
          ${actionsHtml}
        </div>
      `;
    })
    .join('');

  listEl.querySelectorAll('[data-reschedule-id]').forEach((btn) => {
    btn.addEventListener('click', () => startReschedule(btn.dataset.rescheduleId));
  });
  listEl.querySelectorAll('[data-client-cancel-id]').forEach((btn) => {
    btn.addEventListener('click', () => cancelBooking(btn.dataset.clientCancelId));
  });
  listEl.querySelectorAll('[data-repeat-id]').forEach((btn) => {
    btn.addEventListener('click', () => repeatLastBooking(btn.dataset.repeatId));
  });
}

function renderPhoneStep() {
  const data = getThemeData();
  const body = document.getElementById('phone-body');
  const step = state.phone.step;
  const rescheduleBanner = document.getElementById('reschedule-mode-banner');

  document.querySelectorAll('.step-pill').forEach((pill) => {
    pill.classList.toggle('active', Number(pill.dataset.step) === step);
  });

  const selectedService =
    data.services.find((s) => s.id === state.phone.serviceId) || data.services[0];
  const selectedUpsells = data.upsells.filter((u) => state.phone.upsellIds.has(u.id));
  const totalValue =
    selectedService.price + selectedUpsells.reduce((acc, u) => acc + u.price, 0);

  // Banner Modo Reagendamento na Etapa 3
  const reschedulingApt = state.phone.reschedulingBookingId
    ? state.appointments.find((a) => a.id === state.phone.reschedulingBookingId)
    : null;
  if (step === 3 && reschedulingApt) {
    rescheduleBanner.hidden = false;
    document.getElementById('reschedule-mode-text').textContent =
      `${reschedulingApt.serviceName} (${reschedulingApt.dayLabel} • ${reschedulingApt.time})`;
  } else {
    rescheduleBanner.hidden = true;
  }

  if (step === 1) {
    const svcIcon = state.theme === 'barber' ? UI_ICONS.razorLogo : UI_ICONS.lotusLogo;
    body.innerHTML = `
      ${data.services
        .map(
          (svc) => `
          <button type="button" class="phone-option-btn ${svc.id === selectedService.id ? 'selected' : ''}" data-pick-svc="${svc.id}">
            <div class="phone-svc-left">
              <span class="phone-svc-icon" aria-hidden="true">${svcIcon}</span>
              <div>
                <strong>${svc.shortName}</strong>
                <small>${svc.duration} • ${svc.tag}</small>
              </div>
            </div>
            <span class="phone-price-tag">${formatBRL(svc.price)}</span>
          </button>
        `
        )
        .join('')}
      <div class="phone-nav-row">
        <button type="button" class="btn-phone-primary" id="phone-next-1">Continuar →</button>
      </div>
    `;

    body.querySelectorAll('[data-pick-svc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.phone.serviceId = btn.dataset.pickSvc;
        renderPhoneStep();
      });
    });

    document.getElementById('phone-next-1').addEventListener('click', () => {
      state.phone.step = 2;
      renderPhoneStep();
    });
    return;
  }

  const resolveUpsellLabel = (up) =>
    up.altFor === selectedService.id && up.altLabel ? up.altLabel : up.label;
  const resolveUpsellShort = (up) =>
    up.altFor === selectedService.id && up.altShort ? up.altShort : up.short;

  if (step === 2) {
    body.innerHTML = `
      <p style="font-size:0.82rem;color:var(--text-muted)">
        Dar aquele talento extra junto com <strong>${selectedService.shortName}</strong>?
      </p>
      ${data.upsells
        .map((up) => {
          const active = state.phone.upsellIds.has(up.id);
          const label = resolveUpsellLabel(up);
          return `
            <button type="button" class="phone-option-btn ${active ? 'selected' : ''}" data-toggle-upsell="${up.id}">
              <div>
                <strong>${label}</strong>
                <small>${active ? 'Adicionado ao combo ✓' : 'Toque para incluir'}</small>
              </div>
              <span class="phone-price-tag">+ ${formatBRL(up.price)}</span>
            </button>
          `;
        })
        .join('')}
      <div style="margin-top:6px;padding:10px;border-radius:11px;background:rgba(255,255,255,0.04);display:flex;justify-content:space-between;font-size:0.84rem;">
        <span>Total estimado</span>
        <strong style="color:var(--accent-1)">${formatBRL(totalValue)}</strong>
      </div>
      <div class="phone-nav-row">
        <button type="button" class="btn-phone-back" id="phone-back-2">←</button>
        <button type="button" class="btn-phone-primary" id="phone-next-2">Escolher Horário →</button>
      </div>
    `;

    body.querySelectorAll('[data-toggle-upsell]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.toggleUpsell;
        if (state.phone.upsellIds.has(id)) state.phone.upsellIds.delete(id);
        else state.phone.upsellIds.add(id);
        renderPhoneStep();
      });
    });

    document.getElementById('phone-back-2').addEventListener('click', () => {
      state.phone.step = 1;
      renderPhoneStep();
    });
    document.getElementById('phone-next-2').addEventListener('click', () => {
      state.phone.step = 3;
      renderPhoneStep();
    });
    return;
  }

  if (step === 3) {
    const proSelected =
      data.professionals.find((p) => p.id === state.phone.professionalId) || data.professionals[0];
    const currentDayObj =
      data.calendarDays.find((d) => d.id === state.phone.dayId) || data.calendarDays[0];
    const dayBusySlots = state.appointments
      .filter(
        (a) =>
          a.dateFormatted === currentDayObj.dateFormatted &&
          a.status !== 'canceled' &&
          a.barberName === proSelected.name &&
          a.id !== state.phone.reschedulingBookingId
      )
      .map((a) => a.time);

    const toastHtml = state.phone.repeatToast
      ? `<div class="phone-repeat-toast">${state.phone.repeatToast}</div>`
      : '';

    body.innerHTML = `
      ${toastHtml}
      <strong style="font-size:0.8rem;">${data.labels.proLabel}</strong>
      <div class="phone-chip-grid">
        ${data.professionals
          .map(
            (pro) => `
            <button type="button" class="phone-chip ${pro.id === state.phone.professionalId ? 'selected' : ''}" data-pick-pro="${pro.id}">
              ${pro.name}
            </button>
          `
          )
          .join('')}
      </div>

      <strong style="font-size:0.8rem;">Escolha o Dia</strong>
      <div class="phone-mini-cal">
        ${data.calendarDays
          .map(
            (d) => `
            <button type="button" class="phone-cal-day ${d.id === state.phone.dayId ? 'selected' : ''}" data-pick-day-id="${d.id}">
              <span>${d.weekday}</span>
              <strong>${d.dateNum}</strong>
            </button>
          `
          )
          .join('')}
      </div>

      <strong style="font-size:0.8rem;">Horário Livre</strong>
      <div class="phone-chip-grid" style="grid-template-columns:repeat(3,1fr);">
        ${CALENDAR_SLOTS.map((slot) => {
          const isCurrentOld =
            reschedulingApt &&
            reschedulingApt.dayId === state.phone.dayId &&
            reschedulingApt.time === slot;
          const isBusy = dayBusySlots.includes(slot);
          const isSelected = slot === state.phone.slot;
          return `
            <button
              type="button"
              class="phone-chip ${isSelected ? 'selected' : ''} ${isCurrentOld ? 'is-current-slot' : ''}"
              data-pick-slot="${slot}"
              ${isBusy ? 'style="opacity:0.45;" title="Horário ocupado neste profissional"' : ''}
            >
              ${slot}${isCurrentOld ? ' • Atual' : ''}
            </button>
          `;
        }).join('')}
      </div>

      <div class="phone-nav-row">
        <button type="button" class="btn-phone-back" id="phone-back-3">←</button>
        <button type="button" class="btn-phone-primary" id="phone-next-3">
          ${reschedulingApt ? 'Confirmar Novo Horário ✓' : 'Finalizar →'}
        </button>
      </div>
    `;

    body.querySelectorAll('[data-pick-pro]').forEach((b) =>
      b.addEventListener('click', () => {
        state.phone.professionalId = b.dataset.pickPro;
        renderPhoneStep();
      })
    );
    body.querySelectorAll('[data-pick-day-id]').forEach((b) =>
      b.addEventListener('click', () => {
        state.phone.dayId = b.dataset.pickDayId;
        state.calendar.selectedDayId = b.dataset.pickDayId;
        renderPhoneStep();
        renderCalendar();
      })
    );
    body.querySelectorAll('[data-pick-slot]').forEach((b) =>
      b.addEventListener('click', () => {
        state.phone.slot = b.dataset.pickSlot;
        renderPhoneStep();
      })
    );

    document.getElementById('phone-back-3').addEventListener('click', () => {
      state.phone.repeatToast = '';
      state.phone.step = 2;
      renderPhoneStep();
    });

    document.getElementById('phone-next-3').addEventListener('click', () => {
      state.phone.repeatToast = '';
      if (reschedulingApt) {
        const dayObj =
          data.calendarDays.find((d) => d.id === state.phone.dayId) || data.calendarDays[0];
        reschedulingApt.barberId = proSelected.id;
        reschedulingApt.barberName = proSelected.name;
        reschedulingApt.dayId = dayObj.id;
        reschedulingApt.dayKey = dayObj.dayKey;
        reschedulingApt.dayLabel = dayObj.label;
        reschedulingApt.weekdayName = dayObj.weekdayName;
        reschedulingApt.dateFormatted = dayObj.dateFormatted;
        reschedulingApt.time = state.phone.slot;
        reschedulingApt.status = 'confirmed';
        reschedulingApt.isNewNow = true;
        reschedulingApt.isRescheduled = true;

        state.phone.lastTicket = reschedulingApt;
        state.phone.reschedulingBookingId = null;
        state.phone.step = 4;
        state.calendar.selectedDayId = dayObj.id;
        state.calendar.proFilter = 'all';
        savePersistentState();
        renderPhoneApp();
        renderDashboard(true);
        renderHeroDeck();
        return;
      }
      state.phone.step = 4;
      renderPhoneStep();
    });
    return;
  }

  if (state.phone.lastTicket) {
    const t = state.phone.lastTicket;
    const fullService = getFullServiceDisplay(t);
    const fullDateLabel = `${t.weekdayName}, ${t.dateFormatted} às ${t.time}`;
    const waMsg = encodeURIComponent(
      `Olá! ${t.isRescheduled ? 'Reagendei' : 'Acabei de agendar'} *${fullService}* com *${t.barberName}* para *${fullDateLabel}* (${formatBRL(t.price)}).`
    );

    body.innerHTML = `
      <div class="holo-ticket">
        <span style="font-family:var(--font-tech);font-size:0.68rem;color:var(--accent-1);">
          ${t.isRescheduled ? '✦ REAGENDADO COM SUCESSO' : '✦ TICKET VIP CONFIRMADO'}
        </span>
        <strong>${t.clientName}</strong>
        <small style="color:var(--text-muted)">${fullService}</small>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:0.8rem;margin-top:4px;">
          <span>${t.barberName} • ${fullDateLabel}</span>
          <strong style="color:#74f29d;white-space:nowrap;">${formatBRL(t.price)}</strong>
        </div>
      </div>

      <a
        href="https://wa.me/${SHOP_CONFIG.whatsappNumber}?text=${waMsg}"
        target="_blank"
        rel="noopener noreferrer"
        class="btn-wa-ticket"
      >
        ${UI_ICONS.whatsapp}
        <span>Enviar Comprovante no WhatsApp</span>
      </a>
      <button type="button" class="btn-phone-secondary-dark" id="phone-new-booking">
        Novo agendamento teste
      </button>
    `;

    document.getElementById('phone-new-booking').addEventListener('click', () => {
      state.phone.lastTicket = null;
      state.phone.step = 1;
      state.phone.upsellIds.clear();
      renderPhoneApp();
    });
    return;
  }

  body.innerHTML = `
    <label style="font-size:0.78rem;color:var(--text-muted);">Seu Nome</label>
    <input
      type="text"
      id="input-client-name"
      class="phone-input"
      placeholder="Ex: ${data.activeDemoClient.name}"
      value="${state.phone.clientName}"
    />

    <label style="font-size:0.78rem;color:var(--text-muted);">WhatsApp</label>
    <input
      type="tel"
      id="input-client-phone"
      class="phone-input"
      placeholder="${data.activeDemoClient.phone}"
      value="${state.phone.clientPhone}"
    />

    <div style="padding:10px;border-radius:11px;background:rgba(255,255,255,0.04);font-size:0.8rem;display:flex;justify-content:space-between;">
      <span>Total (${selectedService.shortName})</span>
      <strong style="color:var(--accent-1)">${formatBRL(totalValue)}</strong>
    </div>

    <div class="phone-nav-row">
      <button type="button" class="btn-phone-back" id="phone-back-4">←</button>
      <button type="button" class="btn-phone-primary" id="phone-confirm-btn">Confirmar ✓</button>
    </div>
  `;

  const nameInput = document.getElementById('input-client-name');
  const phoneInput = document.getElementById('input-client-phone');

  nameInput.addEventListener('input', (e) => {
    state.phone.clientName = e.target.value;
  });

  phoneInput.addEventListener('input', (e) => {
    e.target.value = maskPhoneBR(e.target.value);
    state.phone.clientPhone = e.target.value;
  });

  document.getElementById('phone-back-4').addEventListener('click', () => {
    state.phone.step = 3;
    renderPhoneStep();
  });

  document.getElementById('phone-confirm-btn').addEventListener('click', () => {
    const cleanName = (state.phone.clientName || '').trim() || data.activeDemoClient.name;
    const cleanPhone = (state.phone.clientPhone || '').trim() || data.activeDemoClient.phone;
    const pro =
      data.professionals.find((p) => p.id === state.phone.professionalId) || data.professionals[0];
    const dayObj =
      data.calendarDays.find((d) => d.id === state.phone.dayId) || data.calendarDays[0];

    const extrasList = selectedUpsells.map((u) => ({
      id: u.id,
      name: resolveUpsellShort(u),
      price: u.price
    }));

    const newApt = {
      id: `apt-${Date.now()}`,
      clientName: cleanName,
      clientPhone: cleanPhone,
      serviceId: selectedService.id,
      serviceName: selectedService.shortName,
      extras: extrasList,
      barberId: pro.id,
      barberName: pro.name,
      dayKey: dayObj.dayKey,
      dayId: dayObj.id,
      dayLabel: dayObj.label,
      weekdayName: dayObj.weekdayName,
      dateFormatted: dayObj.dateFormatted,
      time: state.phone.slot,
      price: totalValue,
      paymentTag: selectedService.requiresPix ? 'Pix Pago' : 'WhatsApp',
      status: 'confirmed',
      createdAt: Date.now(),
      isNewNow: true,
      isRescheduled: false
    };

    state.appointments.unshift(newApt);
    state.phone.lastTicket = newApt;
    state.calendar.selectedDayId = dayObj.id;
    state.calendar.proFilter = 'all';
    upsertClientProfile(cleanPhone, cleanName, { name: cleanName, phone: cleanPhone });
    savePersistentState();
    renderPhoneApp();
    renderDashboard(true);
    renderHeroDeck();
  });
}

function renderDashboard(triggerFlash = false) {
  const activeApts = state.appointments.filter((a) => a.status !== 'canceled');
  const revenue = activeApts.reduce((sum, item) => sum + item.price, 0);
  const doneCount = state.appointments.filter((item) => item.status === 'completed').length;

  document.getElementById('dash-revenue').textContent = formatBRL(revenue);
  document.getElementById('dash-count').textContent = String(activeApts.length);
  document.getElementById('dash-done-count').textContent = String(doneCount);

  renderCalendar();

  if (triggerFlash) {
    const panel = document.getElementById('bench-dashboard');
    panel.classList.remove('flash-gold');
    void panel.offsetWidth;
    panel.classList.add('flash-gold');
    setTimeout(() => panel.classList.remove('flash-gold'), 1200);
  }
}

/* =========================================================
   CYBER-AGENDA 360° (TIMELINE + MEMÓRIA DO CORTE)
   ========================================================= */
function renderCalendar() {
  const data = getThemeData();
  document.getElementById('cal-month-label').textContent = data.calendarLabel;

  const activeCount = state.appointments.filter((a) => a.status !== 'canceled').length;
  const baseOcc = 68;
  const extraOcc = Math.min(30, Math.round(activeCount * 0.9));
  const totalOcc = Math.min(99, baseOcc + extraOcc);
  document.getElementById('cal-occ-badge').textContent = `${totalOcc}% Lotado 🔥`;
  document.getElementById('cal-occ-fill').style.width = `${totalOcc}%`;

  const proBox = document.getElementById('cal-pro-filters');
  const pros = [{ id: 'all', name: 'Todos' }, ...data.professionals];
  proBox.innerHTML = pros
    .map(
      (p) => `
      <button
        type="button"
        class="cal-pro-pill ${state.calendar.proFilter === p.name || (p.id === 'all' && state.calendar.proFilter === 'all') ? 'active' : ''}"
        data-cal-pro="${p.id === 'all' ? 'all' : p.name}"
      >
        ${p.name}
      </button>
    `
    )
    .join('');

  proBox.querySelectorAll('[data-cal-pro]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.calendar.proFilter = btn.dataset.calPro;
      renderCalendar();
    });
  });

  const weekGrid = document.getElementById('cal-week-grid');
  weekGrid.innerHTML = data.calendarDays
    .map((day) => {
      const dayCount = state.appointments.filter((a) => {
        const matchDay = a.dateFormatted === day.dateFormatted && a.status !== 'canceled';
        const matchPro =
          state.calendar.proFilter === 'all' || a.barberName === state.calendar.proFilter;
        return matchDay && matchPro;
      }).length;
      const isSelected = state.calendar.selectedDayId === day.id;
      const occ = Math.min(99, day.baseOcc + dayCount * 2);

      return `
        <button
          type="button"
          class="cal-day-cell ${day.isPrime ? 'is-prime' : ''} ${isSelected ? 'is-selected' : ''}"
          data-cal-day="${day.id}"
        >
          <span class="cal-day-name">${day.weekday}</span>
          <strong class="cal-day-num">${day.dateNum}</strong>
          <div class="cal-day-indicator">
            ${
              day.isPrime
                ? `<span>👑</span><div class="cal-prime-bar"><span style="width:${occ}%"></span></div>`
                : `<span class="cal-dot-free"></span><span>${dayCount}</span>`
            }
          </div>
        </button>
      `;
    })
    .join('');

  weekGrid.querySelectorAll('[data-cal-day]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.calendar.selectedDayId = btn.dataset.calDay;
      renderCalendar();
    });
  });

  const selectedDay =
    data.calendarDays.find((d) => d.id === state.calendar.selectedDayId) || data.calendarDays[0];

  const dayApts = state.appointments.filter((a) => {
    const matchDay = a.dateFormatted === selectedDay.dateFormatted && a.status !== 'canceled';
    const matchPro =
      state.calendar.proFilter === 'all' || a.barberName === state.calendar.proFilter;
    return matchDay && matchPro;
  });

  const freeCount = CALENDAR_SLOTS.filter((s) => !dayApts.some((a) => a.time === s)).length;
  document.getElementById('cal-selected-day-title').textContent =
    `Grade de Horários • ${selectedDay.label}`;
  document.getElementById('cal-day-count-pill').textContent =
    `${dayApts.length} ag. • ${freeCount} ${freeCount === 1 ? 'vaga' : 'vagas'}`;

  const slotsGrid = document.getElementById('cal-slots-grid');
  slotsGrid.innerHTML = CALENDAR_SLOTS.map((slot) => {
    const slotApts = dayApts.filter((a) => a.time === slot);
    if (slotApts.length > 0) {
      return slotApts
        .map((apt, idx) => {
          const isPix = String(apt.paymentTag || '').toLowerCase().includes('pix');
          const isCompleted = apt.status === 'completed';
          const foundProfile = findClientProfile(apt.clientPhone, apt.clientName);
          const techNote = foundProfile?.profile?.technicalNote;
          const techHtml = techNote
            ? `<span class="cal-slot-tech-note">✂️ ${data.labels.noteLabel}: ${techNote}</span>`
            : '';

          return `
            <div class="cal-timeline-row">
              <span class="cal-row-time">${idx === 0 ? slot : ''}</span>
              <div class="cal-slot-occupied ${isPix ? 'is-pix' : 'is-wa'} ${apt.isNewNow ? 'is-new-now' : ''} ${isCompleted ? 'is-done' : ''}">
                <div class="cal-slot-info">
                  <span class="cal-slot-client">${apt.clientName}</span>
                  <span class="cal-slot-meta">${getFullServiceDisplay(apt)} • ${apt.barberName}</span>
                  ${techHtml}
                </div>
                <div class="cal-slot-right">
                  <span class="cal-slot-badge ${apt.isNewNow ? 'new-now' : isPix ? 'is-pix' : ''}">
                    ${apt.isNewNow ? 'NOVO AGORA' : isCompleted ? 'Concluído' : isPix ? 'Pix Pago' : 'WhatsApp'}
                  </span>
                  <strong class="cal-slot-price">${formatBRL(apt.price)}</strong>
                  <button type="button" class="btn-finish-cut" data-finish-id="${apt.id}">
                    ${isCompleted ? '✓' : data.labels.finishBtn}
                  </button>
                </div>
              </div>
            </div>
          `;
        })
        .join('');
    }

    return `
      <div class="cal-timeline-row">
        <span class="cal-row-time">${slot}</span>
        <button type="button" class="cal-slot-free" data-free-slot="${slot}">
          <span>+ Horário Livre</span>
          <small>Agendar neste horário →</small>
        </button>
      </div>
    `;
  }).join('');

  slotsGrid.querySelectorAll('[data-finish-id]').forEach((btn) => {
    btn.addEventListener('click', () => toggleCompleteBooking(btn.dataset.finishId));
  });

  slotsGrid.querySelectorAll('[data-free-slot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.phone.view = 'book';
      state.phone.dayId = selectedDay.id;
      state.phone.slot = btn.dataset.freeSlot;
      state.phone.lastTicket = null;
      state.phone.reschedulingBookingId = null;
      state.phone.step = 3;
      renderPhoneApp();
      document.getElementById('palco-vivo').scrollIntoView({ behavior: 'smooth' });
    });
  });
}

/* =========================================================
   CANVAS HERO PARTICLES (DPR <= 1.5, 22 PARTÍCULAS, OBSERVER)
   ========================================================= */
function initHeroCanvasAndParallax() {
  const heroSection = document.getElementById('hero');
  const canvas = document.getElementById('hero-particles');
  const ctx = canvas.getContext('2d');
  const watermarks = document.querySelectorAll('.watermark');
  let width = 0;
  let height = 0;
  let rafId = null;
  let isHeroVisible = true;
  const mouse = { x: -999, y: -999 };

  const particles = Array.from({ length: 22 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: Math.random() * 1.7 + 0.6,
    vx: (Math.random() - 0.5) * 0.0004,
    vy: (Math.random() - 0.5) * 0.0004
  }));

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = canvas.offsetWidth;
    height = canvas.offsetHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  window.addEventListener('mousemove', (e) => {
    if (!isHeroVisible) return;
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    const dx = (e.clientX / window.innerWidth - 0.5) * 28;
    const dy = (e.clientY / window.innerHeight - 0.5) * 28;
    watermarks.forEach((wm) => {
      const depth = Number(wm.dataset.depth || 0.03);
      wm.style.transform = `translate3d(${dx * depth * 18}px, ${dy * depth * 18}px, 0)`;
    });
  });

  const tick = () => {
    if (!isHeroVisible || document.hidden) {
      rafId = null;
      return;
    }

    ctx.clearRect(0, 0, width, height);
    const isSalon = state.theme === 'salon';
    const rgb = isSalon ? '244, 168, 196' : '245, 176, 65';

    if (mouse.y > 0 && mouse.y < height) {
      ctx.strokeStyle = `rgba(${rgb}, 0.1)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, mouse.y);
      ctx.lineTo(width, mouse.y);
      ctx.stroke();
    }

    particles.forEach((p) => {
      p.x = (p.x + p.vx + 1) % 1;
      p.y = (p.y + p.vy + 1) % 1;
      const px = p.x * width;
      const py = p.y * height;

      ctx.fillStyle = `rgba(${rgb}, 0.52)`;
      ctx.beginPath();
      ctx.arc(px, py, p.r, 0, Math.PI * 2);
      ctx.fill();

      const dist = Math.hypot(px - mouse.x, py - mouse.y);
      if (dist < 130) {
        ctx.strokeStyle = `rgba(${rgb}, ${(1 - dist / 130) * 0.32})`;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.stroke();
      }
    });

    rafId = requestAnimationFrame(tick);
  };

  const ensureLoop = () => {
    if (isHeroVisible && !document.hidden && !rafId) {
      rafId = requestAnimationFrame(tick);
    }
  };

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        isHeroVisible = entries[0].isIntersecting;
        if (isHeroVisible) ensureLoop();
        else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(heroSection);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    } else {
      ensureLoop();
    }
  });

  ensureLoop();
}

/* =========================================================
   BOTÕES MAGNÉTICOS & MODAL COMPLETO "HISTÓRICO & CLIENTES"
   ========================================================= */
function initMagneticButtons() {
  document.querySelectorAll('.btn-magnetic').forEach((btn) => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) * 0.2;
      const y = (e.clientY - rect.top - rect.height / 2) * 0.2;
      btn.style.transform = `translate(${x}px, ${y}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = 'translate(0, 0)';
    });
  });
}

function getFilteredBookings() {
  const { query, dayId, time, barber, status } = state.modalFilters;
  const normQuery = normalizeText(query);
  const queryDigits = normalizePhone(query);

  return state.appointments.filter((apt) => {
    if (dayId !== 'all' && apt.dayId !== dayId) return false;
    if (barber !== 'all' && apt.barberName !== barber) return false;
    if (status !== 'all' && apt.status !== status) return false;

    if (time !== 'all') {
      const hour = Number(String(apt.time || '00:00').split(':')[0]);
      if (time === 'morning' && !(hour >= 8 && hour < 12)) return false;
      else if (time === 'afternoon' && !(hour >= 12 && hour < 18)) return false;
      else if (time === 'night' && !(hour >= 18)) return false;
      else if (!['morning', 'afternoon', 'night'].includes(time) && apt.time !== time) return false;
    }

    if (normQuery) {
      const matchName = normalizeText(apt.clientName).includes(normQuery);
      const matchService = normalizeText(getFullServiceDisplay(apt)).includes(normQuery);
      const matchPhone =
        queryDigits.length > 0
          ? normalizePhone(apt.clientPhone).includes(queryDigits)
          : String(apt.clientPhone || '').toLowerCase().includes(normQuery);
      if (!matchName && !matchService && !matchPhone) return false;
    }

    return true;
  });
}

function initModal() {
  const modal = document.getElementById('history-modal');
  const openBtn = document.getElementById('btn-open-history');
  const closeBtn = document.getElementById('btn-close-modal');
  const searchInput = document.getElementById('modal-search-input');
  const daySelect = document.getElementById('modal-filter-day');
  const timeSelect = document.getElementById('modal-filter-time');
  const barberSelect = document.getElementById('modal-filter-barber');
  const statusBox = document.getElementById('modal-filter-status');
  const list = document.getElementById('modal-history-list');

  const populateFilterSelects = () => {
    const data = getThemeData();
    daySelect.innerHTML = `
      <option value="all">Todos os dias</option>
      ${data.calendarDays.map((d) => `<option value="${d.id}">${d.label}</option>`).join('')}
    `;
    daySelect.value = state.modalFilters.dayId;

    timeSelect.innerHTML = `
      <option value="all">Todos os horários</option>
      <option value="morning">Manhã (08h–12h)</option>
      <option value="afternoon">Tarde (12h–18h)</option>
      <option value="night">Noite (18h+)</option>
      ${CALENDAR_SLOTS.map((s) => `<option value="${s}">${s}</option>`).join('')}
    `;
    timeSelect.value = state.modalFilters.time;

    barberSelect.innerHTML = `
      <option value="all">${data.labels.proFilterAll}</option>
      ${data.professionals.map((p) => `<option value="${p.name}">${p.name}</option>`).join('')}
    `;
    barberSelect.value = state.modalFilters.barber;
  };

  const renderModalList = () => {
    const data = getThemeData();
    const filtered = getFilteredBookings();
    const activeRevenue = filtered
      .filter((a) => a.status !== 'canceled')
      .reduce((sum, a) => sum + a.price, 0);

    document.getElementById('modal-kpi-revenue').textContent = formatBRL(activeRevenue);
    document.getElementById('modal-kpi-count').textContent = String(filtered.length);

    statusBox.querySelectorAll('[data-status-filter]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.statusFilter === state.modalFilters.status);
    });

    if (filtered.length === 0) {
      list.innerHTML = `<p style="color:var(--text-muted);font-size:0.86rem;padding:12px 0;">Nenhum agendamento encontrado para esses filtros.</p>`;
      return;
    }

    const statusLabels = {
      confirmed: 'Confirmado',
      completed: 'Concluído',
      canceled: 'Cancelado'
    };

    list.innerHTML = filtered
      .map((a) => {
        const fullService = getFullServiceDisplay(a);
        const foundProfile = findClientProfile(a.clientPhone, a.clientName);
        const noteVal = foundProfile?.profile?.technicalNote || '';
        const waMsg = encodeURIComponent(
          `Olá ${a.clientName}! Lembrando do seu horário de *${fullService}* com *${a.barberName}* em *${a.dayLabel} às ${a.time}* (${formatBRL(a.price)}).`
        );

        return `
          <div class="modal-apt-card">
            <div class="modal-apt-row">
              <div class="timeline-meta">
                <strong>${a.clientName} • ${a.clientPhone || ''}</strong>
                <span>${a.weekdayName} (${a.dateFormatted}) às ${a.time} • ${fullService} • ${a.barberName}</span>
              </div>
              <div class="modal-apt-actions">
                <span class="status-pill ${a.status}">${statusLabels[a.status]}</span>
                <strong style="color:var(--accent-1);font-family:'Space Grotesk',sans-serif;margin:0 4px;">${formatBRL(a.price)}</strong>
                ${
                  a.status === 'confirmed'
                    ? `<button type="button" class="btn-modal-complete" data-modal-complete="${a.id}">Concluir</button>`
                    : a.status === 'completed'
                      ? `<button type="button" class="btn-modal-complete" data-modal-complete="${a.id}">Reabrir</button>`
                      : ''
                }
                <a
                  href="https://wa.me/${SHOP_CONFIG.whatsappNumber}?text=${waMsg}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn-modal-wa"
                >
                  WhatsApp
                </a>
                ${
                  a.status === 'confirmed'
                    ? `<button type="button" class="btn-modal-cancel" data-cancel-apt="${a.id}">Cancelar</button>`
                    : ''
                }
              </div>
            </div>

            <div class="modal-tech-box">
              <span class="modal-tech-label">✂️ Ficha Técnica de Bancada (${data.labels.noteLabel})</span>
              <div class="modal-tech-controls">
                <input
                  type="text"
                  class="modal-tech-input"
                  data-tech-input="${a.id}"
                  placeholder="Ex: Zero alta, topo na tesoura..."
                  value="${noteVal.replace(/"/g, '&quot;')}"
                />
                <button
                  type="button"
                  class="btn-save-tech"
                  data-save-tech="${a.id}"
                  data-client-phone="${a.clientPhone}"
                  data-client-name="${a.clientName}"
                >
                  Salvar Ficha
                </button>
              </div>
            </div>
          </div>
        `;
      })
      .join('');

    list.querySelectorAll('[data-modal-complete]').forEach((btn) => {
      btn.addEventListener('click', () => {
        toggleCompleteBooking(btn.dataset.modalComplete);
        renderModalList();
      });
    });

    list.querySelectorAll('[data-cancel-apt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        cancelBooking(btn.dataset.cancelApt);
        renderModalList();
      });
    });

    list.querySelectorAll('[data-save-tech]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const aptId = btn.dataset.saveTech;
        const input = list.querySelector(`[data-tech-input="${aptId}"]`);
        const note = (input?.value || '').trim();
        upsertClientProfile(btn.dataset.clientPhone, btn.dataset.clientName, {
          name: btn.dataset.clientName,
          phone: btn.dataset.clientPhone,
          technicalNote: note
        });
        btn.classList.add('saved');
        btn.textContent = 'Salvo ✓';
        renderCalendar();
        setTimeout(() => {
          btn.classList.remove('saved');
          btn.textContent = 'Salvar Ficha';
        }, 1600);
      });
    });
  };

  openBtn.addEventListener('click', () => {
    populateFilterSelects();
    searchInput.value = state.modalFilters.query;
    renderModalList();
    modal.hidden = false;
  });

  searchInput.addEventListener('input', (e) => {
    state.modalFilters.query = e.target.value;
    renderModalList();
  });
  daySelect.addEventListener('change', (e) => {
    state.modalFilters.dayId = e.target.value;
    renderModalList();
  });
  timeSelect.addEventListener('change', (e) => {
    state.modalFilters.time = e.target.value;
    renderModalList();
  });
  barberSelect.addEventListener('change', (e) => {
    state.modalFilters.barber = e.target.value;
    renderModalList();
  });

  statusBox.querySelectorAll('[data-status-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.modalFilters.status = btn.dataset.statusFilter;
      renderModalList();
    });
  });

  closeBtn.addEventListener('click', () => {
    modal.hidden = true;
  });
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.hidden = true;
  });
}

/* =========================================================
   TELA CHEIA (LINK REAL NA BIO) & ESTÚDIO DO DONO (FOTOS PRO)
   ========================================================= */
function initBioFullscreen() {
  const expandBtn = document.getElementById('btn-expand-bio');
  const closeBtn = document.getElementById('btn-close-fullscreen');
  const overlay = document.getElementById('bio-fullscreen-overlay');
  const mount = document.getElementById('bio-fullscreen-mount');
  const stageSlot = document.getElementById('phone-stage-slot');
  const phoneFrame = document.getElementById('smartphone-frame');

  const closeFullscreen = () => {
    if (overlay.hidden) return;
    stageSlot.appendChild(phoneFrame);
    overlay.hidden = true;
    document.body.style.overflow = '';
  };

  expandBtn.addEventListener('click', () => {
    mount.appendChild(phoneFrame);
    overlay.hidden = false;
    document.body.style.overflow = 'hidden';
  });

  closeBtn.addEventListener('click', closeFullscreen);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !overlay.hidden) closeFullscreen();
  });
}

function initCatalogStudioModal() {
  const modal = document.getElementById('catalog-studio-modal');
  const openBtn = document.getElementById('btn-open-catalog-studio');
  const closeBtn = document.getElementById('btn-close-studio');
  const grid = document.getElementById('studio-services-grid');
  const unlockBtn = document.getElementById('btn-studio-unlock');

  const renderStudio = () => {
    const data = getThemeData();
    const waText = encodeURIComponent(
      `Olá! Quero ativar o Plano Fundador (${SHOP_CONFIG.planPrice}/mês) do ${data.brandFull} para liberar a edição de fotos reais e serviços do meu catálogo.`
    );
    unlockBtn.href = `https://wa.me/${SHOP_CONFIG.whatsappNumber}?text=${waText}`;

    grid.innerHTML = data.services
      .map((svc) => {
        const svgMarkup = HOLOGRAMS[svc.hologramKey] ? HOLOGRAMS[svc.hologramKey]() : '';
        return `
          <div class="studio-service-card">
            <div class="studio-photo-slot" role="button" tabindex="0">
              <div class="studio-photo-holo">${svgMarkup}</div>
              <div class="studio-photo-cta">
                <strong>📸 + Foto Real (${svc.shortName})</strong>
                <span>Substitua por foto do seu trabalho • 🔒 PRO</span>
              </div>
            </div>
            <div class="studio-service-fields">
              <div>
                <strong>${svc.name}</strong>
                <div style="font-size:0.72rem;color:var(--text-muted);">${svc.duration} • ${svc.tag}</div>
              </div>
              <span class="studio-price-badge">${formatBRL(svc.price)} ✎</span>
            </div>
          </div>
        `;
      })
      .join('');

    grid.querySelectorAll('.studio-photo-slot').forEach((slot) => {
      slot.addEventListener('click', () => {
        unlockBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        unlockBtn.style.boxShadow = '0 0 28px var(--accent-1)';
        setTimeout(() => {
          unlockBtn.style.boxShadow = '';
        }, 1200);
      });
    });
  };

  openBtn.addEventListener('click', () => {
    renderStudio();
    modal.hidden = false;
  });

  closeBtn.addEventListener('click', () => {
    modal.hidden = true;
  });
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.hidden = true;
  });
}

/* =========================================================
   BOOTSTRAP
   ========================================================= */
function init() {
  document.getElementById('icon-whatsapp').innerHTML = UI_ICONS.whatsapp;
  document.getElementById('icon-radar').innerHTML = UI_ICONS.radar;

  loadPersistentState();
  applyTheme('barber');

  initHeroDeck();
  initHeroCanvasAndParallax();
  initMagneticButtons();
  initModal();
  initBioFullscreen();
  initCatalogStudioModal();

  document.querySelectorAll('.niche-btn').forEach((btn) => {
    btn.addEventListener('click', () => applyTheme(btn.dataset.niche));
  });

  // Navegação interna do Smartphone
  document.querySelectorAll('[data-phone-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.phone.view = btn.dataset.phoneView;
      renderPhoneApp();
    });
  });

  document.querySelectorAll('[data-phone-subtab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.phone.historySubtab = btn.dataset.phoneSubtab;
      renderPhoneHistoryView();
    });
  });

  document.getElementById('btn-cancel-reschedule').addEventListener('click', () => {
    state.phone.reschedulingBookingId = null;
    state.phone.repeatToast = '';
    renderPhoneStep();
  });

  ['range-cadeiras', 'range-ticket', 'range-furos'].forEach((id) => {
    document.getElementById(id).addEventListener('input', updateCalculator);
  });

  document.getElementById('btn-trigger-bot').addEventListener('click', triggerBotSimulation);

  const mobileBtn = document.getElementById('mobile-menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  mobileBtn.addEventListener('click', () => {
    const isHidden = drawer.hidden;
    drawer.hidden = !isHidden;
    mobileBtn.setAttribute('aria-expanded', String(isHidden));
  });
  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      drawer.hidden = true;
      mobileBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

document.addEventListener('DOMContentLoaded', init);
