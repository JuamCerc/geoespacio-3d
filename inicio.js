(function () {
  'use strict';

  /**
   * ============================================================================
   * CONFIGURACIÓN DEL CREADOR (Edita aquí tus datos personales y redes)
   * ============================================================================
   */
  const AUTHOR_CONFIG = {
    name: 'Juan Quispe Cercado',
    handle: '@juanquispe',
    role: 'Creador de GeoEspacio 3D',
    bio: 'Estudiante y desarrollador apasionado por las matemáticas visuales, Linux y el software educativo.',
    email: 'juanx137137@gmail.com',
    links: [
      {
        label: 'GitHub',
        icon: 'github',
        url: '#' // Reemplazar con: 'https://github.com/tu-usuario'
      },
      {
        label: 'Instagram',
        icon: 'instagram',
        url: '#' // Reemplazar con: 'https://instagram.com/tu-usuario'
      },
      {
        label: 'Telegram / WhatsApp',
        icon: 'send',
        url: '#' // Reemplazar con: 'https://t.me/tu-usuario' o 'https://wa.me/51999999999'
      },
      {
        label: 'Sitio Web',
        icon: 'globe',
        url: '#' // Reemplazar con: 'https://tu-portafolio.com'
      }
    ]
  };

  const STYLE_ID = 'geo-home-styles';

  const WORKSPACES = [
    { id: 'home', num: 1, label: 'Inicio' },
    { id: 'notebook', num: 2, label: 'Cuaderno' },
    { id: 'viewer', num: 3, label: 'Visor 3D' },
    { id: 'exercises', num: 4, label: 'Ejercicios' },
    { id: 'formulas', num: 5, label: 'Fórmulas' }
  ];

  const VIEWER_PRESETS = [
    { label: 'Cubo', query: 'cubo' },
    { label: 'Poncelet', query: 'poncelet' },
    { label: 'Cono', query: 'cono' }
  ];

  const GUIDE_TABS = {
    viewer: {
      label: 'Visor 3D',
      icon: 'box',
      cards: [
        {
          icon: 'ruler',
          title: 'Visor de Tamaños editable',
          badge: 'Clic directo',
          desc: 'Edita medidas al instante usando enteros, fracciones (3/2), raíces (2√3) y ángulos exactos en °.'
        },
        {
          icon: 'scan',
          title: 'Modo Interior (Rayos X)',
          badge: 'Transparencia',
          desc: 'Activa la vista translúcida para inspeccionar alturas, apotemas, diagonales y planos ocultos.'
        },
        {
          icon: 'move-3d',
          title: 'Mover vértices en X / Y / Z',
          badge: 'Interactivo',
          desc: 'Arrastra cualquier vértice sobre los ejes espaciales y observa cómo se recalculan los datos.'
        },
        {
          icon: 'magnet',
          title: 'Constructor con imán fraccional',
          badge: '1/4 · 1/2 · 3/4',
          desc: 'Traza segmentos auxiliares y puntos notables con acoplamiento magnético exacto en cada arista.'
        },
        {
          icon: 'repeat',
          title: 'Interruptor abc | 123',
          badge: 'Tarjeta fórmula',
          desc: 'Alterna en un toque entre expresiones simbólicas literales y los valores numéricos calculados.'
        }
      ]
    },
    board: {
      label: 'Pizarra & Lápiz',
      icon: 'pen-tool',
      cards: [
        {
          icon: 'lock',
          title: 'Captura vectorial desde el 3D',
          badge: 'Candado 🔒',
          desc: 'Envía tu sólido a la pizarra como vectores nítidos, bloquéalo con candado y ajusta líneas, puntos o texto.'
        },
        {
          icon: 'wand-2',
          title: 'Enderezado inteligente',
          badge: '0° / 45° / 90°',
          desc: 'Mantén la punta quieta al terminar un trazo para convertirlo en rectas imantadas o figuras geométricas.'
        },
        {
          icon: 'hand',
          title: 'Gestos táctiles naturales',
          badge: 'Solo Lápiz',
          desc: 'Haz zoom fluido con 2 dedos y desplaza el lienzo con 1 dedo sin marcar accidentalmente en Solo Lápiz.'
        },
        {
          icon: 'undo-2',
          title: 'Deshacer y Rehacer al toque',
          badge: '2 y 3 dedos',
          desc: 'Toque rápido con 2 dedos para Deshacer y con 3 dedos para Rehacer sin soltar el stylus.'
        },
        {
          icon: 'lasso',
          title: 'Lazo vectorial y Exportación',
          badge: 'PNG 4K · SVG',
          desc: 'Selecciona trazos con el Lazo para mover, duplicar o recolorear y exporta tu lámina en 4K o SVG.'
        }
      ]
    },
    practice: {
      label: 'Problemas & Fórmulas',
      icon: 'sigma',
      cards: [
        {
          icon: 'filter',
          title: 'Banco DECO por nivel',
          badge: '4 niveles',
          desc: 'Filtra ejercicios por tema y dificultad: Esencial, Intermedio, Avanzado y tipo DECO con 4 alternativas.'
        },
        {
          icon: 'play',
          title: 'Botón Graficar problema',
          badge: '3D automático',
          desc: 'Lleva el enunciado directo al visor interactivo con sus vértices, datos y proporciones listas.'
        },
        {
          icon: 'columns-2',
          title: 'Resolución en Cuaderno dividido',
          badge: '3D + Pizarra',
          desc: 'Rota el sólido a un lado mientras desarrollas el procedimiento paso a paso en la pizarra vectorial.'
        },
        {
          icon: 'book-open',
          title: 'Salto directo desde el Formulario',
          badge: '16 carpetas',
          desc: 'Abre cualquier fórmula KaTeX y presiona Graficar para visualizarla con variables simbólicas.'
        }
      ]
    }
  };

  let clockTimer = null;
  let boundThemeListener = false;
  let boundTabListener = false;
  let activeGuideTab = 'viewer';

  function getApp() {
    window.GeoApp = window.GeoApp || {};
    return window.GeoApp;
  }

  function isDarkMode() {
    const app = getApp();
    if (app.state && typeof app.state.darkMode === 'boolean') {
      return app.state.darkMode;
    }
    return document.documentElement.classList.contains('dark');
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getInitials(name) {
    const parts = String(name || 'JQ').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'JQ';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  function formatTime(date) {
    const hh = String(date.getHours()).padStart(2, '0');
    const mm = String(date.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  }

  function getAppStats() {
    const app = getApp();
    const formulas = Array.isArray(app.ejercicios?.FORMULAS) ? app.ejercicios.FORMULAS : [];
    const formulaCount = formulas.length;

    const categorySet = new Set();
    formulas.forEach((f) => {
      const cat = f?.category || f?.categoria || f?.folder || f?.carpeta || f?.group || f?.tema;
      if (cat) categorySet.add(String(cat).trim());
    });

    const categoriesCount = categorySet.size > 0 ? categorySet.size : 16;

    const toolsList = [
      app.motor3d,
      app.ejercicios,
      app.pizarra || app.notebook,
      app.formulas
    ].filter(Boolean);

    const toolsCount = Math.max(12, toolsList.length * 3);

    return {
      formulas: formulaCount > 0 ? String(formulaCount) : '120+',
      categories: String(categoriesCount),
      tools: `${toolsCount}+`
    };
  }

  function resolveFormulaTarget(presetQuery) {
    const app = getApp();
    const formulas = Array.isArray(app.ejercicios?.FORMULAS) ? app.ejercicios.FORMULAS : [];
    const needle = String(presetQuery || '').toLowerCase();

    if (formulas.length > 0) {
      const exactId = formulas.find((f) => String(f?.id || '').toLowerCase() === needle);
      if (exactId && exactId.id) return exactId.id;

      const byTitle = formulas.find((f) => {
        const hay = `${f?.id || ''} ${f?.title || ''} ${f?.name || ''} ${f?.nombre || ''}`.toLowerCase();
        return hay.includes(needle);
      });
      if (byTitle) return byTitle.id || byTitle.key || byTitle.name || byTitle.title || presetQuery;
    }

    return presetQuery;
  }

  function jumpToViewerPreset(presetQuery) {
    const app = getApp();
    const target = resolveFormulaTarget(presetQuery);
    if (typeof app.setTab === 'function') {
      app.setTab('viewer');
    }
    // Espera un frame para que el contenedor del Visor 3D tenga dimensiones visibles
    requestAnimationFrame(() => {
      if (typeof app.motor3d?.jumpToFormula === 'function') {
        app.motor3d.jumpToFormula(target);
      }
    });
  }

  function injectStyles() {
    let styleEl = document.getElementById(STYLE_ID);
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = STYLE_ID;
      document.head.appendChild(styleEl);
    }

    styleEl.textContent = `
      /* FIX CRÍTICO: sin colapso de altura y respetando .hidden de Tailwind */
      #view-home {
        position: relative;
        width: 100%;
        min-height: calc(100vh - 56px);
        overflow-y: auto;
        overflow-x: hidden;
        -webkit-overflow-scrolling: touch;
      }

      .geo-home-root {
        --gh-bg: #060a14;
        --gh-bg-2: #0c1324;
        --gh-glass: rgba(15, 23, 42, 0.56);
        --gh-glass-strong: rgba(15, 23, 42, 0.76);
        --gh-glass-hover: rgba(24, 36, 62, 0.7);
        --gh-chip-bg: rgba(148, 163, 184, 0.12);
        --gh-chip-hover: rgba(56, 189, 248, 0.2);
        --gh-border: rgba(148, 163, 184, 0.18);
        --gh-grid-dot: rgba(148, 163, 184, 0.14);
        --gh-specular: inset 0 1px 0 rgba(255, 255, 255, 0.24);
        --gh-shadow: 0 20px 48px -20px rgba(2, 6, 23, 0.78), 0 6px 16px -6px rgba(2, 6, 23, 0.48);
        --gh-text: #f1f5f9;
        --gh-text-muted: #94a3b8;
        --gh-text-soft: #cbd5e1;
        --gh-accent-cyan: #22d3ee;
        --gh-accent-blue: #3b82f6;
        --gh-accent-violet: #8b5cf6;
        --gh-gap: 12px;
        --gh-radius: 20px;
        --gh-orb-1: radial-gradient(circle, rgba(34, 211, 238, 0.28) 0%, rgba(34, 211, 238, 0.09) 42%, transparent 72%);
        --gh-orb-2: radial-gradient(circle, rgba(59, 130, 246, 0.26) 0%, rgba(59, 130, 246, 0.09) 45%, transparent 74%);
        --gh-orb-3: radial-gradient(circle, rgba(139, 92, 246, 0.27) 0%, rgba(139, 92, 246, 0.09) 44%, transparent 74%);
        --gh-spotlight: rgba(56, 189, 248, 0.14);

        position: relative;
        width: 100%;
        min-height: calc(100vh - 56px);
        overflow: hidden;
        background: linear-gradient(145deg, var(--gh-bg) 0%, var(--gh-bg-2) 100%);
        color: var(--gh-text);
        font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        transition: background 0.35s ease, color 0.25s ease;
      }

      .geo-home-root.geo-home-light {
        --gh-bg: #eef5ff;
        --gh-bg-2: #e2ecfc;
        --gh-glass: rgba(255, 255, 255, 0.68);
        --gh-glass-strong: rgba(255, 255, 255, 0.84);
        --gh-glass-hover: rgba(255, 255, 255, 0.88);
        --gh-chip-bg: rgba(15, 23, 42, 0.06);
        --gh-chip-hover: rgba(37, 99, 235, 0.14);
        --gh-border: rgba(15, 23, 42, 0.11);
        --gh-grid-dot: rgba(37, 99, 235, 0.14);
        --gh-specular: inset 0 1px 0 rgba(255, 255, 255, 0.92);
        --gh-shadow: 0 18px 40px -18px rgba(30, 58, 138, 0.18), 0 4px 12px -4px rgba(15, 23, 42, 0.08);
        --gh-text: #0f172a;
        --gh-text-muted: #475569;
        --gh-text-soft: #334155;
        --gh-orb-1: radial-gradient(circle, rgba(6, 182, 212, 0.26) 0%, rgba(6, 182, 212, 0.08) 44%, transparent 72%);
        --gh-orb-2: radial-gradient(circle, rgba(59, 130, 246, 0.24) 0%, rgba(59, 130, 246, 0.08) 45%, transparent 74%);
        --gh-orb-3: radial-gradient(circle, rgba(139, 92, 246, 0.22) 0%, rgba(139, 92, 246, 0.07) 44%, transparent 74%);
        --gh-spotlight: rgba(37, 99, 235, 0.1);
      }

      /* Fondo ambiental: 3 orbes + retícula blueprint geométrica */
      .gh-ambient {
        position: absolute;
        inset: 0;
        pointer-events: none;
        overflow: hidden;
        z-index: 0;
      }

      .gh-grid-pattern {
        position: absolute;
        inset: 0;
        background-image: radial-gradient(var(--gh-grid-dot) 1px, transparent 1px);
        background-size: 26px 26px;
        -webkit-mask-image: radial-gradient(ellipse 85% 75% at 50% 25%, #000 35%, transparent 100%);
        mask-image: radial-gradient(ellipse 85% 75% at 50% 25%, #000 35%, transparent 100%);
      }

      .gh-orb {
        position: absolute;
        border-radius: 9999px;
        will-change: transform;
        transform: translate3d(0, 0, 0);
      }

      .gh-orb-1 {
        width: 580px;
        height: 580px;
        top: -170px;
        left: -130px;
        background: var(--gh-orb-1);
        animation: gh-float-a 18s ease-in-out infinite alternate;
      }

      .gh-orb-2 {
        width: 660px;
        height: 660px;
        top: 12%;
        right: -190px;
        background: var(--gh-orb-2);
        animation: gh-float-b 22s ease-in-out infinite alternate;
      }

      .gh-orb-3 {
        width: 600px;
        height: 600px;
        bottom: -210px;
        left: 24%;
        background: var(--gh-orb-3);
        animation: gh-float-c 20s ease-in-out infinite alternate;
      }

      @keyframes gh-float-a {
        0% { transform: translate3d(0, 0, 0) scale(1); }
        100% { transform: translate3d(44px, 30px, 0) scale(1.06); }
      }

      @keyframes gh-float-b {
        0% { transform: translate3d(0, 0, 0) scale(1); }
        100% { transform: translate3d(-40px, 36px, 0) scale(1.05); }
      }

      @keyframes gh-float-c {
        0% { transform: translate3d(0, 0, 0) scale(1); }
        100% { transform: translate3d(32px, -34px, 0) scale(1.07); }
      }

      @keyframes gh-border-flow {
        0% { background-position: 0% 50%; }
        50% { background-position: 100% 50%; }
        100% { background-position: 0% 50%; }
      }

      @keyframes gh-pulse-dot {
        0%, 100% { opacity: 1; transform: scale(1); }
        50% { opacity: 0.55; transform: scale(0.82); }
      }

      @keyframes gh-fade-up {
        0% { opacity: 0; transform: translate3d(0, 12px, 0); }
        100% { opacity: 1; transform: translate3d(0, 0, 0); }
      }

      @keyframes gh-cube-spin {
        0% { transform: rotateX(-22deg) rotateY(0deg); }
        100% { transform: rotateX(-22deg) rotateY(360deg); }
      }

      @keyframes gh-cube-inner {
        0% { transform: rotateX(35deg) rotateY(360deg) rotateZ(0deg); }
        100% { transform: rotateX(35deg) rotateY(0deg) rotateZ(360deg); }
      }

      @keyframes gh-orbit-spin {
        0% { transform: rotateX(72deg) rotateZ(0deg); }
        100% { transform: rotateX(72deg) rotateZ(360deg); }
      }

      @media (prefers-reduced-motion: reduce) {
        .gh-orb,
        .gh-tile::before,
        .gh-avatar-ring,
        .gh-cube,
        .gh-cube-core,
        .gh-orbit-ring,
        .gh-stagger {
          animation: none !important;
        }
      }

      /* Contenedor principal Hyprland */
      .gh-shell {
        position: relative;
        z-index: 1;
        max-width: 1380px;
        margin: 0 auto;
        padding: 14px 14px 32px;
        display: flex;
        flex-direction: column;
        gap: var(--gh-gap);
      }

      .gh-stagger {
        animation: gh-fade-up 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
      }
      .gh-stagger-1 { animation-delay: 0.02s; }
      .gh-stagger-2 { animation-delay: 0.08s; }
      .gh-stagger-3 { animation-delay: 0.14s; }
      .gh-stagger-4 { animation-delay: 0.2s; }

      /* Ventana modular Liquid Glass + col.active_border animado + Spotlight */
      .gh-tile {
        position: relative;
        border-radius: var(--gh-radius);
        background: var(--gh-glass);
        backdrop-filter: blur(22px) saturate(168%);
        -webkit-backdrop-filter: blur(22px) saturate(168%);
        border: 1px solid var(--gh-border);
        box-shadow: var(--gh-specular), var(--gh-shadow);
        transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1),
                    background-color 0.22s ease,
                    box-shadow 0.22s ease;
        isolation: isolate;
        overflow: hidden;
      }

      /* Borde activo Hyprland degradado animado */
      .gh-tile::before {
        content: '';
        position: absolute;
        inset: -1px;
        border-radius: inherit;
        padding: 1.5px;
        background: linear-gradient(
          125deg,
          var(--gh-accent-cyan),
          var(--gh-accent-blue),
          var(--gh-accent-violet),
          var(--gh-accent-cyan)
        );
        background-size: 240% 240%;
        -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
        -webkit-mask-composite: xor;
        mask-composite: exclude;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.24s ease;
        z-index: 3;
      }



      .gh-tile > * {
        position: relative;
        z-index: 1;
      }

      .gh-tile:hover::before,
      .gh-tile:focus-within::before,
      .gh-tile.gh-tile-active::before {
        opacity: 1;
        animation: gh-border-flow 3.6s linear infinite;
      }

      .gh-tile-interactive {
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
      }

      .gh-tile-interactive:hover {
        background: var(--gh-glass-hover);
        transform: translateY(-2px);
      }

      .gh-tile-interactive:active {
        transform: scale(0.99);
      }

      /* Waybar superior */
      .gh-waybar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 8px 12px;
        border-radius: 18px;
        background: var(--gh-glass-strong);
        flex-wrap: nowrap;
      }

      .gh-workspaces {
        display: flex;
        align-items: center;
        gap: 6px;
        overflow-x: auto;
        scrollbar-width: none;
        -ms-overflow-style: none;
        padding: 2px 0;
      }

      .gh-workspaces::-webkit-scrollbar {
        display: none;
      }

      .gh-ws-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 11px;
        border-radius: 11px;
        font-size: 12px;
        font-weight: 600;
        letter-spacing: 0.01em;
        white-space: nowrap;
        color: var(--gh-text-muted);
        background: transparent;
        border: 1px solid transparent;
        cursor: pointer;
        transition: all 0.18s ease;
        -webkit-tap-highlight-color: transparent;
      }

      .gh-ws-btn:hover {
        color: var(--gh-text);
        background: var(--gh-chip-bg);
      }

      .gh-ws-btn.is-active {
        color: #ffffff;
        background: linear-gradient(120deg, rgba(6, 182, 212, 0.94), rgba(59, 130, 246, 0.94), rgba(139, 92, 246, 0.94));
        box-shadow: 0 6px 16px -6px rgba(59, 130, 246, 0.68), inset 0 1px 0 rgba(255, 255, 255, 0.35);
      }

      .gh-ws-num {
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 11px;
        opacity: 0.88;
      }

      .gh-waybar-right {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-shrink: 0;
      }

      .gh-status-chip {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 5px 10px;
        border-radius: 11px;
        font-size: 11.5px;
        font-weight: 600;
        color: var(--gh-text-soft);
        background: var(--gh-chip-bg);
        border: 1px solid var(--gh-border);
        white-space: nowrap;
      }

      .gh-status-dot {
        width: 7px;
        height: 7px;
        border-radius: 9999px;
        background: #22d3ee;
        box-shadow: 0 0 10px rgba(34, 211, 238, 0.9);
        animation: gh-pulse-dot 2.2s ease-in-out infinite;
      }

      .gh-clock-chip {
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-variant-numeric: tabular-nums;
      }

      .gh-theme-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 32px;
        height: 32px;
        border-radius: 11px;
        background: var(--gh-chip-bg);
        border: 1px solid var(--gh-border);
        color: var(--gh-text);
        cursor: pointer;
        transition: all 0.18s ease;
        -webkit-tap-highlight-color: transparent;
      }

      .gh-theme-btn:hover {
        background: var(--gh-chip-hover);
        color: var(--gh-accent-cyan);
        transform: translateY(-1px);
      }

      /* Hero Hyprland con Holograma 3D + Métricas */
      .gh-hero {
        padding: 24px;
        display: grid;
        grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
        gap: 22px;
        align-items: center;
      }

      .gh-terminal-badge {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 5px 12px;
        border-radius: 9999px;
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 11.5px;
        font-weight: 600;
        color: var(--gh-accent-cyan);
        background: rgba(34, 211, 238, 0.1);
        border: 1px solid rgba(34, 211, 238, 0.28);
        margin-bottom: 14px;
      }

      .geo-home-light .gh-terminal-badge {
        color: #0369a1;
        background: rgba(14, 165, 233, 0.12);
        border-color: rgba(14, 165, 233, 0.32);
      }

      .gh-hero-title {
        font-size: clamp(1.75rem, 3.1vw, 2.6rem);
        font-weight: 800;
        line-height: 1.1;
        letter-spacing: -0.025em;
        margin: 0 0 11px;
      }

      .gh-gradient-text {
        background: linear-gradient(120deg, #22d3ee 0%, #3b82f6 52%, #a855f7 100%);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
      }

      .geo-home-light .gh-gradient-text {
        background: linear-gradient(120deg, #0284c7 0%, #2563eb 52%, #7c3aed 100%);
        -webkit-background-clip: text;
        background-clip: text;
      }

      .gh-hero-desc {
        font-size: 14.5px;
        line-height: 1.58;
        color: var(--gh-text-muted);
        margin: 0 0 18px;
        max-width: 60ch;
      }

      .gh-hero-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
      }

      .gh-btn-primary {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 11px 18px;
        border-radius: 14px;
        font-size: 13.5px;
        font-weight: 700;
        color: #ffffff;
        background: linear-gradient(125deg, #06b6d4 0%, #2563eb 55%, #7c3aed 100%);
        border: 1px solid rgba(255, 255, 255, 0.25);
        box-shadow: 0 10px 26px -10px rgba(37, 99, 235, 0.78), inset 0 1px 0 rgba(255, 255, 255, 0.38);
        cursor: pointer;
        transition: transform 0.18s ease, box-shadow 0.18s ease, filter 0.18s ease;
        -webkit-tap-highlight-color: transparent;
      }

      .gh-btn-primary:hover {
        transform: translateY(-1.5px);
        filter: brightness(1.07);
        box-shadow: 0 14px 30px -10px rgba(59, 130, 246, 0.88), inset 0 1px 0 rgba(255, 255, 255, 0.45);
      }

      .gh-btn-secondary {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 11px 18px;
        border-radius: 14px;
        font-size: 13.5px;
        font-weight: 700;
        color: var(--gh-text);
        background: var(--gh-chip-bg);
        border: 1px solid var(--gh-border);
        box-shadow: var(--gh-specular);
        cursor: pointer;
        transition: all 0.18s ease;
        -webkit-tap-highlight-color: transparent;
      }

      .gh-btn-secondary:hover {
        background: var(--gh-chip-hover);
        border-color: rgba(56, 189, 248, 0.48);
        transform: translateY(-1.5px);
      }

      /* Columna derecha del Hero: Escena Holográfica 3D + 3 Métricas */
      .gh-hero-right {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .gh-holo-box {
        position: relative;
        border-radius: 16px;
        padding: 12px 16px;
        background: linear-gradient(135deg, rgba(6, 182, 212, 0.08), rgba(59, 130, 246, 0.07), rgba(139, 92, 246, 0.1));
        border: 1px solid var(--gh-border);
        box-shadow: var(--gh-specular);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 14px;
        cursor: pointer;
        transition: border-color 0.2s ease, transform 0.2s ease;
      }

      .gh-holo-box:hover {
        border-color: rgba(34, 211, 238, 0.48);
        transform: translateY(-1px);
      }

      .gh-holo-stage {
        position: relative;
        width: 104px;
        height: 92px;
        perspective: 520px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .gh-orbit-ring {
        position: absolute;
        width: 92px;
        height: 92px;
        border-radius: 9999px;
        border: 1px dashed rgba(34, 211, 238, 0.45);
        animation: gh-orbit-spin 12s linear infinite;
      }

      .geo-home-light .gh-orbit-ring {
        border-color: rgba(2, 132, 199, 0.45);
      }

      .gh-cube {
        position: relative;
        width: 52px;
        height: 52px;
        transform-style: preserve-3d;
        animation: gh-cube-spin 13s linear infinite;
      }

      .gh-face {
        position: absolute;
        inset: 0;
        border: 1.5px solid rgba(34, 211, 238, 0.72);
        background: linear-gradient(135deg, rgba(34, 211, 238, 0.16), rgba(139, 92, 246, 0.14));
        box-shadow: inset 0 0 14px rgba(59, 130, 246, 0.24);
        border-radius: 4px;
      }

      .geo-home-light .gh-face {
        border-color: rgba(37, 99, 235, 0.65);
        background: linear-gradient(135deg, rgba(14, 165, 233, 0.18), rgba(124, 58, 237, 0.14));
      }

      .gh-face-f { transform: translateZ(26px); }
      .gh-face-b { transform: rotateY(180deg) translateZ(26px); }
      .gh-face-r { transform: rotateY(90deg) translateZ(26px); }
      .gh-face-l { transform: rotateY(-90deg) translateZ(26px); }
      .gh-face-t { transform: rotateX(90deg) translateZ(26px); }
      .gh-face-bt { transform: rotateX(-90deg) translateZ(26px); }

      .gh-cube-core {
        position: absolute;
        top: 50%;
        left: 50%;
        width: 22px;
        height: 22px;
        margin: -11px 0 0 -11px;
        transform-style: preserve-3d;
        animation: gh-cube-inner 8s linear infinite;
      }

      .gh-core-face {
        position: absolute;
        inset: 0;
        border: 1px solid rgba(167, 139, 250, 0.9);
        background: rgba(139, 92, 246, 0.28);
        box-shadow: 0 0 12px rgba(139, 92, 246, 0.45);
      }

      .gh-cf-1 { transform: translateZ(11px); }
      .gh-cf-2 { transform: rotateY(180deg) translateZ(11px); }
      .gh-cf-3 { transform: rotateY(90deg) translateZ(11px); }
      .gh-cf-4 { transform: rotateY(-90deg) translateZ(11px); }
      .gh-cf-5 { transform: rotateX(90deg) translateZ(11px); }
      .gh-cf-6 { transform: rotateX(-90deg) translateZ(11px); }

      .gh-holo-meta {
        display: flex;
        flex-direction: column;
        gap: 4px;
        min-width: 0;
        flex: 1;
      }

      .gh-holo-tag {
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 10.5px;
        font-weight: 700;
        color: var(--gh-accent-cyan);
        letter-spacing: 0.03em;
      }

      .geo-home-light .gh-holo-tag {
        color: #0284c7;
      }

      .gh-holo-title {
        font-size: 13.5px;
        font-weight: 750;
        color: var(--gh-text);
      }

      .gh-holo-sub {
        font-size: 11.5px;
        color: var(--gh-text-muted);
        line-height: 1.35;
      }

      .gh-hero-metrics {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 10px;
      }

      .gh-metric-card {
        padding: 13px 12px;
        border-radius: 16px;
        background: var(--gh-chip-bg);
        border: 1px solid var(--gh-border);
        box-shadow: var(--gh-specular);
        display: flex;
        flex-direction: column;
        gap: 3px;
      }

      .gh-metric-icon {
        width: 28px;
        height: 28px;
        border-radius: 9px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 3px;
      }

      .gh-metric-val {
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 1.4rem;
        font-weight: 800;
        line-height: 1.1;
        color: var(--gh-text);
      }

      .gh-metric-label {
        font-size: 11px;
        font-weight: 600;
        color: var(--gh-text-muted);
        line-height: 1.25;
      }

      /* Cuadrícula Tiling de los 4 módulos */
      .gh-modules-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: var(--gh-gap);
      }

      .gh-mod-tile {
        padding: 18px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 14px;
        min-height: 176px;
      }

      /* Decoración sutil geométrica en la esquina de cada módulo */
      .gh-mod-deco {
        position: absolute;
        right: -12px;
        bottom: -14px;
        width: 96px;
        height: 96px;
        opacity: 0.08;
        pointer-events: none;
        transition: opacity 0.25s ease, transform 0.35s ease;
      }

      .gh-mod-tile:hover .gh-mod-deco {
        opacity: 0.16;
        transform: scale(1.08) rotate(-4deg);
      }

      .gh-mod-head {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 10px;
      }

      .gh-mod-icon {
        width: 40px;
        height: 40px;
        border-radius: 13px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border: 1px solid var(--gh-border);
        box-shadow: var(--gh-specular);
        flex-shrink: 0;
      }

      .gh-mod-arrow {
        color: var(--gh-text-muted);
        transition: transform 0.2s ease, color 0.2s ease;
      }

      .gh-mod-tile:hover .gh-mod-arrow {
        color: var(--gh-accent-cyan);
        transform: translate(2px, -2px);
      }

      .gh-mod-title {
        font-size: 15.5px;
        font-weight: 750;
        margin: 12px 0 4px;
        color: var(--gh-text);
      }

      .gh-mod-desc {
        font-size: 12.5px;
        line-height: 1.45;
        color: var(--gh-text-muted);
        margin: 0;
      }

      .gh-mod-chips {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }

      .gh-chip-btn {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 5px 10px;
        border-radius: 9999px;
        font-size: 11.5px;
        font-weight: 600;
        color: var(--gh-text-soft);
        background: var(--gh-chip-bg);
        border: 1px solid var(--gh-border);
        cursor: pointer;
        transition: all 0.16s ease;
        -webkit-tap-highlight-color: transparent;
      }

      .gh-chip-btn:hover {
        color: var(--gh-text);
        background: var(--gh-chip-hover);
        border-color: rgba(56, 189, 248, 0.48);
      }

      .gh-chip-static {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 4px 9px;
        border-radius: 9999px;
        font-size: 11px;
        font-weight: 600;
        color: var(--gh-text-muted);
        background: var(--gh-chip-bg);
        border: 1px solid var(--gh-border);
      }

      /* Fila inferior asimétrica: Guía (8 cols) + Creador (4 cols) */
      .gh-bottom-grid {
        display: grid;
        grid-template-columns: minmax(0, 1.85fr) minmax(0, 1fr);
        gap: var(--gh-gap);
        align-items: stretch;
      }

      /* Panel Guía Interactiva */
      .gh-guide-tile {
        padding: 20px;
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .gh-section-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 12px;
      }

      .gh-section-title {
        display: flex;
        align-items: center;
        gap: 9px;
        font-size: 16px;
        font-weight: 750;
        margin: 0;
      }

      .gh-tabs-bar {
        display: inline-flex;
        padding: 4px;
        border-radius: 13px;
        background: var(--gh-chip-bg);
        border: 1px solid var(--gh-border);
        gap: 4px;
        flex-wrap: wrap;
      }

      .gh-tab-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 12px;
        border-radius: 9px;
        font-size: 12px;
        font-weight: 650;
        color: var(--gh-text-muted);
        background: transparent;
        border: none;
        cursor: pointer;
        transition: all 0.18s ease;
        -webkit-tap-highlight-color: transparent;
      }

      .gh-tab-btn:hover {
        color: var(--gh-text);
      }

      .gh-tab-btn.is-active {
        color: #ffffff;
        background: linear-gradient(120deg, #06b6d4, #3b82f6, #8b5cf6);
        box-shadow: 0 6px 14px -6px rgba(59, 130, 246, 0.65);
      }

      .gh-guide-cards {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
      }

      .gh-guide-card {
        padding: 13px 14px;
        border-radius: 15px;
        background: var(--gh-chip-bg);
        border: 1px solid var(--gh-border);
        display: flex;
        align-items: flex-start;
        gap: 11px;
        transition: border-color 0.18s ease, background-color 0.18s ease, transform 0.18s ease;
      }

      .gh-guide-card:hover {
        border-color: rgba(56, 189, 248, 0.42);
        background: var(--gh-chip-hover);
        transform: translateY(-1px);
      }

      .gh-guide-card-icon {
        width: 32px;
        height: 32px;
        border-radius: 10px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        background: rgba(59, 130, 246, 0.14);
        color: var(--gh-accent-cyan);
        border: 1px solid rgba(56, 189, 248, 0.25);
      }

      .geo-home-light .gh-guide-card-icon {
        color: #0284c7;
        background: rgba(14, 165, 233, 0.14);
      }

      .gh-guide-card-head {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 3px;
      }

      .gh-guide-card-title {
        font-size: 13px;
        font-weight: 700;
        color: var(--gh-text);
      }

      .gh-guide-badge {
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 10px;
        font-weight: 700;
        padding: 2px 7px;
        border-radius: 9999px;
        background: rgba(139, 92, 246, 0.16);
        color: #c4b5fd;
        border: 1px solid rgba(139, 92, 246, 0.28);
      }

      .geo-home-light .gh-guide-badge {
        color: #6d28d9;
        background: rgba(139, 92, 246, 0.12);
      }

      .gh-guide-card-desc {
        font-size: 12px;
        line-height: 1.45;
        color: var(--gh-text-muted);
        margin: 0;
      }

      /* Tarjeta de Contacto del Creador */
      .gh-author-tile {
        padding: 20px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 16px;
      }

      .gh-author-top {
        display: flex;
        align-items: center;
        gap: 14px;
      }

      .gh-avatar-ring {
        position: relative;
        width: 58px;
        height: 58px;
        border-radius: 18px;
        padding: 2.5px;
        background: linear-gradient(135deg, #22d3ee, #3b82f6, #a855f7, #22d3ee);
        background-size: 220% 220%;
        animation: gh-border-flow 4.5s linear infinite;
        box-shadow: 0 10px 26px -8px rgba(59, 130, 246, 0.65);
        flex-shrink: 0;
      }

      .gh-avatar-inner {
        width: 100%;
        height: 100%;
        border-radius: 15.5px;
        background: linear-gradient(145deg, #0f172a, #1e293b);
        color: #f8fafc;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 19px;
        font-weight: 800;
        letter-spacing: 0.03em;
      }

      .geo-home-light .gh-avatar-inner {
        background: linear-gradient(145deg, #ffffff, #e2e8f0);
        color: #0f172a;
      }

      .gh-author-name {
        font-size: 16px;
        font-weight: 800;
        margin: 0;
        line-height: 1.2;
      }

      .gh-author-handle {
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 12px;
        color: var(--gh-accent-cyan);
        font-weight: 600;
      }

      .geo-home-light .gh-author-handle {
        color: #0284c7;
      }

      .gh-author-role {
        font-size: 12px;
        color: var(--gh-text-muted);
        margin-top: 2px;
      }

      .gh-author-bio {
        font-size: 12.8px;
        line-height: 1.55;
        color: var(--gh-text-soft);
        margin: 0;
      }

      .gh-copy-email-btn {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 10px 13px;
        border-radius: 13px;
        background: var(--gh-chip-bg);
        border: 1px solid var(--gh-border);
        color: var(--gh-text);
        font-size: 12.5px;
        font-weight: 650;
        cursor: pointer;
        transition: all 0.18s ease;
        -webkit-tap-highlight-color: transparent;
      }

      .gh-copy-email-btn:hover {
        background: var(--gh-chip-hover);
        border-color: rgba(34, 211, 238, 0.45);
      }

      .gh-copy-email-btn.is-copied {
        border-color: rgba(34, 197, 94, 0.55);
        background: rgba(34, 197, 94, 0.14);
        color: #4ade80;
      }

      .geo-home-light .gh-copy-email-btn.is-copied {
        color: #15803d;
      }

      .gh-copy-email-addr {
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 11.5px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        opacity: 0.85;
      }

      .gh-copy-email-cta {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        flex-shrink: 0;
        font-size: 11.5px;
        font-weight: 700;
      }

      .gh-social-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
      }

      .gh-social-link {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 8px 11px;
        border-radius: 12px;
        font-size: 12px;
        font-weight: 600;
        text-decoration: none;
        color: var(--gh-text-soft);
        background: var(--gh-chip-bg);
        border: 1px solid var(--gh-border);
        box-shadow: var(--gh-specular);
        transition: all 0.18s ease;
        overflow: hidden;
      }

      .gh-social-link span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .gh-social-link:hover {
        color: var(--gh-text);
        background: var(--gh-chip-hover);
        border-color: rgba(56, 189, 248, 0.45);
        transform: translateY(-1px);
      }

      .gh-credits-footer {
        padding-top: 10px;
        border-top: 1px solid var(--gh-border);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 11px;
        color: var(--gh-text-muted);
      }

      /* Acentos por módulo */
      .gh-tone-cyan { color: #22d3ee; background: rgba(34, 211, 238, 0.14); }
      .gh-tone-blue { color: #60a5fa; background: rgba(59, 130, 246, 0.15); }
      .gh-tone-violet { color: #a78bfa; background: rgba(139, 92, 246, 0.15); }
      .gh-tone-emerald { color: #34d399; background: rgba(16, 185, 129, 0.14); }

      .geo-home-light .gh-tone-cyan { color: #0284c7; background: rgba(14, 165, 233, 0.14); }
      .geo-home-light .gh-tone-blue { color: #2563eb; background: rgba(59, 130, 246, 0.14); }
      .geo-home-light .gh-tone-violet { color: #7c3aed; background: rgba(139, 92, 246, 0.14); }
      .geo-home-light .gh-tone-emerald { color: #059669; background: rgba(16, 185, 129, 0.14); }

      /* Responsivo Tablet Horizontal & Escritorio */
      @media (max-width: 1140px) {
        .gh-modules-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .gh-hero {
          grid-template-columns: minmax(0, 1fr);
        }
      }

      @media (max-width: 960px) {
        .gh-bottom-grid {
          grid-template-columns: minmax(0, 1fr);
        }
        .gh-engine-chip {
          display: none;
        }
      }

      /* Responsivo Móvil */
      @media (max-width: 640px) {
        .gh-shell {
          padding: 10px 10px 26px;
        }
        .gh-waybar {
          padding: 7px 9px;
          gap: 6px;
        }
        .gh-ws-btn {
          padding: 5px 9px;
          font-size: 11.5px;
        }
        .gh-hero {
          padding: 18px;
        }
        .gh-hero-metrics {
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 8px;
        }
        .gh-metric-card {
          padding: 11px 9px;
        }
        .gh-metric-val {
          font-size: 1.2rem;
        }
        .gh-modules-grid {
          grid-template-columns: minmax(0, 1fr);
        }
        .gh-mod-tile {
          min-height: auto;
        }
        .gh-guide-cards {
          grid-template-columns: minmax(0, 1fr);
        }
      }
    `;
  }

  function renderGuideCards(tabKey) {
    const tab = GUIDE_TABS[tabKey] || GUIDE_TABS.viewer;
    return tab.cards
      .map(
        (card) => `
          <div class="gh-guide-card">
            <div class="gh-guide-card-icon">
              <i data-lucide="${escapeHtml(card.icon)}" class="w-4 h-4"></i>
            </div>
            <div class="min-w-0 flex-1">
              <div class="gh-guide-card-head">
                <span class="gh-guide-card-title">${escapeHtml(card.title)}</span>
                <span class="gh-guide-badge">${escapeHtml(card.badge)}</span>
              </div>
              <p class="gh-guide-card-desc">${escapeHtml(card.desc)}</p>
            </div>
          </div>
        `
      )
      .join('');
  }

  function buildMarkup() {
    const dark = isDarkMode();
    const stats = getAppStats();
    const initials = getInitials(AUTHOR_CONFIG.name);
    const nowText = formatTime(new Date());

    const workspacesHtml = WORKSPACES.map(
      (ws) => `
        <button
          type="button"
          class="gh-ws-btn ${ws.id === 'home' ? 'is-active' : ''}"
          data-gh-ws="${ws.id}"
          aria-label="Ir a ${ws.label}"
        >
          <span class="gh-ws-num">${ws.num}:</span>
          <span>${ws.label}</span>
        </button>
      `
    ).join('');

    const presetChipsHtml = VIEWER_PRESETS.map(
      (p) => `
        <button
          type="button"
          class="gh-chip-btn"
          data-gh-preset="${escapeHtml(p.query)}"
          title="Abrir ${escapeHtml(p.label)} en el Visor 3D"
        >
          <i data-lucide="sparkles" class="w-3 h-3"></i>
          <span>${escapeHtml(p.label)}</span>
        </button>
      `
    ).join('');

    const guideTabsHtml = Object.entries(GUIDE_TABS)
      .map(
        ([key, tab]) => `
          <button
            type="button"
            class="gh-tab-btn ${key === activeGuideTab ? 'is-active' : ''}"
            data-gh-guide-tab="${key}"
            role="tab"
            aria-selected="${key === activeGuideTab ? 'true' : 'false'}"
          >
            <i data-lucide="${escapeHtml(tab.icon)}" class="w-3.5 h-3.5"></i>
            <span>${escapeHtml(tab.label)}</span>
          </button>
        `
      )
      .join('');

    const socialLinksHtml = (AUTHOR_CONFIG.links || [])
      .map((item) => {
        const isPlaceholder = !item.url || item.url === '#';
        const attrs = isPlaceholder
          ? 'href="#" data-gh-placeholder="true"'
          : `href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer"`;
        return `
          <a class="gh-social-link" ${attrs} title="${escapeHtml(item.label)}">
            <i data-lucide="${escapeHtml(item.icon || 'globe')}" class="w-3.5 h-3.5 shrink-0"></i>
            <span>${escapeHtml(item.label)}</span>
          </a>
        `;
      })
      .join('');

    return `
      <div class="geo-home-root ${dark ? 'geo-home-dark' : 'geo-home-light'}" id="geo-home-root">
        <div class="gh-ambient" aria-hidden="true">
          <div class="gh-grid-pattern"></div>
          <div class="gh-orb gh-orb-1"></div>
          <div class="gh-orb gh-orb-2"></div>
          <div class="gh-orb gh-orb-3"></div>
        </div>

        <div class="gh-shell">
          <!-- MINI BARRA SUPERIOR ESTILO WAYBAR -->
          <header class="gh-tile gh-waybar gh-stagger gh-stagger-1" aria-label="Barra de espacios de trabajo">
            <nav class="gh-workspaces" aria-label="Módulos de GeoEspacio 3D">
              ${workspacesHtml}
            </nav>

            <div class="gh-waybar-right">
              <span class="gh-status-chip gh-engine-chip" title="Motores activos">
                <span class="gh-status-dot"></span>
                <span>Three.js · KaTeX · Vector Ink</span>
              </span>

              <span class="gh-status-chip gh-clock-chip" id="gh-live-clock" title="Hora actual">
                <i data-lucide="clock" class="w-3.5 h-3.5"></i>
                <span data-gh-clock-val>${nowText}</span>
              </span>

              <button
                type="button"
                class="gh-theme-btn"
                id="gh-theme-toggle"
                title="${dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}"
                aria-label="Alternar tema claro u oscuro"
              >
                <i data-lucide="${dark ? 'sun' : 'moon'}" class="w-4 h-4"></i>
              </button>
            </div>
          </header>

          <!-- BLOQUE 1: HERO / BIENVENIDA -->
          <section class="gh-tile gh-hero gh-stagger gh-stagger-2" aria-label="Bienvenida a GeoEspacio 3D">
            <div>
              <div class="gh-terminal-badge">
                <i data-lucide="terminal" class="w-3.5 h-3.5"></i>
                <span>~/geoespacio-3d · v3.0 · ready</span>
              </div>

              <h1 class="gh-hero-title">
                Domina la geometría con <span class="gh-gradient-text">GeoEspacio 3D</span>
              </h1>

              <p class="gh-hero-desc">
                Tu espacio todo-en-uno para estudiar matemáticas visuales: combina un
                <strong>laboratorio 3D interactivo</strong>, una <strong>pizarra vectorial</strong>
                optimizada para lápiz, un <strong>banco de problemas DECO</strong> y un
                <strong>formulario KaTeX</strong> conectado directamente al visor.
              </p>

              <div class="gh-hero-actions">
                <button type="button" class="gh-btn-primary" id="gh-cta-notebook">
                  <i data-lucide="pen-tool" class="w-4 h-4"></i>
                  <span>Abrir Cuaderno + 3D</span>
                </button>

                <button type="button" class="gh-btn-secondary" id="gh-cta-viewer">
                  <i data-lucide="box" class="w-4 h-4"></i>
                  <span>Explorar Visor 3D</span>
                </button>
              </div>
            </div>

            <div class="gh-hero-right">
              <!-- Widget Holográfico 3D interactivo (CSS puro ligero) -->
              <div class="gh-holo-box" id="gh-holo-launch" role="button" tabindex="0" title="Abrir laboratorio 3D">
                <div class="gh-holo-stage" aria-hidden="true">
                  <div class="gh-orbit-ring"></div>
                  <div class="gh-cube">
                    <div class="gh-face gh-face-f"></div>
                    <div class="gh-face gh-face-b"></div>
                    <div class="gh-face gh-face-r"></div>
                    <div class="gh-face gh-face-l"></div>
                    <div class="gh-face gh-face-t"></div>
                    <div class="gh-face gh-face-bt"></div>
                    <div class="gh-cube-core">
                      <div class="gh-core-face gh-cf-1"></div>
                      <div class="gh-core-face gh-cf-2"></div>
                      <div class="gh-core-face gh-cf-3"></div>
                      <div class="gh-core-face gh-cf-4"></div>
                      <div class="gh-core-face gh-cf-5"></div>
                      <div class="gh-core-face gh-cf-6"></div>
                    </div>
                  </div>
                </div>

                <div class="gh-holo-meta">
                  <span class="gh-holo-tag">mesh :: hypercube · X/Y/Z</span>
                  <span class="gh-holo-title">Motor Espacial en Vivo</span>
                  <span class="gh-holo-sub">Toca para abrir el visor interactivo con Rayos X, vértices y cortes.</span>
                </div>
                <i data-lucide="arrow-up-right" class="w-4 h-4 shrink-0" style="color: var(--gh-accent-cyan);"></i>
              </div>

              <!-- 3 Métricas reales -->
              <div class="gh-hero-metrics" aria-label="Resumen de recursos cargados">
                <div class="gh-metric-card">
                  <div class="gh-metric-icon gh-tone-cyan">
                    <i data-lucide="sigma" class="w-4 h-4"></i>
                  </div>
                  <span class="gh-metric-val" data-gh-stat="formulas">${escapeHtml(stats.formulas)}</span>
                  <span class="gh-metric-label">Fórmulas listas</span>
                </div>

                <div class="gh-metric-card">
                  <div class="gh-metric-icon gh-tone-blue">
                    <i data-lucide="layers" class="w-4 h-4"></i>
                  </div>
                  <span class="gh-metric-val" data-gh-stat="categories">${escapeHtml(stats.categories)}</span>
                  <span class="gh-metric-label">Carpetas ordenadas</span>
                </div>

                <div class="gh-metric-card">
                  <div class="gh-metric-icon gh-tone-violet">
                    <i data-lucide="cpu" class="w-4 h-4"></i>
                  </div>
                  <span class="gh-metric-val" data-gh-stat="tools">${escapeHtml(stats.tools)}</span>
                  <span class="gh-metric-label">Herramientas 3D/Ink</span>
                </div>
              </div>
            </div>
          </section>

          <!-- BLOQUE 2: LANZADOR TILING DE LOS 4 MÓDULOS -->
          <section class="gh-modules-grid gh-stagger gh-stagger-3" aria-label="Lanzador de módulos">
            <!-- Módulo 1: Cuaderno & Pizarra -->
            <article class="gh-tile gh-tile-interactive gh-mod-tile" data-gh-open-tab="notebook" tabindex="0" role="button">
              <svg class="gh-mod-deco" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 78 C32 22, 62 84, 88 26" />
                <circle cx="12" cy="78" r="4" /><circle cx="88" cy="26" r="4" />
              </svg>
              <div>
                <div class="gh-mod-head">
                  <div class="gh-mod-icon gh-tone-cyan">
                    <i data-lucide="pen-tool" class="w-5 h-5"></i>
                  </div>
                  <i data-lucide="arrow-up-right" class="w-4 h-4 gh-mod-arrow"></i>
                </div>
                <h2 class="gh-mod-title">Cuaderno &amp; Pizarra</h2>
                <p class="gh-mod-desc">Tinta vectorial fluida junto al visor 3D dividido o a pantalla completa.</p>
              </div>

              <div class="gh-mod-chips">
                <button type="button" class="gh-chip-btn" id="gh-chip-fullboard">
                  <i data-lucide="maximize-2" class="w-3 h-3"></i>
                  <span>Pizarra completa</span>
                </button>
              </div>
            </article>

            <!-- Módulo 2: Visor 3D & Plana -->
            <article class="gh-tile gh-tile-interactive gh-mod-tile" data-gh-open-tab="viewer" tabindex="0" role="button">
              <svg class="gh-mod-deco" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2">
                <polygon points="50,10 86,30 86,70 50,90 14,70 14,30" />
                <line x1="50" y1="10" x2="50" y2="50" />
                <line x1="50" y1="50" x2="86" y2="70" />
                <line x1="50" y1="50" x2="14" y2="70" />
              </svg>
              <div>
                <div class="gh-mod-head">
                  <div class="gh-mod-icon gh-tone-blue">
                    <i data-lucide="box" class="w-5 h-5"></i>
                  </div>
                  <i data-lucide="arrow-up-right" class="w-4 h-4 gh-mod-arrow"></i>
                </div>
                <h2 class="gh-mod-title">Visor 3D &amp; Plana</h2>
                <p class="gh-mod-desc">Manipula sólidos, vértices y trazos geométricos con cálculo en vivo.</p>
              </div>

              <div class="gh-mod-chips">
                ${presetChipsHtml}
              </div>
            </article>

            <!-- Módulo 3: Problemas DECO -->
            <article class="gh-tile gh-tile-interactive gh-mod-tile" data-gh-open-tab="exercises" tabindex="0" role="button">
              <svg class="gh-mod-deco" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2">
                <polygon points="50,14 88,82 12,82" />
                <circle cx="50" cy="60" r="14" />
              </svg>
              <div>
                <div class="gh-mod-head">
                  <div class="gh-mod-icon gh-tone-violet">
                    <i data-lucide="brain-circuit" class="w-5 h-5"></i>
                  </div>
                  <i data-lucide="arrow-up-right" class="w-4 h-4 gh-mod-arrow"></i>
                </div>
                <h2 class="gh-mod-title">Problemas DECO</h2>
                <p class="gh-mod-desc">Entrena con ejercicios parametrizados listos para graficar y resolver.</p>
              </div>

              <div class="gh-mod-chips">
                <span class="gh-chip-static">Generación combinable</span>
                <span class="gh-chip-static">4 alternativas</span>
              </div>
            </article>

            <!-- Módulo 4: Formulario KaTeX -->
            <article class="gh-tile gh-tile-interactive gh-mod-tile" data-gh-open-tab="formulas" tabindex="0" role="button">
              <svg class="gh-mod-deco" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M74 20 H26 L54 50 L26 80 H74" />
              </svg>
              <div>
                <div class="gh-mod-head">
                  <div class="gh-mod-icon gh-tone-emerald">
                    <i data-lucide="sigma" class="w-5 h-5"></i>
                  </div>
                  <i data-lucide="arrow-up-right" class="w-4 h-4 gh-mod-arrow"></i>
                </div>
                <h2 class="gh-mod-title">Formulario KaTeX</h2>
                <p class="gh-mod-desc">Consulta teoremas y propiedades en alta nitidez con salto al visor.</p>
              </div>

              <div class="gh-mod-chips">
                <span class="gh-chip-static">16 carpetas ordenadas</span>
                <span class="gh-chip-static">Botón Graficar</span>
              </div>
            </article>
          </section>

          <!-- BLOQUE 3 & 4: GUÍA INTERACTIVA + TARJETA DEL CREADOR -->
          <section class="gh-bottom-grid gh-stagger gh-stagger-4">
            <!-- Guía Interactiva -->
            <div class="gh-tile gh-guide-tile" aria-label="Guía interactiva de uso">
              <div class="gh-section-head">
                <h2 class="gh-section-title">
                  <i data-lucide="compass" class="w-4 h-4" style="color: var(--gh-accent-cyan);"></i>
                  <span>Cómo dominar GeoEspacio 3D</span>
                </h2>

                <div class="gh-tabs-bar" role="tablist" aria-label="Pestañas de guía">
                  ${guideTabsHtml}
                </div>
              </div>

              <div class="gh-guide-cards" id="gh-guide-panel" role="tabpanel">
                ${renderGuideCards(activeGuideTab)}
              </div>
            </div>

            <!-- Tarjeta de Contacto del Creador -->
            <aside class="gh-tile gh-author-tile" aria-label="Información del creador">
              <div class="flex flex-col gap-3.5">
                <div class="gh-author-top">
                  <div class="gh-avatar-ring" aria-hidden="true">
                    <div class="gh-avatar-inner">${escapeHtml(initials)}</div>
                  </div>
                  <div class="min-w-0">
                    <h2 class="gh-author-name">${escapeHtml(AUTHOR_CONFIG.name)}</h2>
                    <div class="gh-author-handle">${escapeHtml(AUTHOR_CONFIG.handle)}</div>
                    <div class="gh-author-role">${escapeHtml(AUTHOR_CONFIG.role)}</div>
                  </div>
                </div>

                <p class="gh-author-bio">${escapeHtml(AUTHOR_CONFIG.bio)}</p>

                <button type="button" class="gh-copy-email-btn" id="gh-copy-email" title="Copiar correo electrónico">
                  <span class="gh-copy-email-addr">${escapeHtml(AUTHOR_CONFIG.email)}</span>
                  <span class="gh-copy-email-cta" id="gh-copy-email-cta">
                    <i data-lucide="copy" class="w-3.5 h-3.5"></i>
                    <span>Copiar correo</span>
                  </span>
                </button>

                <div class="gh-social-grid">
                  ${socialLinksHtml}
                </div>
              </div>

              <footer class="gh-credits-footer">
                <span>GeoEspacio 3D · Laboratorio Visual</span>
                <span>Hecho con código &amp; café</span>
              </footer>
            </aside>
          </section>
        </div>
      </div>
    `;
  }

  function applyTheme(dark) {
    const root = document.getElementById('geo-home-root');
    if (!root) return;

    root.classList.toggle('geo-home-dark', Boolean(dark));
    root.classList.toggle('geo-home-light', !dark);

    const toggleBtn = root.querySelector('#gh-theme-toggle');
    if (toggleBtn) {
      toggleBtn.title = dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro';
      toggleBtn.innerHTML = `<i data-lucide="${dark ? 'sun' : 'moon'}" class="w-4 h-4"></i>`;
      getApp().refreshIcons?.();
    }
  }

  function syncDynamicStats() {
    const root = document.getElementById('geo-home-root');
    if (!root) return;
    const stats = getAppStats();
    const fEl = root.querySelector('[data-gh-stat="formulas"]');
    const cEl = root.querySelector('[data-gh-stat="categories"]');
    const tEl = root.querySelector('[data-gh-stat="tools"]');
    if (fEl) fEl.textContent = stats.formulas;
    if (cEl) cEl.textContent = stats.categories;
    if (tEl) tEl.textContent = stats.tools;
  }

  function startClock() {
    if (clockTimer) {
      clearInterval(clockTimer);
      clockTimer = null;
    }

    const updateClock = () => {
      const el = document.querySelector('#gh-live-clock [data-gh-clock-val]');
      if (el) {
        el.textContent = formatTime(new Date());
      }
    };

    updateClock();
    clockTimer = setInterval(updateClock, 15000);
  }

  async function copyTextSafe(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {
        // Fallback abajo
      }
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (_) {
      return false;
    }
  }

  function bindEvents(container) {
    const app = getApp();

    // Workspaces estilo Waybar
    container.querySelectorAll('[data-gh-ws]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tabId = btn.getAttribute('data-gh-ws');
        if (!tabId) return;
        app.setTab?.(tabId);
      });
    });

    // Botón rápido de tema
    const themeBtn = container.querySelector('#gh-theme-toggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const nextDark = !isDarkMode();
        if (typeof app.setDarkMode === 'function') {
          app.setDarkMode(nextDark);
        }
        applyTheme(nextDark);
      });
    }

    // CTA Hero: Abrir Cuaderno + 3D
    const ctaNotebook = container.querySelector('#gh-cta-notebook');
    if (ctaNotebook) {
      ctaNotebook.addEventListener('click', () => {
        app.setNotebookExpanded?.(false);
        app.setInteractionMode?.('pen');
        app.setTab?.('notebook');
      });
    }

    // CTA Hero y Widget Holográfico: Explorar Visor 3D
    const openViewer = () => app.setTab?.('viewer');
    const ctaViewer = container.querySelector('#gh-cta-viewer');
    if (ctaViewer) ctaViewer.addEventListener('click', openViewer);

    const holoLaunch = container.querySelector('#gh-holo-launch');
    if (holoLaunch) {
      holoLaunch.addEventListener('click', openViewer);
      holoLaunch.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          openViewer();
        }
      });
    }

    // Tarjetas de los 4 módulos
    container.querySelectorAll('[data-gh-open-tab]').forEach((card) => {
      const openTab = () => {
        const tabId = card.getAttribute('data-gh-open-tab');
        if (tabId) app.setTab?.(tabId);
      };

      card.addEventListener('click', openTab);
      card.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          openTab();
        }
      });
    });

    // Chip directo: Pizarra completa
    const fullboardBtn = container.querySelector('#gh-chip-fullboard');
    if (fullboardBtn) {
      fullboardBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        app.setNotebookExpanded?.(true);
        app.setTab?.('notebook');
      });
    }

    // Chips rápidos del Visor 3D (Cubo, Poncelet, Cono)
    container.querySelectorAll('[data-gh-preset]').forEach((chip) => {
      chip.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const preset = chip.getAttribute('data-gh-preset');
        if (preset) jumpToViewerPreset(preset);
      });
    });

    // Pestañas de la Guía Interactiva
    const guidePanel = container.querySelector('#gh-guide-panel');
    const guideTabButtons = container.querySelectorAll('[data-gh-guide-tab]');
    guideTabButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-gh-guide-tab');
        if (!key || !GUIDE_TABS[key]) return;
        activeGuideTab = key;

        guideTabButtons.forEach((b) => {
          const active = b.getAttribute('data-gh-guide-tab') === key;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });

        if (guidePanel) {
          guidePanel.innerHTML = renderGuideCards(key);
          app.refreshIcons?.();
        }
      });
    });

    // Botón Copiar Correo
    const copyBtn = container.querySelector('#gh-copy-email');
    const copyCta = container.querySelector('#gh-copy-email-cta');
    let copyResetTimer = null;

    if (copyBtn && copyCta) {
      copyBtn.addEventListener('click', async () => {
        const copied = await copyTextSafe(AUTHOR_CONFIG.email);
        if (!copied) return;

        copyBtn.classList.add('is-copied');
        copyCta.innerHTML = `
          <i data-lucide="check" class="w-3.5 h-3.5"></i>
          <span>¡Copiado!</span>
        `;
        app.refreshIcons?.();

        if (copyResetTimer) clearTimeout(copyResetTimer);
        copyResetTimer = setTimeout(() => {
          copyBtn.classList.remove('is-copied');
          copyCta.innerHTML = `
            <i data-lucide="copy" class="w-3.5 h-3.5"></i>
            <span>Copiar correo</span>
          `;
          app.refreshIcons?.();
        }, 2000);
      });
    }

    // Evitar salto de página en enlaces placeholder '#'
    container.querySelectorAll('[data-gh-placeholder="true"]').forEach((link) => {
      link.addEventListener('click', (ev) => {
        ev.preventDefault();
      });
    });

    // Spotlight Liquid Glass + borde activo táctil en tablet
    container.querySelectorAll('.gh-tile').forEach((tile) => {

      tile.addEventListener(
        'touchstart',
        () => {
          container.querySelectorAll('.gh-tile.gh-tile-active').forEach((el) => {
            if (el !== tile) el.classList.remove('gh-tile-active');
          });
          tile.classList.add('gh-tile-active');
        },
        { passive: true }
      );
    });
  }

  function bindGlobalListeners() {
    const app = getApp();

    if (!boundThemeListener && typeof app.on === 'function') {
      boundThemeListener = true;
      app.on('themeChange', (payload) => {
        const dark =
          typeof payload === 'boolean'
            ? payload
            : typeof payload?.darkMode === 'boolean'
              ? payload.darkMode
              : isDarkMode();
        applyTheme(dark);
      });
    }

    if (!boundTabListener && typeof app.on === 'function') {
      boundTabListener = true;
      app.on('tabChange', (tab) => {
        const tabId = typeof tab === 'string' ? tab : tab?.tab;
        if (tabId === 'home') {
          const container = document.getElementById('view-home');
          if (container && !container.querySelector('#geo-home-root')) {
            init();
            return;
          }
          syncDynamicStats();
          applyTheme(isDarkMode());
        }
      });
    }
  }

  function init() {
    const container = document.getElementById('view-home');
    if (!container) return;

    injectStyles();
    container.innerHTML = buildMarkup();
    bindEvents(container);
    bindGlobalListeners();
    startClock();
    applyTheme(isDarkMode());

    syncDynamicStats();
    setTimeout(syncDynamicStats, 350);

    getApp().refreshIcons?.();
  }

  function safeAutoInit() {
    const container = document.getElementById('view-home');
    if (container && !container.querySelector('#geo-home-root')) {
      init();
    }
  }

  const app = getApp();
  app.inicio = { init, render: init, mount: init };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', safeAutoInit, { once: true });
  } else {
    safeAutoInit();
  }
  setTimeout(safeAutoInit, 120);
})();
