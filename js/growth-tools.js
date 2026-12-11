/**
 * 305business.llc — Bilingual Growth & Conversion Suite
 * 1) Seller Exit Commission-Savings Calculator ($0 Fee vs. 8–12% Traditional Broker)
 * 2) Turnkey Venture Matcher (Live Top-3 Ranker across all 26 Ventures + 1-Click NDA & Deck Relay)
 * 3) Google Business Profile Review Loop & URL Query Prefill
 *
 * Strictly zero secrets in client JS; posts server-side to Vercel /api/notify (Resend + Telegram).
 */
(function (global) {
  'use strict';

  var DEFAULT_REVIEW_URL =
    'https://www.google.com/maps/search/?api=1&query=305business.llc+401+69th+St+Miami+Beach+FL+33141';

  var CONFIG = {
    NOTIFY_API_URL: global.NOTIFY_API_URL || 'https://305business-llc.vercel.app/api/notify',
    GOOGLE_REVIEW_URL: global.GOOGLE_REVIEW_URL || DEFAULT_REVIEW_URL,
  };
  global.GOOGLE_REVIEW_URL = CONFIG.GOOGLE_REVIEW_URL;

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fmtUsd(num) {
    return '$' + Math.round(Number(num) || 0).toLocaleString('en-US');
  }

  var COPY = {
    en: {
      sheet: 'SHEET: ROI-1 · $0 COMMISSION & 27 TURNKEY ASSETS',
      heading: 'EXIT SAVINGS CALCULATOR & TURNKEY VENTURE MATCHER',
      sub: 'Selling an existing South Florida business? Calculate how much you keep without a 10% broker fee. Looking to own a business fast? Match your budget to 3 ready-to-run software & AI companies in 10 seconds.',
      tabSeller: '1 · SELLER COMMISSION CALCULATOR ($0 FEE)',
      tabInvestor: '2 · MATCH ME TO A TURNKEY VENTURE (27 ASSETS)',
      askingLabel: 'ESTIMATED BUSINESS EXIT / ASKING PRICE',
      brokerRateLabel: 'TRADITIONAL BROKER COMMISSION',
      rate8: '8% Commercial Broker',
      rate10: '10% Standard FL Broker',
      rate12: '12% Main-Street Broker',
      brokerLostLabel: 'TRADITIONAL BROKER FEE LOST',
      ourFeeLabel: '305BUSINESS.LLC DIRECT FEE',
      ourFeeNote: '$0 Commission · $0 Finder\'s Fee',
      netKeptLabel: 'NET EXIT PROCEEDS YOU KEEP',
      savedBadge: 'SAVED IN YOUR POCKET',
      ctaValuation: 'GET FREE MIAMI VALUATION →',
      ctaListDirect: 'LIST DIRECT FOR $0 COMMISSION →',
      sellerLeadTitle: 'EMAIL ME MY NET EXIT SHEET & FREE PRELIMINARY VALUATION',
      namePh: 'Your Full Name *',
      emailPh: 'Your Best Email *',
      bizPh: 'Business Name or Industry (e.g. Brickell Cafe, Dental Clinic)',
      phonePh: 'Phone / WhatsApp (optional)',
      sellerSubmit: 'SEND MY EXIT SAVINGS & VALUATION BRIEF →',
      sending: 'SENDING...',
      sellerSuccess: '✓ Exit savings sheet & preliminary valuation queued! Check your inbox—our Miami team responds within 24h.',
      modeLabel: 'PREFERRED ACQUISITION TERMS',
      modeLease: '18-Mo Lease-to-Own ($105–$1,290/mo incl. maintenance)',
      modeBuyout: '100% Outright Buyout ($1,500–$18,500 one-time)',
      budgetLabel: 'STARTING CAPITAL BUDGET',
      bStarter: 'Starter: Under $3,500 (≤$245/mo)',
      bGrowth: 'Growth: $3,500 – $7,500 ($245–$525/mo)',
      bScale: 'Scale: $7,500 – $12,000 ($525–$835/mo)',
      bFlagship: 'Flagship: $12,000 – $18,500 ($835–$1,290/mo)',
      bAll: 'All Budgets ($1,500 – $18,500)',
      sectorLabel: 'TARGET INDUSTRY / SECTOR',
      sAll: 'All 7 Sectors (Best Overall Ready Matches)',
      sHealth: 'Healthcare, Dental & Clinical AI',
      sHosp: 'Hospitality, Real Estate & Commerce Marketplaces',
      sAi: 'Voice AI, B2B Automation & Growth Systems',
      sSports: 'Sports Science, Computer Vision & Automotive',
      topMatchesTitle: 'TOP 3 TURNKEY VENTURES MATCHED TO YOUR PROFILE',
      buyoutTag: 'OWN 100%',
      leaseTag: 'OR 18-MO LEASE-TO-OWN',
      maintNote: '/mo incl. maintenance · zero coding needed',
      viewVenture: 'VIEW SCORECARD & OFFER →',
      investorLeadTitle: 'UNLOCK MUTUAL NDA & EMAIL ME THESE 3 VENTURE BRIEFS',
      investorSubmit: 'SEND MY 3 VENTURE DECKS + UNLOCK NDA →',
      investorSuccess: '✓ Your 3 matched venture briefs are on the way! Sign the online Mutual NDA anytime to unlock live code walkthroughs.',
      signNdaBtn: 'SIGN MUTUAL NDA ONLINE →',
      bookCallBtn: 'BOOK 15-MIN MATCH CALL →',
      reviewAsk: 'Enjoying our transparent $0-commission Miami platform?',
      reviewCta: '⭐ Leave a 30-Second Google Review →',
      reviewBarLabel: 'VERIFIED MIAMI PLATFORM · 401 69TH ST, MIAMI BEACH, FL 33141',
      reviewBarTitle: 'Worked with 305business.llc or used our free valuation & NDA tools?',
      reviewBarBtn: '⭐ REVIEW US ON GOOGLE →',
      bridgeHealth: 'Operating a clinic? Pair your acquisition with Medical Billing Miami Beach (98%+ clean claims) →',
      bridgeHosp: 'Investing in hotels? See our live 30-hotel comp engine at HotelRateIntel.com →',
      bridgeAi: 'Want custom AI workflows or team training? Book a $99 Audit with AI Dynamic Pro →',
      disclaimer: 'Platform Notice: 305business.llc is a direct technology & marketplace venue—not a licensed business broker. $0 commissions, $0 success fees, direct principal-to-principal transactions.',
    },
    es: {
      sheet: 'HOJA: ROI-1 · 0% COMISIÓN Y 27 NEGOCIOS LLAVE EN MANO',
      heading: 'CALCULADORA DE AHORRO EN COMISIÓN Y BUSCADOR DE NEGOCIOS',
      sub: '¿Vende su negocio en el Sur de Florida? Calcule cuánto conserva sin pagar 10% a un bróker. ¿Quiere emprender o invertir sin empezar de cero? Encuentre sus 3 negocios de software e IA ideales en 10 segundos.',
      tabSeller: '1 · CALCULADORA PARA VENDEDORES (0% COMISIÓN)',
      tabInvestor: '2 · RECOMENDAR NEGOCIO LLAVE EN MANO (27 ACTIVOS)',
      askingLabel: 'PRECIO ESTIMADO DE VENTA DE SU NEGOCIO',
      brokerRateLabel: 'COMISIÓN DE BRÓKER TRADICIONAL',
      rate8: '8% Bróker Comercial',
      rate10: '10% Bróker Estándar FL',
      rate12: '12% Bróker Tradicional',
      brokerLostLabel: 'COMISIÓN PERDIDA CON BRÓKER',
      ourFeeLabel: 'COMISIÓN EN 305BUSINESS.LLC',
      ourFeeNote: '$0 Comisión · $0 Cargo de Éxito',
      netKeptLabel: 'CAPITAL NETO QUE USTED CONSERVA',
      savedBadge: 'AHORRADO EN SU BOLSILLO',
      ctaValuation: 'VALORACIÓN GRATUITA EN MIAMI →',
      ctaListDirect: 'LISTAR DIRECTO CON $0 COMISIÓN →',
      sellerLeadTitle: 'RECIBIR MI HOJA DE AHORRO Y VALORACIÓN PRELIMINAR GRATIS',
      namePh: 'Su Nombre Completo *',
      emailPh: 'Su Mejor Correo *',
      bizPh: 'Nombre o Giro del Negocio (ej. Restaurante Brickell, Clínica)',
      phonePh: 'Teléfono / WhatsApp (opcional)',
      sellerSubmit: 'ENVIAR MI CÁLCULO Y SOLICITAR VALORACIÓN →',
      sending: 'ENVIANDO...',
      sellerSuccess: '✓ ¡Resumen de ahorro y solicitud de valoración enviados! Nuestro equipo en Miami le contactará en menos de 24h.',
      modeLabel: 'MODALIDAD DE ADQUISICIÓN PREFERIDA',
      modeLease: 'Arrendamiento con Opción a Compra 18 Meses ($105–$1,290/mes c/ soporte)',
      modeBuyout: 'Compra Total 100% en Un Pago ($1,500–$18,500)',
      budgetLabel: 'PRESUPUESTO DE CAPITAL INICIAL',
      bStarter: 'Inicial: Menos de $3,500 (≤$245/mes)',
      bGrowth: 'Crecimiento: $3,500 – $7,500 ($245–$525/mes)',
      bScale: 'Escala: $7,500 – $12,000 ($525–$835/mes)',
      bFlagship: 'Insignia: $12,000 – $18,500 ($835–$1,290/mes)',
      bAll: 'Todos los Presupuestos ($1,500 – $18,500)',
      sectorLabel: 'SECTOR O INDUSTRIA OBJETIVO',
      sAll: 'Los 7 Sectores (Mejores Opciones Listas)',
      sHealth: 'Salud, Clínicas Dentales e IA Médica',
      sHosp: 'Hotelería, Bienes Raíces y Marketplaces',
      sAi: 'IA de Voz, Automatización B2B y Crecimiento',
      sSports: 'Ciencia Deportiva, Visión Artificial y Automotriz',
      topMatchesTitle: 'LOS 3 NEGOCIOS LLAVE EN MANO IDEALES PARA SU PERFIL',
      buyoutTag: 'COMPRA 100%',
      leaseTag: 'O 18 MESES LEASE-TO-OWN',
      maintNote: '/mes incl. mantenimiento · sin saber programar',
      viewVenture: 'VER FICHA Y OFERTAR →',
      investorLeadTitle: 'DESBLOQUEAR NDA MUTUAL Y RECIBIR ESTAS 3 FICHAS POR CORREO',
      investorSubmit: 'ENVIAR MIS 3 FICHAS + DESBLOQUEAR NDA →',
      investorSuccess: '✓ ¡Sus 3 fichas de inversión van en camino a su correo! Puede firmar el NDA Mutual online ahora mismo.',
      signNdaBtn: 'FIRMAR NDA MUTUAL ONLINE →',
      bookCallBtn: 'LLAMADA DE 15 MIN →',
      reviewAsk: '¿Le resultó útil nuestra plataforma transparente de $0 comisión en Miami?',
      reviewCta: '⭐ Déjenos una Reseña en Google (30 seg) →',
      reviewBarLabel: 'PLATAFORMA VERIFICADA EN MIAMI · 401 69TH ST, MIAMI BEACH, FL 33141',
      reviewBarTitle: '¿Ha utilizado nuestras herramientas gratuitas de valoración, NDA o portafolio en 305business.llc?',
      reviewBarBtn: '⭐ CALIFICAR EN GOOGLE →',
      bridgeHealth: '¿Opera una clínica? Combine su activo con Medical Billing Miami Beach (98%+ reclamos limpios) →',
      bridgeHosp: '¿Invierte en hoteles? Vea nuestro motor en vivo de tarifas en HotelRateIntel.com →',
      bridgeAi: '¿Busca automatización IA a medida o capacitación? Agende una Auditoría de $99 con AI Dynamic Pro →',
      disclaimer: 'Aviso Legal: 305business.llc es una plataforma tecnológica directa—no un corredor o bróker licenciado. $0 comisiones, $0 cargos de éxito, trato directo comprador-vendedor.',
    },
  };

  var STATUS_SCORE = {
    LIVE: 100,
    PRODUCTION: 95,
    FUNCTIONAL: 85,
    AVAILABLE: 80,
    PILOT: 70,
    'IN DEVELOPMENT': 60,
    PROTOTYPE: 50,
    'R&D': 40,
  };

  function detectLang(root) {
    if (root && root.getAttribute('data-lang')) return root.getAttribute('data-lang');
    var htmlLang = (document.documentElement.getAttribute('lang') || 'en').toLowerCase();
    return htmlLang.indexOf('es') === 0 ? 'es' : 'en';
  }

  function matchSector(venture, sectorKey) {
    if (!sectorKey || sectorKey === 'all') return true;
    var ind = String(venture.industry || '').toLowerCase();
    var text = (ind + ' ' + venture.name + ' ' + venture.tagline).toLowerCase();
    if (sectorKey === 'health') return /health|medical|clinical|dental|scribe|rpm/.test(text);
    if (sectorKey === 'hosp') return /commerce|marketplace|hotel|estate|hospitality/.test(text);
    if (sectorKey === 'ai') return /voice|enterprise|growth|data intelligence|automation/.test(text);
    if (sectorKey === 'sports') return /sport|vision|spatial|field|automotive|maca/.test(text);
    return true;
  }

  function matchBudget(venture, budgetKey) {
    var p = Number(venture.price) || 0;
    if (budgetKey === 'starter') return p <= 3500;
    if (budgetKey === 'growth') return p >= 3500 && p <= 7500;
    if (budgetKey === 'scale') return p > 7500 && p <= 12000;
    if (budgetKey === 'flagship') return p > 12000;
    return true;
  }

  function budgetCenter(budgetKey) {
    if (budgetKey === 'starter') return 2500;
    if (budgetKey === 'growth') return 5500;
    if (budgetKey === 'scale') return 9500;
    if (budgetKey === 'flagship') return 15000;
    return 7500;
  }

  function rankVentures(budgetKey, sectorKey) {
    var list = Array.isArray(global.VENTURES) ? global.VENTURES.slice() : [];
    var center = budgetCenter(budgetKey);
    return list
      .map(function (v) {
        var sOk = matchSector(v, sectorKey);
        var bOk = matchBudget(v, budgetKey);
        var stagePts = STATUS_SCORE[v.status] || 50;
        var distPenalty = Math.abs((Number(v.price) || 0) - center) / 500;
        var score = (sOk ? 200 : 0) + (bOk ? 140 : 0) + stagePts - distPenalty;
        return { v: v, score: score };
      })
      .sort(function (a, b) {
        return b.score - a.score;
      })
      .slice(0, 3)
      .map(function (x) {
        return x.v;
      });
  }

  function buildReviewLinkHtml(t) {
    return (
      '<div class="mt-3 pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-xs">' +
      '<span class="text-white/75">' +
      esc(t.reviewAsk) +
      '</span>' +
      '<a href="' +
      esc(CONFIG.GOOGLE_REVIEW_URL) +
      '" target="_blank" rel="noopener noreferrer" class="font-mono font-bold text-[#23d9b0] hover:underline">' +
      esc(t.reviewCta) +
      '</a></div>'
    );
  }

  function mountWidget(container) {
    if (!container) return;
    var lang = detectLang(container);
    var t = COPY[lang] || COPY.en;
    var state = {
      tab: 'seller',
      asking: 500000,
      rate: 0.1,
      paymentMode: 'lease',
      budget: 'growth',
      sector: 'all',
    };

    container.innerHTML =
      '<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">' +
      '<div class="tech-border p-6 sm:p-10" style="background:rgba(10,22,40,0.92);color-scheme:dark;">' +
      '<div class="text-center mb-8">' +
      '<span class="tech-label block mb-2 text-[#23d9b0]">' + esc(t.sheet) + '</span>' +
      '<h2 class="text-2xl sm:text-3xl font-extrabold text-white mb-3">' + esc(t.heading) + '</h2>' +
      '<p class="text-white/75 max-w-3xl mx-auto text-sm sm:text-base">' + esc(t.sub) + '</p>' +
      '</div>' +
      '<div class="flex flex-wrap justify-center gap-3 mb-8">' +
      '<button type="button" id="gtTabSeller" class="schematic-btn px-5 py-3 text-xs sm:text-sm font-bold" style="border-color:#23d9b0;background:rgba(35,217,176,0.18);color:#ffffff;"><span class="relative z-10"><i class="fas fa-calculator mr-2 text-[#23d9b0]"></i>' + esc(t.tabSeller) + '</span></button>' +
      '<button type="button" id="gtTabInvestor" class="schematic-btn px-5 py-3 text-xs sm:text-sm font-bold"><span class="relative z-10"><i class="fas fa-compass mr-2 text-[#00D4FF]"></i>' + esc(t.tabInvestor) + '</span></button>' +
      '</div>' +
      /* SELLER PANEL */
      '<div id="gtSellerPanel">' +
      '<div class="grid lg:grid-cols-12 gap-6 items-start">' +
      '<div class="lg:col-span-6 inset-view p-6" data-view="EXIT PARAMETERS">' +
      '<label for="gtAskingInput" class="tech-label block mb-2 text-white/90">' + esc(t.askingLabel) + '</label>' +
      '<div class="flex items-center gap-3 mb-3">' +
      '<span class="font-mono text-xl font-bold text-[#00D4FF]">$</span>' +
      '<input id="gtAskingInput" type="number" min="25000" max="25000000" step="25000" value="500000" class="tech-input w-full px-4 py-3 text-lg font-mono font-bold" style="background:#0b1e36;color:#ffffff;border:1px solid rgba(0,212,255,0.45);">' +
      '</div>' +
      '<input id="gtAskingRange" type="range" min="50000" max="5000000" step="25000" value="500000" class="w-full accent-[#23d9b0] cursor-pointer mb-4">' +
      '<div class="flex flex-wrap gap-2 mb-6" id="gtPresets">' +
      '<button type="button" data-p="150000" class="px-3 py-1.5 text-xs font-mono border border-white/25 bg-[#0b1e36] text-white hover:border-[#23d9b0] transition">$150K</button>' +
      '<button type="button" data-p="350000" class="px-3 py-1.5 text-xs font-mono border border-white/25 bg-[#0b1e36] text-white hover:border-[#23d9b0] transition">$350K</button>' +
      '<button type="button" data-p="500000" class="px-3 py-1.5 text-xs font-mono border border-[#23d9b0] bg-[#23d9b0]/20 text-white transition">$500K</button>' +
      '<button type="button" data-p="1200000" class="px-3 py-1.5 text-xs font-mono border border-white/25 bg-[#0b1e36] text-white hover:border-[#23d9b0] transition">$1.2M</button>' +
      '<button type="button" data-p="2500000" class="px-3 py-1.5 text-xs font-mono border border-white/25 bg-[#0b1e36] text-white hover:border-[#23d9b0] transition">$2.5M</button>' +
      '</div>' +
      '<label for="gtRateSelect" class="tech-label block mb-2 text-white/90">' + esc(t.brokerRateLabel) + '</label>' +
      '<select id="gtRateSelect" class="tech-input w-full px-4 py-3 text-sm font-mono" style="background:#0b1e36;color:#ffffff;border:1px solid rgba(255,255,255,0.3);">' +
      '<option value="0.08" style="background:#0b1e36;color:#ffffff;">' + esc(t.rate8) + '</option>' +
      '<option value="0.10" selected style="background:#0b1e36;color:#ffffff;">' + esc(t.rate10) + '</option>' +
      '<option value="0.12" style="background:#0b1e36;color:#ffffff;">' + esc(t.rate12) + '</option>' +
      '</select>' +
      '</div>' +
      '<div class="lg:col-span-6 space-y-4">' +
      '<div class="grid sm:grid-cols-2 gap-4">' +
      '<div class="inset-view p-5" data-view="BROKER">' +
      '<div class="tech-label text-red-300">' + esc(t.brokerLostLabel) + '</div>' +
      '<div id="gtBrokerLost" class="font-mono text-2xl sm:text-3xl font-extrabold text-red-400 mt-2">-$50,000</div>' +
      '</div>' +
      '<div class="inset-view p-5" data-view="305BUSINESS">' +
      '<div class="tech-label text-[#00FF88]">' + esc(t.ourFeeLabel) + '</div>' +
      '<div class="font-mono text-2xl sm:text-3xl font-extrabold text-[#00FF88] mt-2">$0</div>' +
      '<div class="text-xs text-white/70 mt-1">' + esc(t.ourFeeNote) + '</div>' +
      '</div>' +
      '</div>' +
      '<div class="inset-view p-6 border border-[#23d9b0]/50" data-view="100% SELLER PROCEEDS">' +
      '<div class="flex flex-wrap items-center justify-between gap-2">' +
      '<span class="tech-label text-[#00D4FF]">' + esc(t.netKeptLabel) + '</span>' +
      '<span id="gtSavedPill" class="px-2.5 py-1 text-xs font-mono font-bold bg-[#00FF88]/15 text-[#00FF88] border border-[#00FF88]/40">+$50,000 ' + esc(t.savedBadge) + '</span>' +
      '</div>' +
      '<div id="gtNetKept" class="font-mono text-3xl sm:text-4xl font-extrabold text-white mt-2">$500,000</div>' +
      '<div class="grid sm:grid-cols-2 gap-3 mt-5">' +
      '<a id="gtValLink" href="valuation.html?asking=500000#request-valuation" class="schematic-btn py-3 px-4 text-center text-xs font-bold"><span class="relative z-10">' + esc(t.ctaValuation) + '</span></a>' +
      '<a id="gtListLink" href="list-business.html?asking=500000" class="schematic-btn py-3 px-4 text-center text-xs font-bold" style="border-color:#23d9b0;background:rgba(35,217,176,0.16);"><span class="relative z-10">' + esc(t.ctaListDirect) + '</span></a>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '<form id="gtSellerForm" class="mt-6 inset-view p-5" data-view="DIRECT EXIT BRIEF">' +
      '<div class="tech-label text-[#23d9b0] mb-3"><i class="fas fa-file-invoice-dollar mr-2"></i>' + esc(t.sellerLeadTitle) + '</div>' +
      '<div class="grid sm:grid-cols-3 gap-3">' +
      '<input id="gtSellerName" type="text" required placeholder="' + esc(t.namePh) + '" class="tech-input px-3.5 py-2.5 text-sm" style="background:#0b1e36;color:#ffffff;border:1px solid rgba(255,255,255,0.28);">' +
      '<input id="gtSellerEmail" type="email" required placeholder="' + esc(t.emailPh) + '" class="tech-input px-3.5 py-2.5 text-sm" style="background:#0b1e36;color:#ffffff;border:1px solid rgba(255,255,255,0.28);">' +
      '<input id="gtSellerBiz" type="text" placeholder="' + esc(t.bizPh) + '" class="tech-input px-3.5 py-2.5 text-sm" style="background:#0b1e36;color:#ffffff;border:1px solid rgba(255,255,255,0.28);">' +
      '</div>' +
      '<button type="submit" id="gtSellerBtn" class="schematic-btn w-full sm:w-auto mt-3 px-6 py-3 text-xs font-bold"><span class="relative z-10" id="gtSellerBtnTxt">' + esc(t.sellerSubmit) + '</span></button>' +
      '<div id="gtSellerMsg" class="hidden mt-3 p-3.5 border border-[#00FF88]/40 bg-[#00FF88]/10 text-[#00FF88] text-sm"></div>' +
      '</form>' +
      '</div>' +
      /* INVESTOR PANEL */
      '<div id="gtInvestorPanel" class="hidden">' +
      '<div class="grid md:grid-cols-3 gap-4 inset-view p-5 mb-6" data-view="INVESTOR MATCH FILTERS">' +
      '<div>' +
      '<label for="gtModeSel" class="tech-label block mb-2 text-white/90">' + esc(t.modeLabel) + '</label>' +
      '<select id="gtModeSel" class="tech-input w-full px-3.5 py-3 text-sm" style="background:#0b1e36;color:#ffffff;border:1px solid rgba(255,255,255,0.3);">' +
      '<option value="lease" style="background:#0b1e36;color:#ffffff;">' + esc(t.modeLease) + '</option>' +
      '<option value="buyout" style="background:#0b1e36;color:#ffffff;">' + esc(t.modeBuyout) + '</option>' +
      '</select>' +
      '</div>' +
      '<div>' +
      '<label for="gtBudgetSel" class="tech-label block mb-2 text-white/90">' + esc(t.budgetLabel) + '</label>' +
      '<select id="gtBudgetSel" class="tech-input w-full px-3.5 py-3 text-sm" style="background:#0b1e36;color:#ffffff;border:1px solid rgba(255,255,255,0.3);">' +
      '<option value="starter" style="background:#0b1e36;color:#ffffff;">' + esc(t.bStarter) + '</option>' +
      '<option value="growth" selected style="background:#0b1e36;color:#ffffff;">' + esc(t.bGrowth) + '</option>' +
      '<option value="scale" style="background:#0b1e36;color:#ffffff;">' + esc(t.bScale) + '</option>' +
      '<option value="flagship" style="background:#0b1e36;color:#ffffff;">' + esc(t.bFlagship) + '</option>' +
      '<option value="all" style="background:#0b1e36;color:#ffffff;">' + esc(t.bAll) + '</option>' +
      '</select>' +
      '</div>' +
      '<div>' +
      '<label for="gtSectorSel" class="tech-label block mb-2 text-white/90">' + esc(t.sectorLabel) + '</label>' +
      '<select id="gtSectorSel" class="tech-input w-full px-3.5 py-3 text-sm" style="background:#0b1e36;color:#ffffff;border:1px solid rgba(255,255,255,0.3);">' +
      '<option value="all" style="background:#0b1e36;color:#ffffff;">' + esc(t.sAll) + '</option>' +
      '<option value="health" style="background:#0b1e36;color:#ffffff;">' + esc(t.sHealth) + '</option>' +
      '<option value="hosp" style="background:#0b1e36;color:#ffffff;">' + esc(t.sHosp) + '</option>' +
      '<option value="ai" style="background:#0b1e36;color:#ffffff;">' + esc(t.sAi) + '</option>' +
      '<option value="sports" style="background:#0b1e36;color:#ffffff;">' + esc(t.sSports) + '</option>' +
      '</select>' +
      '</div>' +
      '</div>' +
      '<div class="tech-label text-[#00D4FF] mb-3">' + esc(t.topMatchesTitle) + '</div>' +
      '<div id="gtMatchCards" class="grid md:grid-cols-3 gap-4 mb-4"></div>' +
      '<div id="gtEcosystemBridge" class="mb-5"></div>' +
      '<form id="gtInvestorForm" class="inset-view p-5" data-view="1-CLICK NDA & INVESTOR BRIEF">' +
      '<div class="tech-label text-[#23d9b0] mb-3"><i class="fas fa-lock-open mr-2"></i>' + esc(t.investorLeadTitle) + '</div>' +
      '<div class="grid sm:grid-cols-3 gap-3">' +
      '<input id="gtInvName" type="text" required placeholder="' + esc(t.namePh) + '" class="tech-input px-3.5 py-2.5 text-sm" style="background:#0b1e36;color:#ffffff;border:1px solid rgba(255,255,255,0.28);">' +
      '<input id="gtInvEmail" type="email" required placeholder="' + esc(t.emailPh) + '" class="tech-input px-3.5 py-2.5 text-sm" style="background:#0b1e36;color:#ffffff;border:1px solid rgba(255,255,255,0.28);">' +
      '<input id="gtInvPhone" type="tel" placeholder="' + esc(t.phonePh) + '" class="tech-input px-3.5 py-2.5 text-sm" style="background:#0b1e36;color:#ffffff;border:1px solid rgba(255,255,255,0.28);">' +
      '</div>' +
      '<div class="flex flex-wrap items-center gap-3 mt-3">' +
      '<button type="submit" id="gtInvBtn" class="schematic-btn px-6 py-3 text-xs font-bold" style="border-color:#23d9b0;background:rgba(35,217,176,0.18);"><span class="relative z-10" id="gtInvBtnTxt">' + esc(t.investorSubmit) + '</span></button>' +
      '<a href="legal-support.html#digital-nda" class="schematic-btn px-4 py-3 text-xs"><span class="relative z-10">' + esc(t.signNdaBtn) + '</span></a>' +
      '<a href="https://www.aidynamic.pro/booking?service=free_ai_consultation" target="_blank" rel="noopener noreferrer" class="schematic-btn px-4 py-3 text-xs"><span class="relative z-10">' + esc(t.bookCallBtn) + '</span></a>' +
      '</div>' +
      '<div id="gtInvMsg" class="hidden mt-3 p-3.5 border border-[#00FF88]/40 bg-[#00FF88]/10 text-[#00FF88] text-sm"></div>' +
      '</form>' +
      '</div>' +
      '<p class="text-[11px] text-white/50 font-mono mt-6 text-center">' + esc(t.disclaimer) + '</p>' +
      '</div>' +
      '</div>';

    var tabSeller = container.querySelector('#gtTabSeller');
    var tabInvestor = container.querySelector('#gtTabInvestor');
    var sellerPanel = container.querySelector('#gtSellerPanel');
    var investorPanel = container.querySelector('#gtInvestorPanel');

    function setTab(next) {
      state.tab = next;
      var isSeller = next === 'seller';
      sellerPanel.classList.toggle('hidden', !isSeller);
      investorPanel.classList.toggle('hidden', isSeller);
      tabSeller.style.borderColor = isSeller ? '#23d9b0' : '';
      tabSeller.style.background = isSeller ? 'rgba(35,217,176,0.18)' : '';
      tabInvestor.style.borderColor = !isSeller ? '#00D4FF' : '';
      tabInvestor.style.background = !isSeller ? 'rgba(0,212,255,0.18)' : '';
      if (!isSeller) renderMatches();
    }

    tabSeller.addEventListener('click', function () { setTab('seller'); });
    tabInvestor.addEventListener('click', function () { setTab('investor'); });

    var askingInput = container.querySelector('#gtAskingInput');
    var askingRange = container.querySelector('#gtAskingRange');
    var rateSelect = container.querySelector('#gtRateSelect');
    var brokerLostEl = container.querySelector('#gtBrokerLost');
    var savedPillEl = container.querySelector('#gtSavedPill');
    var netKeptEl = container.querySelector('#gtNetKept');
    var valLink = container.querySelector('#gtValLink');
    var listLink = container.querySelector('#gtListLink');

    function updateSellerMath() {
      var price = Math.max(10000, Number(askingInput.value) || 500000);
      var rate = Number(rateSelect.value) || 0.1;
      var saved = Math.round(price * rate);
      state.asking = price;
      state.rate = rate;
      brokerLostEl.textContent = '-' + fmtUsd(saved);
      savedPillEl.textContent = '+' + fmtUsd(saved) + ' ' + t.savedBadge;
      netKeptEl.textContent = fmtUsd(price);
      valLink.setAttribute('href', 'valuation.html?asking=' + Math.round(price) + '#request-valuation');
      listLink.setAttribute('href', 'list-business.html?asking=' + Math.round(price));
    }

    askingInput.addEventListener('input', function () {
      var v = Math.min(5000000, Math.max(50000, Number(askingInput.value) || 50000));
      askingRange.value = String(v);
      updateSellerMath();
    });
    askingRange.addEventListener('input', function () {
      askingInput.value = askingRange.value;
      updateSellerMath();
    });
    rateSelect.addEventListener('change', updateSellerMath);
    container.querySelectorAll('#gtPresets button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var val = Number(btn.getAttribute('data-p')) || 500000;
        askingInput.value = String(val);
        askingRange.value = String(Math.min(5000000, val));
        container.querySelectorAll('#gtPresets button').forEach(function (b) {
          b.className = 'px-3 py-1.5 text-xs font-mono border border-white/25 bg-[#0b1e36] text-white hover:border-[#23d9b0] transition';
        });
        btn.className = 'px-3 py-1.5 text-xs font-mono border border-[#23d9b0] bg-[#23d9b0]/20 text-white transition';
        updateSellerMath();
      });
    });

    var currentMatches = [];
    function renderMatches() {
      state.paymentMode = container.querySelector('#gtModeSel').value;
      state.budget = container.querySelector('#gtBudgetSel').value;
      state.sector = container.querySelector('#gtSectorSel').value;
      currentMatches = rankVentures(state.budget, state.sector);
      var cardsEl = container.querySelector('#gtMatchCards');
      cardsEl.innerHTML = currentMatches
        .map(function (v) {
          var headlinePrice =
            state.paymentMode === 'buyout'
              ? fmtUsd(v.price) + ' <span class="text-xs font-normal text-white/60">(' + esc(t.buyoutTag) + ')</span>'
              : fmtUsd(v.monthly) + '<span class="text-xs font-normal text-white/70">' + esc(t.maintNote) + '</span>';
          var subPrice =
            state.paymentMode === 'buyout'
              ? esc(t.leaseTag) + ': ' + fmtUsd(v.monthly) + '/mo × 18'
              : esc(t.buyoutTag) + ': ' + fmtUsd(v.price);
          return (
            '<div class="tech-card p-5 flex flex-col justify-between border border-white/20" style="background:#081526;">' +
            '<div>' +
            '<div class="flex items-center justify-between gap-2 mb-2">' +
            '<span class="tech-label text-[#00FF88]">' + esc(v.status) + '</span>' +
            '<span class="tech-label text-white/60">' + esc(v.industry) + '</span>' +
            '</div>' +
            '<h3 class="text-lg font-bold text-white mb-1">' + esc(v.name) + '</h3>' +
            '<p class="text-xs text-white/75 leading-relaxed mb-4">' + esc(v.tagline) + '</p>' +
            '</div>' +
            '<div class="pt-3 border-t border-white/15">' +
            '<div class="font-mono text-xl font-extrabold text-[#23d9b0]">' + headlinePrice + '</div>' +
            '<div class="text-[11px] font-mono text-white/55 mb-3">' + subPrice + '</div>' +
            '<a href="/ventures/' + esc(v.slug) + '.html" class="schematic-btn w-full py-2.5 text-center text-xs block"><span class="relative z-10">' + esc(t.viewVenture) + '</span></a>' +
            '</div>' +
            '</div>'
          );
        })
        .join('');

      var bridgeEl = container.querySelector('#gtEcosystemBridge');
      if (state.sector === 'health') {
        bridgeEl.innerHTML =
          '<a href="https://medicalbillingmb.com/?utm_source=305business&utm_medium=venture_matcher" target="_blank" rel="noopener noreferrer" class="block p-3 border border-[#00FF88]/35 bg-[#00FF88]/10 text-xs font-mono text-[#00FF88] hover:underline">' +
          esc(t.bridgeHealth) +
          '</a>';
      } else if (state.sector === 'hosp') {
        bridgeEl.innerHTML =
          '<a href="https://hotelrateintel.com/?utm_source=305business&utm_medium=venture_matcher" target="_blank" rel="noopener noreferrer" class="block p-3 border border-[#00D4FF]/35 bg-[#00D4FF]/10 text-xs font-mono text-[#00D4FF] hover:underline">' +
          esc(t.bridgeHosp) +
          '</a>';
      } else {
        bridgeEl.innerHTML =
          '<a href="https://www.aidynamic.pro/booking?service=free_ai_consultation&utm_source=305business&utm_medium=venture_matcher" target="_blank" rel="noopener noreferrer" class="block p-3 border border-[#23d9b0]/35 bg-[#23d9b0]/10 text-xs font-mono text-[#23d9b0] hover:underline">' +
          esc(t.bridgeAi) +
          '</a>';
      }
    }

    container.querySelector('#gtModeSel').addEventListener('change', renderMatches);
    container.querySelector('#gtBudgetSel').addEventListener('change', renderMatches);
    container.querySelector('#gtSectorSel').addEventListener('change', renderMatches);

    async function postLead(payload) {
      var res = await fetch(CONFIG.NOTIFY_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });
      var data = await res.json().catch(function () { return {}; });
      if (data && data.google_review_url) {
        CONFIG.GOOGLE_REVIEW_URL = data.google_review_url;
        global.GOOGLE_REVIEW_URL = data.google_review_url;
        refreshReviewLinks();
      }
      return res.ok;
    }

    container.querySelector('#gtSellerForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      var btn = container.querySelector('#gtSellerBtn');
      var txt = container.querySelector('#gtSellerBtnTxt');
      var msg = container.querySelector('#gtSellerMsg');
      var saved = Math.round(state.asking * state.rate);
      btn.disabled = true;
      txt.textContent = t.sending;
      try {
        await postLead({
          event_type: 'new_valuation',
          lang: lang,
          contact_name: container.querySelector('#gtSellerName').value.trim(),
          contact_email: container.querySelector('#gtSellerEmail').value.trim(),
          business_name: container.querySelector('#gtSellerBiz').value.trim() || 'Miami Exit Calculator Inquiry',
          asking_price: state.asking,
          commission_saved: saved,
          tier_requested: 'Exit Commission-Savings Calculator (' + Math.round(state.rate * 100) + '% vs $0)',
        });
        if (typeof global.gtag === 'function') {
          global.gtag('event', 'generate_lead', { event_category: 'exit_calculator', value: saved });
        }
      } catch (_) {}
      msg.innerHTML = esc(t.sellerSuccess) + buildReviewLinkHtml(t);
      msg.classList.remove('hidden');
      btn.disabled = false;
      txt.textContent = t.sellerSubmit;
      container.querySelector('#gtSellerForm').reset();
    });

    container.querySelector('#gtInvestorForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      var btn = container.querySelector('#gtInvBtn');
      var txt = container.querySelector('#gtInvBtnTxt');
      var msg = container.querySelector('#gtInvMsg');
      var bSel = container.querySelector('#gtBudgetSel');
      var sSel = container.querySelector('#gtSectorSel');
      btn.disabled = true;
      txt.textContent = t.sending;
      try {
        await postLead({
          event_type: 'venture_match',
          lang: lang,
          investor_name: container.querySelector('#gtInvName').value.trim(),
          investor_email: container.querySelector('#gtInvEmail').value.trim(),
          investor_phone: container.querySelector('#gtInvPhone').value.trim(),
          payment_mode: state.paymentMode,
          budget_label: bSel.options[bSel.selectedIndex].text,
          industry: sSel.options[sSel.selectedIndex].text,
          matches: currentMatches.map(function (v) {
            return { slug: v.slug, name: v.name, price: v.price, monthly: v.monthly, status: v.status, tagline: v.tagline };
          }),
        });
        if (typeof global.gtag === 'function') {
          global.gtag('event', 'generate_lead', { event_category: 'venture_matcher' });
        }
      } catch (_) {}
      msg.innerHTML = esc(t.investorSuccess) + buildReviewLinkHtml(t);
      msg.classList.remove('hidden');
      btn.disabled = false;
      txt.textContent = t.investorSubmit;
      container.querySelector('#gtInvestorForm').reset();
    });

    updateSellerMath();
    renderMatches();
  }

  function mountReviewBar(el) {
    if (!el) return;
    var lang = detectLang(el);
    var t = COPY[lang] || COPY.en;
    el.innerHTML =
      '<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">' +
      '<div class="inset-view p-5 flex flex-col sm:flex-row items-center justify-between gap-4 border border-[#23d9b0]/35" data-view="GOOGLE REVIEWS · MIAMI">' +
      '<div>' +
      '<div class="tech-label text-[#23d9b0] mb-1">' + esc(t.reviewBarLabel) + '</div>' +
      '<p class="text-white text-sm sm:text-base font-semibold">' + esc(t.reviewBarTitle) + '</p>' +
      '</div>' +
      '<a data-gt-review-link href="' +
      esc(CONFIG.GOOGLE_REVIEW_URL) +
      '" target="_blank" rel="noopener noreferrer" class="schematic-btn px-6 py-3 text-xs font-bold whitespace-nowrap" style="border-color:#23d9b0;background:rgba(35,217,176,0.16);"><span class="relative z-10">' +
      esc(t.reviewBarBtn) +
      '</span></a>' +
      '</div>' +
      '</div>';
  }

  function refreshReviewLinks() {
    document.querySelectorAll('[data-gt-review-link]').forEach(function (a) {
      a.setAttribute('href', CONFIG.GOOGLE_REVIEW_URL);
    });
  }

  function applyQueryPrefillAndSuccessReview() {
    var lang = detectLang(null);
    var t = COPY[lang] || COPY.en;
    try {
      var params = new URLSearchParams(global.location.search || '');
      var asking = Number(params.get('asking') || 0);
      if (asking > 0) {
        var valRev = document.getElementById('valRevenue');
        if (valRev && !valRev.value) valRev.value = String(Math.round(asking));
        var listPrice = document.getElementById('askingPrice') || document.querySelector('input[name="asking_price"]');
        if (listPrice && !listPrice.value) listPrice.value = String(Math.round(asking));
      }
    } catch (_) {}

    ['contactSuccess', 'valSuccess'].forEach(function (id) {
      var box = document.getElementById(id);
      if (box && !box.querySelector('[data-gt-review-link]')) {
        var wrap = document.createElement('div');
        wrap.className = 'mt-2 text-xs';
        wrap.innerHTML =
          '<a data-gt-review-link href="' +
          esc(CONFIG.GOOGLE_REVIEW_URL) +
          '" target="_blank" rel="noopener noreferrer" class="text-[#23d9b0] font-mono underline">' +
          esc(t.reviewCta) +
          '</a>';
        box.appendChild(wrap);
      }
    });

    var modalContent = document.querySelector('#successModal .success-content');
    if (modalContent && !modalContent.querySelector('[data-gt-review-link]')) {
      var p = document.createElement('p');
      p.style.marginTop = '16px';
      p.style.fontSize = '13px';
      p.innerHTML =
        '<a data-gt-review-link href="' +
        esc(CONFIG.GOOGLE_REVIEW_URL) +
        '" target="_blank" rel="noopener noreferrer" style="color:#0f766e;font-weight:700;text-decoration:underline;">' +
        esc(t.reviewCta) +
        '</a>';
      modalContent.appendChild(p);
    }
  }

  function init() {
    mountWidget(document.getElementById('deal-calculator'));
    mountReviewBar(document.getElementById('google-review-bar'));
    applyQueryPrefillAndSuccessReview();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  global.GrowthTools305 = {
    config: CONFIG,
    rankVentures: rankVentures,
    refreshReviewLinks: refreshReviewLinks,
  };
})(typeof window !== 'undefined' ? window : globalThis);
