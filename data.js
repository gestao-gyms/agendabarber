// data.js — Configuração fácil + dados 100% dinâmicos para AgendaBarber Pro e AgendaStudio Pro

export const SHOP_CONFIG = {
  whatsappNumber: '5511999999999',
  planPrice: 'R$ 69',
  planPeriod: '/mês'
};

export const CALENDAR_SLOTS = [
  '09:00',
  '10:30',
  '12:00',
  '14:00',
  '17:00',
  '18:30'
];

export const THEME_DATA = {
  barber: {
    brandMain: 'AgendaBarber',
    brandBadge: 'PRO',
    brandFull: 'AgendaBarber Pro',
    shopName: 'Barbearia Corte Fino',
    shopTag: '@cortefino.vip',
    heroBadge: 'SISTEMA DE BANCADA • EDIÇÃO HOLOGRÁFICA',
    heroTitle: 'SEU CORTE É ARTE. SUA AGENDA TEM QUE SER VIP.',
    heroSubtitle:
      'Vitrine holográfica na sua bio que vende barba e sobrancelha sozinha, trava horário no Pix e lota sua cadeira.',
    heroCtaPrimary: 'Ver Cortes Holográficos ↓',
    heroCtaSecondary: 'Testar Demo Agora',
    passport: {
      label: 'PASSAPORTE VIP • BLACK EDITION',
      client: 'Lucas Mendes',
      service: 'Degradê Navalhado + Sobrancelha',
      schedule: 'Sexta • 19:00',
      pixBadge: 'PIX CONFIRMADO • R$ 40,00',
      serial: 'ABP-9084-VIP'
    },
    lookbookTitle: 'VITRINE DE SERVIÇOS',
    categories: [
      { id: 'all', label: 'Todos' },
      { id: 'cortes', label: 'Cortes' },
      { id: 'quimica', label: 'Química & Luzes' },
      { id: 'barba', label: 'Barba & Combo' }
    ],
    services: [
      {
        id: 'mid-fade',
        name: 'DEGRADÊ NAVALHADO',
        shortName: 'Degradê Navalhado',
        category: 'cortes',
        price: 30,
        duration: '40 min',
        tag: 'MAIS PEDIDO 🔥',
        hologramKey: 'fade',
        requiresPix: false
      },
      {
        id: 'nevou',
        name: 'NEVOU / PLATINADO GLOBAL',
        shortName: 'Nevou Platinado',
        category: 'quimica',
        price: 170,
        duration: '2h00',
        tag: 'SINAL PIX 💎',
        hologramKey: 'nevou',
        requiresPix: true
      },
      {
        id: 'tesoura',
        name: 'CORTE TODO NA TESOURA',
        shortName: 'Corte na Tesoura',
        category: 'cortes',
        price: 50,
        duration: '45 min',
        tag: 'CLÁSSICO',
        hologramKey: 'scissor',
        requiresPix: false
      },
      {
        id: 'reflexo',
        name: 'REFLEXO + SOBRANCELHA',
        shortName: 'Reflexo + Sobrancelha',
        category: 'quimica',
        price: 130,
        duration: '1h30',
        tag: 'COMBO VIP',
        hologramKey: 'reflex',
        requiresPix: true
      },
      {
        id: 'barba-terapia',
        name: 'BARBA TERAPIA + TOALHA',
        shortName: 'Barba Terapia',
        category: 'barba',
        price: 20,
        duration: '25 min',
        tag: 'UPSELL RÁPIDO',
        hologramKey: 'beard',
        requiresPix: false
      }
    ],
    upsells: [
      { id: 'sobrancelha', label: '+ Sobrancelha na Navalha', price: 10 },
      { id: 'barba-express', label: '+ Barba Express', price: 15, altFor: 'barba-terapia', altLabel: '+ Hidratação Capilar' }
    ],
    professionals: [
      { id: 'p1', name: 'Mestre Kadu' },
      { id: 'p2', name: 'Léo Navalha' },
      { id: 'p3', name: 'Rafa Blade' }
    ],
    heroDeckFreeSlot: '17:00',
    heroDeckSlots: {
      occupied1: { time: '14:00', client: 'Matheus R.', service: 'Degradê', badge: 'Pix Pago' },
      occupied2: { time: '18:30', client: 'Lucas M.', service: 'Combo VIP', badge: 'Confirmado' },
      free: { time: '17:00', label: 'Horário Livre', cta: 'Agendar agora →' }
    },
    calendarLabel: 'Novembro / Dezembro 2026',
    calendarDays: [
      { id: 'dom', weekday: 'DOM', dateNum: '29', label: 'Dom 29/11', isPrime: false, baseOcc: 45 },
      { id: 'seg', weekday: 'SEG', dateNum: '30', label: 'Seg 30/11', isPrime: false, baseOcc: 60 },
      { id: 'ter', weekday: 'TER', dateNum: '01', label: 'Ter 01/12', isPrime: false, baseOcc: 72 },
      { id: 'qua', weekday: 'QUA', dateNum: '02', label: 'Qua 02/12', isPrime: false, baseOcc: 78 },
      { id: 'qui', weekday: 'QUI', dateNum: '03', label: 'Qui 03/12', isPrime: false, baseOcc: 82 },
      { id: 'sex', weekday: 'SEX', dateNum: '04', label: 'Sex 04/12', isPrime: true, baseOcc: 95 },
      { id: 'sab', weekday: 'SÁB', dateNum: '05', label: 'Sáb 05/12', isPrime: true, baseOcc: 96 }
    ],
    bento: {
      calcTitle: 'Calculadora de Dinheiro na Gaveta',
      calcSubtitle: 'Veja quanto vaza no mês com cadeira vazia e o ganho com Upsell.',
      calcSeatsLabel: 'Cadeiras na bancada',
      calcSeatUnitSingular: 'cadeira',
      calcSeatUnitPlural: 'cadeiras',
      upsellLabel: 'Lucro extra com Upsell de Sobrancelha (+R$ 10)',
      botTitle: 'Bot WhatsApp Ao Vivo',
      botPrompt: 'Fala Lucas! Seu Degradê com Mestre Kadu é hoje às 19:00. Responda 1 para confirmar.',
      botReply: '1',
      botConfirmed: '✅ CADEIRA GARANTIDA',
      radarTitle: 'Radar de Cliente Sumido (+15 dias)',
      radarClients: [
        { id: 'r1', name: 'Gabriel Costa', info: '17 dias sem cortar o degradê' },
        { id: 'r2', name: 'Matheus Rocha', info: '21 dias sem fazer a barba' }
      ]
    },
    dashSeatsLabel: 'Cadeiras Agendadas',
    dashFinishLabel: 'Concluir Corte',
    initialAppointments: [
      // DOM 29/11 (4 agendamentos, 4 livres)
      {
        id: 'apt-dom-1',
        client: 'Bruno Henrique',
        phone: '(11) 99412-8831',
        service: 'Degradê Navalhado + Sobrancelha',
        professional: 'Mestre Kadu',
        dayId: 'dom',
        day: 'Dom 29/11',
        time: '09:00',
        total: 40,
        badge: 'WhatsApp',
        status: 'pending'
      },
      {
        id: 'apt-dom-2',
        client: 'Caio Vinícius',
        phone: '(11) 98744-1029',
        service: 'Nevou / Platinado Global',
        professional: 'Léo Navalha',
        dayId: 'dom',
        day: 'Dom 29/11',
        time: '12:00',
        total: 170,
        badge: 'Pix Pago',
        status: 'pending'
      },
      {
        id: 'apt-dom-3',
        client: 'Thiago Ferreira',
        phone: '(11) 98321-4410',
        service: 'Corte na Tesoura',
        professional: 'Rafa Blade',
        dayId: 'dom',
        day: 'Dom 29/11',
        time: '14:00',
        total: 50,
        badge: 'WhatsApp',
        status: 'pending'
      },
      {
        id: 'apt-dom-4',
        client: 'Mateus Oliveira',
        phone: '(11) 99601-2209',
        service: 'Barba Terapia + Toalha',
        professional: 'Mestre Kadu',
        dayId: 'dom',
        day: 'Dom 29/11',
        time: '17:00',
        total: 20,
        badge: 'WhatsApp',
        status: 'pending'
      },

      // SEG 30/11 (4 agendamentos, 4 livres)
      {
        id: 'apt-seg-1',
        client: 'Felipe Moraes',
        phone: '(11) 99102-3318',
        service: 'Degradê Navalhado',
        professional: 'Léo Navalha',
        dayId: 'seg',
        day: 'Seg 30/11',
        time: '09:00',
        total: 30,
        badge: 'WhatsApp',
        status: 'pending'
      },
      {
        id: 'apt-seg-2',
        client: 'André Luiz',
        phone: '(11) 98455-7721',
        service: 'Reflexo + Sobrancelha',
        professional: 'Mestre Kadu',
        dayId: 'seg',
        day: 'Seg 30/11',
        time: '10:30',
        total: 130,
        badge: 'Pix Pago',
        status: 'pending'
      },
      {
        id: 'apt-seg-3',
        client: 'Gustavo Lima',
        phone: '(11) 97211-8890',
        service: 'Corte na Tesoura + Barba',
        professional: 'Rafa Blade',
        dayId: 'seg',
        day: 'Seg 30/11',
        time: '14:00',
        total: 65,
        badge: 'WhatsApp',
        status: 'pending'
      },
      {
        id: 'apt-seg-4',
        client: 'Danilo Costa',
        phone: '(11) 99543-1200',
        service: 'Degradê Navalhado + Sobrancelha',
        professional: 'Mestre Kadu',
        dayId: 'seg',
        day: 'Seg 30/11',
        time: '18:30',
        total: 40,
        badge: 'Pix Pago',
        status: 'pending'
      },

      // TER 01/12 (5 agendamentos, 3 livres)
      {
        id: 'apt-ter-1',
        client: 'Henrique Souza',
        phone: '(11) 98812-3040',
        service: 'Degradê Navalhado',
        professional: 'Mestre Kadu',
        dayId: 'ter',
        day: 'Ter 01/12',
        time: '09:00',
        total: 30,
        badge: 'WhatsApp',
        status: 'pending'
      },
      {
        id: 'apt-ter-2',
        client: 'Murilo Ramos',
        phone: '(11) 99234-5511',
        service: 'Barba Terapia + Toalha',
        professional: 'Léo Navalha',
        dayId: 'ter',
        day: 'Ter 01/12',
        time: '10:30',
        total: 20,
        badge: 'WhatsApp',
        status: 'pending'
      },
      {
        id: 'apt-ter-3',
        client: 'Vitor Hugo',
        phone: '(11) 98119-6677',
        service: 'Nevou / Platinado Global',
        professional: 'Léo Navalha',
        dayId: 'ter',
        day: 'Ter 01/12',
        time: '14:00',
        total: 170,
        badge: 'Pix Pago',
        status: 'pending'
      },
      {
        id: 'apt-ter-4',
        client: 'Rodrigo Alves',
        phone: '(11) 97701-9988',
        service: 'Corte na Tesoura',
        professional: 'Rafa Blade',
        dayId: 'ter',
        day: 'Ter 01/12',
        time: '17:00',
        total: 50,
        badge: 'WhatsApp',
        status: 'pending'
      },
      {
        id: 'apt-ter-5',
        client: 'Eduardo Pires',
        phone: '(11) 99444-1122',
        service: 'Degradê Navalhado + Sobrancelha',
        professional: 'Mestre Kadu',
        dayId: 'ter',
        day: 'Ter 01/12',
        time: '18:30',
        total: 40,
        badge: 'Pix Pago',
        status: 'pending'
      },

      // QUA 02/12 (5 agendamentos, 3 livres)
      {
        id: 'apt-qua-1',
        client: 'Rafael Teixeira',
        phone: '(11) 98200-4455',
        service: 'Degradê Navalhado + Barba',
        professional: 'Mestre Kadu',
        dayId: 'qua',
        day: 'Qua 02/12',
        time: '09:00',
        total: 45,
        badge: 'Pix Pago',
        status: 'pending'
      },
      {
        id: 'apt-qua-2',
        client: 'Leandro Dias',
        phone: '(11) 99188-7766',
        service: 'Corte na Tesoura',
        professional: 'Rafa Blade',
        dayId: 'qua',
        day: 'Qua 02/12',
        time: '12:00',
        total: 50,
        badge: 'WhatsApp',
        status: 'pending'
      },
      {
        id: 'apt-qua-3',
        client: 'Marcos Paulo',
        phone: '(11) 98555-3322',
        service: 'Reflexo + Sobrancelha',
        professional: 'Léo Navalha',
        dayId: 'qua',
        day: 'Qua 02/12',
        time: '14:00',
        total: 130,
        badge: 'Pix Pago',
        status: 'pending'
      },
      {
        id: 'apt-qua-4',
        client: 'Jean Carlos',
        phone: '(11) 97333-2211',
        service: 'Degradê Navalhado',
        professional: 'Mestre Kadu',
        dayId: 'qua',
        day: 'Qua 02/12',
        time: '17:00',
        total: 30,
        badge: 'WhatsApp',
        status: 'pending'
      },
      {
        id: 'apt-qua-5',
        client: 'Vinícius Rocha',
        phone: '(11) 99666-8899',
        service: 'Barba Terapia + Sobrancelha',
        professional: 'Rafa Blade',
        dayId: 'qua',
        day: 'Qua 02/12',
        time: '18:30',
        total: 30,
        badge: 'WhatsApp',
        status: 'pending'
      },

      // QUI 03/12 (5 agendamentos, 3 livres)
      {
        id: 'apt-qui-1',
        client: 'Diego Martins',
        phone: '(11) 98777-1010',
        service: 'Degradê Navalhado + Sobrancelha',
        professional: 'Mestre Kadu',
        dayId: 'qui',
        day: 'Qui 03/12',
        time: '10:30',
        total: 40,
        badge: 'WhatsApp',
        status: 'pending'
      },
      {
        id: 'apt-qui-2',
        client: 'Renato Barbosa',
        phone: '(11) 99333-4545',
        service: 'Corte na Tesoura',
        professional: 'Rafa Blade',
        dayId: 'qui',
        day: 'Qui 03/12',
        time: '12:00',
        total: 50,
        badge: 'WhatsApp',
        status: 'pending'
      },
      {
        id: 'apt-qui-3',
        client: 'Gabriel Nunes',
        phone: '(11) 98111-7878',
        service: 'Nevou / Platinado Global',
        professional: 'Léo Navalha',
        dayId: 'qui',
        day: 'Qui 03/12',
        time: '14:00',
        total: 170,
        badge: 'Pix Pago',
        status: 'pending'
      },
      {
        id: 'apt-qui-4',
        client: 'Cauã Pereira',
        phone: '(11) 97555-9090',
        service: 'Degradê Navalhado',
        professional: 'Mestre Kadu',
        dayId: 'qui',
        day: 'Qui 03/12',
        time: '18:30',
        total: 30,
        badge: 'Pix Pago',
        status: 'pending'
      },

      // SEX 04/12 (6 agendamentos, 2 livres)
      {
        id: 'apt-sex-1',
        client: 'Thiago Ribeiro',
        phone: '(11) 98444-5656',
        service: 'Degradê Navalhado + Sobrancelha',
        professional: 'Mestre Kadu',
        dayId: 'sex',
        day: 'Sex 04/12',
        time: '09:00',
        total: 40,
        badge: 'Pix Pago',
        status: 'pending'
      },
      {
        id: 'apt-sex-2',
        client: 'Samuel Gomes',
        phone: '(11) 99123-9876',
        service: 'Barba Terapia + Toalha',
        professional: 'Léo Navalha',
        dayId: 'sex',
        day: 'Sex 04/12',
        time: '10:30',
        total: 20,
        badge: 'WhatsApp',
        status: 'pending'
      },
      {
        id: 'apt-sex-3',
        client: 'Wesley Cardoso',
        phone: '(11) 98654-3210',
        service: 'Degradê Navalhado + Barba',
        professional: 'Mestre Kadu',
        dayId: 'sex',
        day: 'Sex 04/12',
        time: '14:00',
        total: 45,
        badge: 'Pix Pago',
        status: 'pending'
      },
      {
        id: 'apt-sex-4',
        client: 'Igor Santana',
        phone: '(11) 98111-3344',
        service: 'Corte na Tesoura',
        professional: 'Rafa Blade',
        dayId: 'sex',
        day: 'Sex 04/12',
        time: '17:00',
        total: 50,
        badge: 'WhatsApp',
        status: 'pending'
      },
      {
        id: 'apt-sex-5',
        client: 'Lucas Mendes',
        phone: '(11) 97722-0011',
        service: 'Reflexo + Sobrancelha',
        professional: 'Mestre Kadu',
        dayId: 'sex',
        day: 'Sex 04/12',
        time: '18:30',
        total: 130,
        badge: 'Pix Pago',
        status: 'pending'
      },

      // SÁB 05/12 (6 agendamentos, 2 livres)
      {
        id: 'apt-sab-1',
        client: 'Jonathan Melo',
        phone: '(11) 98333-1100',
        service: 'Degradê Navalhado',
        professional: 'Rafa Blade',
        dayId: 'sab',
        day: 'Sáb 05/12',
        time: '09:00',
        total: 30,
        badge: 'Pix Pago',
        status: 'pending'
      },
      {
        id: 'apt-sab-2',
        client: 'Pedro Augusto',
        phone: '(11) 96655-4433',
        service: 'Degradê Navalhado + Barba',
        professional: 'Léo Navalha',
        dayId: 'sab',
        day: 'Sáb 05/12',
        time: '10:30',
        total: 45,
        badge: 'Pix Pago',
        status: 'pending'
      },
      {
        id: 'apt-sab-3',
        client: 'Matheus Vieira',
        phone: '(11) 99555-8877',
        service: 'Corte na Tesoura + Sobrancelha',
        professional: 'Rafa Blade',
        dayId: 'sab',
        day: 'Sáb 05/12',
        time: '12:00',
        total: 60,
        badge: 'WhatsApp',
        status: 'pending'
      },
      {
        id: 'apt-sab-4',
        client: 'Kauan Ferreira',
        phone: '(11) 98222-3344',
        service: 'Reflexo + Sobrancelha',
        professional: 'Mestre Kadu',
        dayId: 'sab',
        day: 'Sáb 05/12',
        time: '14:00',
        total: 130,
        badge: 'Pix Pago',
        status: 'pending'
      },
      {
        id: 'apt-sab-5',
        client: 'Fernando Lopes',
        phone: '(11) 97444-5566',
        service: 'Degradê Navalhado + Sobrancelha',
        professional: 'Mestre Kadu',
        dayId: 'sab',
        day: 'Sáb 05/12',
        time: '17:00',
        total: 40,
        badge: 'Pix Pago',
        status: 'pending'
      },
      {
        id: 'apt-sab-6',
        client: 'Victor Almeida',
        phone: '(11) 99111-2233',
        service: 'Barba Terapia + Toalha',
        professional: 'Léo Navalha',
        dayId: 'sab',
        day: 'Sáb 05/12',
        time: '18:30',
        total: 20,
        badge: 'WhatsApp',
        status: 'pending'
      }
    ],
    vipPlan: {
      badge: 'CARTÃO BLACK EDITION • VAGAS LIMITADAS',
      title: 'AgendaBarber Pro Black Edition',
      price: SHOP_CONFIG.planPrice,
      period: SHOP_CONFIG.planPeriod,
      perks: [
        'Zero comissão por corte',
        'Link Holográfico na Bio',
        'Lembretes WhatsApp + Radar +15 dias',
        'Sinal Pix Anti-Furo 100% na sua conta'
      ],
      cta: 'Ativar no WhatsApp Agora',
      waText: 'Olá! Quero ativar o AgendaBarber Pro (R$ 69/mês) para minha barbearia.'
    }
  },

  salon: {
    brandMain: 'AgendaStudio',
    brandBadge: 'PRO',
    brandFull: 'AgendaStudio Pro',
    shopName: 'Studio Lumière',
    shopTag: '@studiolumiere.vip',
    heroBadge: 'GESTÃO DE STUDIO • EDIÇÃO PÉROLA HOLOGRÁFICA',
    heroTitle: 'SUA TÉCNICA É LUXO. SUA AGENDA TEM QUE BRILHAR.',
    heroSubtitle:
      'Vitrine furta-cor na sua bio que vende adicionais em 1 clique, trava horário no Pix e lota seu studio.',
    heroCtaPrimary: 'Ver Procedimentos 3D ↓',
    heroCtaSecondary: 'Testar Demo Agora',
    passport: {
      label: 'PASSAPORTE VIP • ROSE GOLD',
      client: 'Camila Andrade',
      service: 'Morena Iluminada + Gloss',
      schedule: 'Sábado • 14:30',
      pixBadge: 'PIX CONFIRMADO • R$ 80,00',
      serial: 'ASP-4412-VIP'
    },
    lookbookTitle: 'VITRINE DE SERVIÇOS',
    categories: [
      { id: 'all', label: 'Todos' },
      { id: 'cortes', label: 'Cabelo & Escova' },
      { id: 'quimica', label: 'Mechas & Pele' },
      { id: 'barba', label: 'Sobrancelha & Unhas' }
    ],
    services: [
      {
        id: 'morena-iluminada',
        name: 'MORENA ILUMINADA',
        shortName: 'Morena Iluminada',
        category: 'quimica',
        price: 290,
        duration: '2h30',
        tag: 'SINAL PIX 💎',
        hologramKey: 'highlights',
        requiresPix: true
      },
      {
        id: 'escova-modelada',
        name: 'ESCOVA MODELADA',
        shortName: 'Escova Modelada',
        category: 'cortes',
        price: 75,
        duration: '45 min',
        tag: 'MAIS PEDIDO ✨',
        hologramKey: 'blowout',
        requiresPix: false
      },
      {
        id: 'design-sobrancelha',
        name: 'DESIGN DE SOBRANCELHAS',
        shortName: 'Design Sobrancelha',
        category: 'barba',
        price: 55,
        duration: '35 min',
        tag: 'UPSELL RÁPIDO',
        hologramKey: 'brows',
        requiresPix: false
      },
      {
        id: 'nail-gel',
        name: 'NAIL DESIGNER / GEL',
        shortName: 'Nail Designer Gel',
        category: 'barba',
        price: 120,
        duration: '1h30',
        tag: 'COMBO VIP',
        hologramKey: 'nails',
        requiresPix: true
      },
      {
        id: 'limpeza-pele',
        name: 'LIMPEZA DE PELE VIP',
        shortName: 'Limpeza de Pele',
        category: 'quimica',
        price: 140,
        duration: '1h00',
        tag: 'ALTA DEMANDA 🔥',
        hologramKey: 'skin',
        requiresPix: false
      }
    ],
    upsells: [
      { id: 'ampola', label: '+ Ampola Brilho Instantâneo', price: 25 },
      { id: 'buco', label: '+ Design Express Buço', price: 20, altFor: 'design-sobrancelha', altLabel: '+ Hidratação Pós-Design' }
    ],
    professionals: [
      { id: 's1', name: 'Bianca Luz' },
      { id: 's2', name: 'Helena V.' },
      { id: 's3', name: 'Sofia Brow' }
    ],
    heroDeckFreeSlot: '17:00',
    heroDeckSlots: {
      occupied1: { time: '14:00', client: 'Camila A.', service: 'Morena Iluminada', badge: 'Pix Pago' },
      occupied2: { time: '18:30', client: 'Juliana M.', service: 'Escova + Gloss', badge: 'Confirmado' },
      free: { time: '17:00', label: 'Horário Livre', cta: 'Agendar agora →' }
    },
    calendarLabel: 'Novembro / Dezembro 2026',
    calendarDays: [
      { id: 'dom', weekday: 'DOM', dateNum: '29', label: 'Dom 29/11', isPrime: false, baseOcc: 40 },
      { id: 'seg', weekday: 'SEG', dateNum: '30', label: 'Seg 30/11', isPrime: false, baseOcc: 55 },
      { id: 'ter', weekday: 'TER', dateNum: '01', label: 'Ter 01/12', isPrime: false, baseOcc: 70 },
      { id: 'qua', weekday: 'QUA', dateNum: '02', label: 'Qua 02/12', isPrime: false, baseOcc: 76 },
      { id: 'qui', weekday: 'QUI', dateNum: '03', label: 'Qui 03/12', isPrime: false, baseOcc: 84 },
      { id: 'sex', weekday: 'SEX', dateNum: '04', label: 'Sex 04/12', isPrime: true, baseOcc: 95 },
      { id: 'sab', weekday: 'SÁB', dateNum: '05', label: 'Sáb 05/12', isPrime: true, baseOcc: 97 }
    ],
    bento: {
      calcTitle: 'Calculadora de Dinheiro na Gaveta',
      calcSubtitle: 'Veja quanto vaza no mês com horário vago e o ganho com adicionais.',
      calcSeatsLabel: 'Estações no studio',
      calcSeatUnitSingular: 'estação',
      calcSeatUnitPlural: 'estações',
      upsellLabel: 'Lucro extra com Adicional Express (+R$ 10+)',
      botTitle: 'Bot WhatsApp Ao Vivo',
      botPrompt: 'Oi Camila! Sua Escova Modelada com Bianca Luz é hoje às 15:30. Responda 1 para confirmar.',
      botReply: '1',
      botConfirmed: '✅ HORÁRIO GARANTIDO',
      radarTitle: 'Radar de Cliente Sumida (+15 dias)',
      radarClients: [
        { id: 'r1', name: 'Juliana Martins', info: '18 dias desde o último design' },
        { id: 'r2', name: 'Larissa Prado', info: '24 dias desde a limpeza de pele' }
      ]
    },
    dashSeatsLabel: 'Horários Agendados',
    dashFinishLabel: 'Concluir',
    initialAppointments: [
      {
        id: 'apt-s-dom1',
        client: 'Beatriz Nogueira',
        phone: '(11) 99123-4500',
        service: 'Escova Modelada + Ampola',
        professional: 'Helena V.',
        dayId: 'dom',
        day: 'Dom 29/11',
        time: '10:30',
        total: 100,
        badge: 'WhatsApp',
        status: 'pending'
      },
      {
        id: 'apt-s-dom2',
        client: 'Mariana Silva',
        phone: '(11) 98221-7710',
        service: 'Morena Iluminada',
        professional: 'Bianca Luz',
        dayId: 'dom',
        day: 'Dom 29/11',
        time: '14:00',
        total: 290,
        badge: 'Pix Pago',
        status: 'pending'
      },
      {
        id: 'apt-s-dom3',
        client: 'Julia Rocha',
        phone: '(11) 99400-1122',
        service: 'Design Sobrancelha',
        professional: 'Sofia Brow',
        dayId: 'dom',
        day: 'Dom 29/11',
        time: '17:00',
        total: 55,
        badge: 'WhatsApp',
        status: 'pending'
      },
      {
        id: 'apt-s-seg1',
        client: 'Amanda Costa',
        phone: '(11) 98711-2233',
        service: 'Limpeza de Pele',
        professional: 'Sofia Brow',
        dayId: 'seg',
        day: 'Seg 30/11',
        time: '09:00',
        total: 140,
        badge: 'WhatsApp',
        status: 'pending'
      },
      {
        id: 'apt-s-seg2',
        client: 'Patrícia Gomes',
        phone: '(11) 99222-3344',
        service: 'Escova Modelada',
        professional: 'Helena V.',
        dayId: 'seg',
        day: 'Seg 30/11',
        time: '12:00',
        total: 75,
        badge: 'WhatsApp',
        status: 'pending'
      },
      {
        id: 'apt-s-seg3',
        client: 'Carla Mendes',
        phone: '(11) 98333-4455',
        service: 'Nail Designer Gel',
        professional: 'Sofia Brow',
        dayId: 'seg',
        day: 'Seg 30/11',
        time: '14:00',
        total: 120,
        badge: 'Pix Pago',
        status: 'pending'
      },
      {
        id: 'apt-s-ter1',
        client: 'Larissa Prado',
        phone: '(11) 99666-7788',
        service: 'Morena Iluminada',
        professional: 'Bianca Luz',
        dayId: 'ter',
        day: 'Ter 01/12',
        time: '10:30',
        total: 290,
        badge: 'Pix Pago',
        status: 'pending'
      },
      {
        id: 'apt-s-ter2',
        client: 'Rafaela Dias',
        phone: '(11) 98444-5566',
        service: 'Design Sobrancelha',
        professional: 'Sofia Brow',
        dayId: 'ter',
        day: 'Ter 01/12',
        time: '14:00',
        total: 55,
        badge: 'WhatsApp',
        status: 'pending'
      },
      {
        id: 'apt-s-ter3',
        client: 'Tatiana Alves',
        phone: '(11) 97111-8899',
        service: 'Escova Modelada',
        professional: 'Helena V.',
        dayId: 'ter',
        day: 'Ter 01/12',
        time: '18:30',
        total: 75,
        badge: 'WhatsApp',
        status: 'pending'
      },
      {
        id: 'apt-s-qua1',
        client: 'Isabela Souza',
        phone: '(11) 99555-6677',
        service: 'Limpeza de Pele',
        professional: 'Sofia Brow',
        dayId: 'qua',
        day: 'Qua 02/12',
        time: '09:00',
        total: 140,
        badge: 'WhatsApp',
        status: 'pending'
      },
      {
        id: 'apt-s-qua2',
        client: 'Camila Andrade',
        phone: '(11) 98999-0011',
        service: 'Morena Iluminada',
        professional: 'Bianca Luz',
        dayId: 'qua',
        day: 'Qua 02/12',
        time: '14:00',
        total: 290,
        badge: 'Pix Pago',
        status: 'pending'
      },
      {
        id: 'apt-s-qua3',
        client: 'Luana Teixeira',
        phone: '(11) 98123-9900',
        service: 'Nail Designer Gel',
        professional: 'Helena V.',
        dayId: 'qua',
        day: 'Qua 02/12',
        time: '17:00',
        total: 120,
        badge: 'Pix Pago',
        status: 'pending'
      },
      {
        id: 'apt-s-qui1',
        client: 'Gabriela Pires',
        phone: '(11) 99321-4455',
        service: 'Escova Modelada + Ampola',
        professional: 'Helena V.',
        dayId: 'qui',
        day: 'Qui 03/12',
        time: '10:30',
        total: 100,
        badge: 'WhatsApp',
        status: 'pending'
      },
      {
        id: 'apt-s-qui2',
        client: 'Natália Ribeiro',
        phone: '(11) 98765-4321',
        service: 'Design Sobrancelha',
        professional: 'Sofia Brow',
        dayId: 'qui',
        day: 'Qui 03/12',
        time: '14:00',
        total: 55,
        badge: 'WhatsApp',
        status: 'pending'
      },
      {
        id: 'apt-s-qui3',
        client: 'Vanessa Lopes',
        phone: '(11) 97222-3344',
        service: 'Limpeza de Pele',
        professional: 'Bianca Luz',
        dayId: 'qui',
        day: 'Qui 03/12',
        time: '18:30',
        total: 140,
        badge: 'Pix Pago',
        status: 'pending'
      },
      {
        id: 'apt-s-sex1',
        client: 'Letícia Moraes',
        phone: '(11) 99444-5566',
        service: 'Escova Modelada',
        professional: 'Helena V.',
        dayId: 'sex',
        day: 'Sex 04/12',
        time: '09:00',
        total: 75,
        badge: 'WhatsApp',
        status: 'pending'
      },
      {
        id: 'apt-s-sex2',
        client: 'Fernanda Lima',
        phone: '(11) 98888-1122',
        service: 'Nail Designer Gel',
        professional: 'Sofia Brow',
        dayId: 'sex',
        day: 'Sex 04/12',
        time: '14:00',
        total: 120,
        badge: 'Pix Pago',
        status: 'pending'
      },
      {
        id: 'apt-s-sex3',
        client: 'Bianca Castro',
        phone: '(11) 99111-7788',
        service: 'Morena Iluminada',
        professional: 'Bianca Luz',
        dayId: 'sex',
        day: 'Sex 04/12',
        time: '17:00',
        total: 290,
        badge: 'Pix Pago',
        status: 'pending'
      },
      {
        id: 'apt-s-sab1',
        client: 'Daniela Ferreira',
        phone: '(11) 98555-9988',
        service: 'Design Sobrancelha',
        professional: 'Sofia Brow',
        dayId: 'sab',
        day: 'Sáb 05/12',
        time: '09:00',
        total: 55,
        badge: 'WhatsApp',
        status: 'pending'
      },
      {
        id: 'apt-s-sab2',
        client: 'Renata Martins',
        phone: '(11) 99777-1122',
        service: 'Escova Modelada + Ampola',
        professional: 'Helena V.',
        dayId: 'sab',
        day: 'Sáb 05/12',
        time: '12:00',
        total: 100,
        badge: 'Pix Pago',
        status: 'pending'
      },
      {
        id: 'apt-s-sab3',
        client: 'Helena Barbosa',
        phone: '(11) 98222-6655',
        service: 'Morena Iluminada',
        professional: 'Bianca Luz',
        dayId: 'sab',
        day: 'Sáb 05/12',
        time: '14:00',
        total: 290,
        badge: 'Pix Pago',
        status: 'pending'
      }
    ],
    vipPlan: {
      badge: 'CARTÃO ROSE EDITION • VAGAS LIMITADAS',
      title: 'AgendaStudio Pro Rose Edition',
      price: SHOP_CONFIG.planPrice,
      period: SHOP_CONFIG.planPeriod,
      perks: [
        'Zero comissão por atendimento',
        'Link Holográfico na Bio',
        'Lembretes WhatsApp + Radar +15 dias',
        'Sinal Pix Anti-Furo 100% na sua conta'
      ],
      cta: 'Ativar no WhatsApp Agora',
      waText: 'Olá! Quero ativar o AgendaStudio Pro (R$ 69/mês) para meu salão.'
    }
  }
};
