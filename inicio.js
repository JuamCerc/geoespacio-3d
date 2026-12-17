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
    { label: 'Cubo', query: 'cubo', id: 'viewer-preset-cubo', graphKey: 'cubo', sceneMode: 'base', formulaName: 'Hexaedro regular (cubo): diagonal, área y volumen' },
    { label: 'Poncelet', query: 'poncelet', id: 'viewer-preset-poncelet', graphKey: 'triangulo_rect', sceneMode: 'poncelet', formulaName: 'Teorema de Poncelet' },
    { label: 'Cono', query: 'cono', id: 'viewer-preset-cono', graphKey: 'cono', sceneMode: 'base', formulaName: 'Áreas y volumen del cono circular recto' }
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

  let boundThemeListener = false;
  let boundTabListener = false;
  let boundCourseListener = false;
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

  function getAppStats() {
    const app = getApp();
    const formulas =
      (typeof window.getCourseFormulas === 'function' ? window.getCourseFormulas('geometria') : null) ||
      (Array.isArray(app.ejercicios?.FORMULAS) ? app.ejercicios.FORMULAS : []) ||
      [];
    const formulaCount = Array.isArray(formulas) ? formulas.length : 0;

    const categoriesCount = MAIN_FOLDERS.length;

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

  function getCoursesList() {
    const registry = window.APP_COURSES && typeof window.APP_COURSES === 'object' ? window.APP_COURSES : {};
    const order = Array.isArray(window.COURSE_ORDER) ? window.COURSE_ORDER : Object.keys(registry);
    return order.map((id) => registry[id]).filter(Boolean);
  }

  function getCourseDynamicCounts(course) {
    const id = course?.id || 'geometria';
    const formulasArr = typeof window.getCourseFormulas === 'function' ? window.getCourseFormulas(id) : [];
    const bankArr = typeof window.getCourseBank === 'function' ? window.getCourseBank(id) : [];
    const formulasCount = Array.isArray(formulasArr) ? formulasArr.length : 0;
    const exercisesCount = Array.isArray(bankArr) ? bankArr.length : 0;
    const foldersCount =
      id === 'geometria'
        ? MAIN_FOLDERS.length
        : Array.isArray(course?.plannedFolders) && course.plannedFolders.length > 0
          ? course.plannedFolders.length
          : Number(course?.folderCount) || 0;

    return {
      formulasCount,
      exercisesCount,
      foldersCount,
      hasContent: formulasCount > 0 || exercisesCount > 0,
    };
  }

  function formatCourseMetaHtml(course) {
    const counts = getCourseDynamicCounts(course);
    if (course.status !== 'active') {
      return '<span class="gh-course-meta-pill">En preparación</span>';
    }
    if (!counts.hasContent) {
      const blocksText =
        counts.foldersCount > 0
          ? `<span class="gh-course-meta-pill">${counts.foldersCount} bloques</span>`
          : '';
      return `<span class="gh-course-meta-pill is-ready-pill">Estructura lista</span>${blocksText}`;
    }
    const parts = [];
    parts.push(
      `<span class="gh-course-meta-pill">${counts.formulasCount} ${counts.formulasCount === 1 ? 'fórmula' : 'fórmulas'}</span>`
    );
    parts.push(
      `<span class="gh-course-meta-pill">${counts.exercisesCount} ${counts.exercisesCount === 1 ? 'ejercicio' : 'ejercicios'}</span>`
    );
    if (counts.foldersCount > 0) {
      parts.push(`<span class="gh-course-meta-pill">${counts.foldersCount} carpetas</span>`);
    }
    return parts.join('');
  }

  function renderCoursesHubCards() {
    const courses = getCoursesList();
    const activeId = window.activeCourseId || 'geometria';

    return courses
      .map((course) => {
        const isActive = course.status === 'active';
        const isSelected = isActive && course.id === activeId;
        const toneKey = escapeHtml(course.accent?.key || 'cyan');
        const iconName = escapeHtml(course.icon || 'book-open');
        const badges = [];

        if (isActive && course.supports3D) {
          badges.push('<span class="gh-course-badge gh-course-badge-3d">3D</span>');
        }
        if (!isActive) {
          badges.push('<span class="gh-course-badge gh-course-badge-soon">Próximamente</span>');
        }

        const actionsHtml = isActive
          ? `
            <div class="gh-course-actions">
              <button
                type="button"
                class="gh-course-btn"
                data-gh-course-id="${escapeHtml(course.id)}"
                data-gh-course-action="formulas"
              >
                <i data-lucide="file-text" class="w-3.5 h-3.5 shrink-0"></i>
                <span>Fórmulas</span>
              </button>
              <button
                type="button"
                class="gh-course-btn"
                data-gh-course-id="${escapeHtml(course.id)}"
                data-gh-course-action="exercises"
              >
                <i data-lucide="graduation-cap" class="w-3.5 h-3.5 shrink-0"></i>
                <span>Ejercicios</span>
              </button>
              ${
                course.supports3D
                  ? `<button
                      type="button"
                      class="gh-course-btn gh-course-btn-3d"
                      data-gh-course-id="${escapeHtml(course.id)}"
                      data-gh-course-action="viewer"
                      title="Abrir Visor 3D"
                    >
                      <i data-lucide="box" class="w-3.5 h-3.5 shrink-0"></i>
                      <span>3D</span>
                    </button>`
                  : ''
              }
            </div>
          `
          : `
            <div class="gh-course-soon-note">
              <i data-lucide="clock" class="w-3.5 h-3.5 shrink-0"></i>
              <span>Disponible en próximas actualizaciones</span>
            </div>
          `;

        return `
          <article
            class="gh-tile gh-course-card gh-course-tone-${toneKey} ${isActive ? 'is-active-course' : 'is-coming-soon'} ${isSelected ? 'is-selected' : ''}"
            data-gh-course-card="${escapeHtml(course.id)}"
            ${!isActive ? 'aria-disabled="true"' : ''}
          >
            <div class="gh-course-body">
              <div class="gh-course-top">
                <div class="gh-course-icon">
                  <i data-lucide="${iconName}" class="w-4 h-4"></i>
                </div>
                <div class="gh-course-badges">
                  ${badges.join('')}
                </div>
              </div>

              <div class="gh-course-text">
                <h3 class="gh-course-title">${escapeHtml(course.name)}</h3>
                <p class="gh-course-sub">${escapeHtml(course.subtitle)}</p>
              </div>

              <div class="gh-course-meta" data-gh-course-meta="${escapeHtml(course.id)}">
                ${formatCourseMetaHtml(course)}
              </div>
            </div>

            ${actionsHtml}
          </article>
        `;
      })
      .join('');
  }

  function resolveFormulaTarget(presetQuery) {
    const app = getApp();
    const preset = VIEWER_PRESETS.find((p) => p.query === presetQuery);
    if (!preset) return presetQuery;

    const formulas = Array.isArray(app.formulas?.FORMULAS) ? app.formulas.FORMULAS : [];
    const f = formulas.find((it) => it && it.name === preset.formulaName) || null;

    return {
      id: (f && f.id) || preset.id,
      graphKey: (f && f.graphKey) || preset.graphKey,
      sceneMode: preset.sceneMode,
      params: (f && f.params) || {},
      title: (f && f.name) || preset.formulaName,
      tex: (f && f.tex) || '',
      cat: (f && f.cat) || '',
      explanation: (f && f.explanation) || '',
      proof: (f && f.proof) || '',
      tips: (f && f.tips) || ''
    };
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
        overscroll-behavior-y: contain;
      }

      .geo-home-root {
        --gh-bg: #060a14;
        --gh-bg-2: #0c1324;
        --gh-glass: linear-gradient(155deg, rgba(20, 31, 54, 0.84) 0%, rgba(12, 19, 36, 0.78) 100%);
        --gh-glass-strong: rgba(15, 23, 42, 0.86);
        --gh-glass-hover: linear-gradient(155deg, rgba(28, 43, 74, 0.88) 0%, rgba(16, 26, 48, 0.82) 100%);
        --gh-chip-bg: rgba(148, 163, 184, 0.12);
        --gh-chip-hover: rgba(56, 189, 248, 0.2);
        --gh-border: rgba(255, 255, 255, 0.12);
        --gh-grid-dot: rgba(148, 163, 184, 0.14);
        --gh-specular: inset 0 1px 0 rgba(255, 255, 255, 0.14);
        --gh-shadow: 0 10px 24px -12px rgba(2, 6, 23, 0.56);
        --gh-text: #f1f5f9;
        --gh-text-muted: #94a3b8;
        --gh-text-soft: #cbd5e1;
        --gh-accent-cyan: #22d3ee;
        --gh-accent-blue: #3b82f6;
        --gh-accent-violet: #8b5cf6;
        --gh-gap: 12px;
        --gh-radius: 20px;
        --gh-spotlight: rgba(56, 189, 248, 0.14);

        position: relative;
        width: 100%;
        min-height: calc(100vh - 56px);
        overflow: hidden;
        background: linear-gradient(145deg, var(--gh-bg) 0%, var(--gh-bg-2) 100%);
        color: var(--gh-text);
        font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        transition: background 0.3s ease, color 0.2s ease;
      }

      .geo-home-root.geo-home-light {
        --gh-bg: #eef5ff;
        --gh-bg-2: #e2ecfc;
        --gh-glass: linear-gradient(155deg, rgba(255, 255, 255, 0.90) 0%, rgba(244, 248, 255, 0.82) 100%);
        --gh-glass-strong: rgba(255, 255, 255, 0.92);
        --gh-glass-hover: linear-gradient(155deg, rgba(255, 255, 255, 0.96) 0%, rgba(238, 246, 255, 0.90) 100%);
        --gh-chip-bg: rgba(15, 23, 42, 0.06);
        --gh-chip-hover: rgba(37, 99, 235, 0.14);
        --gh-border: rgba(15, 23, 42, 0.10);
        --gh-grid-dot: rgba(37, 99, 235, 0.14);
        --gh-specular: inset 0 1px 0 rgba(255, 255, 255, 0.85);
        --gh-shadow: 0 10px 24px -12px rgba(30, 58, 138, 0.16);
        --gh-text: #0f172a;
        --gh-text-muted: #475569;
        --gh-text-soft: #334155;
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

      @keyframes gh-fade-up {
        0% { opacity: 0; transform: translate3d(0, 10px, 0); }
        100% { opacity: 1; transform: translate3d(0, 0, 0); }
      }

      @media (prefers-reduced-motion: reduce) {
        .gh-stagger {
          animation: none !important;
        }
      }

      /* Contenedor principal */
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
        animation: gh-fade-up 0.28s cubic-bezier(0.22, 1, 0.36, 1) both;
      }
      .gh-stagger-1 { animation-delay: 0.01s; }
      .gh-stagger-2 { animation-delay: 0.04s; }
      .gh-stagger-3 { animation-delay: 0.08s; }
      .gh-stagger-4 { animation-delay: 0.12s; }

      /* Ventana modular Liquid Glass acelerada por GPU */
      .gh-tile {
        position: relative;
        border-radius: var(--gh-radius);
        background: var(--gh-glass);
        border: 1px solid var(--gh-border);
        box-shadow: var(--gh-specular), var(--gh-shadow);
        contain: layout style paint;
        transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1),
                    border-color 0.18s ease,
                    opacity 0.18s ease;
        overflow: hidden;
      }

      .gh-tile > * {
        position: relative;
        z-index: 1;
      }

      .gh-tile-interactive {
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
      }

      .gh-tile-interactive:hover {
        background: var(--gh-glass-hover);
        border-color: rgba(56, 189, 248, 0.45);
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
        width: 84px;
        height: 84px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .gh-holo-svg {
        width: 74px;
        height: 74px;
        color: #22d3ee;
        opacity: 0.92;
        transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.22s ease;
      }

      .geo-home-light .gh-holo-svg {
        color: #0284c7;
      }

      .gh-holo-box:hover .gh-holo-svg {
        transform: scale(1.06) rotate(-4deg);
        opacity: 1;
      }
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
        content-visibility: auto;
        contain-intrinsic-size: auto 220px;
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
        content-visibility: auto;
        contain-intrinsic-size: auto 260px;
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
        background: linear-gradient(135deg, #22d3ee, #3b82f6, #a855f7);
        box-shadow: 0 8px 20px -8px rgba(59, 130, 246, 0.5);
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

      /* Hub de Cursos de Matemática (Opción B · Liquid Glass desaturado) */
      .gh-courses-section {
        display: flex;
        flex-direction: column;
        gap: 11px;
        min-width: 0;
      }

      .gh-courses-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 8px;
        padding: 0 2px;
      }

      .gh-courses-heading {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-size: 15.5px;
        font-weight: 750;
        margin: 0;
        color: var(--gh-text);
      }

      .gh-courses-count {
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 11px;
        font-weight: 600;
        color: var(--gh-text-muted);
        padding: 4px 10px;
        border-radius: 9999px;
        background: var(--gh-chip-bg);
        border: 1px solid var(--gh-border);
      }

      .gh-courses-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: var(--gh-gap);
        width: 100%;
        min-width: 0;
      }

      .gh-course-card {
        --gh-c-bg: rgba(56, 189, 248, 0.11);
        --gh-c-border: rgba(125, 211, 252, 0.28);
        --gh-c-text: #bae6fd;
        --gh-c-btn-hover: rgba(56, 189, 248, 0.18);

        padding: 16px 17px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 14px;
        min-width: 0;
        backdrop-filter: blur(16px) saturate(140%);
        -webkit-backdrop-filter: blur(16px) saturate(140%);
      }

      .gh-course-card.is-active-course:hover {
        background: var(--gh-glass-hover);
        border-color: var(--gh-c-border);
        transform: translateY(-2px);
      }

      .gh-course-card.is-selected {
        border-color: var(--gh-c-border);
        box-shadow: var(--gh-specular), 0 0 0 1px var(--gh-c-border), var(--gh-shadow);
      }

      .gh-course-card.is-coming-soon {
        opacity: 0.66;
        filter: saturate(0.75);
        cursor: default;
        pointer-events: none;
        user-select: none;
      }

      .gh-course-tone-cyan {
        --gh-c-bg: rgba(56, 189, 248, 0.11);
        --gh-c-border: rgba(125, 211, 252, 0.30);
        --gh-c-text: #bae6fd;
        --gh-c-btn-hover: rgba(56, 189, 248, 0.18);
      }
      .gh-course-tone-violet {
        --gh-c-bg: rgba(167, 139, 250, 0.11);
        --gh-c-border: rgba(196, 181, 253, 0.28);
        --gh-c-text: #ddd6fe;
        --gh-c-btn-hover: rgba(167, 139, 250, 0.18);
      }
      .gh-course-tone-emerald {
        --gh-c-bg: rgba(52, 211, 153, 0.10);
        --gh-c-border: rgba(110, 231, 183, 0.26);
        --gh-c-text: #a7f3d0;
        --gh-c-btn-hover: rgba(52, 211, 153, 0.18);
      }
      .gh-course-tone-amber {
        --gh-c-bg: rgba(251, 191, 36, 0.09);
        --gh-c-border: rgba(253, 230, 138, 0.24);
        --gh-c-text: #fde68a;
        --gh-c-btn-hover: rgba(251, 191, 36, 0.15);
      }
      .gh-course-tone-coral {
        --gh-c-bg: rgba(251, 113, 133, 0.09);
        --gh-c-border: rgba(253, 164, 175, 0.24);
        --gh-c-text: #fecdd3;
        --gh-c-btn-hover: rgba(251, 113, 133, 0.15);
      }

      .geo-home-light .gh-course-tone-cyan {
        --gh-c-bg: rgba(14, 165, 233, 0.11);
        --gh-c-border: rgba(14, 165, 233, 0.28);
        --gh-c-text: #0369a1;
        --gh-c-btn-hover: rgba(14, 165, 233, 0.16);
      }
      .geo-home-light .gh-course-tone-violet {
        --gh-c-bg: rgba(139, 92, 246, 0.10);
        --gh-c-border: rgba(139, 92, 246, 0.26);
        --gh-c-text: #5b21b6;
        --gh-c-btn-hover: rgba(139, 92, 246, 0.15);
      }
      .geo-home-light .gh-course-tone-emerald {
        --gh-c-bg: rgba(16, 185, 129, 0.10);
        --gh-c-border: rgba(16, 185, 129, 0.26);
        --gh-c-text: #047857;
        --gh-c-btn-hover: rgba(16, 185, 129, 0.15);
      }
      .geo-home-light .gh-course-tone-amber {
        --gh-c-bg: rgba(217, 119, 6, 0.09);
        --gh-c-border: rgba(217, 119, 6, 0.22);
        --gh-c-text: #92400e;
        --gh-c-btn-hover: rgba(217, 119, 6, 0.14);
      }
      .geo-home-light .gh-course-tone-coral {
        --gh-c-bg: rgba(225, 29, 72, 0.08);
        --gh-c-border: rgba(225, 29, 72, 0.22);
        --gh-c-text: #9f1239;
        --gh-c-btn-hover: rgba(225, 29, 72, 0.14);
      }

      .gh-course-body {
        display: flex;
        flex-direction: column;
        gap: 10px;
        min-width: 0;
      }

      .gh-course-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }

      .gh-course-icon {
        width: 36px;
        height: 36px;
        border-radius: 12px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background: var(--gh-c-bg);
        border: 1px solid var(--gh-c-border);
        color: var(--gh-c-text);
        flex-shrink: 0;
      }

      .gh-course-badges {
        display: inline-flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 5px;
      }

      .gh-course-badge {
        display: inline-flex;
        align-items: center;
        padding: 3px 8px;
        border-radius: 9999px;
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 10.5px;
        font-weight: 700;
        letter-spacing: 0.02em;
        white-space: nowrap;
      }

      .gh-course-badge-3d {
        background: var(--gh-c-bg);
        border: 1px solid var(--gh-c-border);
        color: var(--gh-c-text);
      }

      .gh-course-badge-soon {
        background: var(--gh-chip-bg);
        border: 1px solid var(--gh-border);
        color: var(--gh-text-muted);
      }

      .gh-course-text {
        min-width: 0;
      }

      .gh-course-title {
        font-size: 15.5px;
        font-weight: 750;
        line-height: 1.25;
        margin: 0;
        color: var(--gh-text);
        white-space: normal;
        overflow: visible;
        text-overflow: unset;
        word-break: break-word;
      }

      .gh-course-sub {
        font-size: 12.2px;
        line-height: 1.4;
        color: var(--gh-text-muted);
        margin: 3px 0 0;
        white-space: normal;
        overflow: visible;
        text-overflow: unset;
      }

      .gh-course-meta {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }

      .gh-course-meta-pill {
        display: inline-flex;
        align-items: center;
        padding: 3px 8px;
        border-radius: 9999px;
        font-size: 11px;
        font-weight: 600;
        color: var(--gh-text-muted);
        background: var(--gh-chip-bg);
        border: 1px solid var(--gh-border);
      }

      .gh-course-meta-pill.is-ready-pill {
        color: var(--gh-c-text);
        background: var(--gh-c-bg);
        border-color: var(--gh-c-border);
      }

      .gh-course-actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 7px;
        padding-top: 10px;
        border-top: 1px solid var(--gh-border);
      }

      .gh-course-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        padding: 6px 11px;
        border-radius: 11px;
        font-size: 12px;
        font-weight: 650;
        color: var(--gh-text);
        background: var(--gh-chip-bg);
        border: 1px solid var(--gh-border);
        cursor: pointer;
        transition: background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease, transform 0.14s ease;
        -webkit-tap-highlight-color: transparent;
      }

      .gh-course-btn:hover {
        background: var(--gh-c-btn-hover);
        border-color: var(--gh-c-border);
        color: var(--gh-c-text);
        transform: translateY(-1px);
      }

      .gh-course-btn:active {
        transform: scale(0.98);
      }

      .gh-course-btn-3d {
        background: var(--gh-c-bg);
        border-color: var(--gh-c-border);
        color: var(--gh-c-text);
        margin-left: auto;
      }

      .gh-course-soon-note {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding-top: 10px;
        border-top: 1px solid var(--gh-border);
        font-size: 11.5px;
        font-weight: 600;
        color: var(--gh-text-muted);
      }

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

      @media (max-width: 900px) {
        .gh-courses-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }

      /* Responsivo Móvil */
      @media (max-width: 640px) {
        .gh-courses-grid {
          grid-template-columns: minmax(0, 1fr);
        }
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
        </div>

        <div class="gh-shell">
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
              <!-- Widget SVG vectorial ligero -->
              <div class="gh-holo-box" id="gh-holo-launch" role="button" tabindex="0" title="Abrir laboratorio 3D">
                <div class="gh-holo-stage" aria-hidden="true">
                  <svg class="gh-holo-svg" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">
                    <polygon points="50,10 86,30 86,70 50,90 14,70 14,30" fill="currentColor" fill-opacity="0.08" />
                    <polyline points="14,30 50,50 86,30" />
                    <line x1="50" y1="50" x2="50" y2="90" />
                    <polygon points="50,28 68,38 68,60 50,70 32,60 32,38" stroke-opacity="0.6" stroke-dasharray="3 2" />
                  </svg>
                </div>

                <div class="gh-holo-meta">
                  <span class="gh-holo-tag">Visor 3D · X / Y / Z</span>
                  <span class="gh-holo-title">Motor Espacial Interactivo</span>
                  <span class="gh-holo-sub">Toca para abrir el visor con Rayos X, Tamaños y trazos 3D.</span>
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

          <!-- BLOQUE 1.5: HUB DE CURSOS DE MATEMÁTICA (OPCIÓN B) -->
          <section class="gh-courses-section gh-stagger gh-stagger-2" aria-label="Cursos de Matemática">
            <div class="gh-courses-header">
              <h2 class="gh-courses-heading">
                <i data-lucide="library" class="w-4 h-4" style="color: var(--gh-accent-cyan);"></i>
                <span>Cursos de Matemática</span>
              </h2>
              <span class="gh-courses-count" data-gh-courses-summary>3 activos · 2 próximamente</span>
            </div>

            <div class="gh-courses-grid" id="gh-courses-grid">
              ${renderCoursesHubCards()}
            </div>
          </section>

          <!-- BLOQUE 2: LANZADOR TILING DE LOS 4 MÓDULOS -->
          <section class="gh-modules-grid gh-stagger gh-stagger-3" aria-label="Lanzador de módulos">
            <!-- Módulo 1: Visor 3D Interactivo -->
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
                <h2 class="gh-mod-title">Visor 3D Interactivo</h2>
                <p class="gh-mod-desc">Exploración espacial con Rayos X, Visor de Tamaños, vértices/ángulos, guías paso a paso y envío directo → Hoja hacia la pizarra.</p>
              </div>

              <div class="gh-mod-chips">
                ${presetChipsHtml}
              </div>
            </article>

            <!-- Módulo 2: Cuaderno Vectorial (Lápiz) -->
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
                <h2 class="gh-mod-title">Cuaderno Vectorial (Lápiz)</h2>
                <p class="gh-mod-desc">Pizarra multipágina optimizada para stylus con captura y edición de gráficos 3D, filtros visuales y barra de pinceles acoplable a cualquier borde.</p>
              </div>

              <div class="gh-mod-chips">
                <button type="button" class="gh-chip-btn" id="gh-chip-fullboard">
                  <i data-lucide="maximize-2" class="w-3 h-3"></i>
                  <span>Pizarra completa</span>
                </button>
              </div>
            </article>

            <!-- Módulo 3: Formulario KaTeX Conectado -->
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
                <h2 class="gh-mod-title">Formulario KaTeX Conectado</h2>
                <p class="gh-mod-desc">Catálogo organizado por carpetas temáticas donde cada teorema incluye fórmula clara, demostración y gráfico 3D interactivo.</p>
              </div>

              <div class="gh-mod-chips">
                <span class="gh-chip-static">${escapeHtml(stats.categories)} carpetas temáticas</span>
                <span class="gh-chip-static">Botón Graficar</span>
              </div>
            </article>

            <!-- Módulo 4: Ejercicios DECO y Pantalla Dividida -->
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
                <h2 class="gh-mod-title">Ejercicios DECO y Pantalla Dividida</h2>
                <p class="gh-mod-desc">Práctica contextualizada y modo simultáneo Visor 3D + Cuaderno adaptable a cualquier orientación.</p>
              </div>

              <div class="gh-mod-chips">
                <span class="gh-chip-static">Modo dividido</span>
                <span class="gh-chip-static">4 alternativas</span>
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

    const courses = getCoursesList();
    const activeId = window.activeCourseId || 'geometria';
    courses.forEach((course) => {
      const metaEl = root.querySelector(`[data-gh-course-meta="${course.id}"]`);
      if (metaEl) {
        metaEl.innerHTML = formatCourseMetaHtml(course);
      }
      const cardEl = root.querySelector(`[data-gh-course-card="${course.id}"]`);
      if (cardEl && course.status === 'active') {
        cardEl.classList.toggle('is-selected', course.id === activeId);
      }
    });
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

    // CTA Hero: Abrir Cuaderno + 3D
    const ctaNotebook = container.querySelector('#gh-cta-notebook');
    if (ctaNotebook) {
      ctaNotebook.addEventListener('click', () => {
        app.setNotebookExpanded?.(false);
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

    // Accesos rápidos del Hub de Cursos de Matemática
    container.querySelectorAll('[data-gh-course-action]').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const courseId = btn.getAttribute('data-gh-course-id');
        const actionTab = btn.getAttribute('data-gh-course-action');
        if (!courseId || !actionTab) return;
        if (typeof window.setActiveCourse === 'function') {
          window.setActiveCourse(courseId, actionTab);
        } else {
          app.setTab?.(actionTab);
        }
      });
    });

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

  /* ==================== FORMULARIO V2 (16 CARPETAS + SUB-RAMAS) ==================== */

  const FV2_STORAGE_FOLDER = 'geo_fv2_folder';
  const FV2_STORAGE_BLOCK = 'geo_fv2_block';
  const FV2_STYLE_ID = 'geo-formulas-v2-styles';

  function normalizeFv2(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  }

  const MAIN_FOLDERS = [
    {
      id: 'segmentos',
      num: '01',
      title: 'Segmentos',
      block: 'plana',
      icon: 'minus',
      cats: ['1. Segmentos'],
      branches: ['Operaciones básicas', 'Proporción y división armónica'],
      assignBranch(f) {
        const n = normalizeFv2(f.name);
        if (/proporcion|razon|division|armonic|descartes|newton/.test(n)) {
          return 'Proporción y división armónica';
        }
        return 'Operaciones básicas';
      },
    },
    {
      id: 'angulos',
      num: '02',
      title: 'Ángulos y Paralelas',
      block: 'plana',
      icon: 'drafting-compass',
      cats: ['2. Ángulos y Paralelas'],
      branches: ['Ángulos y bisectrices', 'Rectas paralelas y reglas'],
      assignBranch(f) {
        const n = normalizeFv2(f.name);
        if (/paralel|conjugados|alternos|serrucho|escalera/.test(n)) {
          return 'Rectas paralelas y reglas';
        }
        return 'Ángulos y bisectrices';
      },
    },
    {
      id: 'triangulos',
      num: '03',
      title: 'Triángulos',
      block: 'plana',
      icon: 'triangle',
      cats: ['3. Triángulos y Propiedades', '4b. Triángulos Rectángulos Notables'],
      branches: ['Propiedades fundamentales', 'Triángulos notables'],
      assignBranch(f) {
        const cat = String(f.cat || '');
        const n = normalizeFv2(f.name);
        if (cat.startsWith('4b.') || /notable|30°|45°|37°|15°|16°|53°|8°|14°/.test(n)) {
          return 'Triángulos notables';
        }
        return 'Propiedades fundamentales';
      },
    },
    {
      id: 'lineas_congruencia',
      num: '04',
      title: 'Líneas Notables y Congruencia',
      block: 'plana',
      icon: 'git-fork',
      cats: ['4. Líneas Notables y Congruencia'],
      branches: ['Líneas y puntos notables', 'Congruencia y tangencia'],
      assignBranch(f) {
        const n = normalizeFv2(f.name);
        if (
          f.id === 'tp3-04' ||
          /congruencia|tangencia|base media|hipotenusa|isosceles|teorema de la bisectriz y mediatriz/.test(n)
        ) {
          return 'Congruencia y tangencia';
        }
        return 'Líneas y puntos notables';
      },
    },
    {
      id: 'poligonos',
      num: '05',
      title: 'Polígonos',
      block: 'plana',
      icon: 'hexagon',
      cats: ['5. Polígonos', '7b. Polígonos Regulares'],
      branches: ['Polígonos y diagonales', 'Polígonos regulares inscritos'],
      assignBranch(f) {
        const cat = String(f.cat || '');
        const n = normalizeFv2(f.name);
        if (cat.startsWith('7b.') || /inscrito|apotema|duplicacion/.test(n)) {
          return 'Polígonos regulares inscritos';
        }
        return 'Polígonos y diagonales';
      },
    },
    {
      id: 'cuadrilateros',
      num: '06',
      title: 'Cuadriláteros',
      block: 'plana',
      icon: 'square',
      cats: ['6. Cuadriláteros'],
      branches: ['Trapecios y clasificación', 'Paralelogramos y teoremas'],
      assignBranch(f) {
        const n = normalizeFv2(f.name);
        if (/trapecio|trapezoide|suma de angulos/.test(n)) {
          return 'Trapecios y clasificación';
        }
        return 'Paralelogramos y teoremas';
      },
    },
    {
      id: 'circunferencia',
      num: '07',
      title: 'Circunferencia',
      block: 'plana',
      icon: 'circle',
      cats: ['7. Circunferencia y Ángulos'],
      branches: ['Ángulos y arcos', 'Cuerdas, tangentes y posiciones'],
      assignBranch(f) {
        const n = normalizeFv2(f.name);
        if (/tangente|poncelet|pitot|steiner|posiciones|equidistancia|perpendicularidad/.test(n)) {
          return 'Cuerdas, tangentes y posiciones';
        }
        return 'Ángulos y arcos';
      },
    },
    {
      id: 'proporcionalidad',
      num: '08',
      title: 'Proporcionalidad y Semejanza',
      block: 'plana',
      icon: 'scaling',
      cats: ['8. Proporcionalidad y Semejanza'],
      branches: ['Tales y bisectrices', 'Semejanza, Ceva y Menelao'],
      assignBranch(f) {
        const n = normalizeFv2(f.name);
        if (/tales|bisectriz|incentro/.test(n) && !/cuadrado inscrito/.test(n)) {
          return 'Tales y bisectrices';
        }
        return 'Semejanza, Ceva y Menelao';
      },
    },
    {
      id: 'metricas',
      num: '09',
      title: 'Relaciones Métricas',
      block: 'plana',
      icon: 'ruler',
      cats: ['9. Relaciones Métricas (Triángulo y Circunferencia)'],
      branches: ['Triángulo rectángulo', 'Triángulo oblicuángulo', 'Circunferencia y cuadriláteros'],
      assignBranch(f) {
        const n = normalizeFv2(f.name);
        if (/cuerda|secante|tangente|ptolomeo|faure|chadu|viette|marlen/.test(n)) {
          return 'Circunferencia y cuadriláteros';
        }
        if (/euclides|mediana|stewart|heron|bisectriz|circunradio/.test(n)) {
          return 'Triángulo oblicuángulo';
        }
        return 'Triángulo rectángulo';
      },
    },
    {
      id: 'areas_poligonales',
      num: '10',
      title: 'Áreas Poligonales',
      block: 'plana',
      icon: 'grid-2x2',
      cats: ['10. Áreas de Regiones Poligonales'],
      branches: ['Regiones triangulares', 'Relaciones de áreas', 'Cuadriláteros y polígonos'],
      assignBranch(f) {
        const n = normalizeFv2(f.name);
        if (/relacion de areas|mitad de area/.test(n)) {
          return 'Relaciones de áreas';
        }
        if (/cuadrado|rectangulo|trapecio|rombo|poligono|brahmagupta|paralelogramo|cuadrilatero/.test(n)) {
          return 'Cuadriláteros y polígonos';
        }
        return 'Regiones triangulares';
      },
    },
    {
      id: 'areas_circulares',
      num: '11',
      title: 'Áreas Circulares',
      block: 'plana',
      icon: 'pie-chart',
      cats: ['11. Áreas de Regiones Circulares'],
      branches: ['Círculo y sectores', 'Coronas, fajas y lúnulas'],
      assignBranch(f) {
        const n = normalizeFv2(f.name);
        if (/corona|trapecio|lunula|faja|hoja/.test(n)) {
          return 'Coronas, fajas y lúnulas';
        }
        return 'Círculo y sectores';
      },
    },
    {
      id: 'espacio_poliedros',
      num: '12',
      title: 'Rectas, Planos y Poliedros',
      block: 'espacio',
      icon: 'layers',
      cats: ['12. Geometría del Espacio (Diedros y Poliedros)'],
      branches: ['Planos y perpendiculares', 'Diedros, triedros y Euler'],
      assignBranch(f) {
        const n = normalizeFv2(f.name);
        if (/plano|perpendicular|proyeccion|tales|alabeadas/.test(n)) {
          return 'Planos y perpendiculares';
        }
        return 'Diedros, triedros y Euler';
      },
    },
    {
      id: 'platonicos',
      num: '13',
      title: 'Sólidos Platónicos',
      block: 'espacio',
      icon: 'box',
      cats: ['16. Sólidos Platónicos'],
      branches: ['Cubo, tetraedro y octaedro', 'Dodecaedro, icosaedro y conjugados'],
      assignBranch(f) {
        const n = normalizeFv2(f.name);
        if (/dodecaedro|icosaedro|euler|conjugados/.test(n)) {
          return 'Dodecaedro, icosaedro y conjugados';
        }
        return 'Cubo, tetraedro y octaedro';
      },
    },
    {
      id: 'prismas_cilindros',
      num: '14',
      title: 'Prismas y Cilindros',
      block: 'espacio',
      icon: 'cylinder',
      cats: ['13. Prisma y Cilindro'],
      branches: ['Prismas y ortoedros', 'Troncos de prisma', 'Cilindros y troncos'],
      assignBranch(f) {
        const n = normalizeFv2(f.name);
        if (/cilindro|cilindrica/.test(n)) {
          return 'Cilindros y troncos';
        }
        if (/tronco/.test(n)) {
          return 'Troncos de prisma';
        }
        return 'Prismas y ortoedros';
      },
    },
    {
      id: 'piramides_conos',
      num: '15',
      title: 'Pirámides y Conos',
      block: 'espacio',
      icon: 'cone',
      cats: ['14. Pirámide y Cono (incluye Troncos)'],
      branches: ['Pirámides y prismatoide', 'Conos y esferas asociadas', 'Semejanza y troncos'],
      assignBranch(f) {
        const n = normalizeFv2(f.name);
        if (/semejanza|tronco/.test(n)) {
          return 'Semejanza y troncos';
        }
        if (/cono/.test(n)) {
          return 'Conos y esferas asociadas';
        }
        return 'Pirámides y prismatoide';
      },
    },
    {
      id: 'esfera_revolucion',
      num: '16',
      title: 'Esfera y Revolución',
      block: 'espacio',
      icon: 'globe',
      cats: ['15. Esfera y Sólidos de Revolución (Pappus-Guldin)'],
      branches: ['Esfera y casquetes', 'Husos, cuñas y anillos', 'Pappus-Guldin y Arquímedes'],
      assignBranch(f) {
        const n = normalizeFv2(f.name);
        if (/pappus|arquimedes|centroide/.test(n)) {
          return 'Pappus-Guldin y Arquímedes';
        }
        if (/huso|cuna|sector|anillo/.test(n)) {
          return 'Husos, cuñas y anillos';
        }
        return 'Esfera y casquetes';
      },
    },
  ];

  const CAT_TO_FOLDER = new Map();
  MAIN_FOLDERS.forEach((folder) => {
    folder.cats.forEach((cat) => CAT_TO_FOLDER.set(cat, folder));
  });

  function mapFormulaToMainFolder(f) {
    const cat = String(f?.cat || '').trim();
    let folder = CAT_TO_FOLDER.get(cat);
    if (!folder) {
      const n = normalizeFv2(`${cat} ${f?.name || ''}`);
      if (/espacio|diedro|triedro|poliedro/.test(n)) folder = MAIN_FOLDERS[11];
      else if (/platonico|cubo|tetraedro|octaedro|dodecaedro|icosaedro/.test(n)) folder = MAIN_FOLDERS[12];
      else if (/prisma|cilindro/.test(n)) folder = MAIN_FOLDERS[13];
      else if (/piramide|cono/.test(n)) folder = MAIN_FOLDERS[14];
      else if (/esfera|pappus/.test(n)) folder = MAIN_FOLDERS[15];
      else folder = MAIN_FOLDERS[0];
    }
    let branch = typeof folder.assignBranch === 'function' ? folder.assignBranch(f) : folder.branches[0];
    if (!folder.branches.includes(branch)) {
      branch = folder.branches[0];
    }
    return { folder, branch };
  }

  const fv2State = {
    block: 'all',
    folderId: null,
    branch: 'Todo',
    query: '',
  };

  let fv2Bound = false;
  let fv2SearchTimer = null;
  let fv2Observer = null;

  function loadFv2Storage() {
    try {
      const savedBlock = localStorage.getItem(FV2_STORAGE_BLOCK);
      if (savedBlock === 'all' || savedBlock === 'plana' || savedBlock === 'espacio') {
        fv2State.block = savedBlock;
      }
      const savedFolder = localStorage.getItem(FV2_STORAGE_FOLDER);
      if (savedFolder && MAIN_FOLDERS.some((f) => f.id === savedFolder)) {
        fv2State.folderId = savedFolder;
      } else {
        fv2State.folderId = null;
        if (savedFolder) localStorage.removeItem(FV2_STORAGE_FOLDER);
      }
    } catch (_) {
      fv2State.block = 'all';
      fv2State.folderId = null;
    }
  }

  function saveFv2Storage() {
    try {
      localStorage.setItem(FV2_STORAGE_BLOCK, fv2State.block);
      if (fv2State.folderId) {
        localStorage.setItem(FV2_STORAGE_FOLDER, fv2State.folderId);
      } else {
        localStorage.removeItem(FV2_STORAGE_FOLDER);
      }
    } catch (_) {}
  }

  function injectFv2Styles() {
    if (document.getElementById(FV2_STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = FV2_STYLE_ID;
    style.textContent = `
      .fv2-card {
        position: relative;
        cursor: pointer;
        border-left-width: 3px;
      }
      .fv2-card[data-level="1"] {
        border-left-color: rgba(16, 185, 129, 0.55);
      }
      .fv2-card[data-level="2"] {
        border-left-color: rgba(56, 189, 248, 0.65);
      }
      .fv2-card[data-level="3"] {
        border-left-color: rgba(245, 158, 11, 0.72);
        box-shadow: 0 0 18px -10px rgba(245, 158, 11, 0.45);
      }
      .fv2-branch-chip {
        border: 1px solid rgba(148, 163, 184, 0.25);
        transition: all 0.16s ease;
      }
      .fv2-branch-chip-active {
        background: linear-gradient(135deg, rgba(14, 165, 233, 0.2), rgba(99, 102, 241, 0.2));
        border-color: rgba(56, 189, 248, 0.6);
        color: #0284c7;
      }
      .dark .fv2-branch-chip-active {
        color: #7dd3fc;
      }
    `;
    document.head.appendChild(style);
  }

  function resetFv2Observer() {
    if (fv2Observer) {
      fv2Observer.disconnect();
      fv2Observer = null;
    }
    if (typeof IntersectionObserver !== 'function') return;
    const rootEl = document.getElementById('view-formulas');
    const app = getApp();
    fv2Observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const span = entry.target;
          const rawTex = span.dataset.pendingTex;
          if (rawTex !== undefined) {
            delete span.dataset.pendingTex;
            app.renderTex?.(span, rawTex, true);
          }
          fv2Observer?.unobserve(span);
        });
      },
      { root: rootEl || null, rootMargin: '260px 0px', threshold: 0.01 }
    );
  }

  function observeFv2Tex(texSpan, texStr) {
    if (!texSpan) return;
    if (fv2Observer) {
      texSpan.dataset.pendingTex = texStr;
      texSpan.textContent = '…';
      fv2Observer.observe(texSpan);
    } else {
      getApp().renderTex?.(texSpan, texStr, true);
    }
  }

  function openFormulaIn3D(f) {
    const app = getApp();
    if (app.motor3d && typeof app.motor3d.jumpToFormula === 'function') {
      app.motor3d.jumpToFormula({
        id: f.id,
        graphKey: f.graphKey || 'triangulo_oblicuo',
        sceneMode: f.sceneMode || null,
        params: f.params || {},
        title: f.name,
        tex: f.tex || '',
        cat: f.cat || '',
        explanation: f.explanation || '',
        proof: f.proof || '',
        tips: f.tips || '',
        symbolic: true,
        preferSymbolic: true,
      });
    }
  }

  function createFv2FormulaCard(f, folderInfo = null) {
    const lvl = Math.min(3, Math.max(1, Number(f.level) || 1));
    const card = document.createElement('div');
    card.className = 'fg-glass fg-interactive fv2-card rounded-2xl p-3.5 flex flex-col justify-between gap-2.5';
    card.setAttribute('data-level', String(lvl));
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');

    const top = document.createElement('div');
    top.className = 'flex items-start justify-between gap-2';

    const titleWrap = document.createElement('div');
    titleWrap.className = 'min-w-0 flex flex-col gap-0.5';

    if (folderInfo) {
      const tag = document.createElement('span');
      tag.className = 'text-[10px] font-mono opacity-60 truncate';
      tag.textContent = `${folderInfo.folder.num} · ${folderInfo.folder.title} · ${folderInfo.branch}`;
      titleWrap.appendChild(tag);
    }

    const nameEl = document.createElement('h4');
    nameEl.className = 'text-xs font-bold leading-snug';
    nameEl.textContent = f.name;
    titleWrap.appendChild(nameEl);

    const btnGraph = document.createElement('button');
    btnGraph.type = 'button';
    btnGraph.className =
      'fg-graph-btn px-2.5 py-1 rounded-xl text-[11px] font-semibold shrink-0 inline-flex items-center gap-1 text-sky-600 dark:text-sky-300';
    btnGraph.innerHTML = '<i data-lucide="compass" class="w-3.5 h-3.5"></i><span>Graficar</span>';
    btnGraph.addEventListener('click', (e) => {
      e.stopPropagation();
      openFormulaIn3D(f);
    });

    top.appendChild(titleWrap);
    top.appendChild(btnGraph);

    const texBox = document.createElement('div');
    texBox.className = 'fg-tex-box rounded-xl px-3 py-2.5 overflow-x-auto flex items-center justify-center min-h-[48px]';
    const texSpan = document.createElement('span');
    texSpan.className = 'text-sm inline-block align-middle';
    observeFv2Tex(texSpan, f.tex || '');
    texBox.appendChild(texSpan);

    card.appendChild(top);
    card.appendChild(texBox);

    card.addEventListener('click', () => openFormulaIn3D(f));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openFormulaIn3D(f);
      }
    });

    return card;
  }

  function renderFormulasV2() {
    const root = document.getElementById('formulas-v2-root');
    const content = document.getElementById('fv2-content');
    const countEl = document.getElementById('fv2-count');
    const searchInput = document.getElementById('fv2-search-input');
    if (!root || !content) return;

    injectFv2Styles();
    resetFv2Observer();

    const app = getApp();
    const allFormulas = Array.isArray(app.ejercicios?.FORMULAS) ? app.ejercicios.FORMULAS : [];

    // Sincronizar barra superior
    root.querySelectorAll('[data-fv2-block]').forEach((btn) => {
      const active = btn.dataset.fv2Block === fv2State.block;
      btn.classList.toggle('fg-pill-active', active);
      btn.classList.toggle('opacity-70', !active);
    });
    if (searchInput && searchInput.value !== fv2State.query) {
      searchInput.value = fv2State.query;
    }

    const mapped = allFormulas.map((f, idx) => {
      const { folder, branch } = mapFormulaToMainFolder(f);
      return { f, folder, branch, idx };
    });

    const visibleFolders = MAIN_FOLDERS.filter(
      (folder) => fv2State.block === 'all' || folder.block === fv2State.block
    );

    content.innerHTML = '';
    const normQuery = normalizeFv2(fv2State.query.trim());

    // MODO 1: Buscador en vivo -> resultados directos
    if (normQuery) {
      const matched = mapped
        .filter(({ f, folder, branch }) => {
          if (fv2State.block !== 'all' && folder.block !== fv2State.block) return false;
          const hay = normalizeFv2(`${f.name} ${folder.title} ${branch} ${f.tex || ''}`);
          return hay.includes(normQuery);
        })
        .sort((a, b) => (Number(a.f.level) || 1) - (Number(b.f.level) || 1) || a.idx - b.idx);

      if (countEl) {
        countEl.textContent = `${matched.length} ${matched.length === 1 ? 'resultado' : 'resultados'}`;
      }

      if (!matched.length) {
        const empty = document.createElement('div');
        empty.className = 'fg-glass rounded-2xl p-6 text-center text-xs opacity-70';
        empty.textContent = 'No se encontraron fórmulas para esa búsqueda.';
        content.appendChild(empty);
      } else {
        const grid = document.createElement('div');
        grid.className = 'grid grid-cols-1 md:grid-cols-2 gap-3';
        matched.forEach(({ f, folder, branch }) => {
          grid.appendChild(createFv2FormulaCard(f, { folder, branch }));
        });
        content.appendChild(grid);
      }

      app.refreshIcons?.();
      return;
    }

    // MODO 2: Cuadrícula de 16 carpetas principales
    if (!fv2State.folderId) {
      const grid = document.createElement('div');
      grid.className = 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5';

      let totalCount = 0;

      visibleFolders.forEach((folder) => {
        const items = mapped.filter((m) => m.folder.id === folder.id);
        totalCount += items.length;
        const isSpace = folder.block === 'espacio';

        const folderWrap = document.createElement('div');
        folderWrap.className = 'fg-folder-wrap';

        const tab = document.createElement('div');
        tab.className = 'fg-folder-tab';
        tab.innerHTML = `
          <span class="font-mono ${isSpace ? 'text-violet-600 dark:text-violet-400' : 'text-sky-600 dark:text-sky-400'}">${escapeHtml(folder.num)}</span>
          <span class="opacity-40">·</span>
          <span class="uppercase text-[9px] opacity-75">${isSpace ? 'Espacio' : 'Plana'}</span>
        `;

        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'fg-glass fg-interactive fg-folder-card w-full text-left p-3.5 flex flex-col gap-2.5';
        card.innerHTML = `
          <div class="flex items-start justify-between gap-2.5">
            <div class="flex items-start gap-2.5 min-w-0">
              <div class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                isSpace
                  ? 'bg-violet-500/15 text-violet-500 dark:text-violet-300'
                  : 'bg-sky-500/15 text-sky-600 dark:text-sky-300'
              }">
                <i data-lucide="${escapeHtml(folder.icon)}" class="w-4 h-4"></i>
              </div>
              <div class="min-w-0">
                <div class="text-xs font-bold leading-snug">${escapeHtml(folder.title)}</div>
                <div class="text-[11px] opacity-60 font-mono mt-0.5">${items.length} ${items.length === 1 ? 'fórmula' : 'fórmulas'}</div>
              </div>
            </div>
            <i data-lucide="chevron-right" class="w-4 h-4 opacity-45 shrink-0 mt-1"></i>
          </div>
          <div class="text-[11px] opacity-60 leading-snug pt-2 border-t border-slate-200/50 dark:border-slate-700/40">
            ${escapeHtml(folder.branches.join(' · '))}
          </div>
        `;

        card.addEventListener('click', () => {
          fv2State.folderId = folder.id;
          fv2State.branch = 'Todo';
          saveFv2Storage();
          renderFormulasV2();
        });

        folderWrap.appendChild(tab);
        folderWrap.appendChild(card);
        grid.appendChild(folderWrap);
      });

      if (countEl) {
        countEl.textContent = `${visibleFolders.length} carpetas · ${totalCount} fórmulas`;
      }

      content.appendChild(grid);
      app.refreshIcons?.();
      return;
    }

    // MODO 3: Vista interior de carpeta
    const activeFolder = MAIN_FOLDERS.find((f) => f.id === fv2State.folderId) || MAIN_FOLDERS[0];
    if (!activeFolder.branches.includes(fv2State.branch)) {
      fv2State.branch = 'Todo';
    }

    const navList = visibleFolders.some((f) => f.id === activeFolder.id) ? visibleFolders : MAIN_FOLDERS;
    const pos = navList.findIndex((f) => f.id === activeFolder.id);
    const prevFolder = pos > 0 ? navList[pos - 1] : navList[navList.length - 1];
    const nextFolder = pos >= 0 && pos < navList.length - 1 ? navList[pos + 1] : navList[0];

    const folderItems = mapped.filter((m) => m.folder.id === activeFolder.id);
    const isSpace = activeFolder.block === 'espacio';

    if (countEl) {
      countEl.textContent = `${folderItems.length} fórmulas en carpeta`;
    }

    const header = document.createElement('div');
    header.className = 'fg-glass rounded-2xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5';
    header.innerHTML = `
      <div class="flex items-center gap-2.5 min-w-0">
        <button type="button" id="fv2-back" class="fg-pill px-2.5 py-1 rounded-xl text-xs font-semibold inline-flex items-center gap-1 bg-slate-200/60 dark:bg-slate-800/70 hover:border-sky-400/60 transition shrink-0">
          <i data-lucide="arrow-left" class="w-3.5 h-3.5"></i>
          <span>Carpetas</span>
        </button>
        <div class="flex items-center gap-2 min-w-0">
          <span class="px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold shrink-0 ${
            isSpace
              ? 'bg-violet-500/15 text-violet-600 dark:text-violet-400'
              : 'bg-sky-500/15 text-sky-600 dark:text-sky-400'
          }">${escapeHtml(activeFolder.num)}</span>
          <h3 class="text-sm font-extrabold leading-snug">${escapeHtml(activeFolder.title)}</h3>
        </div>
      </div>

      <div class="flex items-center gap-1 shrink-0">
        <button type="button" id="fv2-prev" title="Carpeta anterior: ${escapeHtml(prevFolder.title)}" class="fg-pill w-8 h-8 rounded-xl inline-flex items-center justify-center bg-slate-200/50 dark:bg-slate-800/60 hover:border-sky-400/60 transition">
          <i data-lucide="chevron-left" class="w-4 h-4"></i>
        </button>
        <button type="button" id="fv2-next" title="Carpeta siguiente: ${escapeHtml(nextFolder.title)}" class="fg-pill w-8 h-8 rounded-xl inline-flex items-center justify-center bg-slate-200/50 dark:bg-slate-800/60 hover:border-sky-400/60 transition">
          <i data-lucide="chevron-right" class="w-4 h-4"></i>
        </button>
      </div>
    `;

    header.querySelector('#fv2-back')?.addEventListener('click', () => {
      fv2State.folderId = null;
      fv2State.branch = 'Todo';
      saveFv2Storage();
      renderFormulasV2();
    });
    header.querySelector('#fv2-prev')?.addEventListener('click', () => {
      fv2State.folderId = prevFolder.id;
      fv2State.branch = 'Todo';
      saveFv2Storage();
      renderFormulasV2();
    });
    header.querySelector('#fv2-next')?.addEventListener('click', () => {
      fv2State.folderId = nextFolder.id;
      fv2State.branch = 'Todo';
      saveFv2Storage();
      renderFormulasV2();
    });

    content.appendChild(header);

    // Fila compacta de chips de rama
    const chipRow = document.createElement('div');
    chipRow.className = 'flex flex-wrap items-center gap-1.5';
    ['Todo', ...activeFolder.branches].forEach((br) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      const active = fv2State.branch === br;
      chip.className = `fv2-branch-chip px-2.5 py-1 rounded-xl text-[11px] font-semibold ${
        active ? 'fv2-branch-chip-active' : 'bg-white/50 dark:bg-slate-900/50 opacity-75 hover:opacity-100'
      }`;
      chip.textContent = br;
      chip.addEventListener('click', () => {
        fv2State.branch = br;
        renderFormulasV2();
      });
      chipRow.appendChild(chip);
    });
    content.appendChild(chipRow);

    // Agrupar por sub-rama (o mostrar solo la seleccionada) y ordenar fácil -> difícil
    const branchesToShow = fv2State.branch === 'Todo' ? activeFolder.branches : [fv2State.branch];

    branchesToShow.forEach((branchName) => {
      const branchItems = folderItems
        .filter((m) => m.branch === branchName)
        .sort((a, b) => (Number(a.f.level) || 1) - (Number(b.f.level) || 1) || a.idx - b.idx);

      if (!branchItems.length) return;

      const section = document.createElement('section');
      section.className = 'flex flex-col gap-2.5';

      if (fv2State.branch === 'Todo') {
        const secHeader = document.createElement('div');
        secHeader.className = 'flex items-center gap-2 px-1 pt-1';
        secHeader.innerHTML = `
          <h4 class="text-xs font-bold tracking-wide opacity-80">${escapeHtml(branchName)}</h4>
          <span class="text-[10px] font-mono opacity-50">(${branchItems.length})</span>
          <span class="h-px flex-1 bg-slate-300/50 dark:bg-slate-700/50"></span>
        `;
        section.appendChild(secHeader);
      }

      const grid = document.createElement('div');
      grid.className = 'grid grid-cols-1 md:grid-cols-2 gap-3';
      branchItems.forEach(({ f }) => {
        grid.appendChild(createFv2FormulaCard(f, null));
      });
      section.appendChild(grid);
      content.appendChild(section);
    });

    app.refreshIcons?.();
  }

  function initFormulasV2() {
    const root = document.getElementById('formulas-v2-root');
    if (!root) return;

    loadFv2Storage();

    if (!fv2Bound) {
      fv2Bound = true;

      root.querySelectorAll('[data-fv2-block]').forEach((btn) => {
        btn.addEventListener('click', () => {
          fv2State.block = btn.dataset.fv2Block || 'all';
          if (fv2State.folderId && fv2State.block !== 'all') {
            const active = MAIN_FOLDERS.find((f) => f.id === fv2State.folderId);
            if (active && active.block !== fv2State.block) {
              fv2State.folderId = null;
              fv2State.branch = 'Todo';
            }
          }
          saveFv2Storage();
          renderFormulasV2();
        });
      });

      const searchInput = document.getElementById('fv2-search-input');
      searchInput?.addEventListener('input', (e) => {
        fv2State.query = e.target.value || '';
        clearTimeout(fv2SearchTimer);
        fv2SearchTimer = setTimeout(() => {
          renderFormulasV2();
        }, 70);
      });

      const app = getApp();
      if (typeof app.on === 'function') {
        app.on('tabChange', (payload) => {
          const tabId = typeof payload === 'string' ? payload : payload?.tab;
          if (tabId === 'formulas') renderFormulasV2();
        });
      }

      window.addEventListener('load', () => {
        if (getApp().state?.activeTab === 'formulas') renderFormulasV2();
      });
    }

    renderFormulasV2();
  }

  function bindGlobalListeners() {
    const app = getApp();

    if (!boundThemeListener && typeof app.on === 'function') {
      boundThemeListener = true;
      const onTheme = (payload) => {
        const dark =
          typeof payload === 'boolean'
            ? payload
            : typeof payload?.darkMode === 'boolean'
              ? payload.darkMode
              : typeof payload?.isDark === 'boolean'
                ? payload.isDark
                : isDarkMode();
        applyTheme(dark);
      };
      app.on('themeChange', onTheme);
      app.on('themePaletteChange', onTheme);
    }

    if (!boundTabListener && typeof app.on === 'function') {
      boundTabListener = true;
      app.on('tabChange', (tab) => {
        const tabId = typeof tab === 'string' ? tab : tab?.tab;
        if (tabId === 'home') {
          const container = document.getElementById('view-home');
          if (container && !container.querySelector('#geo-home-root')) {
            initialized = false;
            init();
            return;
          }
          syncDynamicStats();
          applyTheme(isDarkMode());
        }
      });
    }

    if (!boundCourseListener) {
      boundCourseListener = true;
      window.addEventListener('coursechange', () => {
        syncDynamicStats();
      });
    }
  }

  let initialized = false;

  function init() {
    const container = document.getElementById('view-home');
    if (!container) return;
    if (initialized) return;
    initialized = true;

    injectStyles();
    container.innerHTML = buildMarkup();
    bindEvents(container);
    bindGlobalListeners();
    applyTheme(isDarkMode());

    syncDynamicStats();
    setTimeout(syncDynamicStats, 350);

    initFormulasV2();

    getApp().refreshIcons?.();
  }

  function safeAutoInit() {
    const container = document.getElementById('view-home');
    if (container && !container.querySelector('#geo-home-root')) {
      init();
    }
  }

  const app = getApp();
  app.inicio = {
    init,
    render: init,
    mount: init,
    MAIN_FOLDERS,
    mapFormulaToMainFolder,
    renderFormulas: renderFormulasV2,
    VIEWER_PRESETS,
    resolveFormulaTarget,
    jumpToViewerPreset,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', safeAutoInit, { once: true });
  } else {
    safeAutoInit();
  }
  setTimeout(safeAutoInit, 120);
})();
