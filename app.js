// app.js — Motor interativo Holo-Barber Dark Luxury + Hologramas Wireframe
import { UI_ICONS, WATERMARK_SVGS } from './icons.js';
import { THEME_DATA, SHOP_CONFIG, CALENDAR_SLOTS } from './data.js';
import { HOLOGRAMS } from './holograms.js';

const STORAGE_KEY = 'agendabarber_pro_appointments_v5';

const state = {
  theme: 'barber',
  activeCategory: 'all',
  botConfirmed: false,
  radarSentIds: new Set(),
  appointments: [],
  calendar: {
    selectedDayId: 'dom',
    proFilter: 'all'
  },
  heroDeck: {
    active: 'agenda',
    selectedDayId: 'dom',
    paused: false,
    elapsedMs: 0
  },
  phone: {
    step: 1,
    serviceId: null,
    upsellIds: new Set(),
    professionalId: null,
    dayId: 'dom',
    slot: '17:00',
    clientName: '',
    clientPhone: '',
    lastTicket: null
  }
};

const formatBRL = (value) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const maskPhoneBR = (raw) => {
  const digits = raw.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
};

const getThemeData = () => THEME_DATA[state.theme];

/* =========================================================
   PERSISTÊNCIA LOCALSTORAGE
   ========================================================= */
function loadAppointments() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        state.appointments = parsed;
        return;
      }
    }
  } catch {
    // Fallback silencioso
  }
  state.appointments = structuredClone(getThemeData().initialAppointments);
}

function saveAppointments() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.appointments));
  } catch {
    // Ignora falha de quota
  }
}

/* =========================================================
   MOTOR DE TEMA DINÂMICO (BARBER / SALON)
   ========================================================= */
function applyTheme(themeName) {
  state.theme = themeName;
  state.activeCategory = 'all';
  state.botConfirmed = false;
  state.radarSentIds.clear();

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

  // Mini holograma animado no canto do Passaporte VIP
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

  // Seção 4: Palco Duplo + Cyber-Agenda 360° + Black Card
  state.calendar.selectedDayId = data.calendarDays[0].id;
  state.calendar.proFilter = 'all';
  state.heroDeck.selectedDayId = data.calendarDays[0].id;
  state.heroDeck.elapsedMs = 0;
  state.phone.serviceId = data.services[0].id;
  state.phone.professionalId = data.professionals[0].id;
  state.phone.dayId = data.calendarDays[0].id;
  state.phone.slot = CALENDAR_SLOTS[4];
  state.phone.upsellIds.clear();
  state.phone.step = 1;
  state.phone.lastTicket = null;
  state.appointments = structuredClone(data.initialAppointments);
  saveAppointments();

  renderHeroDeck();

  document.getElementById('phone-crest').innerHTML =
    themeName === 'barber' ? UI_ICONS.crestBarber : UI_ICONS.crestSalon;
  document.getElementById('phone-shop-name').textContent = data.shopName;
  document.getElementById('phone-shop-tag').textContent = `${data.shopTag} • Aberto agora`;
  document.getElementById('dash-shop-title').textContent = `Controle ${data.shopName}`;
  document.getElementById('dash-seats-label').textContent = data.dashSeatsLabel;
  renderPhoneStep();
  renderDashboard();

  document.getElementById('vip-badge').textContent = data.vipPlan.badge;
  document.getElementById('vip-title').textContent = data.vipPlan.title;
  document.getElementById('vip-price').textContent = data.vipPlan.price;
  document.getElementById('vip-period').textContent = data.vipPlan.period;

  const vipCta = document.getElementById('vip-cta');
  vipCta.querySelector('span').textContent = data.vipPlan.cta;
  vipCta.href = `https://wa.me/${SHOP_CONFIG.whatsappNumber}?text=${encodeURIComponent(data.vipPlan.waText)}`;

  document.getElementById('vip-perks').innerHTML = data.vipPlan.perks
    .map((perk) => `<li>${perk}</li>`)
    .join('');

  document.getElementById('footer-brand').textContent =
    `${data.brandFull} © 2026 • Holo-Barber Dark Luxury`;
}

