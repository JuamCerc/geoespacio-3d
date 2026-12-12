/* ============================================================================
 * temas.js — GeoEspacio 3D
 * Motor global de temas (Predeterminado + 12 paletas) con menú desplegable
 * Liquid Glass, persistencia en localStorage y eventos Reactivos.
 * Expone window.GeoApp.themes = { init, list, getCurrent, applyTheme, toggleMenu, closeMenu }.
 * ============================================================================ */

(function () {
  const GeoApp = window.GeoApp || (window.GeoApp = {});
  const STORAGE_KEY = 'geo_theme_id_v1';
  const CUSTOM_STORAGE_KEY = 'geo_theme_custom_v1';
  const STYLE_ID = 'geo-themes-styles';
  const CUSTOM_STYLE_ID = 'geo-theme-custom-vars';
  const MENU_ID = 'geo-theme-menu';
  const DEFAULT_CUSTOM_CONFIG = {
    bgId: 'obsidiana',
    glassId: 'amatista_oro',
    accentId: 'tokio_neon',
  };

  let themesInitialized = false;
  let listenersBound = false;
  let currentThemeId = 'default';
  let menuOpen = false;
  let customEditorOpen = false;
  let customConfig = { ...DEFAULT_CUSTOM_CONFIG };

  const THEMES = [
    {
      id: 'default',
      name: 'Predeterminado (Original)',
      group: 'Predeterminado',
      isDark: true,
      swatches: ['#0c1017', '#1e293b', '#38bdf8'],
      vars: {
        '--geo-bg': '#0c1017',
        '--geo-bg-ambient': 'none',
        '--geo-glass-bg': 'rgba(15, 23, 42, 0.50)',
        '--geo-glass-bg-elevated': 'rgba(30, 41, 59, 0.66)',
        '--geo-glass-bg-subtle': 'rgba(15, 23, 42, 0.38)',
        '--geo-glass-border': 'rgba(255, 255, 255, 0.11)',
        '--geo-glass-border-strong': 'rgba(255, 255, 255, 0.20)',
        '--geo-glass-specular': 'inset 0 1px 0 rgba(255, 255, 255, 0.16)',
        '--geo-glass-shadow': '0 16px 38px -14px rgba(0, 0, 0, 0.55)',
        '--geo-text': '#f1f5f9',
        '--geo-text-muted': 'rgba(226, 232, 240, 0.68)',
        '--geo-accent': '#38bdf8',
        '--geo-accent-soft': 'rgba(56, 189, 248, 0.16)',
        '--geo-accent-border': 'rgba(56, 189, 248, 0.42)',
        '--geo-accent-contrast': '#082f49',
        '--hud-bg': 'rgba(15, 23, 42, 0.68)',
        '--hud-border': 'rgba(148, 163, 184, 0.24)',
        '--hud-shadow': '0 10px 26px -6px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.10)',
        '--hud-color': '#f1f5f9',
        '--svg-bg': 'rgba(148, 163, 184, 0.10)',
        '--svg-border': 'rgba(148, 163, 184, 0.35)',
        '--svg-line': '#60a5fa',
        '--svg-line-muted': '#94a3b8',
        '--svg-text': '#e2e8f0',
        '--svg-halo': 'rgba(15, 23, 42, 0.82)',
        '--svg-fill': 'rgba(96, 165, 250, 0.18)',
        '--svg-accent': '#22d3ee',
      },
      scene3d: { bg: 0x0e131d, gridMain: 0x334155, gridSub: 0x1e293b },
      sheet: { bg: '#0f172a', grid: 'rgba(148, 163, 184, 0.14)', ink: '#f1f5f9' },
    },

    // ==================== CLÁSICOS Y ESTUDIO (5) ====================
    {
      id: 'obsidiana',
      name: 'Obsidiana',
      group: 'Clásicos y Estudio',
      isDark: true,
      swatches: ['#0B0F19', '#162033', '#38BDF8'],
      vars: {
        '--geo-bg': '#0B0F19',
        '--geo-bg-ambient': 'radial-gradient(680px 440px at 18% 8%, rgba(56, 189, 248, 0.11), transparent 72%), radial-gradient(560px 380px at 84% 22%, rgba(99, 102, 241, 0.08), transparent 74%)',
        '--geo-glass-bg': 'rgba(15, 23, 42, 0.58)',
        '--geo-glass-bg-elevated': 'rgba(22, 32, 51, 0.74)',
        '--geo-glass-bg-subtle': 'rgba(15, 23, 42, 0.42)',
        '--geo-glass-border': 'rgba(148, 163, 184, 0.16)',
        '--geo-glass-border-strong': 'rgba(148, 163, 184, 0.28)',
        '--geo-glass-specular': 'inset 0 1px 0 rgba(255, 255, 255, 0.14)',
        '--geo-glass-shadow': '0 16px 38px -14px rgba(2, 6, 23, 0.65)',
        '--geo-text': '#F1F5F9',
        '--geo-text-muted': 'rgba(203, 213, 225, 0.72)',
        '--geo-accent': '#38BDF8',
        '--geo-accent-soft': 'rgba(56, 189, 248, 0.16)',
        '--geo-accent-border': 'rgba(56, 189, 248, 0.42)',
        '--geo-accent-contrast': '#082F49',
        '--hud-bg': 'rgba(15, 23, 42, 0.72)',
        '--hud-border': 'rgba(148, 163, 184, 0.22)',
        '--hud-shadow': '0 10px 26px -6px rgba(0, 0, 0, 0.50), inset 0 1px 0 rgba(255, 255, 255, 0.12)',
        '--hud-color': '#F1F5F9',
        '--svg-bg': 'rgba(56, 189, 248, 0.07)',
        '--svg-border': 'rgba(148, 163, 184, 0.28)',
        '--svg-line': '#38BDF8',
        '--svg-line-muted': '#94A3B8',
        '--svg-text': '#E2E8F0',
        '--svg-halo': 'rgba(11, 15, 25, 0.85)',
        '--svg-fill': 'rgba(56, 189, 248, 0.16)',
        '--svg-accent': '#7DD3FC',
      },
      scene3d: { bg: 0x0b0f19, gridMain: 0x2b3b55, gridSub: 0x172133 },
      sheet: { bg: '#0f1626', grid: 'rgba(56, 189, 248, 0.13)', ink: '#f1f5f9' },
    },
    {
      id: 'papel_marfil',
      name: 'Papel Marfil',
      group: 'Clásicos y Estudio',
      isDark: false,
      swatches: ['#F6F3EC', '#FFFFFF', '#2563EB'],
      vars: {
        '--geo-bg': '#F6F3EC',
        '--geo-bg-ambient': 'radial-gradient(640px 420px at 14% 10%, rgba(37, 99, 235, 0.07), transparent 72%), radial-gradient(560px 380px at 86% 20%, rgba(180, 160, 120, 0.10), transparent 72%)',
        '--geo-glass-bg': 'rgba(255, 253, 249, 0.68)',
        '--geo-glass-bg-elevated': 'rgba(255, 255, 255, 0.84)',
        '--geo-glass-bg-subtle': 'rgba(246, 243, 236, 0.62)',
        '--geo-glass-border': 'rgba(30, 41, 59, 0.10)',
        '--geo-glass-border-strong': 'rgba(30, 41, 59, 0.18)',
        '--geo-glass-specular': 'inset 0 1px 0 rgba(255, 255, 255, 0.88)',
        '--geo-glass-shadow': '0 12px 30px -14px rgba(30, 41, 59, 0.12)',
        '--geo-text': '#1E293B',
        '--geo-text-muted': 'rgba(30, 41, 59, 0.66)',
        '--geo-accent': '#2563EB',
        '--geo-accent-soft': 'rgba(37, 99, 235, 0.11)',
        '--geo-accent-border': 'rgba(37, 99, 235, 0.34)',
        '--geo-accent-contrast': '#FFFFFF',
        '--hud-bg': 'rgba(255, 253, 249, 0.80)',
        '--hud-border': 'rgba(30, 41, 59, 0.12)',
        '--hud-shadow': '0 8px 24px -6px rgba(30, 41, 59, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.85)',
        '--hud-color': '#1E293B',
        '--svg-bg': 'rgba(37, 99, 235, 0.05)',
        '--svg-border': 'rgba(30, 41, 59, 0.22)',
        '--svg-line': '#2563EB',
        '--svg-line-muted': '#64748B',
        '--svg-text': '#1E293B',
        '--svg-halo': 'rgba(246, 243, 236, 0.88)',
        '--svg-fill': 'rgba(37, 99, 235, 0.14)',
        '--svg-accent': '#1D4ED8',
      },
      scene3d: { bg: 0xf6f3ec, gridMain: 0xa69f91, gridSub: 0xded9ce },
      sheet: { bg: '#fffdf9', grid: 'rgba(100, 116, 139, 0.18)', ink: '#1e293b' },
    },
    {
      id: 'artico_nord',
      name: 'Ártico Nord',
      group: 'Clásicos y Estudio',
      isDark: true,
      swatches: ['#242933', '#2E3440', '#88C0D0'],
      vars: {
        '--geo-bg': '#242933',
        '--geo-bg-ambient': 'radial-gradient(640px 420px at 18% 8%, rgba(136, 192, 208, 0.10), transparent 72%), radial-gradient(560px 380px at 84% 24%, rgba(129, 161, 193, 0.09), transparent 74%)',
        '--geo-glass-bg': 'rgba(46, 52, 64, 0.62)',
        '--geo-glass-bg-elevated': 'rgba(59, 66, 82, 0.76)',
        '--geo-glass-bg-subtle': 'rgba(46, 52, 64, 0.44)',
        '--geo-glass-border': 'rgba(216, 222, 233, 0.14)',
        '--geo-glass-border-strong': 'rgba(216, 222, 233, 0.24)',
        '--geo-glass-specular': 'inset 0 1px 0 rgba(236, 239, 244, 0.14)',
        '--geo-glass-shadow': '0 16px 36px -14px rgba(15, 18, 24, 0.52)',
        '--geo-text': '#ECEFF4',
        '--geo-text-muted': 'rgba(216, 222, 233, 0.74)',
        '--geo-accent': '#88C0D0',
        '--geo-accent-soft': 'rgba(136, 192, 208, 0.16)',
        '--geo-accent-border': 'rgba(136, 192, 208, 0.42)',
        '--geo-accent-contrast': '#1E242E',
        '--hud-bg': 'rgba(46, 52, 64, 0.76)',
        '--hud-border': 'rgba(216, 222, 233, 0.18)',
        '--hud-shadow': '0 10px 26px -6px rgba(15, 18, 24, 0.42), inset 0 1px 0 rgba(236, 239, 244, 0.12)',
        '--hud-color': '#ECEFF4',
        '--svg-bg': 'rgba(136, 192, 208, 0.08)',
        '--svg-border': 'rgba(216, 222, 233, 0.28)',
        '--svg-line': '#88C0D0',
        '--svg-line-muted': '#9AA5B8',
        '--svg-text': '#ECEFF4',
        '--svg-halo': 'rgba(36, 41, 51, 0.84)',
        '--svg-fill': 'rgba(136, 192, 208, 0.18)',
        '--svg-accent': '#8FBCBB',
      },
      scene3d: { bg: 0x242933, gridMain: 0x4c566a, gridSub: 0x3b4252 },
      sheet: { bg: '#2e3440', grid: 'rgba(136, 192, 208, 0.15)', ink: '#eceff4' },
    },
    {
      id: 'pizarra_bosque',
      name: 'Pizarra Bosque',
      group: 'Clásicos y Estudio',
      isDark: true,
      swatches: ['#0D1815', '#132620', '#34D399'],
      vars: {
        '--geo-bg': '#0D1815',
        '--geo-bg-ambient': 'radial-gradient(660px 420px at 16% 8%, rgba(52, 211, 153, 0.10), transparent 72%), radial-gradient(560px 380px at 86% 24%, rgba(16, 185, 129, 0.07), transparent 74%)',
        '--geo-glass-bg': 'rgba(17, 34, 29, 0.60)',
        '--geo-glass-bg-elevated': 'rgba(22, 44, 37, 0.76)',
        '--geo-glass-bg-subtle': 'rgba(17, 34, 29, 0.44)',
        '--geo-glass-border': 'rgba(167, 243, 208, 0.14)',
        '--geo-glass-border-strong': 'rgba(167, 243, 208, 0.24)',
        '--geo-glass-specular': 'inset 0 1px 0 rgba(236, 253, 245, 0.12)',
        '--geo-glass-shadow': '0 16px 38px -14px rgba(3, 10, 8, 0.64)',
        '--geo-text': '#ECFDF5',
        '--geo-text-muted': 'rgba(209, 250, 229, 0.70)',
        '--geo-accent': '#34D399',
        '--geo-accent-soft': 'rgba(52, 211, 153, 0.16)',
        '--geo-accent-border': 'rgba(52, 211, 153, 0.42)',
        '--geo-accent-contrast': '#062C22',
        '--hud-bg': 'rgba(17, 34, 29, 0.74)',
        '--hud-border': 'rgba(167, 243, 208, 0.18)',
        '--hud-shadow': '0 10px 26px -6px rgba(3, 10, 8, 0.48), inset 0 1px 0 rgba(236, 253, 245, 0.10)',
        '--hud-color': '#ECFDF5',
        '--svg-bg': 'rgba(52, 211, 153, 0.07)',
        '--svg-border': 'rgba(167, 243, 208, 0.28)',
        '--svg-line': '#34D399',
        '--svg-line-muted': '#86EFAC',
        '--svg-text': '#ECFDF5',
        '--svg-halo': 'rgba(13, 24, 21, 0.85)',
        '--svg-fill': 'rgba(52, 211, 153, 0.18)',
        '--svg-accent': '#6EE7B7',
      },
      scene3d: { bg: 0x0d1815, gridMain: 0x264d3f, gridSub: 0x163027 },
      sheet: { bg: '#10211c', grid: 'rgba(52, 211, 153, 0.14)', ink: '#ecfdf5' },
    },
    {
      id: 'sepia_pergamino',
      name: 'Sepia Pergamino',
      group: 'Clásicos y Estudio',
      isDark: false,
      swatches: ['#EDE4D3', '#FBF7EE', '#A83608'],
      vars: {
        '--geo-bg': '#EDE4D3',
        '--geo-bg-ambient': 'radial-gradient(640px 420px at 15% 10%, rgba(168, 54, 8, 0.08), transparent 72%), radial-gradient(560px 380px at 85% 20%, rgba(161, 120, 80, 0.12), transparent 72%)',
        '--geo-glass-bg': 'rgba(251, 247, 238, 0.66)',
        '--geo-glass-bg-elevated': 'rgba(255, 252, 245, 0.82)',
        '--geo-glass-bg-subtle': 'rgba(237, 228, 211, 0.58)',
        '--geo-glass-border': 'rgba(44, 34, 30, 0.11)',
        '--geo-glass-border-strong': 'rgba(44, 34, 30, 0.20)',
        '--geo-glass-specular': 'inset 0 1px 0 rgba(255, 255, 255, 0.80)',
        '--geo-glass-shadow': '0 12px 30px -14px rgba(44, 34, 30, 0.14)',
        '--geo-text': '#2C221E',
        '--geo-text-muted': 'rgba(44, 34, 30, 0.68)',
        '--geo-accent': '#A83608',
        '--geo-accent-soft': 'rgba(168, 54, 8, 0.12)',
        '--geo-accent-border': 'rgba(168, 54, 8, 0.36)',
        '--geo-accent-contrast': '#FFFFFF',
        '--hud-bg': 'rgba(251, 247, 238, 0.78)',
        '--hud-border': 'rgba(44, 34, 30, 0.14)',
        '--hud-shadow': '0 8px 24px -6px rgba(44, 34, 30, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.78)',
        '--hud-color': '#2C221E',
        '--svg-bg': 'rgba(194, 65, 12, 0.05)',
        '--svg-border': 'rgba(44, 34, 30, 0.24)',
        '--svg-line': '#C2410C',
        '--svg-line-muted': '#78665E',
        '--svg-text': '#2C221E',
        '--svg-halo': 'rgba(237, 228, 211, 0.88)',
        '--svg-fill': 'rgba(194, 65, 12, 0.14)',
        '--svg-accent': '#9A3412',
      },
      scene3d: { bg: 0xede4d3, gridMain: 0xa8957e, gridSub: 0xd8cab4 },
      sheet: { bg: '#fbf7ee', grid: 'rgba(120, 102, 94, 0.18)', ink: '#2c221e' },
    },

    // ==================== ARTÍSTICOS Y MEZCLAS (7) ====================
    {
      id: 'tokio_neon',
      name: 'Tokio Neón',
      group: 'Artísticos y Mezclas',
      isDark: true,
      swatches: ['#0E0B1A', '#1B1530', '#22D3EE'],
      vars: {
        '--geo-bg': '#0E0B1A',
        '--geo-bg-ambient': 'radial-gradient(660px 440px at 14% 8%, rgba(168, 85, 247, 0.13), transparent 72%), radial-gradient(600px 420px at 86% 20%, rgba(34, 211, 238, 0.10), transparent 74%)',
        '--geo-glass-bg': 'rgba(24, 18, 44, 0.58)',
        '--geo-glass-bg-elevated': 'rgba(34, 26, 62, 0.74)',
        '--geo-glass-bg-subtle': 'rgba(24, 18, 44, 0.42)',
        '--geo-glass-border': 'rgba(192, 132, 252, 0.18)',
        '--geo-glass-border-strong': 'rgba(34, 211, 238, 0.34)',
        '--geo-glass-specular': 'inset 0 1px 0 rgba(233, 213, 255, 0.15)',
        '--geo-glass-shadow': '0 16px 40px -14px rgba(5, 2, 14, 0.68)',
        '--geo-text': '#F5F3FF',
        '--geo-text-muted': 'rgba(221, 214, 254, 0.72)',
        '--geo-accent': '#22D3EE',
        '--geo-accent-soft': 'rgba(34, 211, 238, 0.16)',
        '--geo-accent-border': 'rgba(34, 211, 238, 0.44)',
        '--geo-accent-contrast': '#082F49',
        '--hud-bg': 'rgba(24, 18, 44, 0.74)',
        '--hud-border': 'rgba(192, 132, 252, 0.24)',
        '--hud-shadow': '0 10px 26px -6px rgba(5, 2, 14, 0.54), inset 0 1px 0 rgba(233, 213, 255, 0.12)',
        '--hud-color': '#F5F3FF',
        '--svg-bg': 'rgba(34, 211, 238, 0.08)',
        '--svg-border': 'rgba(192, 132, 252, 0.32)',
        '--svg-line': '#22D3EE',
        '--svg-line-muted': '#A78BFA',
        '--svg-text': '#F5F3FF',
        '--svg-halo': 'rgba(14, 11, 26, 0.86)',
        '--svg-fill': 'rgba(34, 211, 238, 0.18)',
        '--svg-accent': '#C084FC',
      },
      scene3d: { bg: 0x0e0b1a, gridMain: 0x4c3a75, gridSub: 0x2b2048 },
      sheet: { bg: '#151026', grid: 'rgba(167, 139, 250, 0.16)', ink: '#f5f3ff' },
    },
    {
      id: 'atardecer_kyoto',
      name: 'Atardecer Kyoto',
      group: 'Artísticos y Mezclas',
      isDark: true,
      swatches: ['#1A1018', '#2B1A24', '#FB923C'],
      vars: {
        '--geo-bg': '#1A1018',
        '--geo-bg-ambient': 'radial-gradient(660px 440px at 16% 8%, rgba(251, 146, 60, 0.12), transparent 72%), radial-gradient(580px 400px at 85% 22%, rgba(244, 63, 94, 0.08), transparent 74%)',
        '--geo-glass-bg': 'rgba(40, 23, 34, 0.58)',
        '--geo-glass-bg-elevated': 'rgba(54, 31, 46, 0.74)',
        '--geo-glass-bg-subtle': 'rgba(40, 23, 34, 0.42)',
        '--geo-glass-border': 'rgba(253, 186, 116, 0.16)',
        '--geo-glass-border-strong': 'rgba(251, 146, 60, 0.30)',
        '--geo-glass-specular': 'inset 0 1px 0 rgba(255, 237, 213, 0.14)',
        '--geo-glass-shadow': '0 16px 38px -14px rgba(12, 5, 10, 0.64)',
        '--geo-text': '#FFF7ED',
        '--geo-text-muted': 'rgba(254, 215, 170, 0.72)',
        '--geo-accent': '#FB923C',
        '--geo-accent-soft': 'rgba(251, 146, 60, 0.16)',
        '--geo-accent-border': 'rgba(251, 146, 60, 0.44)',
        '--geo-accent-contrast': '#431407',
        '--hud-bg': 'rgba(40, 23, 34, 0.74)',
        '--hud-border': 'rgba(253, 186, 116, 0.22)',
        '--hud-shadow': '0 10px 26px -6px rgba(12, 5, 10, 0.50), inset 0 1px 0 rgba(255, 237, 213, 0.12)',
        '--hud-color': '#FFF7ED',
        '--svg-bg': 'rgba(251, 146, 60, 0.08)',
        '--svg-border': 'rgba(253, 186, 116, 0.30)',
        '--svg-line': '#FB923C',
        '--svg-line-muted': '#FDA4AF',
        '--svg-text': '#FFF7ED',
        '--svg-halo': 'rgba(26, 16, 24, 0.85)',
        '--svg-fill': 'rgba(251, 146, 60, 0.18)',
        '--svg-accent': '#FDBA74',
      },
      scene3d: { bg: 0x1a1018, gridMain: 0x63394e, gridSub: 0x3b202e },
      sheet: { bg: '#241620', grid: 'rgba(251, 146, 60, 0.15)', ink: '#fff7ed' },
    },
    {
      id: 'tinta_carmesi',
      name: 'Tinta & Carmesí',
      group: 'Artísticos y Mezclas',
      isDark: true,
      swatches: ['#0A0A0C', '#18181D', '#F43F5E'],
      vars: {
        '--geo-bg': '#0A0A0C',
        '--geo-bg-ambient': 'radial-gradient(640px 420px at 18% 8%, rgba(244, 63, 94, 0.10), transparent 72%), radial-gradient(540px 380px at 84% 24%, rgba(159, 18, 57, 0.08), transparent 74%)',
        '--geo-glass-bg': 'rgba(20, 20, 25, 0.64)',
        '--geo-glass-bg-elevated': 'rgba(30, 30, 38, 0.78)',
        '--geo-glass-bg-subtle': 'rgba(20, 20, 25, 0.46)',
        '--geo-glass-border': 'rgba(255, 255, 255, 0.12)',
        '--geo-glass-border-strong': 'rgba(244, 63, 94, 0.36)',
        '--geo-glass-specular': 'inset 0 1px 0 rgba(255, 255, 255, 0.12)',
        '--geo-glass-shadow': '0 16px 38px -14px rgba(0, 0, 0, 0.72)',
        '--geo-text': '#FAFAFA',
        '--geo-text-muted': 'rgba(228, 228, 231, 0.68)',
        '--geo-accent': '#F43F5E',
        '--geo-accent-soft': 'rgba(244, 63, 94, 0.16)',
        '--geo-accent-border': 'rgba(244, 63, 94, 0.45)',
        '--geo-accent-contrast': '#0F172A',
        '--hud-bg': 'rgba(20, 20, 25, 0.78)',
        '--hud-border': 'rgba(255, 255, 255, 0.16)',
        '--hud-shadow': '0 10px 26px -6px rgba(0, 0, 0, 0.56), inset 0 1px 0 rgba(255, 255, 255, 0.10)',
        '--hud-color': '#FAFAFA',
        '--svg-bg': 'rgba(225, 29, 72, 0.07)',
        '--svg-border': 'rgba(228, 228, 231, 0.24)',
        '--svg-line': '#FB7185',
        '--svg-line-muted': '#A1A1AA',
        '--svg-text': '#FAFAFA',
        '--svg-halo': 'rgba(10, 10, 12, 0.88)',
        '--svg-fill': 'rgba(225, 29, 72, 0.18)',
        '--svg-accent': '#F43F5E',
      },
      scene3d: { bg: 0x0a0a0c, gridMain: 0x47242c, gridSub: 0x26181c },
      sheet: { bg: '#131317', grid: 'rgba(225, 29, 72, 0.13)', ink: '#fafafa' },
    },
    {
      id: 'amatista_oro',
      name: 'Amatista & Oro',
      group: 'Artísticos y Mezclas',
      isDark: true,
      swatches: ['#130F1D', '#221B33', '#EAB308'],
      vars: {
        '--geo-bg': '#130F1D',
        '--geo-bg-ambient': 'radial-gradient(660px 440px at 16% 8%, rgba(234, 179, 8, 0.10), transparent 72%), radial-gradient(580px 400px at 84% 22%, rgba(147, 51, 234, 0.10), transparent 74%)',
        '--geo-glass-bg': 'rgba(30, 24, 46, 0.60)',
        '--geo-glass-bg-elevated': 'rgba(42, 33, 64, 0.76)',
        '--geo-glass-bg-subtle': 'rgba(30, 24, 46, 0.44)',
        '--geo-glass-border': 'rgba(234, 179, 8, 0.16)',
        '--geo-glass-border-strong': 'rgba(234, 179, 8, 0.34)',
        '--geo-glass-specular': 'inset 0 1px 0 rgba(254, 240, 138, 0.14)',
        '--geo-glass-shadow': '0 16px 38px -14px rgba(6, 4, 12, 0.66)',
        '--geo-text': '#FAF5FF',
        '--geo-text-muted': 'rgba(233, 213, 255, 0.72)',
        '--geo-accent': '#EAB308',
        '--geo-accent-soft': 'rgba(234, 179, 8, 0.16)',
        '--geo-accent-border': 'rgba(234, 179, 8, 0.44)',
        '--geo-accent-contrast': '#422006',
        '--hud-bg': 'rgba(30, 24, 46, 0.76)',
        '--hud-border': 'rgba(234, 179, 8, 0.22)',
        '--hud-shadow': '0 10px 26px -6px rgba(6, 4, 12, 0.52), inset 0 1px 0 rgba(254, 240, 138, 0.12)',
        '--hud-color': '#FAF5FF',
        '--svg-bg': 'rgba(234, 179, 8, 0.07)',
        '--svg-border': 'rgba(233, 213, 255, 0.28)',
        '--svg-line': '#FACC15',
        '--svg-line-muted': '#C4B5FD',
        '--svg-text': '#FAF5FF',
        '--svg-halo': 'rgba(19, 15, 29, 0.86)',
        '--svg-fill': 'rgba(234, 179, 8, 0.18)',
        '--svg-accent': '#FDE047',
      },
      scene3d: { bg: 0x130f1d, gridMain: 0x4e3c6b, gridSub: 0x2d2240 },
      sheet: { bg: '#1b1529', grid: 'rgba(234, 179, 8, 0.14)', ink: '#faf5ff' },
    },
    {
      id: 'abismo_marino',
      name: 'Abismo Marino',
      group: 'Artísticos y Mezclas',
      isDark: true,
      swatches: ['#06131F', '#0C2438', '#2DD4BF'],
      vars: {
        '--geo-bg': '#06131F',
        '--geo-bg-ambient': 'radial-gradient(660px 440px at 16% 8%, rgba(45, 212, 191, 0.11), transparent 72%), radial-gradient(580px 400px at 85% 22%, rgba(14, 165, 233, 0.09), transparent 74%)',
        '--geo-glass-bg': 'rgba(10, 30, 48, 0.60)',
        '--geo-glass-bg-elevated': 'rgba(14, 42, 66, 0.76)',
        '--geo-glass-bg-subtle': 'rgba(10, 30, 48, 0.44)',
        '--geo-glass-border': 'rgba(153, 246, 228, 0.14)',
        '--geo-glass-border-strong': 'rgba(45, 212, 191, 0.32)',
        '--geo-glass-specular': 'inset 0 1px 0 rgba(204, 251, 241, 0.14)',
        '--geo-glass-shadow': '0 16px 38px -14px rgba(2, 8, 16, 0.68)',
        '--geo-text': '#F0FDFA',
        '--geo-text-muted': 'rgba(204, 251, 241, 0.72)',
        '--geo-accent': '#2DD4BF',
        '--geo-accent-soft': 'rgba(45, 212, 191, 0.16)',
        '--geo-accent-border': 'rgba(45, 212, 191, 0.42)',
        '--geo-accent-contrast': '#042F2E',
        '--hud-bg': 'rgba(10, 30, 48, 0.74)',
        '--hud-border': 'rgba(153, 246, 228, 0.20)',
        '--hud-shadow': '0 10px 26px -6px rgba(2, 8, 16, 0.52), inset 0 1px 0 rgba(204, 251, 241, 0.12)',
        '--hud-color': '#F0FDFA',
        '--svg-bg': 'rgba(45, 212, 191, 0.08)',
        '--svg-border': 'rgba(153, 246, 228, 0.28)',
        '--svg-line': '#2DD4BF',
        '--svg-line-muted': '#7DD3FC',
        '--svg-text': '#F0FDFA',
        '--svg-halo': 'rgba(6, 19, 31, 0.86)',
        '--svg-fill': 'rgba(45, 212, 191, 0.18)',
        '--svg-accent': '#5EEAD4',
      },
      scene3d: { bg: 0x06131f, gridMain: 0x1c4b63, gridSub: 0x0f2d3e },
      sheet: { bg: '#0a1e30', grid: 'rgba(45, 212, 191, 0.14)', ink: '#f0fdfa' },
    },
    {
      id: 'sakura_niebla',
      name: 'Sakura Niebla',
      group: 'Artísticos y Mezclas',
      isDark: false,
      swatches: ['#FAF5F7', '#FFFFFF', '#C41E68'],
      vars: {
        '--geo-bg': '#FAF5F7',
        '--geo-bg-ambient': 'radial-gradient(640px 420px at 14% 10%, rgba(196, 30, 104, 0.08), transparent 72%), radial-gradient(560px 380px at 86% 20%, rgba(167, 139, 250, 0.10), transparent 72%)',
        '--geo-glass-bg': 'rgba(255, 255, 255, 0.68)',
        '--geo-glass-bg-elevated': 'rgba(255, 255, 255, 0.84)',
        '--geo-glass-bg-subtle': 'rgba(250, 245, 247, 0.62)',
        '--geo-glass-border': 'rgba(74, 29, 55, 0.10)',
        '--geo-glass-border-strong': 'rgba(196, 30, 104, 0.28)',
        '--geo-glass-specular': 'inset 0 1px 0 rgba(255, 255, 255, 0.90)',
        '--geo-glass-shadow': '0 12px 30px -14px rgba(74, 29, 55, 0.12)',
        '--geo-text': '#3B1D2E',
        '--geo-text-muted': 'rgba(59, 29, 46, 0.66)',
        '--geo-accent': '#C41E68',
        '--geo-accent-soft': 'rgba(196, 30, 104, 0.11)',
        '--geo-accent-border': 'rgba(196, 30, 104, 0.34)',
        '--geo-accent-contrast': '#FFFFFF',
        '--hud-bg': 'rgba(255, 255, 255, 0.80)',
        '--hud-border': 'rgba(74, 29, 55, 0.12)',
        '--hud-shadow': '0 8px 24px -6px rgba(74, 29, 55, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.86)',
        '--hud-color': '#3B1D2E',
        '--svg-bg': 'rgba(219, 39, 119, 0.05)',
        '--svg-border': 'rgba(74, 29, 55, 0.20)',
        '--svg-line': '#DB2777',
        '--svg-line-muted': '#8B6B7D',
        '--svg-text': '#3B1D2E',
        '--svg-halo': 'rgba(250, 245, 247, 0.88)',
        '--svg-fill': 'rgba(219, 39, 119, 0.14)',
        '--svg-accent': '#BE185D',
      },
      scene3d: { bg: 0xfaf5f7, gridMain: 0xb896a6, gridSub: 0xe6d6de },
      sheet: { bg: '#ffffff', grid: 'rgba(219, 39, 119, 0.12)', ink: '#3b1d2e' },
    },
    {
      id: 'matcha_crema',
      name: 'Matcha & Crema',
      group: 'Artísticos y Mezclas',
      isDark: false,
      swatches: ['#F2F5EE', '#FCFDF9', '#4D7C0F'],
      vars: {
        '--geo-bg': '#F2F5EE',
        '--geo-bg-ambient': 'radial-gradient(640px 420px at 14% 10%, rgba(77, 124, 15, 0.08), transparent 72%), radial-gradient(560px 380px at 86% 20%, rgba(132, 204, 22, 0.08), transparent 72%)',
        '--geo-glass-bg': 'rgba(252, 253, 249, 0.68)',
        '--geo-glass-bg-elevated': 'rgba(255, 255, 255, 0.84)',
        '--geo-glass-bg-subtle': 'rgba(242, 245, 238, 0.62)',
        '--geo-glass-border': 'rgba(36, 51, 24, 0.10)',
        '--geo-glass-border-strong': 'rgba(77, 124, 15, 0.28)',
        '--geo-glass-specular': 'inset 0 1px 0 rgba(255, 255, 255, 0.88)',
        '--geo-glass-shadow': '0 12px 30px -14px rgba(36, 51, 24, 0.12)',
        '--geo-text': '#243318',
        '--geo-text-muted': 'rgba(36, 51, 24, 0.72)',
        '--geo-accent': '#46730D',
        '--geo-accent-soft': 'rgba(70, 115, 13, 0.12)',
        '--geo-accent-border': 'rgba(70, 115, 13, 0.34)',
        '--geo-accent-contrast': '#FFFFFF',
        '--hud-bg': 'rgba(252, 253, 249, 0.80)',
        '--hud-border': 'rgba(36, 51, 24, 0.12)',
        '--hud-shadow': '0 8px 24px -6px rgba(36, 51, 24, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.84)',
        '--hud-color': '#243318',
        '--svg-bg': 'rgba(77, 124, 15, 0.05)',
        '--svg-border': 'rgba(36, 51, 24, 0.22)',
        '--svg-line': '#4D7C0F',
        '--svg-line-muted': '#6B7C5C',
        '--svg-text': '#243318',
        '--svg-halo': 'rgba(242, 245, 238, 0.88)',
        '--svg-fill': 'rgba(77, 124, 15, 0.14)',
        '--svg-accent': '#3F6212',
      },
      scene3d: { bg: 0xf2f5ee, gridMain: 0x8ea17d, gridSub: 0xd2ddc7 },
      sheet: { bg: '#fcfdf9', grid: 'rgba(77, 124, 15, 0.15)', ink: '#243318' },
    },
  ];

  function getFixedThemes() {
    return THEMES.filter((t) => t.id !== 'default');
  }

  function hexToRgb(hex) {
    const clean = String(hex || '').replace('#', '').trim();
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return { r: 56, g: 189, b: 248 };
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16),
    };
  }

  function hexToRgba(hex, alpha) {
    const { r, g, b } = hexToRgb(hex);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function getRelativeLuminance(rgb) {
    const toLin = (v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * toLin(rgb.r) + 0.7152 * toLin(rgb.g) + 0.0722 * toLin(rgb.b);
  }

  function getContrastRatioRgb(rgbA, rgbB) {
    const l1 = getRelativeLuminance(rgbA);
    const l2 = getRelativeLuminance(rgbB);
    const hi = Math.max(l1, l2);
    const lo = Math.min(l1, l2);
    return (hi + 0.05) / (lo + 0.05);
  }

  function compositeCssOverHex(cssColor, baseHex) {
    const base = hexToRgb(baseHex);
    const s = String(cssColor || '').trim();
    if (s.startsWith('#')) return hexToRgb(s);
    const m = s.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i);
    if (!m) return base;
    const r = Number(m[1]), g = Number(m[2]), b = Number(m[3]);
    const a = m[4] !== undefined ? Math.max(0, Math.min(1, Number(m[4]))) : 1;
    return {
      r: Math.round(r * a + base.r * (1 - a)),
      g: Math.round(g * a + base.g * (1 - a)),
      b: Math.round(b * a + base.b * (1 - a)),
    };
  }

  function rgbToHsl({ r, g, b }) {
    const rn = r / 255, gn = g / 255, bn = b / 255;
    const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
    let h = 0, s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
      else if (max === gn) h = (bn - rn) / d + 2;
      else h = (rn - gn) / d + 4;
      h /= 6;
    }
    return { h, s, l };
  }

  function hslToHex(h, s, l) {
    const hue2rgb = (p, q, t) => {
      let tt = t;
      if (tt < 0) tt += 1;
      if (tt > 1) tt -= 1;
      if (tt < 1 / 6) return p + (q - p) * 6 * tt;
      if (tt < 1 / 2) return q;
      if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
      return p;
    };
    let r, g, b;
    if (s === 0) {
      r = g = b = l;
    } else {
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      r = hue2rgb(p, q, h + 1 / 3);
      g = hue2rgb(p, q, h);
      b = hue2rgb(p, q, h - 1 / 3);
    }
    const toHex = (x) => Math.max(0, Math.min(255, Math.round(x * 255))).toString(16).padStart(2, '0').toUpperCase();
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  }

  function ensureContrast(accentHex, bgHex, minRatio = 4.5, extraBgRgb = null) {
    const bgRgb = hexToRgb(bgHex);
    const secondRgb = extraBgRgb || bgRgb;
    const accRgb = hexToRgb(accentHex);
    const curBtnRgb = hexToRgb(getAccentContrast(accentHex));
    const curMin = Math.min(
      getContrastRatioRgb(accRgb, bgRgb),
      getContrastRatioRgb(accRgb, secondRgb),
      getContrastRatioRgb(curBtnRgb, accRgb)
    );
    if (curMin >= minRatio) return accentHex;

    const { h, s, l } = rgbToHsl(accRgb);
    const avgBgLum = (getRelativeLuminance(bgRgb) + getRelativeLuminance(secondRgb)) * 0.5;
    const goLighter = avgBgLum < 0.5;
    let lo = goLighter ? l : 0;
    let hi = goLighter ? 0.98 : l;
    let bestHex = hslToHex(h, s, goLighter ? 0.96 : 0.06);

    for (let i = 0; i < 22; i++) {
      const mid = (lo + hi) * 0.5;
      const candHex = hslToHex(h, s, mid);
      const candRgb = hexToRgb(candHex);
      const btnRgb = hexToRgb(getAccentContrast(candHex));
      const ratio = Math.min(
        getContrastRatioRgb(candRgb, bgRgb),
        getContrastRatioRgb(candRgb, secondRgb),
        getContrastRatioRgb(btnRgb, candRgb)
      );
      if (ratio >= minRatio) {
        bestHex = candHex;
        if (goLighter) hi = mid;
        else lo = mid;
      } else {
        if (goLighter) lo = mid;
        else hi = mid;
      }
    }
    return bestHex;
  }

  function getAccentContrast(hex) {
    const lum = getRelativeLuminance(hexToRgb(hex));
    return lum > 0.194 ? '#0f172a' : '#ffffff';
  }

  function validateCustomConfig(raw) {
    const fixed = getFixedThemes();
    const byId = (id) => fixed.find((t) => t.id === id);
    const cfg = raw && typeof raw === 'object' ? raw : {};

    const bgTheme = byId(cfg.bgId) || byId(DEFAULT_CUSTOM_CONFIG.bgId) || fixed[0];
    let glassTheme = byId(cfg.glassId);
    if (!glassTheme || glassTheme.isDark !== bgTheme.isDark) {
      glassTheme = byId(bgTheme.id) || fixed.find((t) => t.isDark === bgTheme.isDark) || bgTheme;
    }
    const accentTheme = byId(cfg.accentId) || byId(DEFAULT_CUSTOM_CONFIG.accentId) || fixed[0];

    return {
      bgId: bgTheme.id,
      glassId: glassTheme.id,
      accentId: accentTheme.id,
    };
  }

  function readSavedCustomConfig() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const raw = window.localStorage.getItem(CUSTOM_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          return validateCustomConfig(parsed);
        }
      }
    } catch {
      // Fallback seguro si localStorage o JSON están corruptos
    }
    return validateCustomConfig(DEFAULT_CUSTOM_CONFIG);
  }

  function persistCustomConfig(cfg) {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(cfg));
      }
    } catch {
      // Ignorar errores de cuota o modo privado
    }
  }

  function buildCustomTheme(cfg = customConfig) {
    const valid = validateCustomConfig(cfg);
    const fixed = getFixedThemes();
    const bgTheme = fixed.find((t) => t.id === valid.bgId) || fixed[0];
    const glassTheme = fixed.find((t) => t.id === valid.glassId) || bgTheme;
    const accentTheme = fixed.find((t) => t.id === valid.accentId) || fixed[0];

    const rawAccentHex = accentTheme.vars['--geo-accent'];
    const bgHex = bgTheme.vars['--geo-bg'];
    const glassCompositeRgb = compositeCssOverHex(glassTheme.vars['--geo-glass-bg'], bgHex);
    const accentHex = ensureContrast(rawAccentHex, bgHex, 4.52, glassCompositeRgb);
    const accentContrast = getAccentContrast(accentHex);
    const accentSoft = hexToRgba(accentHex, bgTheme.isDark ? 0.16 : 0.12);
    const accentBorder = hexToRgba(accentHex, bgTheme.isDark ? 0.42 : 0.36);

    return {
      id: 'custom',
      name: 'Personalizado',
      group: 'Tu Creación (Tema 14)',
      isDark: Boolean(bgTheme.isDark),
      swatches: [bgTheme.swatches[0], glassTheme.swatches[1], accentHex],
      customConfig: valid,
      vars: {
        '--geo-bg': bgTheme.vars['--geo-bg'],
        '--geo-bg-ambient': bgTheme.vars['--geo-bg-ambient'],
        '--geo-glass-bg': glassTheme.vars['--geo-glass-bg'],
        '--geo-glass-bg-elevated': glassTheme.vars['--geo-glass-bg-elevated'],
        '--geo-glass-bg-subtle': glassTheme.vars['--geo-glass-bg-subtle'],
        '--geo-glass-border': glassTheme.vars['--geo-glass-border'],
        '--geo-glass-border-strong': glassTheme.vars['--geo-glass-border-strong'],
        '--geo-glass-specular': glassTheme.vars['--geo-glass-specular'],
        '--geo-glass-shadow': glassTheme.vars['--geo-glass-shadow'],
        '--geo-text': bgTheme.vars['--geo-text'],
        '--geo-text-muted': bgTheme.vars['--geo-text-muted'],
        '--geo-accent': accentHex,
        '--geo-accent-soft': accentSoft,
        '--geo-accent-border': accentBorder,
        '--geo-accent-contrast': accentContrast,
        '--hud-bg': glassTheme.vars['--hud-bg'],
        '--hud-border': glassTheme.vars['--hud-border'],
        '--hud-shadow': glassTheme.vars['--hud-shadow'],
        '--hud-color': bgTheme.vars['--geo-text'],
        '--svg-bg': accentSoft,
        '--svg-border': bgTheme.vars['--svg-border'],
        '--svg-line': accentHex,
        '--svg-line-muted': bgTheme.vars['--svg-line-muted'],
        '--svg-text': bgTheme.vars['--svg-text'],
        '--svg-halo': bgTheme.vars['--svg-halo'],
        '--svg-fill': accentSoft,
        '--svg-accent': accentHex,
      },
      scene3d: {
        bg: bgTheme.scene3d.bg,
        gridMain: accentTheme.scene3d.gridMain,
        gridSub: bgTheme.scene3d.gridSub,
      },
      sheet: {
        bg: bgTheme.sheet.bg,
        grid: bgTheme.sheet.grid,
        ink: bgTheme.sheet.ink,
      },
    };
  }

  function syncCustomStyleTag(customTheme) {
    let styleEl = document.getElementById(CUSTOM_STYLE_ID);
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = CUSTOM_STYLE_ID;
      document.head?.appendChild(styleEl);
    }
    const entries = Object.entries(customTheme.vars)
      .map(([k, v]) => `  ${k}: ${v};`)
      .join('\n');
    styleEl.textContent = `html[data-theme="custom"] {\n${entries}\n}`;
  }

  function getThemeById(id) {
    const clean = String(id || '').trim();
    if (clean === 'custom') return buildCustomTheme(customConfig);
    return THEMES.find((t) => t.id === clean) || THEMES[0];
  }

  function readSavedThemeId() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw === 'custom') return 'custom';
        if (raw && THEMES.some((t) => t.id === raw)) return raw;
      }
    } catch {
      // Fallback seguro si localStorage está bloqueado
    }
    return 'default';
  }

  function persistThemeId(id) {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(STORAGE_KEY, id);
      }
    } catch {
      // Ignorar errores de cuota o modo privado
    }
  }

  function buildThemeCss() {
    const varBlocks = THEMES.filter((t) => t.id !== 'default')
      .map((t) => {
        const entries = Object.entries(t.vars)
          .map(([k, v]) => `  ${k}: ${v};`)
          .join('\n');
        return `html[data-theme="${t.id}"] {\n${entries}\n}`;
      })
      .join('\n\n');

    return `
      ${varBlocks}

      /* Reglas globales encapsuladas: NO alteran el tema Predeterminado ("default") */
      html[data-theme]:not([data-theme="default"]) body,
      html[data-theme]:not([data-theme="default"]) #pane-notebook,
      html[data-theme]:not([data-theme="default"]) #pane-notebook > div,
      html[data-theme]:not([data-theme="default"]) #view-exercises {
        background-color: var(--geo-bg) !important;
        background-image: var(--geo-bg-ambient) !important;
        color: var(--geo-text) !important;
      }

      /* Header y Navegación superior */
      html[data-theme]:not([data-theme="default"]) body > header {
        background: var(--geo-glass-bg) !important;
        backdrop-filter: blur(18px) saturate(145%);
        -webkit-backdrop-filter: blur(18px) saturate(145%);
        border-color: var(--geo-glass-border) !important;
        box-shadow: var(--geo-glass-specular);
        color: var(--geo-text) !important;
      }

      html[data-theme]:not([data-theme="default"]) #btn-brand-home > div:first-child {
        background: var(--geo-accent) !important;
        color: var(--geo-accent-contrast) !important;
        box-shadow: var(--geo-glass-specular);
      }

      html[data-theme]:not([data-theme="default"]) #btn-brand-home > div:first-child svg {
        color: var(--geo-accent-contrast) !important;
      }

      html[data-theme]:not([data-theme="default"]) body > header nav {
        background: var(--geo-glass-bg-subtle) !important;
        border-color: var(--geo-glass-border) !important;
      }

      html[data-theme]:not([data-theme="default"]) #nav-indicator {
        background: var(--geo-glass-bg-elevated) !important;
        border: 1px solid var(--geo-glass-border) !important;
        box-shadow: var(--geo-glass-specular) !important;
      }

      html[data-theme]:not([data-theme="default"]) .nav-tab-btn {
        color: var(--geo-text-muted) !important;
      }

      html[data-theme]:not([data-theme="default"]) .nav-tab-btn.text-sky-600 {
        color: var(--geo-accent) !important;
      }

      html[data-theme]:not([data-theme="default"]) #btn-fullscreen-web,
      html[data-theme]:not([data-theme="default"]) #btn-toggle-theme {
        color: var(--geo-text) !important;
      }

      html[data-theme]:not([data-theme="default"]) #btn-fullscreen-web:hover,
      html[data-theme]:not([data-theme="default"]) #btn-toggle-theme:hover {
        background: var(--geo-accent-soft) !important;
        color: var(--geo-accent) !important;
      }

      /* Pantalla de Inicio (#geo-home-root) */
      html[data-theme]:not([data-theme="default"]) #geo-home-root {
        --gh-bg: var(--geo-bg);
        --gh-bg-2: var(--geo-bg);
        --gh-glass: var(--geo-glass-bg);
        --gh-glass-strong: var(--geo-glass-bg-elevated);
        --gh-glass-hover: var(--geo-glass-bg-elevated);
        --gh-chip-bg: var(--geo-glass-bg-subtle);
        --gh-chip-hover: var(--geo-accent-soft);
        --gh-border: var(--geo-glass-border);
        --gh-grid-dot: var(--geo-glass-border-strong);
        --gh-specular: var(--geo-glass-specular);
        --gh-shadow: var(--geo-glass-shadow);
        --gh-text: var(--geo-text);
        --gh-text-muted: var(--geo-text-muted);
        --gh-text-soft: var(--geo-text-muted);
        --gh-accent-cyan: var(--geo-accent);
        --gh-accent-blue: var(--geo-accent);
        --gh-accent-violet: var(--geo-accent);
        --gh-spotlight: var(--geo-accent-soft);
        background: var(--geo-bg) !important;
        background-image: var(--geo-bg-ambient) !important;
        color: var(--geo-text) !important;
      }

      html[data-theme]:not([data-theme="default"]) #geo-home-root .gh-tile,
      html[data-theme]:not([data-theme="default"]) #geo-home-root .gh-hero,
      html[data-theme]:not([data-theme="default"]) #geo-home-root .gh-guide-card {
        background: var(--geo-glass-bg) !important;
        backdrop-filter: blur(18px) saturate(145%) !important;
        -webkit-backdrop-filter: blur(18px) saturate(145%) !important;
        border: 1px solid var(--geo-glass-border) !important;
        box-shadow: var(--geo-glass-specular), var(--geo-glass-shadow) !important;
      }

      html[data-theme]:not([data-theme="default"]) #geo-home-root .gh-terminal-badge {
        color: var(--geo-accent) !important;
        background: var(--geo-accent-soft) !important;
        border-color: var(--geo-accent-border) !important;
      }

      html[data-theme]:not([data-theme="default"]) #geo-home-root .gh-gradient-text {
        background: linear-gradient(120deg, var(--geo-accent) 0%, var(--geo-text) 100%) !important;
        -webkit-background-clip: text !important;
        background-clip: text !important;
        color: transparent !important;
      }

      html[data-theme]:not([data-theme="default"]) #geo-home-root .gh-btn-primary {
        background: var(--geo-accent) !important;
        color: var(--geo-accent-contrast) !important;
        border-color: var(--geo-accent-border) !important;
        box-shadow: var(--geo-glass-specular), var(--geo-glass-shadow) !important;
      }

      html[data-theme]:not([data-theme="default"]) #geo-home-root .gh-btn-secondary {
        background: var(--geo-glass-bg-subtle) !important;
        color: var(--geo-text) !important;
        border-color: var(--geo-glass-border) !important;
      }

      html[data-theme]:not([data-theme="default"]) #geo-home-root .gh-btn-secondary:hover {
        background: var(--geo-accent-soft) !important;
        border-color: var(--geo-accent-border) !important;
      }

      html[data-theme]:not([data-theme="default"]) #geo-home-root .gh-tab-btn.is-active,
      html[data-theme]:not([data-theme="default"]) #geo-home-root .gh-mod-icon,
      html[data-theme]:not([data-theme="default"]) #geo-home-root .gh-mod-arrow,
      html[data-theme]:not([data-theme="default"]) #geo-home-root .gh-metric-val,
      html[data-theme]:not([data-theme="default"]) #geo-home-root .gh-guide-badge {
        color: var(--geo-accent) !important;
      }

      html[data-theme]:not([data-theme="default"]) #geo-home-root .gh-mod-icon,
      html[data-theme]:not([data-theme="default"]) #geo-home-root .gh-guide-badge {
        background: var(--geo-accent-soft) !important;
        border-color: var(--geo-accent-border) !important;
      }

      /* Fórmulas (#view-formulas) */
      html[data-theme]:not([data-theme="default"]) #view-formulas {
        background-color: var(--geo-bg) !important;
        background-image: var(--geo-bg-ambient) !important;
        color: var(--geo-text) !important;
      }

      html[data-theme]:not([data-theme="default"]) .fg-glass,
      html[data-theme]:not([data-theme="default"]) .fg-folder-card,
      html[data-theme]:not([data-theme="default"]) .fg-folder-tab,
      html[data-theme]:not([data-theme="default"]) .fg-tex-box,
      html[data-theme]:not([data-theme="default"]) #view-formulas #fv2-toolbar [role="group"],
      html[data-theme]:not([data-theme="default"]) #view-formulas #fv2-search-input,
      html[data-theme]:not([data-theme="default"]) #ex-simulacro-panel .fg-glass {
        background: var(--geo-glass-bg) !important;
        backdrop-filter: blur(18px) saturate(145%);
        -webkit-backdrop-filter: blur(18px) saturate(145%);
        border-color: var(--geo-glass-border) !important;
        box-shadow: var(--geo-glass-specular), var(--geo-glass-shadow) !important;
        color: var(--geo-text) !important;
      }

      html[data-theme]:not([data-theme="default"]) #view-formulas .text-sky-600,
      html[data-theme]:not([data-theme="default"]) #view-formulas .text-sky-500,
      html[data-theme]:not([data-theme="default"]) #view-formulas .text-violet-600,
      html[data-theme]:not([data-theme="default"]) #view-formulas .text-violet-500 {
        color: var(--geo-accent) !important;
      }

      html[data-theme]:not([data-theme="default"]) #view-formulas .bg-sky-500\/15,
      html[data-theme]:not([data-theme="default"]) #view-formulas .bg-violet-500\/15,
      html[data-theme]:not([data-theme="default"]) #view-formulas .fg-pill-active,
      html[data-theme]:not([data-theme="default"]) #view-formulas .fv2-branch-chip-active,
      html[data-theme]:not([data-theme="default"]) #view-formulas .fg-graph-btn {
        background: var(--geo-accent-soft) !important;
        border-color: var(--geo-accent-border) !important;
        color: var(--geo-accent) !important;
      }

      /* Ventanas, barras y píldoras flotantes (Visor 3D, Pizarra/Cuaderno, Fórmulas flotante y Ejercicios en cuaderno) */
      html[data-theme]:not([data-theme="default"]) .glass-pill,
      html[data-theme]:not([data-theme="default"]) .popover-card,
      html[data-theme]:not([data-theme="default"]) .toolbar-glass,
      html[data-theme]:not([data-theme="default"]) .hud-popover,
      html[data-theme]:not([data-theme="default"]) .formula-float-shell,
      html[data-theme]:not([data-theme="default"]) #formula-float-card,
      html[data-theme]:not([data-theme="default"]) #notebook-ex-bar,
      html[data-theme]:not([data-theme="default"]) .nb-ex-shell {
        background: var(--hud-bg) !important;
        backdrop-filter: blur(18px) saturate(145%) !important;
        -webkit-backdrop-filter: blur(18px) saturate(145%) !important;
        border-color: var(--hud-border) !important;
        box-shadow: var(--hud-shadow) !important;
        color: var(--hud-color) !important;
      }

      html[data-theme]:not([data-theme="default"]) .sub-surface {
        background: var(--geo-glass-bg-subtle) !important;
        border-color: var(--geo-glass-border) !important;
      }

      html[data-theme]:not([data-theme="default"]) #viewer-hud-top .text-sky-600,
      html[data-theme]:not([data-theme="default"]) #viewer-hud-top .text-sky-500,
      html[data-theme]:not([data-theme="default"]) #viewer-hud-top .text-sky-400,
      html[data-theme]:not([data-theme="default"]) .hud-popover .text-sky-600,
      html[data-theme]:not([data-theme="default"]) .hud-popover .text-sky-500,
      html[data-theme]:not([data-theme="default"]) .hud-popover .text-sky-400,
      html[data-theme]:not([data-theme="default"]) #info-pill .text-sky-600,
      html[data-theme]:not([data-theme="default"]) #info-pill .text-sky-500,
      html[data-theme]:not([data-theme="default"]) #info-pill .text-sky-400,
      html[data-theme]:not([data-theme="default"]) .glass-pill .text-sky-600,
      html[data-theme]:not([data-theme="default"]) .glass-pill .text-sky-500,
      html[data-theme]:not([data-theme="default"]) .glass-pill .text-sky-400,
      html[data-theme]:not([data-theme="default"]) .toolbar-glass button:not([data-nb-color]):not([data-nb-tool="clear"]).text-sky-500,
      html[data-theme]:not([data-theme="default"]) .toolbar-glass button:not([data-nb-color]):not([data-nb-tool="clear"]) .text-sky-500,
      html[data-theme]:not([data-theme="default"]) .popover-card .text-sky-600,
      html[data-theme]:not([data-theme="default"]) .popover-card .text-sky-500,
      html[data-theme]:not([data-theme="default"]) .popover-card .text-sky-400,
      html[data-theme]:not([data-theme="default"]) #val-stabilizer-label,
      html[data-theme]:not([data-theme="default"]) .animate-spin.text-sky-400,
      html[data-theme]:not([data-theme="default"]) #formula-float-card [data-ffc-cat="1"],
      html[data-theme]:not([data-theme="default"]) #notebook-ex-bar .text-sky-500 {
        color: var(--geo-accent) !important;
      }

      html[data-theme]:not([data-theme="default"]) #split-divider:hover {
        background-color: var(--geo-accent-soft) !important;
      }

      html[data-theme]:not([data-theme="default"]) #popover-metrics button:hover {
        background-color: var(--geo-accent) !important;
        color: var(--geo-accent-contrast) !important;
      }

      html[data-theme]:not([data-theme="default"]) #viewer-hud-top .bg-sky-500,
      html[data-theme]:not([data-theme="default"]) .hud-popover .bg-sky-500,
      html[data-theme]:not([data-theme="default"]) .toolbar-glass button.bg-sky-500:not([data-nb-color]):not([data-nb-tool="clear"]),
      html[data-theme]:not([data-theme="default"]) .popover-card button.bg-sky-500:not([data-nb-color]):not([data-nb-tool="clear"]),
      html[data-theme]:not([data-theme="default"]) #notebook-ex-bar #btn-nb-check-ex {
        background: var(--geo-accent) !important;
        border-color: var(--geo-accent-border) !important;
        color: var(--geo-accent-contrast) !important;
      }

      html[data-theme]:not([data-theme="default"]) .toolbar-glass button.bg-sky-500\/15:not([data-nb-color]):not([data-nb-tool="clear"]),
      html[data-theme]:not([data-theme="default"]) .popover-card button.bg-sky-500\/15:not([data-nb-color]):not([data-nb-tool="clear"]),
      html[data-theme]:not([data-theme="default"]) #viewer-hud-top .bg-sky-500\/15 {
        background: var(--geo-accent-soft) !important;
        border-color: var(--geo-accent-border) !important;
        color: var(--geo-accent) !important;
      }

      html[data-theme]:not([data-theme="default"]) #formula-float-card [data-ffc-header="1"] {
        background: var(--geo-glass-bg-subtle) !important;
        border-color: var(--geo-glass-border) !important;
      }

      /* Menú desplegable Liquid Glass de Temas */
      #${MENU_ID} {
        position: fixed;
        top: 56px;
        right: 12px;
        z-index: 90;
        width: min(370px, calc(100vw - 24px));
        max-height: min(76dvh, 540px);
        overflow-y: auto;
        padding: 12px;
        border-radius: 20px;
        background: var(--geo-glass-bg-elevated, rgba(15, 23, 42, 0.82));
        backdrop-filter: blur(20px) saturate(150%);
        -webkit-backdrop-filter: blur(20px) saturate(150%);
        border: 1px solid var(--geo-glass-border, rgba(255, 255, 255, 0.14));
        box-shadow: var(--geo-glass-specular, inset 0 1px 0 rgba(255, 255, 255, 0.16)), 0 20px 48px -12px rgba(0, 0, 0, 0.48);
        color: var(--geo-text, #f1f5f9);
      }

      html:not(.dark) #${MENU_ID} {
        background: var(--geo-glass-bg-elevated, rgba(255, 255, 255, 0.86));
        border-color: var(--geo-glass-border, rgba(15, 23, 42, 0.12));
        box-shadow: var(--geo-glass-specular, inset 0 1px 0 rgba(255, 255, 255, 0.88)), 0 20px 44px -14px rgba(15, 23, 42, 0.18);
        color: var(--geo-text, #0f172a);
      }

      #${MENU_ID}.hidden {
        display: none;
      }

      #${MENU_ID} .geo-theme-group-title {
        font-size: 10.5px;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        opacity: 0.64;
        margin: 10px 2px 6px;
      }

      #${MENU_ID} .geo-theme-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 6px;
      }

      @media (max-width: 360px) {
        #${MENU_ID} .geo-theme-grid {
          grid-template-columns: 1fr;
        }
      }

      #${MENU_ID} .geo-theme-item {
        width: 100%;
        text-align: left;
        padding: 8px 10px;
        border-radius: 13px;
        border: 1px solid var(--geo-glass-border, rgba(148, 163, 184, 0.18));
        background: var(--geo-glass-bg-subtle, rgba(148, 163, 184, 0.08));
        display: flex;
        flex-direction: column;
        gap: 5px;
        cursor: pointer;
        transition: border-color 150ms ease, background-color 150ms ease, transform 120ms ease;
      }

      #${MENU_ID} .geo-theme-item:hover {
        border-color: var(--geo-accent-border, rgba(56, 189, 248, 0.42));
        background: var(--geo-accent-soft, rgba(56, 189, 248, 0.12));
      }

      #${MENU_ID} .geo-theme-item[data-active="true"] {
        border-color: var(--geo-accent, #38bdf8);
        background: var(--geo-accent-soft, rgba(56, 189, 248, 0.16));
        box-shadow: 0 0 0 1px var(--geo-accent-border, rgba(56, 189, 248, 0.42));
      }

      #${MENU_ID} .geo-theme-name {
        font-size: 11.5px;
        font-weight: 600;
        line-height: 1.25;
        white-space: normal;
        overflow-wrap: anywhere;
      }

      #${MENU_ID} .geo-theme-meta {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
      }

      #${MENU_ID} .geo-theme-badge {
        font-size: 9.5px;
        font-weight: 600;
        padding: 1px 6px;
        border-radius: 6px;
        border: 1px solid var(--geo-glass-border, rgba(148, 163, 184, 0.22));
        opacity: 0.78;
      }

      #${MENU_ID} .geo-theme-swatches {
        display: inline-flex;
        align-items: center;
        gap: 3px;
      }

      #${MENU_ID} .geo-theme-dot {
        width: 9px;
        height: 9px;
        border-radius: 9999px;
        border: 1px solid rgba(128, 128, 128, 0.35);
      }

      #${MENU_ID} .geo-custom-panel {
        margin-top: 8px;
        padding: 10px;
        border-radius: 14px;
        border: 1px solid var(--geo-glass-border, rgba(148, 163, 184, 0.20));
        background: var(--geo-glass-bg-subtle, rgba(148, 163, 184, 0.08));
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      #${MENU_ID} .geo-custom-label {
        font-size: 10px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        opacity: 0.72;
        margin-bottom: 4px;
      }

      #${MENU_ID} .geo-custom-chips {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
      }

      #${MENU_ID} .geo-custom-chip {
        padding: 4px 8px;
        border-radius: 9px;
        font-size: 10.5px;
        font-weight: 600;
        border: 1px solid var(--geo-glass-border, rgba(148, 163, 184, 0.22));
        background: var(--geo-glass-bg, rgba(148, 163, 184, 0.08));
        display: inline-flex;
        align-items: center;
        gap: 5px;
        cursor: pointer;
        transition: border-color 140ms ease, background-color 140ms ease;
      }

      #${MENU_ID} .geo-custom-chip[data-selected="true"] {
        border-color: var(--geo-accent, #38bdf8);
        background: var(--geo-accent-soft, rgba(56, 189, 248, 0.16));
      }

      #${MENU_ID} .geo-accent-dot-btn {
        width: 22px;
        height: 22px;
        border-radius: 9999px;
        border: 2px solid transparent;
        cursor: pointer;
        transition: transform 130ms ease, box-shadow 130ms ease;
      }

      #${MENU_ID} .geo-accent-dot-btn[data-selected="true"] {
        border-color: var(--geo-text, #ffffff);
        box-shadow: 0 0 0 2px var(--geo-accent-border, rgba(56, 189, 248, 0.45));
        transform: scale(1.1);
      }
    `;
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = buildThemeCss();
    document.head?.appendChild(style);
  }

  function buildThemeItemHtml(theme, isActive) {
    const modeLabel = theme.isDark ? 'Oscuro' : 'Claro';
    const checkHtml = isActive ? '<span aria-hidden="true" style="font-size:11px;font-weight:700;">✓</span>' : '';
    const dots = (theme.swatches || [])
      .map((hex) => `<span class="geo-theme-dot" style="background:${hex};"></span>`)
      .join('');
    return `
      <button type="button" class="geo-theme-item" data-theme-id="${theme.id}" data-active="${isActive ? 'true' : 'false'}" role="menuitemradio" aria-checked="${isActive ? 'true' : 'false'}">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:6px;">
          <span class="geo-theme-name">${theme.name}</span>
          ${checkHtml}
        </div>
        <div class="geo-theme-meta">
          <span class="geo-theme-badge">${modeLabel}</span>
          <span class="geo-theme-swatches">${dots}</span>
        </div>
      </button>
    `;
  }

  function buildCustomEditorHtml(customTheme) {
    if (!customEditorOpen) return '';
    const fixed = getFixedThemes();
    const activeBg = fixed.find((t) => t.id === customConfig.bgId) || fixed[0];
    const compatibleGlasses = fixed.filter((t) => t.isDark === activeBg.isDark);
    const modeLabel = activeBg.isDark ? 'Oscuro' : 'Claro';

    return `
      <div id="geo-custom-editor" class="geo-custom-panel">
        <div>
          <div class="geo-custom-label">1. Base y Fondo (12)</div>
          <div class="geo-custom-chips">
            ${fixed
              .map(
                (t) => `
              <button type="button" class="geo-custom-chip" data-custom-bg="${t.id}" data-selected="${t.id === customConfig.bgId ? 'true' : 'false'}">
                <span class="geo-theme-dot" style="background:${t.swatches[0]};"></span>
                <span>${t.name}</span>
              </button>
            `
              )
              .join('')}
          </div>
        </div>
        <div>
          <div class="geo-custom-label">2. Cristal Liquid Glass (${compatibleGlasses.length})</div>
          <div class="geo-custom-chips">
            ${compatibleGlasses
              .map(
                (t) => `
              <button type="button" class="geo-custom-chip" data-custom-glass="${t.id}" data-selected="${t.id === customConfig.glassId ? 'true' : 'false'}">
                <span class="geo-theme-dot" style="background:${t.swatches[1]};"></span>
                <span>${t.name}</span>
              </button>
            `
              )
              .join('')}
          </div>
        </div>
        <div>
          <div class="geo-custom-label">3. Color de Acento (12)</div>
          <div class="geo-custom-chips">
            ${fixed
              .map(
                (t) => `
              <button type="button" class="geo-accent-dot-btn" title="${t.name}" aria-label="Acento ${t.name}"
                data-custom-accent="${t.id}" data-selected="${t.id === customConfig.accentId ? 'true' : 'false'}"
                style="background:${t.vars['--geo-accent']};"></button>
            `
              )
              .join('')}
          </div>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding-top:4px;border-top:1px solid var(--geo-glass-border,rgba(148,163,184,0.18));">
          <span class="geo-theme-badge">Modo resultante: ${modeLabel}</span>
          <button type="button" class="geo-custom-chip" data-custom-reset="1">Restablecer mezcla</button>
        </div>
      </div>
    `;
  }

  function renderMenu() {
    let menu = document.getElementById(MENU_ID);
    if (!menu) {
      menu = document.createElement('div');
      menu.id = MENU_ID;
      menu.className = 'hidden';
      menu.setAttribute('role', 'menu');
      menu.setAttribute('aria-label', 'Selector de temas');
      document.body?.appendChild(menu);

      menu.addEventListener('click', (e) => {
        const toggleCustomBtn = e.target?.closest?.('[data-custom-toggle]');
        if (toggleCustomBtn) {
          e.stopPropagation();
          customEditorOpen = !customEditorOpen;
          if (customEditorOpen && currentThemeId !== 'custom') {
            applyTheme('custom');
          } else {
            renderMenu();
          }
          return;
        }

        const bgBtn = e.target?.closest?.('[data-custom-bg]');
        if (bgBtn) {
          e.stopPropagation();
          setCustomConfig({ ...customConfig, bgId: bgBtn.dataset.customBg });
          return;
        }

        const glassBtn = e.target?.closest?.('[data-custom-glass]');
        if (glassBtn) {
          e.stopPropagation();
          setCustomConfig({ ...customConfig, glassId: glassBtn.dataset.customGlass });
          return;
        }

        const accentBtn = e.target?.closest?.('[data-custom-accent]');
        if (accentBtn) {
          e.stopPropagation();
          setCustomConfig({ ...customConfig, accentId: accentBtn.dataset.customAccent });
          return;
        }

        const resetBtn = e.target?.closest?.('[data-custom-reset]');
        if (resetBtn) {
          e.stopPropagation();
          setCustomConfig(DEFAULT_CUSTOM_CONFIG);
          return;
        }

        const btn = e.target?.closest?.('[data-theme-id]');
        if (!btn) return;
        applyTheme(btn.dataset.themeId);
        closeMenu();
      });

      menu.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const customItem = e.target?.closest?.('[data-theme-id="custom"]');
        if (!customItem || e.target !== customItem) return;
        e.preventDefault();
        applyTheme('custom');
        closeMenu();
      });
    }

    const defTheme = THEMES[0];
    const classics = THEMES.filter((t) => t.group === 'Clásicos y Estudio');
    const artistic = THEMES.filter((t) => t.group === 'Artísticos y Mezclas');
    const customTheme = buildCustomTheme(customConfig);
    const customDots = (customTheme.swatches || [])
      .map((hex) => `<span class="geo-theme-dot" style="background:${hex};"></span>`)
      .join('');

    menu.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">
        <span style="font-size:12px;font-weight:700;">Tema visual</span>
        <span style="font-size:10.5px;opacity:0.65;">${THEMES.length + 1} estilos</span>
      </div>
      ${buildThemeItemHtml(defTheme, currentThemeId === defTheme.id)}
      <div class="geo-theme-group-title">Clásicos y Estudio (${classics.length})</div>
      <div class="geo-theme-grid">
        ${classics.map((t) => buildThemeItemHtml(t, currentThemeId === t.id)).join('')}
      </div>
      <div class="geo-theme-group-title">Artísticos y Mezclas (${artistic.length})</div>
      <div class="geo-theme-grid">
        ${artistic.map((t) => buildThemeItemHtml(t, currentThemeId === t.id)).join('')}
      </div>
      <div class="geo-theme-group-title">Tu Creación (Tema 14)</div>
      <div style="display:flex;flex-direction:column;gap:6px;">
        <div class="geo-theme-item" data-theme-id="custom" tabindex="0" data-active="${currentThemeId === 'custom' ? 'true' : 'false'}" role="menuitemradio" aria-checked="${currentThemeId === 'custom' ? 'true' : 'false'}">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <span class="geo-theme-name">${customTheme.name}</span>
            <div style="display:flex;align-items:center;gap:6px;">
              ${currentThemeId === 'custom' ? '<span aria-hidden="true" style="font-size:11px;font-weight:700;">✓</span>' : ''}
              <button type="button" class="geo-custom-chip" data-custom-toggle="1">${customEditorOpen ? 'Ocultar' : 'Editar colores'}</button>
            </div>
          </div>
          <div class="geo-theme-meta">
            <span class="geo-theme-badge">${customTheme.isDark ? 'Oscuro' : 'Claro'}</span>
            <span class="geo-theme-swatches">${customDots}</span>
          </div>
        </div>
        ${buildCustomEditorHtml(customTheme)}
      </div>
    `;
  }

  function syncTriggerButton() {
    const btn = document.getElementById('btn-toggle-theme');
    if (!btn) return;
    const active = getThemeById(currentThemeId);
    btn.setAttribute('aria-expanded', String(menuOpen));
    btn.title = `Tema: ${active.name}`;
  }

  function openMenu() {
    renderMenu();
    const menu = document.getElementById(MENU_ID);
    if (!menu) return;
    menu.classList.remove('hidden');
    menuOpen = true;
    syncTriggerButton();
  }

  function closeMenu() {
    const menu = document.getElementById(MENU_ID);
    if (menu) menu.classList.add('hidden');
    menuOpen = false;
    syncTriggerButton();
  }

  function toggleMenu() {
    if (menuOpen) closeMenu();
    else openMenu();
  }

  function applyTheme(id) {
    const theme = getThemeById(id);
    if (theme.id === 'custom') {
      syncCustomStyleTag(theme);
    }
    currentThemeId = theme.id;

    document.documentElement.setAttribute('data-theme', theme.id);
    document.documentElement.classList.toggle('dark', Boolean(theme.isDark));

    if (!GeoApp.state || typeof GeoApp.state !== 'object') {
      GeoApp.state = {};
    }
    GeoApp.state.darkMode = Boolean(theme.isDark);
    GeoApp.state.themeId = theme.id;

    persistThemeId(theme.id);
    renderMenu();
    syncTriggerButton();

    GeoApp.emit?.('themeChange', Boolean(theme.isDark));
    GeoApp.emit?.('themePaletteChange', theme);
    return theme;
  }

  function setCustomConfig(nextCfg) {
    customConfig = validateCustomConfig(nextCfg);
    persistCustomConfig(customConfig);
    return applyTheme('custom');
  }

  function getCustomConfig() {
    return { ...customConfig };
  }

  function list() {
    return [...THEMES, buildCustomTheme(customConfig)];
  }

  function getCurrent() {
    return getThemeById(currentThemeId);
  }

  function bindGlobalListeners() {
    if (listenersBound) return;
    listenersBound = true;

    document.getElementById('btn-toggle-theme')?.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMenu();
    });

    document.addEventListener('click', (e) => {
      if (!menuOpen) return;
      const menu = document.getElementById(MENU_ID);
      const trigger = document.getElementById('btn-toggle-theme');
      if (menu && menu.contains?.(e.target)) return;
      if (trigger && (trigger === e.target || trigger.contains?.(e.target))) return;
      closeMenu();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menuOpen) {
        closeMenu();
      }
    });
  }

  function init() {
    injectStyles();
    if (themesInitialized) {
      renderMenu();
      syncTriggerButton();
      return;
    }
    customConfig = readSavedCustomConfig();
    const savedId = readSavedThemeId();
    applyTheme(savedId);
    bindGlobalListeners();
    themesInitialized = true;
  }

  GeoApp.themes = {
    init,
    list,
    getCurrent,
    applyTheme,
    setCustomConfig,
    getCustomConfig,
    toggleMenu,
    closeMenu,
  };
})();
