/* ============================================================================
 * cursos.js — Registro multi-materia (Opción B)
 * Define los 5 cursos de Matemática, estado activo persistido y helpers para
 * obtener fórmulas y bancos de ejercicios por materia sin acoplar módulos.
 * ============================================================================ */

(function () {
  'use strict';

  const STORAGE_KEY = 'geo_active_course_id';
  const DEFAULT_COURSE_ID = 'geometria';

  const COURSE_ORDER = [
    'geometria',
    'algebra',
    'aritmetica',
    'estadistica',
    'trigonometria',
  ];

  const APP_COURSES = {
    geometria: {
      id: 'geometria',
      name: 'Geometría',
      subtitle: 'Geometría y Medida',
      status: 'active',
      supports3D: true,
      icon: 'box',
      accent: {
        key: 'cyan',
        primary: '#38bdf8',
        secondary: '#3b82f6',
        softBgDark: 'rgba(56, 189, 248, 0.11)',
        softBgLight: 'rgba(14, 165, 233, 0.11)',
        borderDark: 'rgba(125, 211, 252, 0.24)',
        borderLight: 'rgba(14, 165, 233, 0.24)',
        textDark: '#bae6fd',
        textLight: '#0369a1',
      },
      folderCount: 16,
      plannedFolders: [],
    },
    algebra: {
      id: 'algebra',
      name: 'Álgebra',
      subtitle: 'Polinomios, Ecuaciones y Funciones',
      status: 'active',
      supports3D: false,
      icon: 'sigma',
      accent: {
        key: 'violet',
        primary: '#a78bfa',
        secondary: '#818cf8',
        softBgDark: 'rgba(167, 139, 250, 0.11)',
        softBgLight: 'rgba(139, 92, 246, 0.10)',
        borderDark: 'rgba(196, 181, 253, 0.24)',
        borderLight: 'rgba(139, 92, 246, 0.24)',
        textDark: '#ddd6fe',
        textLight: '#5b21b6',
      },
      folderCount: 11,
      plannedFolders: [
        '1. Exponentes y Radicales en ℝ',
        '2. Polinomios',
        '3. Productos Notables',
        '4. División Algebraica y Cocientes Notables',
        '5. Factorización, MCD/MCM y Fracciones Algebraicas',
        '6. Ecuaciones Lineales y Sistemas',
        '7. Ecuación Cuadrática',
        '8. Desigualdades e Inecuaciones',
        '9. Funciones',
        '10. Logaritmos y Ecuaciones Logarítmicas',
        '11. Programación Lineal',
      ],
    },
    aritmetica: {
      id: 'aritmetica',
      name: 'Aritmética',
      subtitle: 'Números y Operaciones',
      status: 'active',
      supports3D: false,
      icon: 'calculator',
      accent: {
        key: 'emerald',
        primary: '#34d399',
        secondary: '#10b981',
        softBgDark: 'rgba(52, 211, 153, 0.10)',
        softBgLight: 'rgba(16, 185, 129, 0.10)',
        borderDark: 'rgba(110, 231, 183, 0.22)',
        borderLight: 'rgba(16, 185, 129, 0.24)',
        textDark: '#a7f3d0',
        textLight: '#047857',
      },
      folderCount: 9,
      plannedFolders: [
        '1. Fracciones',
        '2. Razones y Proporciones',
        '3. Problemas de Cantidad',
        '4. Sucesiones y Sumatorias',
        '5. Cuatro Operaciones',
        '6. Divisibilidad',
        '7. Números Primos y Estudio de Divisores',
        '8. MCD y MCM',
        '9. Potenciación',
      ],
    },
    estadistica: {
      id: 'estadistica',
      name: 'Estadística',
      subtitle: 'Porcentajes, Conjuntos y Probabilidades',
      status: 'coming_soon',
      supports3D: false,
      icon: 'bar-chart-3',
      accent: {
        key: 'amber',
        primary: '#fbbf24',
        secondary: '#d97706',
        softBgDark: 'rgba(251, 191, 36, 0.09)',
        softBgLight: 'rgba(217, 119, 6, 0.09)',
        borderDark: 'rgba(253, 230, 138, 0.20)',
        borderLight: 'rgba(217, 119, 6, 0.20)',
        textDark: '#fde68a',
        textLight: '#92400e',
      },
      folderCount: 0,
      plannedFolders: [],
    },
    trigonometria: {
      id: 'trigonometria',
      name: 'Trigonometría',
      subtitle: 'Identidades y Funciones Trigonométricas',
      status: 'coming_soon',
      supports3D: false,
      icon: 'compass',
      accent: {
        key: 'coral',
        primary: '#fb7185',
        secondary: '#f43f5e',
        softBgDark: 'rgba(251, 113, 133, 0.09)',
        softBgLight: 'rgba(225, 29, 72, 0.09)',
        borderDark: 'rgba(253, 164, 175, 0.20)',
        borderLight: 'rgba(225, 29, 72, 0.20)',
        textDark: '#fecdd3',
        textLight: '#9f1239',
      },
      folderCount: 0,
      plannedFolders: [],
    },
  };

  function isValidActiveCourse(courseId) {
    return Boolean(
      courseId &&
      Object.prototype.hasOwnProperty.call(APP_COURSES, courseId) &&
      APP_COURSES[courseId].status === 'active'
    );
  }

  function loadInitialCourseId() {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (isValidActiveCourse(saved)) {
        return saved;
      }
    } catch (_) {
      // Ignorar errores de almacenamiento privado o restringido
    }
    return DEFAULT_COURSE_ID;
  }

  let currentCourseId = loadInitialCourseId();

  function setActiveCourse(courseId, targetTabOrOptions) {
    if (!isValidActiveCourse(courseId)) {
      return false;
    }

    const previousCourseId = currentCourseId;
    currentCourseId = courseId;
    window.activeCourseId = currentCourseId;

    try {
      window.localStorage.setItem(STORAGE_KEY, currentCourseId);
    } catch (_) {
      // Ignorar si localStorage no está disponible
    }

    let targetTab = null;
    if (typeof targetTabOrOptions === 'string') {
      targetTab = targetTabOrOptions;
    } else if (targetTabOrOptions && typeof targetTabOrOptions.tab === 'string') {
      targetTab = targetTabOrOptions.tab;
    }

    const course = APP_COURSES[currentCourseId];

    if (typeof window.CustomEvent === 'function' && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(
        new CustomEvent('coursechange', {
          detail: {
            courseId: currentCourseId,
            previousCourseId,
            course,
            tab: targetTab,
          },
        })
      );
    }

    if (window.GeoApp && typeof window.GeoApp.emit === 'function') {
      window.GeoApp.emit('courseChange', {
        courseId: currentCourseId,
        previousCourseId,
        course,
        tab: targetTab,
      });
    }

    if (targetTab && window.GeoApp && typeof window.GeoApp.setTab === 'function') {
      if (targetTab === 'viewer' && !course.supports3D) {
        return true;
      }
      window.GeoApp.setTab(targetTab);
    }

    return true;
  }

  function getCourseFormulas(courseId) {
    const id = courseId || window.activeCourseId || DEFAULT_COURSE_ID;
    const app = window.GeoApp;

    if (id === 'geometria') {
      if (Array.isArray(app?.formulas?.FORMULAS)) return app.formulas.FORMULAS;
      if (Array.isArray(app?.ejercicios?.FORMULAS)) return app.ejercicios.FORMULAS;
      if (Array.isArray(window.GEO_EXTRA_FORMULAS)) return window.GEO_EXTRA_FORMULAS;
      return [];
    }

    if (id === 'algebra') {
      const sources = [
        window.TEORIA_ALGEBRA_1,
        window.TEORIA_ALGEBRA_2,
        window.ALGEBRA_FORMULAS,
        window.TEORIA_ALGEBRA,
        app?.teoriaAlgebra?.FORMULAS,
        app?.courseFormulas?.algebra,
      ].filter(Array.isArray);

      if (!sources.length) return [];

      const merged = [];
      const seenIds = new Set();
      sources.forEach((list) => {
        list.forEach((item) => {
          if (!item) return;
          if (item.id) {
            if (seenIds.has(item.id)) return;
            seenIds.add(item.id);
          }
          merged.push(item);
        });
      });
      return merged;
    }

    if (id === 'aritmetica') {
      const sources = [
        window.TEORIA_ARITMETICA_1,
        window.TEORIA_ARITMETICA_2,
        window.ARITMETICA_FORMULAS,
        window.TEORIA_ARITMETICA,
        app?.teoriaAritmetica?.FORMULAS,
        app?.courseFormulas?.aritmetica,
      ].filter(Array.isArray);

      if (!sources.length) return [];

      const merged = [];
      const seenIds = new Set();
      sources.forEach((list) => {
        list.forEach((item) => {
          if (!item) return;
          if (item.id) {
            if (seenIds.has(item.id)) return;
            seenIds.add(item.id);
          }
          merged.push(item);
        });
      });
      return merged;
    }

    if (Array.isArray(app?.courseFormulas?.[id])) {
      return app.courseFormulas[id];
    }

    return [];
  }

  function getCourseBank(courseId) {
    const id = courseId || window.activeCourseId || DEFAULT_COURSE_ID;
    const app = window.GeoApp;

    if (id === 'geometria') {
      if (Array.isArray(app?.problemBank?.TEMPLATES)) return app.problemBank.TEMPLATES;
      return [];
    }

    if (id === 'algebra') {
      if (Array.isArray(window.ALGEBRA_BANK)) return window.ALGEBRA_BANK;
      if (Array.isArray(window.BANCO_ALGEBRA)) return window.BANCO_ALGEBRA;
      if (Array.isArray(app?.bancoAlgebra?.TEMPLATES)) return app.bancoAlgebra.TEMPLATES;
      if (Array.isArray(app?.courseBanks?.algebra)) return app.courseBanks.algebra;
      return [];
    }

    if (id === 'aritmetica') {
      if (Array.isArray(window.ARITMETICA_BANK)) return window.ARITMETICA_BANK;
      if (Array.isArray(window.BANCO_ARITMETICA)) return window.BANCO_ARITMETICA;
      if (Array.isArray(app?.bancoAritmetica?.TEMPLATES)) return app.bancoAritmetica.TEMPLATES;
      if (Array.isArray(app?.courseBanks?.aritmetica)) return app.courseBanks.aritmetica;
      return [];
    }

    if (Array.isArray(app?.courseBanks?.[id])) {
      return app.courseBanks[id];
    }

    return [];
  }

  window.APP_COURSES = APP_COURSES;
  window.COURSE_ORDER = COURSE_ORDER;
  window.activeCourseId = currentCourseId;
  window.setActiveCourse = setActiveCourse;
  window.getCourseFormulas = getCourseFormulas;
  window.getCourseBank = getCourseBank;

  if (window.GeoApp) {
    window.GeoApp.cursos = {
      APP_COURSES,
      COURSE_ORDER,
      getActiveCourseId: () => window.activeCourseId || DEFAULT_COURSE_ID,
      getActiveCourse: () => APP_COURSES[window.activeCourseId] || APP_COURSES[DEFAULT_COURSE_ID],
      setActiveCourse,
      getCourseFormulas,
      getCourseBank,
    };
  }
})();