/* =========================================================
   HERO DECK DUPLO 3D (MINI-CALENDÁRIO + PASSAPORTE VIP)
   ========================================================= */
function setHeroDeckActive(target) {
  state.heroDeck.active = target;
  state.heroDeck.elapsedMs = 0;
  document.getElementById('deck-progress-fill').style.width = '0%';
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

  // Renderiza faixa de 7 dias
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

  // Calcula vagas e 3 slots compactos do dia selecionado
  const dayApts = state.appointments.filter((a) => a.dayId === state.heroDeck.selectedDayId);
  const freeSlots = CALENDAR_SLOTS.filter((s) => !dayApts.some((a) => a.time === s));
  const freeCount = freeSlots.length || 1;
  const targetFreeSlot = freeSlots[0] || data.heroDeckFreeSlot;

  document.getElementById('deck-vagas-badge').textContent =
    `● ${freeCount} ${freeCount === 1 ? 'VAGA HOJE' : 'VAGAS HOJE'}`;

  const occ1 = dayApts[0]
    ? {
        time: dayApts[0].time,
        client: dayApts[0].client,
        service: dayApts[0].service.split('+')[0].trim(),
        badge: dayApts[0].badge || 'Pix Pago'
      }
    : data.heroDeckSlots.occupied1;

  const occ2 = dayApts[1]
    ? {
        time: dayApts[1].time,
        client: dayApts[1].client,
        service: dayApts[1].service.split('+')[0].trim(),
        badge: dayApts[1].badge || 'Confirmado'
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
    state.phone.dayId = state.heroDeck.selectedDayId;
    state.phone.slot = targetFreeSlot;
    state.phone.lastTicket = null;
    state.phone.step = 3;
    state.calendar.selectedDayId = state.heroDeck.selectedDayId;
    renderPhoneStep();
    renderCalendar();
    document.getElementById('palco-vivo').scrollIntoView({ behavior: 'smooth' });
  });
}

function initHeroDeck() {
  const deck = document.getElementById('hero-holo-deck');
  const progressFill = document.getElementById('deck-progress-fill');
  const agendaCard = document.getElementById('hero-card-agenda');
  const passportCard = document.getElementById('hero-passport');

  bindHoloTilt(agendaCard);
  bindHoloTilt(passportCard);

  document.querySelectorAll('.deck-tab').forEach((tab) => {
    tab.addEventListener('click', () => setHeroDeckActive(tab.dataset.deckTarget));
  });

  // Clicar no card de trás traz ele para a frente
  agendaCard.addEventListener('click', () => {
    if (state.heroDeck.active !== 'agenda') setHeroDeckActive('agenda');
  });
  passportCard.addEventListener('click', () => {
    if (state.heroDeck.active !== 'passport') setHeroDeckActive('passport');
  });

  // Pausa inteligente no hover / toque
  deck.addEventListener('mouseenter', () => {
    state.heroDeck.paused = true;
  });
  deck.addEventListener('mouseleave', () => {
    state.heroDeck.paused = false;
  });
  deck.addEventListener(
    'touchstart',
    () => {
      state.heroDeck.paused = true;
    },
    { passive: true }
  );

  // Timer de 10 segundos (10000ms)
  const DURATION = 10000;
  setInterval(() => {
    if (state.heroDeck.paused) return;
    state.heroDeck.elapsedMs += 100;
    const pct = Math.min(100, (state.heroDeck.elapsedMs / DURATION) * 100);
    progressFill.style.width = `${pct}%`;

    if (state.heroDeck.elapsedMs >= DURATION) {
      const next = state.heroDeck.active === 'agenda' ? 'passport' : 'agenda';
      setHeroDeckActive(next);
    }
  }, 100);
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
   SEÇÃO 2: VITRINE HOLOGRÁFICA COM PROJEÇÕES WIREFRAME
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
      state.phone.serviceId = btn.dataset.bookService;
      state.phone.step = 2; // Vai direto para o Upsell já com o serviço selecionado
      state.phone.lastTicket = null;
      renderPhoneStep();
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
   SEÇÃO 4: PALCO DUPLO AO VIVO (SMARTPHONE + PAINEL)
   ========================================================= */
function renderPhoneStep() {
  const data = getThemeData();
  const body = document.getElementById('phone-body');
  const step = state.phone.step;

  document.querySelectorAll('.step-pill').forEach((pill) => {
    pill.classList.toggle('active', Number(pill.dataset.step) === step);
  });

  const selectedService =
    data.services.find((s) => s.id === state.phone.serviceId) || data.services[0];
  const selectedUpsells = data.upsells.filter((u) => state.phone.upsellIds.has(u.id));
  const totalValue =
    selectedService.price + selectedUpsells.reduce((acc, u) => acc + u.price, 0);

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
    body.innerHTML = `
      <strong style="font-size:0.8rem;">Profissional</strong>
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
        ${CALENDAR_SLOTS
          .map(
            (slot) => `
            <button type="button" class="phone-chip ${slot === state.phone.slot ? 'selected' : ''}" data-pick-slot="${slot}">
              ${slot}
            </button>
          `
          )
          .join('')}
      </div>

      <div class="phone-nav-row">
        <button type="button" class="btn-phone-back" id="phone-back-3">←</button>
        <button type="button" class="btn-phone-primary" id="phone-next-3">Finalizar →</button>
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
      state.phone.step = 2;
      renderPhoneStep();
    });
    document.getElementById('phone-next-3').addEventListener('click', () => {
      state.phone.step = 4;
      renderPhoneStep();
    });
    return;
  }

  if (state.phone.lastTicket) {
    const t = state.phone.lastTicket;
    const waMsg = encodeURIComponent(
      `Olá! Acabei de agendar *${t.service}* com *${t.professional}* para *${t.day} às ${t.time}* (${formatBRL(t.total)}).`
    );

    body.innerHTML = `
      <div class="holo-ticket">
        <span style="font-family:var(--font-tech);font-size:0.68rem;color:var(--accent-1);">
          ✦ TICKET VIP CONFIRMADO
        </span>
        <strong>${t.client}</strong>
        <small style="color:var(--text-muted)">${t.service}</small>
        <div style="display:flex;justify-content:space-between;font-size:0.82rem;margin-top:4px;">
          <span>${t.professional} • ${t.day} ${t.time}</span>
          <strong style="color:#74f29d">${formatBRL(t.total)}</strong>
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
      renderPhoneStep();
    });
    return;
  }

  body.innerHTML = `
    <label style="font-size:0.78rem;color:var(--text-muted);">Seu Nome</label>
    <input
      type="text"
      id="input-client-name"
      class="phone-input"
      placeholder="Ex: Lucas Mendes"
      value="${state.phone.clientName}"
    />

    <label style="font-size:0.78rem;color:var(--text-muted);">WhatsApp</label>
    <input
      type="tel"
      id="input-client-phone"
      class="phone-input"
      placeholder="(11) 99999-9999"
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
    const cleanName = (state.phone.clientName || '').trim() || 'Cliente VIP';
    const cleanPhone = (state.phone.clientPhone || '').trim() || '(11) 99876-5432';
    const pro =
      data.professionals.find((p) => p.id === state.phone.professionalId) || data.professionals[0];
    const dayObj =
      data.calendarDays.find((d) => d.id === state.phone.dayId) || data.calendarDays[0];
    const extraText = selectedUpsells
      .map((u) => resolveUpsellLabel(u).replace('+ ', ''))
      .join(' + ');
    const fullService = extraText
      ? `${selectedService.shortName} + ${extraText}`
      : selectedService.shortName;

    const newApt = {
      id: `apt-${Date.now()}`,
      client: cleanName,
      phone: cleanPhone,
      service: fullService,
      professional: pro.name,
      dayId: dayObj.id,
      day: dayObj.label,
      time: state.phone.slot,
      total: totalValue,
      badge: selectedService.requiresPix ? 'Pix Pago' : 'WhatsApp',
      status: 'pending',
      isNewNow: true
    };

    state.appointments.unshift(newApt);
    state.phone.lastTicket = newApt;
    state.calendar.selectedDayId = dayObj.id;
    state.calendar.proFilter = 'all';
    saveAppointments();
    renderPhoneStep();
    renderDashboard(true);
  });
}

function renderDashboard(triggerFlash = false) {
  const revenue = state.appointments.reduce((sum, item) => sum + item.total, 0);
  const doneCount = state.appointments.filter((item) => item.status === 'done').length;

  document.getElementById('dash-revenue').textContent = formatBRL(revenue);
  document.getElementById('dash-count').textContent = String(state.appointments.length);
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
   CYBER-AGENDA 360° (CALENDÁRIO INTERATIVO + SINCRONIA)
   ========================================================= */
function renderCalendar() {
  const data = getThemeData();
  document.getElementById('cal-month-label').textContent = data.calendarLabel;

  // Taxa de ocupação dinâmica
  const baseOcc = 76;
  const extraOcc = Math.min(22, state.appointments.length * 2);
  const totalOcc = Math.min(99, baseOcc + extraOcc);
  document.getElementById('cal-occ-badge').textContent = `${totalOcc}% Lotado 🔥`;
  document.getElementById('cal-occ-fill').style.width = `${totalOcc}%`;

  // Filtro por profissional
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

  // Grade 7 colunas (DOM..SÁB) — respeita o filtro de profissional
  const weekGrid = document.getElementById('cal-week-grid');
  weekGrid.innerHTML = data.calendarDays
    .map((day) => {
      const dayCount = state.appointments.filter((a) => {
        const matchDay = a.dayId === day.id;
        const matchPro =
          state.calendar.proFilter === 'all' || a.professional === state.calendar.proFilter;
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

  // Timeline Vertical 1 Coluna (09:00 às 20:00 — sem rolagem interna)
  const selectedDay =
    data.calendarDays.find((d) => d.id === state.calendar.selectedDayId) || data.calendarDays[0];

  const dayApts = state.appointments.filter((a) => {
    const matchDay = a.dayId === selectedDay.id;
    const matchPro =
      state.calendar.proFilter === 'all' || a.professional === state.calendar.proFilter;
    return matchDay && matchPro;
  });

  const freeCount = CALENDAR_SLOTS.filter((s) => !dayApts.some((a) => a.time === s)).length;
  document.getElementById('cal-selected-day-title').textContent =
    `Grade de Horários • ${selectedDay.label}`;
  document.getElementById('cal-day-count-pill').textContent =
    `${dayApts.length} ag. • ${freeCount} ${freeCount === 1 ? 'vaga' : 'vagas'}`;

  const slotsGrid = document.getElementById('cal-slots-grid');
  slotsGrid.innerHTML = CALENDAR_SLOTS.map((slot) => {
    const apt = dayApts.find((a) => a.time === slot);
    if (apt) {
      const isPix = String(apt.badge || '').toLowerCase().includes('pix');
      return `
        <div class="cal-timeline-row">
          <span class="cal-row-time">${slot}</span>
          <div class="cal-slot-occupied ${isPix ? 'is-pix' : 'is-wa'} ${apt.isNewNow ? 'is-new-now' : ''} ${apt.status === 'done' ? 'is-done' : ''}">
            <div class="cal-slot-info">
              <span class="cal-slot-client">${apt.client}</span>
              <span class="cal-slot-meta">${apt.service} • ${apt.professional}</span>
            </div>
            <div class="cal-slot-right">
              <span class="cal-slot-badge ${apt.isNewNow ? 'new-now' : isPix ? 'is-pix' : ''}">
                ${apt.isNewNow ? 'NOVO AGORA' : isPix ? 'Pix Pago' : 'WhatsApp'}
              </span>
              <strong class="cal-slot-price">${formatBRL(apt.total)}</strong>
              <button type="button" class="btn-finish-cut" data-finish-id="${apt.id}">
                ${apt.status === 'done' ? '✓' : 'Concluir'}
              </button>
            </div>
          </div>
        </div>
      `;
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

  // Concluir corte/atendimento
  slotsGrid.querySelectorAll('[data-finish-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = state.appointments.find((a) => a.id === btn.dataset.finishId);
      if (target) {
        target.status = target.status === 'done' ? 'pending' : 'done';
        target.isNewNow = false;
        saveAppointments();
        renderDashboard();
      }
    });
  });

  // Clicar em horário livre no calendário -> seleciona automaticamente no celular!
  slotsGrid.querySelectorAll('[data-free-slot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.phone.dayId = selectedDay.id;
      state.phone.slot = btn.dataset.freeSlot;
      state.phone.lastTicket = null;
      state.phone.step = 3;
      renderPhoneStep();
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
   BOTÕES MAGNÉTICOS & MODAL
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

function initModal() {
  const modal = document.getElementById('history-modal');
  const openBtn = document.getElementById('btn-open-history');
  const closeBtn = document.getElementById('btn-close-modal');
  const searchInput = document.getElementById('modal-search-input');
  const list = document.getElementById('modal-history-list');

  const renderModalList = () => {
    const query = (searchInput.value || '').trim().toLowerCase();
    const filtered = state.appointments.filter((a) => {
      if (!query) return true;
      return (
        a.client.toLowerCase().includes(query) ||
        String(a.phone || '').toLowerCase().includes(query) ||
        a.service.toLowerCase().includes(query)
      );
    });

    if (filtered.length === 0) {
      list.innerHTML = `<p style="color:var(--text-muted);font-size:0.86rem;">Nenhum agendamento encontrado.</p>`;
      return;
    }

    list.innerHTML = filtered
      .map((a) => {
        const waMsg = encodeURIComponent(
          `Olá! Segue meu agendamento: *${a.service}* com *${a.professional}* em *${a.day} às ${a.time}* (${formatBRL(a.total)}).`
        );
        return `
          <div class="modal-apt-card">
            <div class="timeline-meta">
              <strong>${a.client} • ${a.phone || ''}</strong>
              <span>${a.service} • ${a.day} ${a.time}</span>
            </div>
            <div class="modal-apt-actions">
              <strong style="color:var(--accent-1);font-family:var(--font-tech);margin-right:4px;">${formatBRL(a.total)}</strong>
              <a
                href="https://wa.me/${SHOP_CONFIG.whatsappNumber}?text=${waMsg}"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-modal-wa"
              >
                WhatsApp
              </a>
              <button type="button" class="btn-modal-cancel" data-cancel-apt="${a.id}">
                Cancelar
              </button>
            </div>
          </div>
        `;
      })
      .join('');

    list.querySelectorAll('[data-cancel-apt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.appointments = state.appointments.filter((a) => a.id !== btn.dataset.cancelApt);
        saveAppointments();
        renderModalList();
        renderDashboard();
        renderHeroDeck();
      });
    });
  };

  openBtn.addEventListener('click', () => {
    searchInput.value = '';
    renderModalList();
    modal.hidden = false;
  });

  searchInput.addEventListener('input', renderModalList);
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

  loadAppointments();
  applyTheme('barber');

  initHeroDeck();
  initHeroCanvasAndParallax();
  initMagneticButtons();
  initModal();

  document.querySelectorAll('.niche-btn').forEach((btn) => {
    btn.addEventListener('click', () => applyTheme(btn.dataset.niche));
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
