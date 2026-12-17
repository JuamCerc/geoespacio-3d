/* ============================================================================
 * formulas.js — GeoEspacio 3D
 * Catálogo de fórmulas KaTeX filtrable por bloque, nivel y tipo, con salto 3D.
 * ============================================================================ */

(function () {
  const GeoApp = window.GeoApp;
  if (!GeoApp) return;

  const st = {
    formulaCat: 'Todos',
    formulaBlock: 'all', // 'all' | 'plana' | 'espacio'
    formulaLevel: 0,     // 0 (Todos) | 1 | 2 | 3
    formulaKind: 'all',  // 'all' | 'Fórmula' | 'Teorema' | 'Propiedad'
    formulaQuery: '',
  };

  const dom = {};
  let initialized = false;

       /* ==================== FORMULARIO KATEX ==================== */

  const FORMULA_LEVEL_META = {
    1: { label: 'Esencial', cls: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' },
    2: { label: 'Intermedio', cls: 'bg-sky-500/15 text-sky-600 dark:text-sky-400' },
    3: { label: 'Avanzado', cls: 'bg-amber-500/15 text-amber-600 dark:text-amber-400' },
  };

  const FORMULAS = [
    // 1. Segmentos
    { cat: '1. Segmentos', level: 1, name: 'Adición de segmentos consecutivos', graphKey: 'segmentos', params: { a: 3, b: 5 }, tex: 'AB + BC = AC' },
    { cat: '1. Segmentos', level: 1, name: 'Sustracción de segmentos', graphKey: 'segmentos', params: { a: 3, b: 7 }, tex: 'BC = AC - AB' },
    { cat: '1. Segmentos', level: 1, name: 'Punto medio de un segmento', graphKey: 'segmentos', params: { a: 4, b: 4 }, tex: 'AM = MB = \\frac{AB}{2}' },
    { cat: '1. Segmentos', level: 2, name: 'Distancia entre puntos medios', graphKey: 'segmentos', params: { a: 4, b: 6 }, tex: 'MN = \\frac{AB + BC}{2} = \\frac{AC}{2}' },
    { cat: '1. Segmentos', level: 2, name: 'División interna en una razón dada', graphKey: 'segmentos', params: { a: 2, b: 6 }, tex: '\\frac{AP}{PB} = \\frac{m}{n}' },
    { cat: '1. Segmentos', level: 2, name: 'Segmentos consecutivos proporcionales', graphKey: 'segmentos', params: { a: 2, b: 4, c: 6 }, tex: '\\frac{AB}{a} = \\frac{BC}{b} = \\frac{CD}{c} = k' },
    { cat: '1. Segmentos', level: 3, name: 'Cuaterna armónica', graphKey: 'segmentos', params: { a: 2, b: 1, c: 3 }, tex: '\\frac{AB}{BC} = \\frac{AD}{CD}' },
    { cat: '1. Segmentos', level: 3, name: 'Relación de Descartes', graphKey: 'segmentos', params: { a: 2, b: 1, c: 3 }, tex: '\\frac{1}{AB} + \\frac{1}{AD} = \\frac{2}{AC}' },
    { cat: '1. Segmentos', level: 3, name: 'Relación de Newton', graphKey: 'segmentos', params: { a: 3, b: 1, c: 5 }, tex: 'OC^2 = OB \\cdot OD' },

        // 2. Ángulos y Paralelas
    { cat: '2. Ángulos y Paralelas', level: 1, name: 'Ángulos complementarios', graphKey: 'angulos', params: { angle: 30, beta: 60 }, tex: '\\alpha + \\beta = 90^\\circ \\\\ C(\\alpha) = 90^\\circ - \\alpha' },
    { cat: '2. Ángulos y Paralelas', level: 1, name: 'Ángulos suplementarios', graphKey: 'angulos', params: { angle: 60, beta: 120 }, tex: '\\alpha + \\beta = 180^\\circ \\\\ S(\\alpha) = 180^\\circ - \\alpha' },
    { cat: '2. Ángulos y Paralelas', level: 1, name: 'Bisectriz de un ángulo', graphKey: 'angulos', params: { angle: 80 }, tex: 'm\\angle AOM = m\\angle MOB = \\frac{\\theta}{2}' },
    { cat: '2. Ángulos y Paralelas', level: 2, name: 'Conjugados internos entre paralelas', graphKey: 'angulos', params: { angle: 70, beta: 110 }, tex: '\\alpha + \\beta = 180^\\circ' },
    { cat: '2. Ángulos y Paralelas', level: 2, name: 'Alternos internos y correspondientes', graphKey: 'angulos', params: { angle: 55 }, tex: '\\alpha = \\beta' },
    { cat: '2. Ángulos y Paralelas', level: 2, name: 'Propiedad del serrucho simple', graphKey: 'angulos', params: { angle: 35, beta: 45 }, tex: 'x = \\alpha + \\beta' },
    { cat: '2. Ángulos y Paralelas', level: 2, name: 'Suplemento y complemento reiterado', graphKey: 'angulos', params: { angle: 40, beta: 50 }, tex: 'CC_{2k}(\\alpha) = \\alpha \\\\ S(\\alpha) - C(\\alpha) = 90^\\circ' },
    { cat: '2. Ángulos y Paralelas', level: 3, name: 'Regla del serrucho generalizada', graphKey: 'angulos', params: { angle: 30, beta: 40 }, tex: '\\alpha + \\beta + \\theta = x + y' },
    { cat: '2. Ángulos y Paralelas', level: 3, name: 'Escalera de ángulos entre paralelas', graphKey: 'angulos', params: { angle: 30, beta: 50 }, tex: '\\alpha_1 + \\alpha_2 + \\dots + \\alpha_n = 180^\\circ' },


    // 3. Triángulos y Propiedades
    { cat: '3. Triángulos y Propiedades', level: 1, name: 'Suma de ángulos internos', graphKey: 'triangulo_oblicuo', params: { a: 5, b: 6, c: 7 }, tex: '\\alpha + \\beta + \\theta = 180^\\circ' },
    { cat: '3. Triángulos y Propiedades', level: 1, name: 'Suma de ángulos externos', graphKey: 'triangulo_oblicuo', params: { a: 5, b: 6, c: 7 }, tex: 'x + y + z = 360^\\circ' },
    { cat: '3. Triángulos y Propiedades', level: 1, name: 'Teorema del ángulo exterior', graphKey: 'triangulo_oblicuo', params: { a: 4, b: 5, c: 6 }, tex: 'x = \\alpha + \\beta' },
    { cat: '3. Triángulos y Propiedades', level: 2, name: 'Desigualdad triangular (Existencia)', graphKey: 'triangulo_oblicuo', params: { a: 5, b: 7, c: 9 }, tex: '|a - b| < c < a + b' },
    { cat: '3. Triángulos y Propiedades', level: 2, name: 'Propiedad del búmeran', graphKey: 'cuadrilatero', params: { a: 4, b: 5, c: 6, d: 3 }, tex: 'x = \\alpha + \\beta + \\theta' },
    { cat: '3. Triángulos y Propiedades', level: 2, name: 'Propiedad de la mariposa', graphKey: 'triangulo_oblicuo', params: { a: 4, b: 5, c: 6 }, tex: '\\alpha + \\beta = \\theta + \\omega' },
    { cat: '3. Triángulos y Propiedades', level: 2, name: 'Propiedad del pescadito', graphKey: 'cuadrilatero', params: { a: 5, b: 5, c: 4, d: 4 }, tex: '\\alpha + \\beta = x + y' },
    { cat: '3. Triángulos y Propiedades', level: 3, name: 'Naturaleza del triángulo según lado mayor', graphKey: 'triangulo_oblicuo', params: { a: 4, b: 5, c: 8 }, tex: 'c^2 < a^2 + b^2 \\; (\\text{acutángulo}) \\\\ c^2 > a^2 + b^2 \\; (\\text{obtusángulo})' },
    { cat: '3. Triángulos y Propiedades', level: 3, name: 'Teorema del punto interior y semiperímetro', graphKey: 'triangulo_oblicuo', params: { a: 6, b: 7, c: 9 }, tex: 'p < PA + PB + PC < 2p' },

    // 4. Líneas Notables y Congruencia
    { cat: '4. Líneas Notables y Congruencia', level: 1, name: 'Ángulo entre dos bisectrices interiores', graphKey: 'triangulo_oblicuo', params: { a: 6, b: 7, c: 8 }, tex: 'x = 90^\\circ + \\frac{\\theta}{2}' },
    { cat: '4. Líneas Notables y Congruencia', level: 1, name: 'Mediana relativa a la hipotenusa', graphKey: 'triangulo_rect', params: { a: 6, b: 8, c: 10 }, tex: 'BM = \\frac{AC}{2}' },
    { cat: '4. Líneas Notables y Congruencia', level: 1, name: 'Teorema de la base media', graphKey: 'triangulo_oblicuo', params: { a: 6, b: 8, c: 10 }, tex: 'MN \\parallel AC, \\quad MN = \\frac{AC}{2}' },
    { cat: '4. Líneas Notables y Congruencia', level: 2, name: 'Ángulo entre dos bisectrices exteriores', graphKey: 'triangulo_oblicuo', params: { a: 5, b: 6, c: 7 }, tex: 'x = 90^\\circ - \\frac{\\theta}{2}' },
    { cat: '4. Líneas Notables y Congruencia', level: 2, name: 'Ángulo entre bisectriz interior y exterior', graphKey: 'triangulo_oblicuo', params: { a: 5, b: 7, c: 8 }, tex: 'x = \\frac{\\theta}{2}' },
    { cat: '4. Líneas Notables y Congruencia', level: 2, name: 'Teorema de la bisectriz y mediatriz', graphKey: 'triangulo_oblicuo', params: { a: 5, b: 5, c: 6 }, tex: 'PA = PB, \\quad MA = MB' },
    { cat: '4. Líneas Notables y Congruencia', level: 2, name: 'Propiedad del baricentro', graphKey: 'triangulo_oblicuo', params: { a: 6, b: 7, c: 9 }, tex: 'BG = 2 \\cdot GM, \\quad BG = \\frac{2}{3}BM' },
    { cat: '4. Líneas Notables y Congruencia', level: 3, name: 'Ángulo entre altura y bisectriz interior', graphKey: 'triangulo_oblicuo', params: { a: 5, b: 8, c: 9 }, tex: 'x = \\frac{|\\alpha - \\beta|}{2}' },
    { cat: '4. Líneas Notables y Congruencia', level: 3, name: 'Recta de Euler', graphKey: 'triangulo_oblicuo', params: { a: 6, b: 7, c: 8 }, tex: 'HG = 2 \\cdot GO, \\quad BH = 2 \\cdot OM' },

    // 5. Polígonos
    {
      cat: '5. Polígonos', level: 1, kind: 'Fórmula',
      name: 'Suma de ángulos internos', graphKey: 'poligono', params: { n: 5, a: 4 },
      tex: 'S_i = 180^\\circ(n - 2)',
      explanation: 'Permite calcular cuánto suman todos los ángulos interiores de cualquier polígono convexo (o simple) según su cantidad de lados. Donde Sᵢ = suma de ángulos internos y n = número de lados del polígono.',
      proof: '1) Elige un vértice cualquiera del polígono de n lados. 2) Traza las (n − 3) diagonales posibles desde ese vértice. 3) El polígono queda dividido en (n − 2) triángulos sin traslape, y como cada triángulo suma 180°, el total es 180°(n − 2).',
      tips: 'Recuerda que la fórmula depende SOLO del número de lados n, sin importar si el polígono es regular o irregular. Si te piden el número de lados a partir de Sᵢ, divide Sᵢ/180° y suma 2.'
    },
    {
      cat: '5. Polígonos', level: 1, kind: 'Propiedad',
      name: 'Suma de ángulos externos (convexo)', graphKey: 'poligono', params: { n: 4, a: 4 },
      tex: 'S_e = 360^\\circ',
      explanation: 'En todo polígono convexo, si tomas exactamente un ángulo exterior en cada vértice, su suma siempre vale 360° sin importar cuántos lados tenga. Donde Sₑ = suma de ángulos externos.',
      proof: '1) En cada uno de los n vértices, el ángulo interior iₖ y su exterior eₖ forman par lineal: iₖ + eₖ = 180°. 2) Sumando en los n vértices: Sᵢ + Sₑ = 180°n. 3) Sustituyendo Sᵢ = 180°(n − 2) resulta Sₑ = 180°n − 180°n + 360° = 360°.',
      tips: 'Error típico: creer que Sₑ cambia con n. Siempre es 360° en polígonos convexos (siempre que tomes uno por vértice).'
    },
    {
      cat: '5. Polígonos', level: 1, kind: 'Fórmula',
      name: 'Número total de diagonales', graphKey: 'poligono', params: { n: 5, a: 4 },
      tex: 'D = \\frac{n(n - 3)}{2}',
      explanation: 'Calcula el total de segmentos que unen pares de vértices no consecutivos en un polígono de n lados. Donde D = número total de diagonales y n = número de lados.',
      proof: '1) Desde cada uno de los n vértices salen (n − 3) diagonales (se excluyen el propio vértice y sus 2 vecinos). 2) Al multiplicar n(n − 3), cada diagonal queda contada dos veces (ida y vuelta). 3) Dividiendo entre 2 se obtiene n(n − 3)/2.',
      tips: 'Cuando el problema dice "si se aumenta en k lados, el número de diagonales aumenta en...", plantea D(n+k) − D(n) = dato y evita olvidar el denominador 2.'
    },
    {
      cat: '5. Polígonos', level: 2, kind: 'Fórmula',
      name: 'Ángulo interior (equiángulo y regular)', graphKey: 'poligono', params: { n: 6, a: 4 },
      tex: 'i = \\frac{180^\\circ(n - 2)}{n}',
      explanation: 'Da la medida exacta de cada ángulo interior cuando todos los ángulos del polígono son iguales (equiángulo o regular). Donde i = medida de un ángulo interior y n = número de lados.',
      proof: '1) En un polígono equiángulo de n lados, los n ángulos interiores miden igual (i). 2) Su suma es n·i = Sᵢ = 180°(n − 2). 3) Despejando i se obtiene 180°(n − 2)/n.',
      tips: 'Truco rápido de examen: muchas veces es más fácil hallar primero e = 360°/n y luego restar i = 180° − e, especialmente para despejar n.'
    },
    {
      cat: '5. Polígonos', level: 2, kind: 'Fórmula',
      name: 'Ángulo exterior y central (regular)', graphKey: 'poligono', params: { n: 6, a: 3 },
      tex: 'e = c = \\frac{360^\\circ}{n}',
      explanation: 'En un polígono equiángulo, cada ángulo exterior vale 360°/n; si además es regular, su ángulo central mide exactamente lo mismo que el exterior. Donde e = ángulo exterior, c = ángulo central y n = número de lados.',
      proof: '1) Como Sₑ = 360° y en un polígono equiángulo los n ángulos externos son iguales, cada uno mide e = 360°/n. 2) En un polígono regular, los n radios al centro forman n triángulos isósceles congruentes cuyo ángulo en el centro suma 360°, luego c = 360°/n.',
      tips: 'El ángulo central solo existe como valor único en polígonos regulares, mientras que e = 360°/n vale también para polígonos equiángulos no regulares.'
    },
    {
      cat: '5. Polígonos', level: 2, kind: 'Fórmula',
      name: 'Diagonales desde un vértice y medias totales', graphKey: 'poligono', params: { n: 5, a: 4 },
      tex: 'd_1 = n - 3, \\qquad D_m = \\frac{n(n - 1)}{2}',
      explanation: 'd₁ cuenta las diagonales que parten de un solo vértice, y Dₘ cuenta las diagonales medias totales (segmentos que unen los puntos medios de dos lados cualesquiera). Donde n = número de lados.',
      proof: '1) Un vértice no forma diagonal ni consigo mismo ni con sus 2 vértices adyacentes, por eso d₁ = n − 3. 2) Hay n puntos medios de lados y cada par distinto define una diagonal media, lo que da C(n, 2) = n(n − 1)/2.',
      tips: 'No confundas D = n(n − 3)/2 (entre vértices no vecinos) con Dₘ = n(n − 1)/2 (entre puntos medios de todos los lados, incluidos lados consecutivos).'
    },
    {
      cat: '5. Polígonos', level: 3, kind: 'Fórmula',
      name: 'Diagonales desde k vértices consecutivos', graphKey: 'poligono', params: { n: 6, a: 3 },
      tex: 'D_k = k \\cdot n - \\frac{(k + 1)(k + 2)}{2}',
      explanation: 'Calcula cuántas diagonales distintas se pueden trazar eligiendo únicamente k vértices consecutivos del polígono, sin contar dos veces las que los unen entre sí. Donde Dₖ = diagonales desde k vértices consecutivos, n = lados y k = vértices elegidos (k < n).',
      proof: '1) El 1.er vértice aporta (n − 3) diagonales; el 2.º aporta (n − 3); el 3.º aporta (n − 4) porque ya se contó la que va al 1.º, y así sucesivamente. 2) Sumando: k·n − [3 + 3 + 4 + ... + (k + 1)] = k·n − (k + 1)(k + 2)/2.',
      tips: 'Comprueba siempre la fórmula con k = 1: D₁ = n − 3·2/2 = n − 3. Si k ≥ n − 2 ya se trazaron todas las diagonales del polígono.'
    },
    {
      cat: '5. Polígonos', level: 3, kind: 'Fórmula',
      name: 'Diagonales medias desde k puntos consecutivos', graphKey: 'poligono', params: { n: 5, a: 4 },
      tex: 'D_{mk} = k \\cdot n - \\frac{k(k + 1)}{2}',
      explanation: 'Cuenta el número de diagonales medias distintas que parten desde k puntos medios de lados consecutivos. Donde Dₘₖ = diagonales medias desde k puntos consecutivos, n = número de lados y k = cantidad de puntos medios.',
      proof: '1) Desde el 1.er punto medio salen (n − 1) diagonales medias; desde el 2.º salen (n − 2) nuevas; desde el k-ésimo salen (n − k) nuevas. 2) Sumando los k términos: k·n − (1 + 2 + ... + k) = k·n − k(k + 1)/2.',
      tips: 'Fíjate en la diferencia clave con Dₖ: en diagonales medias se resta k(k + 1)/2, mientras que en diagonales de vértices se resta (k + 1)(k + 2)/2.'
    },
    {
      cat: '5. Polígonos', level: 3, kind: 'Teorema',
      name: 'Suma de ángulos en puntas de estrella', graphKey: 'poligono', params: { n: 5, a: 4 },
      tex: 'S = 180^\\circ(n - 4)',
      explanation: 'Da la suma de los ángulos agudos en las puntas de un polígono estrellado simple de n puntas (formado al prolongar los lados de un polígono convexo de n lados). Donde S = suma de los ángulos en las puntas y n = número de puntas (n ≥ 5).',
      proof: '1) En el polígono convexo central de n lados, cada triángulo exterior de una punta tiene un ángulo de punta y dos ángulos suplementarios a los internos del polígono central (es decir, dos externos). 2) Sumando en los n triángulos: S + 2·Sₑ = 180°n, y como Sₑ = 360°, queda S = 180°n − 720° = 180°(n − 4).',
      tips: 'Para la estrella clásica de 5 puntas (pentagrama), n = 5 y la suma siempre es 180°(5 − 4) = 180°.'
    },

    // 6. Cuadriláteros
    {
      cat: '6. Cuadriláteros', level: 1, kind: 'Propiedad',
      name: 'Suma de ángulos internos', graphKey: 'cuadrilatero', params: { a: 5, b: 6, c: 7, d: 4 },
      tex: '\\alpha + \\beta + \\theta + \\omega = 360^\\circ',
      explanation: 'En todo cuadrilátero (convexo o no convexo), la suma de sus cuatro ángulos interiores siempre es exactamente 360°. Donde α, β, θ, ω = los cuatro ángulos interiores.',
      proof: '1) Traza una diagonal que quede dentro del cuadrilátero para dividirlo en dos triángulos. 2) La suma de los ángulos del cuadrilátero equivale a la suma de los ángulos de ambos triángulos: 180° + 180° = 360°.',
      tips: 'Si un cuadrilátero tiene ángulos expresados en función de x, iguálalos a 360° de inmediato; en los no convexos también se cumple si tomas el ángulo interior mayor a 180°.'
    },
    {
      cat: '6. Cuadriláteros', level: 1, kind: 'Teorema',
      name: 'Mediana o base media del trapecio', graphKey: 'trapecio', params: { B: 10, b: 4, h: 4 },
      tex: 'm = \\frac{B + b}{2}',
      explanation: 'El segmento que une los puntos medios de los dos lados no paralelos de un trapecio es paralelo a ambas bases y mide la semisuma de ellas. Donde m = mediana o base media, B = base mayor y b = base menor.',
      proof: '1) Traza una diagonal AC que divide el trapecio ABCD en △ABC y △ACD. 2) En cada triángulo, el segmento que une los puntos medios es base media: mide B/2 en △ABC y b/2 en △ACD, ambos paralelos a las bases. 3) Al quedar alineados, m = B/2 + b/2 = (B + b)/2.',
      tips: 'No confundas la mediana (semisuma (B + b)/2) con el segmento entre puntos medios de diagonales (semidiferencia (B − b)/2).'
    },
    {
      cat: '6. Cuadriláteros', level: 1, kind: 'Propiedad',
      name: 'Ángulos consecutivos en paralelogramo', graphKey: 'cuadrilatero', params: { a: 6, b: 4, c: 6, d: 4 },
      tex: '\\alpha + \\beta = 180^\\circ \\\\ AB = CD, \\quad BC = AD',
      explanation: 'En todo paralelogramo los lados opuestos son paralelos e iguales, los ángulos opuestos son iguales, dos ángulos consecutivos siempre suman 180° y las diagonales se cortan en su punto medio. Donde α, β = ángulos consecutivos y AB, BC, CD, AD = lados.',
      proof: '1) Como AB ∥ CD y BC ∥ AD, α y β son conjugados internos entre paralelas, por lo que α + β = 180°. 2) Al trazar la diagonal AC, △ABC ≅ △CDA por ALA, de donde AB = CD y BC = AD.',
      tips: 'Si trazas una bisectriz interior en un paralelogramo, usa los ángulos alternos internos entre las bases paralelas: siempre aparece un triángulo isósceles.'
    },
    {
      cat: '6. Cuadriláteros', level: 2, kind: 'Teorema',
      name: 'Segmento entre puntos medios de diagonales', graphKey: 'trapecio', params: { B: 10, b: 4, h: 4 },
      tex: 'x = \\frac{B - b}{2}',
      explanation: 'En todo trapecio, el segmento que une los puntos medios de sus dos diagonales es paralelo a las bases y mide la semidiferencia de sus longitudes. Donde x = longitud del segmento PQ entre los puntos medios de las diagonales, B = base mayor y b = base menor.',
      proof: '1) La mediana MN mide (B + b)/2 y contiene a los puntos medios P y Q de las diagonales. 2) En △ABD y △ABC, los tramos laterales MP y QN son bases medias respecto a b, midiendo cada uno b/2. 3) Por diferencia: x = (B + b)/2 − b/2 − b/2 = (B − b)/2.',
      tips: 'Este segmento siempre vive sobre la misma línea de la mediana del trapecio; si el trapecio se convierte en paralelogramo (B = b), entonces x = 0.'
    },
    {
      cat: '6. Cuadriláteros', level: 2, kind: 'Propiedad',
      name: 'Ángulo entre bisectrices interiores consecutivas', graphKey: 'cuadrilatero', params: { a: 5, b: 6, c: 7, d: 4 },
      tex: 'x = \\frac{\\alpha + \\beta}{2}',
      explanation: 'El ángulo formado por las bisectrices interiores de dos vértices consecutivos de un cuadrilátero equivale a la semisuma de los otros dos ángulos interiores del cuadrilátero. Donde x = ángulo entre las bisectrices y α, β = los dos ángulos interiores donde NO se trazaron bisectrices.',
      proof: '1) Si las bisectrices salen de los vértices con ángulos θ y ω, en el cuadrilátero se cumple α + β + θ + ω = 360°. 2) En el triángulo formado por ambas bisectrices: x + θ/2 + ω/2 = 180°. 3) Como (θ + ω)/2 = 180° − (α + β)/2, resulta x = (α + β)/2.',
      tips: 'Verifica siempre qué ángulo x estás tomando: la fórmula da el ángulo formado hacia el lado que contiene a α y β (en un trapecio entre bases paralelas da 90°).'
    },
    {
      cat: '6. Cuadriláteros', level: 2, kind: 'Propiedad',
      name: 'Ángulo entre bisectrices interiores opuestas', graphKey: 'cuadrilatero', params: { a: 5, b: 6, c: 7, d: 4 },
      tex: 'x = \\frac{|\\alpha - \\beta|}{2}',
      explanation: 'El ángulo agudo formado al cruzarse las bisectrices interiores de dos vértices opuestos de un cuadrilátero equivale a la semidiferencia positiva de los otros dos ángulos opuestos. Donde x = ángulo agudo entre bisectrices y α, β = ángulos en los otros dos vértices opuestos.',
      proof: '1) Sumando ángulos en el cuadrilátero: α + β + θ + ω = 360°, luego θ/2 + ω/2 = 180° − (α + β)/2. 2) En uno de los dos cuadriláteros parciales formados por las bisectrices (por ejemplo con α), la suma es 360°: α + θ/2 + ω/2 + (180° − x) = 360° (o + x según el sentido). 3) Despejando el ángulo agudo queda x = |α − β|/2.',
      tips: 'Si el cuadrilátero es un paralelogramo o trapecio isósceles donde α = β, entonces x = 0° (las bisectrices opuestas son paralelas).'
    },
    {
      cat: '6. Cuadriláteros', level: 2, kind: 'Teorema',
      name: 'Teorema de Varignon (perímetro inscrito)', graphKey: 'cuadrilatero', params: { a: 6, b: 5, c: 7, d: 4 },
      tex: '2p_{MNPQ} = AC + BD',
      explanation: 'Al unir los puntos medios M, N, P, Q de los cuatro lados de cualquier cuadrilátero se forma siempre un paralelogramo cuyo perímetro es igual a la suma de las dos diagonales. Donde 2p_MNPQ = perímetro del paralelogramo de Varignon y AC, BD = diagonales.',
      proof: '1) En △ABC y △ADC, MN y PQ son bases medias paralelas a AC y miden AC/2 cada una. 2) En △ABD y △BCD, MQ y NP son bases medias paralelas a BD y miden BD/2 cada una. 3) Sumando los cuatro lados: 2p = 2(AC/2) + 2(BD/2) = AC + BD.',
      tips: 'Además del perímetro, el área del paralelogramo MNPQ es exactamente la mitad del área del cuadrilátero original ABCD.'
    },
    {
      cat: '6. Cuadriláteros', level: 3, kind: 'Teorema',
      name: 'Condición de cuadrilátero inscriptible', graphKey: 'circunferencia', params: { r: 5 },
      tex: '\\alpha + \\beta = 180^\\circ, \\quad \\theta = \\omega',
      explanation: 'Un cuadrilátero es inscriptible (sus 4 vértices pasan por una misma circunferencia) si cumple cualquiera de tres condiciones: ángulos opuestos suman 180°, ángulo exterior igual al interior opuesto, o rebote igual de diagonales. Donde α, β = ángulos opuestos y θ, ω = ángulos de rebote.',
      proof: '1) Si α + β = 180°, los arcos capaces sobre una diagonal son complementarios a 360°, haciendo coincidir el circuncentro de los 4 vértices. 2) Si θ = ω mirando un mismo lado, ambos vértices pertenecen al mismo arco capaz de ese segmento.',
      tips: 'En problemas sin circunferencia dibujada, busca dos ángulos de 90° opuestos o mirando al mismo segmento: es la señal más rápida de cuadrilátero inscriptible.'
    },
    {
      cat: '6. Cuadriláteros', level: 3, kind: 'Teorema',
      name: 'Teorema de Euler para cuadriláteros', graphKey: 'cuadrilatero', params: { a: 5, b: 6, c: 7, d: 4 },
      tex: 'a^2 + b^2 + c^2 + d^2 = d_1^2 + d_2^2 + 4x^2',
      explanation: 'Relaciona los cuatro lados de cualquier cuadrilátero con sus dos diagonales y la distancia entre los puntos medios de dichas diagonales. Donde a, b, c, d = lados, d₁, d₂ = diagonales y x = segmento entre los puntos medios de las diagonales.',
      proof: '1) Aplica el teorema de la mediana en los triángulos formados por una diagonal y los vértices opuestos para expresar las medianas hacia la diagonal. 2) Aplica nuevamente el teorema de la mediana en el triángulo formado por los puntos medios y un extremo de la otra diagonal. 3) Al sumar y simplificar se obtiene a² + b² + c² + d² = d₁² + d₂² + 4x².',
      tips: 'En un paralelogramo las diagonales se bisecan (x = 0), convirtiéndose en la famosa ley del paralelogramo: 2(a² + b²) = d₁² + d₂².'
    },

    // 7. Circunferencia y Ángulos
    {
      cat: '7. Circunferencia y Ángulos', level: 1, kind: 'Fórmula',
      name: 'Ángulo central e inscrito', graphKey: 'circunferencia', params: { r: 5 },
      tex: '\\theta_c = m\\widehat{AB} \\\\ \\theta_i = \\frac{m\\widehat{AB}}{2}',
      explanation: 'El ángulo central (vértice en el centro O) mide igual que el arco que subtiende, mientras que el ángulo inscrito (vértice sobre la circunferencia) mide exactamente la mitad de ese arco. Donde θ_c = ángulo central, θ_i = ángulo inscrito y m(AB) = medida del arco AB.',
      proof: '1) Por definición, la medida angular del arco AB es igual al ángulo central ∠AOB. 2) Al unir el vértice inscrito P con el centro O se forman triángulos isósceles de radios iguales (OP = OA = OB); aplicando ángulo exterior en el centro resulta ∠AOB = 2·∠APB.',
      tips: 'Todo ángulo inscrito que mira a un diámetro (arco de 180°) mide exactamente 90°: úsalo siempre que veas un diámetro en el enunciado.'
    },
    {
      cat: '7. Circunferencia y Ángulos', level: 1, kind: 'Fórmula',
      name: 'Ángulo semiinscrito', graphKey: 'circunferencia', params: { r: 5 },
      tex: 'x = \\frac{m\\widehat{AB}}{2}',
      explanation: 'Es el ángulo formado por una cuerda y una recta tangente en uno de sus extremos; su medida vale la mitad del arco comprendido entre la tangente y la cuerda. Donde x = ángulo semiinscrito y m(AB) = medida del arco AB.',
      proof: '1) En el punto de tangencia A, el radio OA es perpendicular a la tangente (90°). 2) En el triángulo isósceles OAB, el ángulo en A mide 90° − m∠AOB/2. 3) Por diferencia a 90° con la tangente, x = 90° − (90° − m(AB)/2) = m(AB)/2.',
      tips: 'Truco clave: un ángulo semiinscrito y un ángulo inscrito que subtienden el mismo arco AB son iguales entre sí.'
    },
    {
      cat: '7. Circunferencia y Ángulos', level: 1, kind: 'Teorema',
      name: 'Tangentes desde un punto exterior', graphKey: 'circunferencia', params: { r: 4 },
      tex: 'PA = PB, \\qquad \\alpha + m\\widehat{AB} = 180^\\circ',
      explanation: 'Los dos segmentos tangentes trazados desde un punto exterior P hasta los puntos de tangencia A y B miden lo mismo, y el ángulo en P más el arco menor AB suman 180°. Donde PA, PB = tangentes, α = ángulo ∠APB y m(AB) = arco menor.',
      proof: '1) Los radios OA y OB forman 90° con las tangentes PA y PB. 2) Los triángulos rectángulos OAP y OBP comparten hipotenusa OP y tienen catetos OA = OB = R, luego son congruentes: PA = PB. 3) En el cuadrilátero OAPB (dos ángulos de 90°), α + ∠AOB = 180°, y ∠AOB = m(AB).',
      tips: 'Además, el segmento PO biseca tanto al ángulo α en P como al ángulo central ∠AOB. Úsalo en problemas de circunferencia inscrita en un triángulo.'
    },
    {
      cat: '7. Circunferencia y Ángulos', level: 2, kind: 'Fórmula',
      name: 'Ángulo interior', graphKey: 'circunferencia', params: { r: 5 },
      tex: 'x = \\frac{m\\widehat{AB} + m\\widehat{CD}}{2}',
      explanation: 'El ángulo formado por dos cuerdas que se cortan dentro de la circunferencia equivale a la semisuma de los dos arcos opuestos que interceptan sus lados. Donde x = ángulo interior y m(AB), m(CD) = arcos interceptados.',
      proof: '1) Une B con C para formar el triángulo BPC (donde P es el cruce de las cuerdas). 2) En △BPC, x es ángulo exterior respecto a los ángulos inscritos ∠CBP (que mira a CD) y ∠BCP (que mira a AB). 3) Por tanto x = m(AB)/2 + m(CD)/2.',
      tips: 'Asegúrate de sumar los dos arcos que quedan FRENTE a x y frente a su opuesto por el vértice, no los arcos laterales.'
    },
    {
      cat: '7. Circunferencia y Ángulos', level: 2, kind: 'Fórmula',
      name: 'Ángulo exterior', graphKey: 'circunferencia', params: { r: 5 },
      tex: 'x = \\frac{m\\widehat{AB} - m\\widehat{CD}}{2}',
      explanation: 'El ángulo con vértice fuera de la circunferencia (formado por secantes o tangentes) mide la semidiferencia entre el arco mayor lejano y el arco menor cercano. Donde x = ángulo exterior, m(AB) = arco lejano y m(CD) = arco cercano.',
      proof: '1) Une el extremo lejano B con el cercano C para formar un triángulo. 2) El ángulo inscrito que mira al arco mayor AB es ángulo exterior de ese triángulo, igual a x más el ángulo inscrito que mira al arco menor CD. 3) Despejando: x = m(AB)/2 − m(CD)/2.',
      tips: 'Recuerda: ángulo interior SUMA arcos, ángulo exterior RESTA arcos (siempre arco grande menos arco chico sobre 2).'
    },
    {
      cat: '7. Circunferencia y Ángulos', level: 2, kind: 'Teorema',
      name: 'Perpendicularidad del radio a tangente y cuerda', graphKey: 'circunferencia', params: { r: 5 },
      tex: 'OT \\perp L, \\qquad OM \\perp AB \\implies AM = MB',
      explanation: 'Todo radio trazado al punto de tangencia T es perpendicular (90°) a la recta tangente L, y todo radio o diámetro perpendicular a una cuerda AB la divide en dos partes iguales (también biseca al arco AB). Donde O = centro, T = punto de tangencia y M = punto medio de AB.',
      proof: '1) La distancia más corta del centro O a la tangente L es el radio OT, por lo que OT ⊥ L. 2) En el triángulo isósceles OAB (OA = OB = R), la altura OM trazada desde O coincide con la mediana y la bisectriz, luego AM = MB.',
      tips: 'En casi todo problema con una cuerda y el centro O, traza el radio perpendicular OM para formar un triángulo rectángulo con R, OM y la mitad de la cuerda (AB/2).'
    },
    {
      cat: '7. Circunferencia y Ángulos', level: 3, kind: 'Teorema',
      name: 'Teorema de Poncelet', graphKey: 'triangulo_rect', params: { a: 6, b: 8, c: 10 },
      tex: 'a + b = c + 2r',
      explanation: 'En todo triángulo rectángulo, la suma de las longitudes de los catetos es igual a la hipotenusa más el doble del inradio. Donde a, b = catetos, c = hipotenusa y r = radio de la circunferencia inscrita (inradio).',
      proof: '1) Los radios a los puntos de tangencia en los catetos forman un cuadrado de lado r en el vértice del ángulo recto (90°). 2) Los tramos restantes de los catetos miden (a − r) y (b − r), e igualan por tangentes a los dos tramos de la hipotenusa. 3) Sumando sobre la hipotenusa: (a − r) + (b − r) = c ⇒ a + b = c + 2r.',
      tips: 'Válido ÚNICAMENTE en triángulos rectángulos. Si conoces los tres lados (por ejemplo 3-4-5 o 6-8-10), hallas el inradio al instante sin calcular áreas.'
    },
    {
      cat: '7. Circunferencia y Ángulos', level: 3, kind: 'Teorema',
      name: 'Teorema de Pitot', graphKey: 'cuadrilatero', params: { a: 5, b: 7, c: 6, d: 4 },
      tex: 'a + c = b + d',
      explanation: 'En todo cuadrilátero circunscrito a una circunferencia (sus cuatro lados son tangentes a ella), la suma de las longitudes de dos lados opuestos es igual a la suma de los otros dos lados opuestos. Donde a, c = par de lados opuestos y b, d = el otro par de lados opuestos.',
      proof: '1) Desde cada vértice, las dos tangentes hacia la circunferencia son iguales: llamemos x, y, z, w a esos cuatro pares de segmentos. 2) Entonces a + c = (x + y) + (z + w) y b + d = (y + z) + (w + x). 3) Ambas sumas contienen exactamente x + y + z + w, por lo que a + c = b + d.',
      tips: 'Pitot aplica cuando la circunferencia está DENTRO tocando los 4 lados (circunscrito); no lo confundas con el cuadrilátero inscrito (ángulos opuestos suman 180°).'
    },
    {
      cat: '7. Circunferencia y Ángulos', level: 3, kind: 'Teorema',
      name: 'Teorema de Steiner', graphKey: 'cuadrilatero', params: { a: 7, b: 5, c: 4, d: 2 },
      tex: 'a - c = d - b',
      explanation: 'En todo cuadrilátero exinscrito a una circunferencia (las prolongaciones de sus cuatro lados son tangentes a la misma circunferencia exterior), la diferencia de dos lados opuestos equivale a la diferencia de los otros dos en orden invertido. Donde a, c = par de lados opuestos (a > c) y b, d = el otro par.',
      proof: '1) Desde los vértices salen pares de tangentes iguales hacia la circunferencia exinscrita. 2) Expresando las longitudes hasta los puntos de tangencia común desde el vértice más cercano y el más lejano, los tramos externos se cancelan al restar lados opuestos. 3) Se obtiene a − c = d − b (o equivalentemente a + b = c + d).',
      tips: 'Cuidado con el orden de la resta: si a es el lado más cercano a la circunferencia y c su opuesto, entonces a − c = d − b (lados adyacentes suman igual por pares: a + b = c + d).'
    },

    // 8. Proporcionalidad y Semejanza
    { cat: '8. Proporcionalidad y Semejanza', level: 1, name: 'Teorema de Tales', graphKey: 'triangulo_oblicuo', params: { a: 6, b: 8, c: 9 }, tex: '\\frac{AB}{BC} = \\frac{DE}{EF}' },
    { cat: '8. Proporcionalidad y Semejanza', level: 1, name: 'Corolario de Tales en el triángulo', graphKey: 'triangulo_oblicuo', params: { a: 6, b: 8, c: 10 }, tex: 'MN \\parallel AC \\Rightarrow \\frac{BM}{MA} = \\frac{BN}{NC}' },
    { cat: '8. Proporcionalidad y Semejanza', level: 1, name: 'Razón de semejanza de triángulos', graphKey: 'triangulo_oblicuo', params: { a: 3, b: 4, c: 5 }, tex: '\\frac{a_1}{a_2} = \\frac{b_1}{b_2} = \\frac{c_1}{c_2} = \\frac{h_1}{h_2} = k' },
    { cat: '8. Proporcionalidad y Semejanza', level: 2, name: 'Teorema de la bisectriz interior', graphKey: 'triangulo_oblicuo', params: { a: 6, b: 8, c: 7 }, tex: '\\frac{a}{b} = \\frac{m}{n}' },
    { cat: '8. Proporcionalidad y Semejanza', level: 2, name: 'Teorema de la bisectriz exterior', graphKey: 'triangulo_oblicuo', params: { a: 8, b: 5, c: 6 }, tex: '\\frac{a}{b} = \\frac{m}{n}' },
    { cat: '8. Proporcionalidad y Semejanza', level: 2, name: 'Teorema del incentro', graphKey: 'triangulo_oblicuo', params: { a: 6, b: 8, c: 7 }, tex: '\\frac{BI}{ID} = \\frac{a + c}{b}' },
    { cat: '8. Proporcionalidad y Semejanza', level: 2, name: 'Paralela por el cruce de diagonales del trapecio', graphKey: 'trapecio', params: { B: 9, b: 3, h: 4 }, tex: 'x = \\frac{2Bb}{B + b}' },
    { cat: '8. Proporcionalidad y Semejanza', level: 3, name: 'Teorema de Menelao', graphKey: 'triangulo_oblicuo', params: { a: 6, b: 7, c: 8 }, tex: 'AM \\cdot BN \\cdot CP = MB \\cdot NC \\cdot AP' },
    { cat: '8. Proporcionalidad y Semejanza', level: 3, name: 'Teorema de Ceva', graphKey: 'triangulo_oblicuo', params: { a: 6, b: 7, c: 8 }, tex: 'AD \\cdot BE \\cdot CF = DB \\cdot EC \\cdot FA' },

    // 9. Relaciones Métricas (Triángulo y Circunferencia)
    { cat: '9. Relaciones Métricas (Triángulo y Circunferencia)', level: 1, name: 'Teorema de Pitágoras', graphKey: 'triangulo_rect', params: { a: 3, b: 4, c: 5 }, tex: 'a^2 + b^2 = c^2' },
    { cat: '9. Relaciones Métricas (Triángulo y Circunferencia)', level: 1, name: 'Relaciones en triángulo rectángulo', graphKey: 'triangulo_rect', params: { a: 6, b: 8, c: 10 }, tex: 'a^2 = c \\cdot m, \\qquad h^2 = m \\cdot n \\\\ a \\cdot b = c \\cdot h' },
    { cat: '9. Relaciones Métricas (Triángulo y Circunferencia)', level: 1, name: 'Inversa del cuadrado de la altura', graphKey: 'triangulo_rect', params: { a: 6, b: 8, c: 10 }, tex: '\\frac{1}{h^2} = \\frac{1}{a^2} + \\frac{1}{b^2}' },
    { cat: '9. Relaciones Métricas (Triángulo y Circunferencia)', level: 2, name: 'Teorema de las cuerdas', graphKey: 'circunferencia', params: { r: 5 }, tex: 'a \\cdot b = m \\cdot n' },
    { cat: '9. Relaciones Métricas (Triángulo y Circunferencia)', level: 2, name: 'Teorema de las secantes y la tangente', graphKey: 'circunferencia', params: { r: 5 }, tex: 'PA \\cdot PB = PC \\cdot PD, \\quad PT^2 = PA \\cdot PB' },
    { cat: '9. Relaciones Métricas (Triángulo y Circunferencia)', level: 2, name: 'Teorema de Euclides (proyección)', graphKey: 'triangulo_oblicuo', params: { a: 5, b: 6, c: 7 }, tex: 'a^2 = b^2 + c^2 \\mp 2cm' },
    { cat: '9. Relaciones Métricas (Triángulo y Circunferencia)', level: 2, name: 'Teorema de la mediana', graphKey: 'triangulo_oblicuo', params: { a: 5, b: 7, c: 8 }, tex: 'a^2 + b^2 = 2m_c^2 + \\frac{c^2}{2}' },
    { cat: '9. Relaciones Métricas (Triángulo y Circunferencia)', level: 3, name: 'Teorema de Stewart (ceviana)', graphKey: 'triangulo_oblicuo', params: { a: 6, b: 8, c: 7 }, tex: 'a^2 n + b^2 m = x^2 c + c \\cdot m \\cdot n' },
    { cat: '9. Relaciones Métricas (Triángulo y Circunferencia)', level: 3, name: 'Teorema de Ptolomeo', graphKey: 'circunferencia', params: { r: 5 }, tex: 'AC \\cdot BD = AB \\cdot CD + BC \\cdot AD' },

    // 10. Áreas de Regiones Poligonales
    { cat: '10. Áreas de Regiones Poligonales', level: 1, name: 'Área del triángulo y equilátero', graphKey: 'triangulo_oblicuo', params: { a: 6, b: 6, c: 6 }, tex: 'A = \\frac{b \\cdot h}{2} \\\\ A_{\\text{eq}} = \\frac{L^2\\sqrt{3}}{4}' },
    { cat: '10. Áreas de Regiones Poligonales', level: 1, name: 'Área del cuadrado y rectángulo', graphKey: 'cuadrilatero', params: { a: 6, b: 4, c: 6, d: 4 }, tex: 'A_{\\square} = L^2, \\quad A_{\\text{rect}} = b \\cdot h' },
    { cat: '10. Áreas de Regiones Poligonales', level: 1, name: 'Área del trapecio y rombo', graphKey: 'trapecio', params: { B: 8, b: 4, h: 3 }, tex: 'A_{\\text{trap}} = \\left(\\frac{B + b}{2}\\right)h \\\\ A_{\\text{rombo}} = \\frac{D \\cdot d}{2}' },
    { cat: '10. Áreas de Regiones Poligonales', level: 2, name: 'Fórmula trigonométrica del triángulo', graphKey: 'triangulo_oblicuo', params: { a: 5, b: 8, c: 7 }, tex: 'A = \\frac{a \\cdot b \\cdot \\sin\\theta}{2}' },
    { cat: '10. Áreas de Regiones Poligonales', level: 2, name: 'Fórmula de Herón', graphKey: 'triangulo_oblicuo', params: { a: 5, b: 6, c: 7 }, tex: 'A = \\sqrt{p(p - a)(p - b)(p - c)} \\\\ p = \\frac{a + b + c}{2}' },
    { cat: '10. Áreas de Regiones Poligonales', level: 2, name: 'Relación de áreas en triángulos semejantes', graphKey: 'triangulo_oblicuo', params: { a: 3, b: 4, c: 5 }, tex: '\\frac{A_1}{A_2} = \\left(\\frac{a_1}{a_2}\\right)^2 = k^2' },
    { cat: '10. Áreas de Regiones Poligonales', level: 2, name: 'Área de un polígono regular', graphKey: 'poligono', params: { n: 6, a: 4 }, tex: 'A = p \\cdot a_p = \\frac{n \\cdot L \\cdot a_p}{2}' },
    { cat: '10. Áreas de Regiones Poligonales', level: 3, name: 'Área en función del inradio y circunradio', graphKey: 'triangulo_oblicuo', params: { a: 5, b: 6, c: 7 }, tex: 'A = p \\cdot r = \\frac{a \\cdot b \\cdot c}{4R}' },
    { cat: '10. Áreas de Regiones Poligonales', level: 3, name: 'Fórmula de Brahmagupta (cuadrilátero inscrito)', graphKey: 'circunferencia', params: { r: 5 }, tex: 'A = \\sqrt{(p - a)(p - b)(p - c)(p - d)}' },

    // 11. Áreas de Regiones Circulares
    { cat: '11. Áreas de Regiones Circulares', level: 1, name: 'Área del círculo y longitud de circunferencia', graphKey: 'circunferencia', params: { r: 5 }, tex: 'A = \\pi r^2, \\quad L = 2\\pi r' },
        { cat: '11. Áreas de Regiones Circulares', level: 1, name: 'Área del semicírculo y cuadrante', graphKey: 'sector_circular', params: { r: 4, angle: 180 }, tex: 'A_{\\text{semi}} = \\frac{\\pi r^2}{2} \\\\ A_{\\text{cuad}} = \\frac{\\pi r^2}{4}' },
    { cat: '11. Áreas de Regiones Circulares', level: 1, name: 'Área del sector circular (en grados)', graphKey: 'sector_circular', params: { r: 6, theta: 60 }, tex: 'A = \\frac{\\pi r^2 \\theta}{360^\\circ}' },
    { cat: '11. Áreas de Regiones Circulares', level: 2, name: 'Área del sector circular (radianes y arco)', graphKey: 'sector_circular', params: { r: 6, theta: 60 }, tex: 'A = \\frac{\\theta r^2}{2} = \\frac{L \\cdot r}{2}' },
    { cat: '11. Áreas de Regiones Circulares', level: 2, name: 'Área de la corona circular', graphKey: 'circunferencia', params: { R: 6, r: 4, angle: 360 }, tex: 'A = \\pi(R^2 - r^2) = \\frac{\\pi \\cdot AB^2}{4}' },

    { cat: '11. Áreas de Regiones Circulares', level: 2, name: 'Área del trapecio circular', graphKey: 'sector_circular', params: { R: 6, r: 3, theta: 60 }, tex: 'A = \\frac{\\pi(R^2 - r^2)\\theta}{360^\\circ}' },
    { cat: '11. Áreas de Regiones Circulares', level: 3, name: 'Área del segmento circular', graphKey: 'sector_circular', params: { r: 6, theta: 60 }, tex: 'A = \\frac{\\pi r^2 \\theta}{360^\\circ} - \\frac{r^2 \\sin\\theta}{2}' },
    { cat: '11. Áreas de Regiones Circulares', level: 3, name: 'Lúnulas de Hipócrates', graphKey: 'triangulo_rect', params: { a: 3, b: 4, c: 5 }, tex: 'A_{\\text{lúnulas}} = A_{\\triangle ABC} = \\frac{a \\cdot b}{2}' },

    // 12. Geometría del Espacio (Diedros y Poliedros)
    { cat: '12. Geometría del Espacio (Diedros y Poliedros)', level: 1, name: 'Teorema de Euler en poliedros convexos', graphKey: 'cubo', params: { a: 4 }, tex: 'C + V = A + 2' },
    { cat: '12. Geometría del Espacio (Diedros y Poliedros)', level: 1, name: 'Teorema de las tres perpendiculares', graphKey: 'prisma', params: { a: 4, b: 3, h: 5 }, tex: 'L_1 \\perp P \\;\\land\\; L_2 \\perp L_3 \\Rightarrow L_4 \\perp L_3' },
    { cat: '12. Geometría del Espacio (Diedros y Poliedros)', level: 1, name: 'Suma de caras de un ángulo poliedro', graphKey: 'piramide', params: { a: 4, h: 5 }, tex: '0^\\circ < \\alpha_1 + \\alpha_2 + \\dots + \\alpha_n < 360^\\circ' },
    { cat: '12. Geometría del Espacio (Diedros y Poliedros)', level: 2, name: 'Número de aristas según tipo de caras', graphKey: 'octaedro', params: { a: 4 }, tex: 'A = \\frac{k_1 n_1 + k_2 n_2 + \\dots + k_m n_m}{2}' },
    { cat: '12. Geometría del Espacio (Diedros y Poliedros)', level: 2, name: 'Suma de ángulos internos de todas las caras', graphKey: 'cubo', params: { a: 4 }, tex: 'S_i = 360^\\circ(V - 2)' },
    { cat: '12. Geometría del Espacio (Diedros y Poliedros)', level: 2, name: 'Área de la proyección ortogonal', graphKey: 'prisma', params: { a: 5, b: 4, h: 3 }, tex: 'A_{\\text{proy}} = A \\cdot \\cos\\theta' },
    { cat: '12. Geometría del Espacio (Diedros y Poliedros)', level: 3, name: 'Propiedades de caras y diedros en triedro', graphKey: 'tetraedro', params: { a: 4 }, tex: '|b - c| < a < b + c \\\\ 180^\\circ < \\alpha + \\beta + \\gamma < 540^\\circ' },
    { cat: '12. Geometría del Espacio (Diedros y Poliedros)', level: 3, name: 'Número de diagonales de un poliedro', graphKey: 'dodecaedro', params: { a: 3 }, tex: 'D_p = \\frac{V(V - 1)}{2} - A - D_{\\text{caras}}' },

    // 13. Prisma y Cilindro
    { cat: '13. Prisma y Cilindro', level: 1, name: 'Área lateral y total del prisma recto', graphKey: 'prisma', params: { a: 4, b: 3, h: 6 }, tex: 'A_L = 2p_B \\cdot h, \\quad A_T = A_L + 2A_B' },
    { cat: '13. Prisma y Cilindro', level: 1, name: 'Volumen del prisma recto', graphKey: 'prisma', params: { a: 4, b: 3, h: 6 }, tex: 'V = A_B \\cdot h' },
    { cat: '13. Prisma y Cilindro', level: 1, name: 'Diagonal y volumen del ortoedro', graphKey: 'prisma', params: { a: 3, b: 4, h: 5 }, tex: 'd^2 = a^2 + b^2 + c^2, \\quad V = a \\cdot b \\cdot c' },
    { cat: '13. Prisma y Cilindro', level: 1, name: 'Áreas y volumen del cilindro recto', graphKey: 'cilindro', params: { r: 3, h: 6 }, tex: 'A_L = 2\\pi r h, \\qquad A_T = 2\\pi r(h + r) \\\\ V = \\pi r^2 h' },
    { cat: '13. Prisma y Cilindro', level: 2, name: 'Área total del ortoedro', graphKey: 'prisma', params: { a: 3, b: 4, h: 5 }, tex: 'A_T = 2(ab + bc + ac)' },
    { cat: '13. Prisma y Cilindro', level: 2, name: 'Prisma oblicuo (sección recta)', graphKey: 'prisma', params: { a: 4, b: 3, h: 6, tilt: 22 }, tex: 'A_L = 2p_{SR} \\cdot a_L \\\\ V = A_{SR} \\cdot a_L = A_B \\cdot h' },
    { cat: '13. Prisma y Cilindro', level: 2, name: 'Cilindro oblicuo (sección recta)', graphKey: 'cilindro', params: { r: 3, h: 6, tilt: 22 }, tex: 'A_L = 2p_{SR} \\cdot g \\\\ V = A_{SR} \\cdot g = A_B \\cdot h' },

    { cat: '13. Prisma y Cilindro', level: 3, name: 'Tronco de prisma triangular recto', graphKey: 'prisma', params: { a: 4, b: 4, h: 6 }, tex: 'V = A_B \\left(\\frac{a + b + c}{3}\\right)' },
    { cat: '13. Prisma y Cilindro', level: 3, name: 'Tronco de cilindro recto', graphKey: 'cilindro', params: { r: 3, h: 6 }, tex: 'e = \\frac{g_M + g_m}{2} \\\\ A_L = 2\\pi r e, \\qquad V = \\pi r^2 e' },

    // 14. Pirámide y Cono (incluye Troncos)
    { cat: '14. Pirámide y Cono (incluye Troncos)', level: 1, name: 'Área lateral y total de la pirámide regular', graphKey: 'piramide', params: { a: 4, h: 6 }, tex: 'A_L = p_B \\cdot A_p, \\quad A_T = A_L + A_B' },
    { cat: '14. Pirámide y Cono (incluye Troncos)', level: 1, name: 'Volumen de la pirámide', graphKey: 'piramide', params: { a: 4, h: 6 }, tex: 'V = \\frac{A_B \\cdot h}{3}' },
    { cat: '14. Pirámide y Cono (incluye Troncos)', level: 1, name: 'Áreas y volumen del cono circular recto', graphKey: 'cono', params: { r: 3, h: 4 }, tex: 'A_L = \\pi r g, \\qquad A_T = \\pi r(g + r) \\\\ V = \\frac{\\pi r^2 h}{3}' },
    { cat: '14. Pirámide y Cono (incluye Troncos)', level: 2, name: 'Generatriz y ángulo de desarrollo del cono', graphKey: 'cono', params: { r: 3, h: 4 }, tex: 'g^2 = r^2 + h^2 \\\\ \\theta = \\frac{360^\\circ \\cdot r}{g}' },
    { cat: '14. Pirámide y Cono (incluye Troncos)', level: 2, name: 'Cono equilátero', graphKey: 'cono', params: { r: 3, h: 5 }, tex: 'g = 2r, \\quad h = r\\sqrt{3}, \\quad A_T = 3\\pi r^2' },
    { cat: '14. Pirámide y Cono (incluye Troncos)', level: 2, name: 'Semejanza de pirámides y conos', graphKey: 'piramide', params: { a: 4, h: 6 }, tex: '\\frac{A_1}{A_2} = \\left(\\frac{h_1}{h_2}\\right)^2 \\\\ \\frac{V_1}{V_2} = \\left(\\frac{h_1}{h_2}\\right)^3' },
    { cat: '14. Pirámide y Cono (incluye Troncos)', level: 3, name: 'Tronco de pirámide regular', graphKey: 'tronco_piramide', params: { B: 6, b: 3, h: 4 }, tex: 'A_L = (p_1 + p_2)A_p \\\\ V = \\frac{h}{3}\\left(B_1 + B_2 + \\sqrt{B_1 B_2}\\right)' },
    { cat: '14. Pirámide y Cono (incluye Troncos)', level: 3, name: 'Área lateral y total del tronco de cono recto', graphKey: 'tronco_cono', params: { R: 5, r: 2, h: 4 }, tex: 'A_L = \\pi(R + r)g \\\\ A_T = \\pi(R + r)g + \\pi R^2 + \\pi r^2' },
    { cat: '14. Pirámide y Cono (incluye Troncos)', level: 3, name: 'Volumen del tronco de cono recto', graphKey: 'tronco_cono', params: { R: 5, r: 2, h: 4 }, tex: 'V = \\frac{\\pi h}{3}(R^2 + r^2 + Rr)' },

    // 15. Esfera y Sólidos de Revolución (Pappus-Guldin)
    { cat: '15. Esfera y Sólidos de Revolución (Pappus-Guldin)', level: 1, name: 'Área de la superficie esférica', graphKey: 'esfera', params: { r: 4 }, tex: 'A = 4\\pi R^2' },
    { cat: '15. Esfera y Sólidos de Revolución (Pappus-Guldin)', level: 1, name: 'Volumen de la esfera', graphKey: 'esfera', params: { r: 4 }, tex: 'V = \\frac{4}{3}\\pi R^3' },
    { cat: '15. Esfera y Sólidos de Revolución (Pappus-Guldin)', level: 1, name: 'Área total y volumen de la semiesfera', graphKey: 'semiesfera', params: { r: 4 }, tex: 'A_T = 3\\pi R^2, \\quad V = \\frac{2}{3}\\pi R^3' },
    { cat: '15. Esfera y Sólidos de Revolución (Pappus-Guldin)', level: 2, name: 'Área de zona esférica y casquete esférico', graphKey: 'esfera', params: { r: 5, hCap: 2 }, tex: 'A_{ZE} = A_{CE} = 2\\pi R h' },
    { cat: '15. Esfera y Sólidos de Revolución (Pappus-Guldin)', level: 2, name: 'Huso esférico y cuña esférica', graphKey: 'esfera', params: { r: 5, angle: 60 }, tex: 'A_H = \\frac{\\pi R^2 \\alpha}{90^\\circ} \\\\ V_C = \\frac{\\pi R^3 \\alpha}{270^\\circ}' },

    { cat: '15. Esfera y Sólidos de Revolución (Pappus-Guldin)', level: 2, name: 'Volumen del sector esférico', graphKey: 'esfera', params: { r: 5 }, tex: 'V_{SE} = \\frac{2}{3}\\pi R^2 h' },
    { cat: '15. Esfera y Sólidos de Revolución (Pappus-Guldin)', level: 3, name: 'Segmento esférico de una y dos bases', graphKey: 'esfera', params: { r: 5 }, tex: 'V_1 = \\frac{\\pi h^3}{6} + \\frac{\\pi h r^2}{2} \\\\ V_2 = \\frac{\\pi h^3}{6} + \\frac{\\pi h}{2}(r_1^2 + r_2^2)' },
    { cat: '15. Esfera y Sólidos de Revolución (Pappus-Guldin)', level: 3, name: 'Primer teorema de Pappus-Guldin (área)', graphKey: 'cilindro', params: { r: 4, h: 6 }, tex: 'A_{SG} = 2\\pi \\bar{x} \\cdot L' },
    { cat: '15. Esfera y Sólidos de Revolución (Pappus-Guldin)', level: 3, name: 'Segundo teorema de Pappus-Guldin (volumen)', graphKey: 'esfera', params: { r: 4 }, tex: 'V_{SG} = 2\\pi \\bar{x} \\cdot A' },

    // 16. Sólidos Platónicos
    { cat: '16. Sólidos Platónicos', level: 1, name: 'Hexaedro regular (cubo): diagonal, área y volumen', graphKey: 'cubo', params: { a: 4 }, tex: 'd = a\\sqrt{3}, \\quad A = 6a^2, \\quad V = a^3' },
    { cat: '16. Sólidos Platónicos', level: 1, name: 'Tetraedro regular: altura, área y volumen', graphKey: 'tetraedro', params: { a: 4 }, tex: 'h = \\frac{a\\sqrt{6}}{3}, \\qquad A = a^2\\sqrt{3} \\\\ V = \\frac{a^3\\sqrt{2}}{12}' },
    { cat: '16. Sólidos Platónicos', level: 1, name: 'Octaedro regular: diagonal, área y volumen', graphKey: 'octaedro', params: { a: 4 }, tex: 'd = a\\sqrt{2}, \\qquad A = 2a^2\\sqrt{3} \\\\ V = \\frac{a^3\\sqrt{2}}{3}' },
    { cat: '16. Sólidos Platónicos', level: 2, name: 'Dodecaedro regular: elementos', graphKey: 'dodecaedro', params: { a: 3 }, tex: 'C = 12, \\quad V = 20, \\quad A = 30 \\\\ \\text{caras: pentágonos regulares}' },
    { cat: '16. Sólidos Platónicos', level: 2, name: 'Icosaedro regular: elementos', graphKey: 'icosaedro', params: { a: 3 }, tex: 'C = 20, \\quad V = 12, \\quad A = 30 \\\\ \\text{caras: triángulos equiláteros}' },
    { cat: '16. Sólidos Platónicos', level: 2, name: 'Radios inscrito y circunscrito del cubo', graphKey: 'cubo', params: { a: 4 }, tex: 'r = \\frac{a}{2}, \\quad R = \\frac{a\\sqrt{3}}{2}' },
    { cat: '16. Sólidos Platónicos', level: 3, name: 'Radios inscrito y circunscrito del tetraedro regular', graphKey: 'tetraedro', params: { a: 4 }, tex: 'r = \\frac{a\\sqrt{6}}{12}, \\quad R = \\frac{a\\sqrt{6}}{4}' },
    { cat: '16. Sólidos Platónicos', level: 3, name: 'Radios inscrito y circunscrito del octaedro regular', graphKey: 'octaedro', params: { a: 4 }, tex: 'r = \\frac{a\\sqrt{6}}{6}, \\quad R = \\frac{a\\sqrt{2}}{2}' },
    { cat: '16. Sólidos Platónicos', level: 3, name: 'Área total del dodecaedro e icosaedro regular', graphKey: 'icosaedro', params: { a: 3 }, tex: 'A_{\\text{dod}} = 3a^2\\sqrt{25 + 10\\sqrt{5}} \\\\ A_{\\text{ico}} = 5a^2\\sqrt{3}' },
  ];

  if (Array.isArray(window.GEO_EXTRA_FORMULAS) && window.GEO_EXTRA_FORMULAS.length) {
    window.GEO_EXTRA_FORMULAS.forEach((item) => {
      if (item && typeof item === 'object' && item.name && item.tex) {
        FORMULAS.push({ cat: item.cat || '17. Teoría Complementaria', level: item.level || 1, ...item });
      }
    });
  }

  let FORMULA_FOLDERS = [...new Set(FORMULAS.map((f) => f.cat))];

  function rebuildFormulaFolders() {
    FORMULA_FOLDERS = [...new Set(FORMULAS.map((f) => f.cat))];
  }

  function registerExtraFormulas(list) {
    if (!Array.isArray(list) || !list.length) return;
    list.forEach((item) => {
      if (item && typeof item === 'object' && item.name && item.tex) {
        FORMULAS.push({ cat: item.cat || '17. Teoría Complementaria', level: item.level || 1, ...item });
      }
    });
    rebuildFormulaFolders();
    if (GeoApp.state?.activeTab === 'formulas') renderFormulasUI();
  }


  /* ==================== RENDERIZADO DEL FORMULARIO KATEX ==================== */

  function injectFormulaGlassStyles() {
    if (document.getElementById('geo-formulas-glass-styles')) return;
    const style = document.createElement('style');
    style.id = 'geo-formulas-glass-styles';
    style.textContent = `
      .fg-glass {
        background: rgba(255, 255, 255, 0.72);
        backdrop-filter: blur(20px) saturate(160%);
        -webkit-backdrop-filter: blur(20px) saturate(160%);
        border: 1px solid rgba(148, 163, 184, 0.28);
        box-shadow:
          inset 0 1px 0 rgba(255, 255, 255, 0.65),
          0 8px 24px -12px rgba(15, 23, 42, 0.14);
        transition: border-color 0.22s ease, box-shadow 0.22s ease, transform 0.22s ease, background 0.22s ease;
      }
      .dark .fg-glass {
        background: rgba(15, 23, 42, 0.58);
        border-color: rgba(148, 163, 184, 0.16);
        box-shadow:
          inset 0 1px 0 rgba(255, 255, 255, 0.18),
          0 10px 28px -12px rgba(2, 6, 23, 0.65);
      }
      .fg-interactive:hover,
      .fg-interactive:focus-visible {
        border-color: rgba(56, 189, 248, 0.58);
        box-shadow:
          inset 0 1px 0 rgba(255, 255, 255, 0.28),
          0 0 0 1px rgba(56, 189, 248, 0.28),
          0 10px 26px -10px rgba(56, 189, 248, 0.35),
          0 0 18px -6px rgba(139, 92, 246, 0.25);
        transform: translateY(-1px);
      }
      .fg-interactive:active {
        transform: translateY(0) scale(0.992);
      }
      .fg-folder-wrap {
        position: relative;
        padding-top: 16px;
      }
      .fg-folder-tab {
        position: absolute;
        top: 0;
        left: 14px;
        height: 20px;
        padding: 0 10px;
        border-radius: 10px 10px 0 0;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.03em;
        background: rgba(255, 255, 255, 0.8);
        border: 1px solid rgba(148, 163, 184, 0.28);
        border-bottom: none;
        backdrop-filter: blur(16px) saturate(160%);
        -webkit-backdrop-filter: blur(16px) saturate(160%);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.7);
        z-index: 1;
      }
      .dark .fg-folder-tab {
        background: rgba(30, 41, 59, 0.72);
        border-color: rgba(148, 163, 184, 0.18);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.18);
      }
      .fg-folder-card {
        border-radius: 16px;
        position: relative;
        z-index: 2;
      }
      .fg-pill {
        border: 1px solid transparent;
        transition: all 0.18s ease;
      }
      .fg-pill-active {
        background: linear-gradient(135deg, rgba(14, 165, 233, 0.22), rgba(139, 92, 246, 0.22));
        border-color: rgba(56, 189, 248, 0.55);
        box-shadow:
          inset 0 1px 0 rgba(255, 255, 255, 0.25),
          0 0 14px -4px rgba(56, 189, 248, 0.45);
      }
      .fg-tex-box {
        background: rgba(241, 245, 249, 0.65);
        border: 1px solid rgba(148, 163, 184, 0.22);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.55);
      }
      .dark .fg-tex-box {
        background: rgba(2, 6, 23, 0.46);
        border-color: rgba(148, 163, 184, 0.14);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08);
      }
      .fg-graph-btn {
        background: linear-gradient(135deg, rgba(14, 165, 233, 0.18), rgba(99, 102, 241, 0.18));
        border: 1px solid rgba(56, 189, 248, 0.42);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.28);
        transition: all 0.18s ease;
      }
      .fg-graph-btn:hover {
        background: linear-gradient(135deg, rgba(14, 165, 233, 0.88), rgba(99, 102, 241, 0.88));
        border-color: rgba(125, 211, 252, 0.85);
        color: #fff;
        box-shadow:
          inset 0 1px 0 rgba(255, 255, 255, 0.35),
          0 0 16px -4px rgba(56, 189, 248, 0.65);
      }
    `;
    document.head.appendChild(style);
  }

  function cleanFormulaCat(cat) {
    return String(cat || '').replace(/^\d+\.\s*/, '');
  }

  function getFormulaFolderIndex(cat) {
    const idx = FORMULA_FOLDERS.indexOf(cat);
    return idx >= 0 ? idx + 1 : 0;
  }

  function getFormulaBlock(cat) {
    const raw = String(cat || '');
    const m = raw.match(/^(\d+)/);
    if (m) return Number(m[1]) >= 12 ? 'espacio' : 'plana';
    const norm = normalizeFormulaText(raw);
    if (/espacio|rectas y planos|diedro|triedro|poliedro|prisma|piramide|cilindro|cono|esfera|solido|pappus|platonico/.test(norm)) {
      return 'espacio';
    }
    if (/plana|angulo|segmento|triangulo|poligono|cuadrilatero|circunferencia|metrica|area|semejanza|congruencia|proporcionalidad/.test(norm)) {
      return 'plana';
    }
    const idx = getFormulaFolderIndex(cat);
    return idx >= 12 ? 'espacio' : 'plana';
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getFormulaKind(f) {
    if (f && f.kind) {
      const k = normalizeFormulaText(f.kind);
      if (k.startsWith('teo')) return 'Teorema';
      if (k.startsWith('prop')) return 'Propiedad';
      if (k.startsWith('form')) return 'Fórmula';
      if (k.startsWith('postul')) return 'Postulado';
      if (k.startsWith('criter')) return 'Criterio';
    }
    const name = normalizeFormulaText(f && f.name);
    if (/teorema|pitagoras|thales|menelao|ceva|stewart|ptolomeo|poncelet|pitot|heron|euler|pappus/.test(name)) {
      return 'Teorema';
    }
    if (/propiedad|criterio|relacion|naturaleza|elementos|suma de|desigualdad/.test(name)) {
      return 'Propiedad';
    }
    return 'Fórmula';
  }

  function getFormulaKindBadge(kind) {
    if (kind === 'Teorema') {
      return 'bg-violet-500/15 text-violet-600 dark:text-violet-300 border border-violet-500/25';
    }
    if (kind === 'Propiedad') {
      return 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/25';
    }
    return 'bg-sky-500/15 text-sky-600 dark:text-sky-300 border border-sky-500/25';
  }

  function normalizeFormulaText(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  }

  let formulaSearchTimer = null;

  function mountFormulaCategories() {
    if (!dom.formulasGrid) return;
    injectFormulaGlassStyles();

    // Ocultar botones antiguos .formula-cat-btn si existen en index.html sin romper el DOM
    const legacyBtns = document.querySelectorAll('.formula-cat-btn');
    if (legacyBtns.length) {
      const legacyParent = legacyBtns[0].parentElement;
      legacyBtns.forEach((btn) => btn.classList.add('hidden'));
      if (legacyParent && legacyParent.children.length === legacyBtns.length) {
        legacyParent.classList.add('hidden');
      }
    }

    if (st.formulaCat !== 'Todos' && !FORMULA_FOLDERS.includes(st.formulaCat)) {
      st.formulaCat = 'Todos';
    }

    let toolbar = document.getElementById('formulas-glass-toolbar');
    if (!toolbar) {
      toolbar = document.createElement('div');
      toolbar.id = 'formulas-glass-toolbar';
      toolbar.className = 'fg-glass rounded-2xl p-2.5 mb-4 flex flex-col gap-2.5';
      dom.formulasGrid.parentNode.insertBefore(toolbar, dom.formulasGrid);
    }

    toolbar.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex flex-wrap items-center gap-1" role="group" aria-label="Filtrar por bloque">
          <button type="button" data-fg-block="all" class="fg-pill px-2.5 py-1 rounded-xl text-[11px] font-semibold">Todos</button>
          <button type="button" data-fg-block="plana" class="fg-pill px-2.5 py-1 rounded-xl text-[11px] font-semibold">Plana</button>
          <button type="button" data-fg-block="espacio" class="fg-pill px-2.5 py-1 rounded-xl text-[11px] font-semibold">Espacio</button>
        </div>

        <div class="relative flex-1 min-w-[200px] max-w-xs">
          <i data-lucide="search" class="w-3.5 h-3.5 opacity-55 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"></i>
          <input
            type="search"
            id="formulas-search-input"
            placeholder="Buscar fórmula, teorema o tema..."
            autocomplete="off"
            class="w-full pl-8 pr-3 py-1.5 rounded-xl text-xs bg-white/60 dark:bg-slate-950/50 border border-slate-300/60 dark:border-slate-700/70 outline-none focus:border-sky-400 transition"
          />
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-200/60 dark:border-slate-700/40">
        <div class="flex flex-wrap items-center gap-2">
          <div class="flex flex-wrap items-center gap-1" role="group" aria-label="Filtrar por nivel">
            <span class="text-[10px] uppercase tracking-wider font-bold opacity-55 mr-0.5">Nivel</span>
            <button type="button" data-fg-level="0" class="fg-pill px-2 py-0.5 rounded-lg text-[11px] font-semibold">Todos</button>
            <button type="button" data-fg-level="1" class="fg-pill px-2 py-0.5 rounded-lg text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">Esencial</button>
            <button type="button" data-fg-level="2" class="fg-pill px-2 py-0.5 rounded-lg text-[11px] font-semibold text-sky-600 dark:text-sky-400">Intermedio</button>
            <button type="button" data-fg-level="3" class="fg-pill px-2 py-0.5 rounded-lg text-[11px] font-semibold text-amber-600 dark:text-amber-400">Avanzado</button>
          </div>
          <div class="flex flex-wrap items-center gap-1" role="group" aria-label="Filtrar por tipo">
            <span class="text-[10px] uppercase tracking-wider font-bold opacity-55 mr-0.5">Tipo</span>
            <button type="button" data-fg-kind="all" class="fg-pill px-2 py-0.5 rounded-lg text-[11px] font-semibold">Todos</button>
            <button type="button" data-fg-kind="Fórmula" class="fg-pill px-2 py-0.5 rounded-lg text-[11px] font-semibold text-sky-600 dark:text-sky-300">Fórmula</button>
            <button type="button" data-fg-kind="Teorema" class="fg-pill px-2 py-0.5 rounded-lg text-[11px] font-semibold text-violet-600 dark:text-violet-300">Teorema</button>
            <button type="button" data-fg-kind="Propiedad" class="fg-pill px-2 py-0.5 rounded-lg text-[11px] font-semibold text-emerald-600 dark:text-emerald-300">Propiedad</button>
          </div>
        </div>
        <span id="formulas-toolbar-count" class="font-mono text-[10px] opacity-60"></span>
      </div>
    `;

    dom.formulasToolbar = toolbar;
    dom.formulasSearchInput = toolbar.querySelector('#formulas-search-input');
    dom.formulasToolbarCount = toolbar.querySelector('#formulas-toolbar-count');

    toolbar.querySelectorAll('[data-fg-block]').forEach((btn) => {
      btn.addEventListener('click', () => {
        st.formulaBlock = btn.dataset.fgBlock;
        if (st.formulaCat !== 'Todos' && st.formulaBlock !== 'all' && getFormulaBlock(st.formulaCat) !== st.formulaBlock) {
          st.formulaCat = 'Todos';
        }
        renderFormulasUI();
      });
    });

    toolbar.querySelectorAll('[data-fg-level]').forEach((btn) => {
      btn.addEventListener('click', () => {
        st.formulaLevel = Number(btn.dataset.fgLevel) || 0;
        renderFormulasUI();
      });
    });

    toolbar.querySelectorAll('[data-fg-kind]').forEach((btn) => {
      btn.addEventListener('click', () => {
        st.formulaKind = btn.dataset.fgKind || 'all';
        renderFormulasUI();
      });
    });

    dom.formulasSearchInput?.addEventListener('input', (e) => {
      st.formulaQuery = e.target.value || '';
      clearTimeout(formulaSearchTimer);
      formulaSearchTimer = setTimeout(() => {
        renderFormulasUI();
      }, 80);
    });
  }


  const SOLID_3D_KEYS = new Set([
    'cubo', 'tetraedro', 'octaedro', 'dodecaedro', 'icosaedro',
    'prisma', 'cilindro', 'piramide', 'cono', 'esfera',
    'tronco_cono', 'tronco_piramide',
  ]);

      function inferFormulaSceneMode(f) {
    if (!f) return 'base';
    if (f.sceneMode) return f.sceneMode;

    const norm = (s) =>
      String(s || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();

    const name = norm(f.name);
    const tex = norm(f.tex);
    const key = f.graphKey || '';
    const isTriKey = key === 'triangulo_oblicuo' || key === 'triangulo_rect';

    // 1. Escenas 3D específicas (sin leer f.cat)
    if (name.includes('tres perpendiculares')) return 'tres_perpendiculares';
    if (name.includes('proyeccion ortogonal')) return 'proyeccion_plano';
    if (
      (name.includes('euler') && !name.includes('cuadrilatero') && !name.includes('recta de euler')) ||
      name.includes('numero de aristas') ||
      name.includes('diagonales de un poliedro') ||
      name.includes('suma de angulos internos de todas las caras')
    ) {
      return 'poliedro_euler';
    }
    if (/diedro|triedro|angulo poliedro/.test(name)) return 'diedro_triedro';
    if (/pappus|guldin/.test(name)) return 'pappus_revolucion';
    if (/huso|cuna|sector esferico|segmento esferico|zona esferica/.test(name)) {
      return 'huso_sector_esfera';
    }
    if (/semejanza de piramides|semejanza de conos/.test(name)) return 'solidos_semejantes';
    if (
      (name.includes('tronco') && (name.includes('prisma') || name.includes('cilindro'))) ||
      (name.includes('oblicuo') && (name.includes('prisma') || name.includes('cilindro')))
    ) {
      return 'tronco_prisma_cilindro';
    }
    if (key === 'tronco_cono' || key === 'tronco_piramide' || name.includes('casquete')) {
      return 'tronco_casquete';
    }
    if (SOLID_3D_KEYS.has(key) && /inscrit|circunscrit/.test(name)) return 'solido_esfera';
    if (SOLID_3D_KEYS.has(key) || key === 'semiesfera') return 'base';

    // 2. Trigonometría y leyes en triángulos
    if (/ley de senos|ley de cosenos|\beuclides\b/.test(name)) return 'ley_senos_cosenos';
    if (
      key !== 'sector_circular' &&
      (/\\(sin|cos|tan)(?![a-z])/.test(tex) || name.includes('trigonometr'))
    ) {
      return 'trig_triangulo';
    }

    // 3. Ángulos y segmentos
    if (key === 'angulos') {
      if (name.includes('bisectriz')) return 'ang_bisectriz';
      if (name.includes('complement')) return 'ang_complemento';
      if (name.includes('suplement')) return 'ang_suplemento';
      if (/paralela|serrucho|alterno|conjugado|escalera/.test(name)) return 'ang_paralelas';
      return 'ang_simple';
    }
    if (/\bth?ales\b|proporcional/.test(name)) return 'thales';
    if (key === 'segmentos') return 'seg_basico';

    // 4. Polígonos estrella, triángulos y líneas notables
    if (name.includes('estrella')) return 'estrella_poligono';
    if (
      /bumeran|mariposa|pescadito|lunula|recta de euler|punto interior/.test(name) ||
      (isTriKey && /angulo exterior|angulos externos|suma de angulos internos/.test(name))
    ) {
      return 'tri_propiedades';
    }
    if (
      key !== 'trapecio' &&
      key !== 'angulos' &&
      key !== 'cuadrilatero' &&
      /menelao|ceva|stewart|apolonio|incentro|baricentro|bisectri|mediana/.test(name)
    ) {
      return 'ceviana_teoremas';
    }
    if (/pitagoras|relaciones en triangulo|inversa del cuadrado|naturaleza del triangulo/.test(name)) {
      return 'tri_relaciones';
    }
    if ((name.includes('semejanza') && !name.includes('relacion de areas')) || name.includes('congruencia')) {
      return 'tri_semejanza';
    }
    if (name.includes('relacion de areas')) return 'relacion_areas';
    if ((name.includes('base media') && isTriKey) || /mediatriz|altura/.test(name)) {
      return 'tri_lineas';
    }

    // 5. Circunferencia, áreas circulares, trapecio y polígonos
    if (/poncelet|inradio/.test(name)) return 'poncelet';
    if (/pitot|steiner/.test(name)) return 'pitot';
    if (/inscriptible|ptolomeo|brahmagupta/.test(name)) return 'inscriptible';
    if (name.includes('tangente') && /secante|exterior|radio/.test(name)) {
      return 'circ_tangente_secante';
    }
    if (name.includes('cuerda') || (key === 'circunferencia' && name.includes('angulo interior'))) {
      return 'circ_cuerdas';
    }
    if (key === 'sector_circular' || /corona|sector|semicirculo|cuadrante/.test(name)) {
      return 'corona_sector';
    }
    if (key === 'circunferencia') return 'circ_angulos';
    if (key === 'trapecio') return 'trapecio_aux';
    if (key === 'poligono') return 'poligono_diag';

    // Respaldo final seguro
    return 'base';
  }



    const FORMULA_LEVEL_SECTIONS = [
    {
      level: 1,
      title: '01 · Nivel Esencial',
      dotCls: 'bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.75)]',
      titleCls: 'text-emerald-600 dark:text-emerald-400',
      lineCls: 'from-emerald-500/40 to-transparent',
    },
    {
      level: 2,
      title: '02 · Nivel Intermedio',
      dotCls: 'bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.75)]',
      titleCls: 'text-sky-600 dark:text-sky-400',
      lineCls: 'from-sky-500/40 to-transparent',
    },
    {
      level: 3,
      title: '03 · Nivel Avanzado',
      dotCls: 'bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.75)]',
      titleCls: 'text-amber-600 dark:text-amber-400',
      lineCls: 'from-amber-500/40 via-violet-500/30 to-transparent',
    },
  ];

  let formulaTexObserver = null;

  function resetFormulaTexObserver() {
    if (formulaTexObserver) {
      formulaTexObserver.disconnect();
      formulaTexObserver = null;
    }
    if (typeof IntersectionObserver !== 'function') return;
    const rootEl = document.getElementById('view-formulas');
    formulaTexObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const span = entry.target;
          const rawTex = span.dataset.pendingTex;
          if (rawTex !== undefined) {
            delete span.dataset.pendingTex;
            GeoApp.renderTex?.(span, rawTex, true);
          }
          formulaTexObserver?.unobserve(span);
        });
      },
      { root: rootEl || null, rootMargin: '260px 0px', threshold: 0.01 }
    );
  }

  function observeFormulaTex(texSpan, texStr) {
    if (!texSpan) return;
    if (formulaTexObserver) {
      texSpan.dataset.pendingTex = texStr;
      texSpan.textContent = '…';
      formulaTexObserver.observe(texSpan);
    } else {
      GeoApp.renderTex?.(texSpan, texStr, true);
    }
  }

  function createFormulaCard(f, showFolderTag = false) {
    const card = document.createElement('div');
    card.className = 'fg-glass fg-interactive rounded-2xl p-3.5 flex flex-col justify-between gap-2.5';

    const top = document.createElement('div');
    top.className = 'flex items-start justify-between gap-2';

    const titleWrap = document.createElement('div');
    titleWrap.className = 'min-w-0 flex flex-col gap-1';

    const metaRow = document.createElement('div');
    metaRow.className = 'flex flex-wrap items-center gap-1.5';

    const kind = getFormulaKind(f);
    const kindBadge = document.createElement('span');
    kindBadge.className = `px-1.5 py-0.5 rounded-md text-[9.5px] font-bold uppercase tracking-wide shrink-0 ${getFormulaKindBadge(kind)}`;
    kindBadge.textContent = kind;
    metaRow.appendChild(kindBadge);

    if (showFolderTag) {
      const folderIdx = String(getFormulaFolderIndex(f.cat)).padStart(2, '0');
      const tag = document.createElement('span');
      tag.className = 'text-[10px] font-mono opacity-60 truncate';
      tag.textContent = `${folderIdx} · ${cleanFormulaCat(f.cat)}`;
      metaRow.appendChild(tag);
    }
    titleWrap.appendChild(metaRow);

    const nameEl = document.createElement('h4');
    nameEl.className = 'text-xs font-bold leading-snug';
    nameEl.textContent = f.name;
    titleWrap.appendChild(nameEl);

    const currentCourse = window.APP_COURSES && window.APP_COURSES[window.activeCourseId || 'geometria'];
    const canShow3D = !currentCourse || currentCourse.supports3D !== false;

    top.appendChild(titleWrap);
    if (canShow3D) {
      const btnGraph = document.createElement('button');
      btnGraph.type = 'button';
      btnGraph.className =
        'fg-graph-btn px-2.5 py-1 rounded-xl text-[11px] font-semibold shrink-0 inline-flex items-center gap-1 text-sky-600 dark:text-sky-300';
      btnGraph.innerHTML = '<i data-lucide="compass" class="w-3.5 h-3.5"></i><span>Graficar</span>';
      btnGraph.addEventListener('click', () => {
        if (GeoApp.motor3d && typeof GeoApp.motor3d.jumpToFormula === 'function') {
          GeoApp.motor3d.jumpToFormula({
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
      });
      top.appendChild(btnGraph);
    }

    const texBox = document.createElement('div');
    texBox.className = 'fg-tex-box rounded-xl px-3 py-2.5 overflow-x-auto flex items-center justify-center min-h-[48px]';
    const texSpan = document.createElement('span');
    texSpan.className = 'text-sm inline-block align-middle';
    observeFormulaTex(texSpan, f.tex);
    texBox.appendChild(texSpan);

    card.appendChild(top);
    card.appendChild(texBox);

    return card;
  }

  function renderGroupedFormulas(container, items, showFolderTag = false) {
    if (!items.length) {
      const empty = document.createElement('div');
      empty.className = 'fg-glass rounded-2xl p-6 text-center text-xs opacity-70';
      empty.textContent = 'No se encontraron fórmulas con los filtros actuales.';
      container.appendChild(empty);
      return;
    }

    for (const sec of FORMULA_LEVEL_SECTIONS) {
      if (st.formulaLevel && st.formulaLevel !== sec.level) continue;
      const groupItems = items.filter((f) => (f.level || 1) === sec.level);
      if (!groupItems.length) continue;

      const section = document.createElement('section');
      section.className = 'flex flex-col gap-2.5';

      const secHeader = document.createElement('div');
      secHeader.className = 'flex items-center gap-2 px-1';
      secHeader.innerHTML = `
        <span class="w-2 h-2 rounded-full shrink-0 ${sec.dotCls}"></span>
        <h3 class="text-xs font-extrabold tracking-wide uppercase ${sec.titleCls}">${sec.title}</h3>
        <span class="text-[10px] font-mono opacity-55">(${groupItems.length})</span>
        <span class="h-px flex-1 bg-gradient-to-r ${sec.lineCls}"></span>
      `;
      section.appendChild(secHeader);

      const grid = document.createElement('div');
      grid.className = 'grid grid-cols-1 md:grid-cols-2 gap-3';
      for (const f of groupItems) {
        grid.appendChild(createFormulaCard(f, showFolderTag));
      }
      section.appendChild(grid);
      container.appendChild(section);
    }
  }

  function renderFormulasUI() {
    if (!dom.formulasGrid) return;

    // Sincronizar estado visual de la barra superior
    if (dom.formulasToolbar) {
      dom.formulasToolbar.querySelectorAll('[data-fg-block]').forEach((btn) => {
        const active = btn.dataset.fgBlock === st.formulaBlock;
        btn.classList.toggle('fg-pill-active', active);
        btn.classList.toggle('opacity-70', !active);
      });
      dom.formulasToolbar.querySelectorAll('[data-fg-level]').forEach((btn) => {
        const active = Number(btn.dataset.fgLevel) === st.formulaLevel;
        btn.classList.toggle('fg-pill-active', active);
        btn.classList.toggle('opacity-70', !active);
      });
      dom.formulasToolbar.querySelectorAll('[data-fg-kind]').forEach((btn) => {
        const active = (btn.dataset.fgKind || 'all') === st.formulaKind;
        btn.classList.toggle('fg-pill-active', active);
        btn.classList.toggle('opacity-70', !active);
      });
    }
    if (dom.formulasSearchInput && dom.formulasSearchInput.value !== st.formulaQuery) {
      dom.formulasSearchInput.value = st.formulaQuery;
    }

    resetFormulaTexObserver();
    dom.formulasGrid.innerHTML = '';

    const rawQuery = String(st.formulaQuery || '').trim();
    const normQuery = normalizeFormulaText(rawQuery);
    const matchesKind = (f) => st.formulaKind === 'all' || getFormulaKind(f) === st.formulaKind;

    const visibleFolders = FORMULA_FOLDERS.filter((cat) => {
      if (st.formulaBlock === 'all') return true;
      return getFormulaBlock(cat) === st.formulaBlock;
    });

    // MODO 1: Buscador activo → resultados agrupados directamente por nivel
    if (normQuery) {
      const matched = FORMULAS.filter((f) => {
        if (st.formulaBlock !== 'all' && getFormulaBlock(f.cat) !== st.formulaBlock) return false;
        if (st.formulaLevel && (f.level || 1) !== st.formulaLevel) return false;
        if (!matchesKind(f)) return false;
        const hay = normalizeFormulaText(`${f.name} ${f.tex} ${cleanFormulaCat(f.cat)} ${getFormulaKind(f)}`);
        return hay.includes(normQuery);
      });

      if (dom.formulasToolbarCount) {
        dom.formulasToolbarCount.textContent = `${matched.length} resultados`;
      }

      const wrap = document.createElement('div');
      wrap.className = 'col-span-full flex flex-col gap-4';
      renderGroupedFormulas(wrap, matched, true);
      dom.formulasGrid.appendChild(wrap);
      GeoApp.refreshIcons?.();
      return;
    }

    // MODO 2: Vista de Carpetas Visuales (st.formulaCat === 'Todos')
    if (st.formulaCat === 'Todos') {
      const wrap = document.createElement('div');
      wrap.className = 'col-span-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5';

      let totalVisibleFormulas = 0;

      visibleFolders.forEach((cat) => {
        const folderIdx = getFormulaFolderIndex(cat);
        const block = getFormulaBlock(cat);
        const isSpace = block === 'espacio';
        const cleanTitle = escapeHtml(cleanFormulaCat(cat));

        const allInCat = FORMULAS.filter((f) => f.cat === cat);
        const filteredInCat = allInCat.filter((f) => {
          if (st.formulaLevel && (f.level || 1) !== st.formulaLevel) return false;
          if (!matchesKind(f)) return false;
          return true;
        });

        if (!filteredInCat.length) return;
        totalVisibleFormulas += filteredInCat.length;

        const c1 = allInCat.filter((f) => (f.level || 1) === 1).length;
        const c2 = allInCat.filter((f) => (f.level || 1) === 2).length;
        const c3 = allInCat.filter((f) => (f.level || 1) === 3).length;

        const folderWrap = document.createElement('div');
        folderWrap.className = 'fg-folder-wrap';

        const tab = document.createElement('div');
        tab.className = 'fg-folder-tab';
        tab.innerHTML = `
          <span class="font-mono ${isSpace ? 'text-violet-600 dark:text-violet-400' : 'text-sky-600 dark:text-sky-400'}">${String(folderIdx).padStart(2, '0')}</span>
          <span class="opacity-40">·</span>
          <span class="uppercase text-[9px] opacity-75">${isSpace ? 'Espacio' : 'Plana'}</span>
        `;

        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'fg-glass fg-interactive fg-folder-card w-full text-left p-3.5 flex flex-col gap-3';
        card.innerHTML = `
          <div class="flex items-start justify-between gap-2">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                isSpace
                  ? 'bg-violet-500/15 text-violet-500 dark:text-violet-300'
                  : 'bg-sky-500/15 text-sky-600 dark:text-sky-300'
              }">
                <i data-lucide="${isSpace ? 'box' : 'folder-open'}" class="w-4 h-4"></i>
              </div>
              <div class="min-w-0">
                <div class="text-xs font-bold leading-snug line-clamp-2">${cleanTitle}</div>
                <div class="text-[11px] opacity-60 font-mono mt-0.5">${filteredInCat.length} ${filteredInCat.length === 1 ? 'fórmula' : 'fórmulas'}</div>
              </div>
            </div>
            <i data-lucide="chevron-right" class="w-4 h-4 opacity-45 shrink-0 mt-1"></i>
          </div>

          <div class="flex items-center gap-2 pt-2 border-t border-slate-200/50 dark:border-slate-700/40 text-[10px] font-mono">
            <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-500/12 text-emerald-600 dark:text-emerald-400" title="Nivel Esencial">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>${c1}
            </span>
            <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-sky-500/12 text-sky-600 dark:text-sky-400" title="Nivel Intermedio">
              <span class="w-1.5 h-1.5 rounded-full bg-sky-400"></span>${c2}
            </span>
            <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-500/12 text-amber-600 dark:text-amber-400" title="Nivel Avanzado">
              <span class="w-1.5 h-1.5 rounded-full bg-amber-400"></span>${c3}
            </span>
          </div>
        `;

        card.addEventListener('click', () => {
          st.formulaCat = cat;
          renderFormulasUI();
        });

        folderWrap.appendChild(tab);
        folderWrap.appendChild(card);
        wrap.appendChild(folderWrap);
      });

      if (dom.formulasToolbarCount) {
        dom.formulasToolbarCount.textContent = `${visibleFolders.length} carpetas · ${totalVisibleFormulas} fórmulas`;
      }

      dom.formulasGrid.appendChild(wrap);
      GeoApp.refreshIcons?.();
      return;
    }

    // MODO 3: Vista Interna de Carpeta (con navegación < > y agrupación por nivel)
    const activeCat = st.formulaCat;
    const folderIdx = getFormulaFolderIndex(activeCat);
    const cleanTitle = escapeHtml(cleanFormulaCat(activeCat));
    const isSpace = getFormulaBlock(activeCat) === 'espacio';

    const navList = visibleFolders.includes(activeCat) ? visibleFolders : FORMULA_FOLDERS;
    const pos = navList.indexOf(activeCat);
    const prevCat = pos > 0 ? navList[pos - 1] : navList[navList.length - 1];
    const nextCat = pos >= 0 && pos < navList.length - 1 ? navList[pos + 1] : navList[0];

    const items = FORMULAS.filter((f) => {
      if (f.cat !== activeCat) return false;
      if (st.formulaLevel && (f.level || 1) !== st.formulaLevel) return false;
      if (!matchesKind(f)) return false;
      return true;
    });

    if (dom.formulasToolbarCount) {
      dom.formulasToolbarCount.textContent = `${items.length} fórmulas en carpeta`;
    }

    const wrap = document.createElement('div');
    wrap.className = 'col-span-full flex flex-col gap-4';

    const header = document.createElement('div');
    header.className = 'fg-glass rounded-2xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5';
    header.innerHTML = `
      <div class="flex items-center gap-2.5 min-w-0">
        <button type="button" id="btn-fg-back" class="fg-pill px-2.5 py-1 rounded-xl text-xs font-semibold inline-flex items-center gap-1 bg-slate-200/60 dark:bg-slate-800/70 hover:border-sky-400/60 transition shrink-0">
          <i data-lucide="arrow-left" class="w-3.5 h-3.5"></i>
          <span>Carpetas</span>
        </button>
        <div class="flex items-center gap-2 min-w-0">
          <span class="px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold shrink-0 ${
            isSpace
              ? 'bg-violet-500/15 text-violet-600 dark:text-violet-400'
              : 'bg-sky-500/15 text-sky-600 dark:text-sky-400'
          }">${String(folderIdx).padStart(2, '0')}</span>
          <h3 class="text-sm font-extrabold truncate">${cleanTitle}</h3>
        </div>
      </div>

      <div class="flex items-center gap-1 shrink-0">
        <button type="button" id="btn-fg-prev" title="Carpeta anterior: ${escapeHtml(cleanFormulaCat(prevCat))}" class="fg-pill w-8 h-8 rounded-xl inline-flex items-center justify-center bg-slate-200/50 dark:bg-slate-800/60 hover:border-sky-400/60 transition">
          <i data-lucide="chevron-left" class="w-4 h-4"></i>
        </button>
        <button type="button" id="btn-fg-next" title="Carpeta siguiente: ${escapeHtml(cleanFormulaCat(nextCat))}" class="fg-pill w-8 h-8 rounded-xl inline-flex items-center justify-center bg-slate-200/50 dark:bg-slate-800/60 hover:border-sky-400/60 transition">
          <i data-lucide="chevron-right" class="w-4 h-4"></i>
        </button>
      </div>
    `;

    header.querySelector('#btn-fg-back')?.addEventListener('click', () => {
      st.formulaCat = 'Todos';
      renderFormulasUI();
    });
    header.querySelector('#btn-fg-prev')?.addEventListener('click', () => {
      st.formulaCat = prevCat;
      renderFormulasUI();
    });
    header.querySelector('#btn-fg-next')?.addEventListener('click', () => {
      st.formulaCat = nextCat;
      renderFormulasUI();
    });

    wrap.appendChild(header);
    renderGroupedFormulas(wrap, items, false);
    dom.formulasGrid.appendChild(wrap);

    GeoApp.refreshIcons?.();
  }


  /* ==================== SELECTOR MULTI-MATERIA Y MODO SIN 3D ==================== */

  const COURSE_STYLE_ID = 'formulas-course-switcher-styles';
  const courseState = {
    courseId: null,
    folderKey: null,
    query: '',
  };
  let courseListenerBound = false;
  let courseSearchTimer = null;
  let courseTexObserver = null;

  function injectCourseSwitcherStyles() {
    if (document.getElementById(COURSE_STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = COURSE_STYLE_ID;
    style.textContent = `
      #formulas-course-bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
      }
      #formulas-course-bar .fc-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 12px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 650;
        line-height: 1.2;
        white-space: nowrap;
        overflow: visible;
        text-overflow: unset;
        border: 1px solid rgba(15, 23, 42, 0.09);
        background: rgba(255, 255, 255, 0.48);
        color: #334155;
        cursor: pointer;
        transition: transform 0.16s ease, background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease, box-shadow 0.16s ease;
      }
      .dark #formulas-course-bar .fc-pill {
        border-color: rgba(255, 255, 255, 0.11);
        background: rgba(255, 255, 255, 0.045);
        color: #cbd5e1;
      }
      #formulas-course-bar .fc-pill:not(:disabled):hover {
        transform: translateY(-1px);
        background: rgba(255, 255, 255, 0.80);
        border-color: rgba(15, 23, 42, 0.16);
        color: #0f172a;
      }
      .dark #formulas-course-bar .fc-pill:not(:disabled):hover {
        background: rgba(255, 255, 255, 0.10);
        border-color: rgba(255, 255, 255, 0.22);
        color: #f8fafc;
      }
      #formulas-course-bar .fc-pill.is-active {
        background: var(--fc-bg, rgba(14, 165, 233, 0.15));
        border-color: var(--fc-border, rgba(14, 165, 233, 0.36));
        color: var(--fc-text, #0369a1);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.65), 0 4px 12px rgba(15, 23, 42, 0.08);
      }
      .dark #formulas-course-bar .fc-pill.is-active {
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.20), 0 4px 14px rgba(0, 0, 0, 0.26);
      }
      #formulas-course-bar .fc-pill.is-soon {
        opacity: 0.62;
        cursor: not-allowed;
      }
      #formulas-course-bar .fc-soon-tag {
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 9.5px;
        font-weight: 700;
        padding: 2px 6px;
        border-radius: 999px;
        background: rgba(100, 116, 139, 0.14);
        color: inherit;
        opacity: 0.85;
      }
      #formulas-course-root .fc-folder-title,
      #formulas-course-root .fc-formula-title,
      #formulas-course-root .fc-course-title {
        white-space: normal;
        overflow: visible;
        text-overflow: unset;
        word-break: break-word;
      }
      #formulas-course-root .fc-accent-chip {
        background: var(--fc-bg, rgba(139, 92, 246, 0.12));
        border: 1px solid var(--fc-border, rgba(139, 92, 246, 0.26));
        color: var(--fc-text, #5b21b6);
      }
      #formulas-course-root .fc-detail-panel {
        background: rgba(15, 23, 42, 0.035);
        border: 1px solid rgba(15, 23, 42, 0.08);
        border-radius: 12px;
        padding: 10px 12px;
        font-size: 11.5px;
        line-height: 1.5;
      }
      .dark #formulas-course-root .fc-detail-panel {
        background: rgba(255, 255, 255, 0.04);
        border-color: rgba(255, 255, 255, 0.10);
      }
    `;
    document.head.appendChild(style);
  }

  function getCourseAccentVars(course) {
    const isDark = document.documentElement.classList.contains('dark');
    const a = course?.accent || {};
    const bg = isDark ? a.softBgDark || 'rgba(148, 163, 184, 0.12)' : a.softBgLight || 'rgba(148, 163, 184, 0.12)';
    const border = isDark ? a.borderDark || 'rgba(148, 163, 184, 0.26)' : a.borderLight || 'rgba(148, 163, 184, 0.26)';
    const text = isDark ? a.textDark || '#e2e8f0' : a.textLight || '#1e293b';
    return `--fc-bg:${bg};--fc-border:${border};--fc-text:${text};`;
  }

  function getRegisteredCourses() {
    const registry = window.APP_COURSES && typeof window.APP_COURSES === 'object' ? window.APP_COURSES : {};
    const order = Array.isArray(window.COURSE_ORDER) ? window.COURSE_ORDER : Object.keys(registry);
    return order.map((id) => registry[id]).filter(Boolean);
  }

  function resetCourseTexObserver() {
    if (courseTexObserver) {
      courseTexObserver.disconnect();
      courseTexObserver = null;
    }
    if (typeof IntersectionObserver !== 'function') return;
    const rootEl = document.getElementById('view-formulas');
    courseTexObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const span = entry.target;
          const rawTex = span.dataset.pendingTex;
          if (rawTex !== undefined) {
            delete span.dataset.pendingTex;
            GeoApp.renderTex?.(span, rawTex, true);
          }
          courseTexObserver?.unobserve(span);
        });
      },
      { root: rootEl || null, rootMargin: '260px 0px', threshold: 0.01 }
    );
  }

  function observeCourseTex(span, texStr) {
    if (!span) return;
    if (courseTexObserver) {
      span.dataset.pendingTex = texStr || '';
      span.textContent = '…';
      courseTexObserver.observe(span);
    } else {
      GeoApp.renderTex?.(span, texStr || '', true);
    }
  }

  function renderCourseBar() {
    const bar = document.getElementById('formulas-course-bar');
    if (!bar) return;

    const courses = getRegisteredCourses();
    if (!courses.length) return;

    const activeId = window.activeCourseId || 'geometria';
    bar.innerHTML = '';

    courses.forEach((course) => {
      const isComingSoon = course.status !== 'active';
      const isActive = !isComingSoon && course.id === activeId;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `fc-pill${isActive ? ' is-active' : ''}${isComingSoon ? ' is-soon' : ''}`;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
      btn.setAttribute('data-fc-course', course.id);
      btn.style.cssText = getCourseAccentVars(course);

      if (isComingSoon) {
        btn.disabled = true;
        btn.setAttribute('aria-disabled', 'true');
        btn.title = `${course.name} — Próximamente`;
      } else {
        btn.title = course.subtitle ? `${course.name}: ${course.subtitle}` : course.name;
      }

      btn.innerHTML = `
        <i data-lucide="${escapeHtml(course.icon || 'book-open')}" class="w-3.5 h-3.5 shrink-0"></i>
        <span>${escapeHtml(course.name)}</span>
        ${isComingSoon ? '<span class="fc-soon-tag">Próximamente</span>' : ''}
      `;

      if (!isComingSoon) {
        btn.addEventListener('click', () => {
          if (typeof window.setActiveCourse === 'function') {
            window.setActiveCourse(course.id);
          } else {
            window.activeCourseId = course.id;
            syncCourseView();
          }
        });
      }

      bar.appendChild(btn);
    });

    GeoApp.refreshIcons?.();
  }

  function buildCourseFolders(course, formulas) {
    const planned = Array.isArray(course?.plannedFolders) ? course.plannedFolders : [];
    const folderList = [];
    const normMap = new Map();

    const addFolder = (rawTitle) => {
      const key = String(rawTitle || '').trim();
      if (!key) return null;
      const clean = cleanFormulaCat(key);
      const norm = normalizeFormulaText(clean);
      if (normMap.has(norm)) return normMap.get(norm);
      const entry = {
        key,
        num: String(folderList.length + 1).padStart(2, '0'),
        title: clean || key,
        items: [],
      };
      folderList.push(entry);
      normMap.set(norm, entry);
      return entry;
    };

    planned.forEach((pf) => addFolder(pf));

    formulas.forEach((f, idx) => {
      if (!f) return;
      const rawCat = String(f.cat || f.folder || f.bloque || 'General').trim();
      const folder = addFolder(rawCat) || addFolder('General');
      if (folder) folder.items.push({ f, idx });
    });

    return folderList;
  }

  function createNon3DFormulaCard(f, folderTitle = null) {
    const lvl = Math.min(3, Math.max(1, Number(f.level) || 1));
    const lvlMeta = FORMULA_LEVEL_META[lvl] || FORMULA_LEVEL_META[1];
    const kind = f.kind ? String(f.kind) : '';
    const hasDetails = Boolean(f.explanation || f.proof || f.tips);

    const card = document.createElement('div');
    card.className = 'fg-glass fv2-card rounded-2xl p-3.5 flex flex-col justify-between gap-2.5';
    card.setAttribute('data-level', String(lvl));

    const top = document.createElement('div');
    top.className = 'flex items-start justify-between gap-2';

    const titleWrap = document.createElement('div');
    titleWrap.className = 'min-w-0 flex flex-col gap-0.5 flex-1';

    if (folderTitle) {
      const tag = document.createElement('span');
      tag.className = 'text-[10px] font-mono opacity-60 fc-folder-title';
      tag.textContent = folderTitle;
      titleWrap.appendChild(tag);
    }

    const nameEl = document.createElement('h4');
    nameEl.className = 'text-xs font-bold leading-snug fc-formula-title';
    nameEl.textContent = f.name || 'Fórmula';
    titleWrap.appendChild(nameEl);

    const badgesWrap = document.createElement('div');
    badgesWrap.className = 'flex items-center gap-1 shrink-0';
    badgesWrap.innerHTML = `
      <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold ${lvlMeta.cls}">${escapeHtml(lvlMeta.label)}</span>
      ${kind ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-500/12 opacity-80">${escapeHtml(kind)}</span>` : ''}
    `;

    top.appendChild(titleWrap);
    top.appendChild(badgesWrap);

    const texBox = document.createElement('div');
    texBox.className = 'fg-tex-box rounded-xl px-3 py-2.5 overflow-x-auto flex items-center justify-center min-h-[48px]';
    const texSpan = document.createElement('span');
    texSpan.className = 'text-sm inline-block align-middle';
    observeCourseTex(texSpan, f.tex || '');
    texBox.appendChild(texSpan);

    card.appendChild(top);
    card.appendChild(texBox);

    if (hasDetails) {
      const detailToggle = document.createElement('button');
      detailToggle.type = 'button';
      detailToggle.className =
        'self-start inline-flex items-center gap-1 text-[11px] font-semibold opacity-75 hover:opacity-100 transition';
      detailToggle.innerHTML = '<i data-lucide="info" class="w-3.5 h-3.5"></i><span>Ver explicación</span>';

      const detailBox = document.createElement('div');
      detailBox.className = 'hidden fc-detail-panel space-y-1.5';
      const sections = [];
      if (f.explanation) {
        sections.push(`<div><strong class="opacity-90">Explicación:</strong> ${escapeHtml(f.explanation)}</div>`);
      }
      if (f.proof) {
        sections.push(`<div><strong class="opacity-90">Justificación:</strong> ${escapeHtml(f.proof)}</div>`);
      }
      if (f.tips) {
        sections.push(`<div><strong class="opacity-90">Consejo:</strong> ${escapeHtml(f.tips)}</div>`);
      }
      detailBox.innerHTML = sections.join('');

      detailToggle.addEventListener('click', () => {
        const isHidden = detailBox.classList.toggle('hidden');
        detailToggle.innerHTML = isHidden
          ? '<i data-lucide="info" class="w-3.5 h-3.5"></i><span>Ver explicación</span>'
          : '<i data-lucide="chevron-up" class="w-3.5 h-3.5"></i><span>Ocultar explicación</span>';
        GeoApp.refreshIcons?.();
      });

      card.appendChild(detailToggle);
      card.appendChild(detailBox);
    }

    return card;
  }

  function ensureNonGeoShell(course) {
    const root = document.getElementById('formulas-course-root');
    if (!root) return null;

    if (root.dataset.renderedCourse !== course.id) {
      root.dataset.renderedCourse = course.id;
      root.style.cssText = getCourseAccentVars(course);
      root.innerHTML = `
        <div id="fc-toolbar" class="fg-glass rounded-2xl p-2.5 flex flex-wrap items-center justify-between gap-2.5">
          <div class="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-bold fc-accent-chip">
            <i data-lucide="${escapeHtml(course.icon || 'book-open')}" class="w-3.5 h-3.5 shrink-0"></i>
            <span class="fc-course-title">${escapeHtml(course.name)}</span>
          </div>

          <div class="relative flex-1 min-w-[200px] max-w-sm">
            <i data-lucide="search" class="w-3.5 h-3.5 opacity-55 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"></i>
            <input
              type="search"
              id="fc-search-input"
              placeholder="Buscar fórmula, teorema o bloque en ${escapeHtml(course.name)}..."
              autocomplete="off"
              class="w-full pl-8 pr-3 py-1.5 rounded-full text-xs bg-white/70 dark:bg-slate-950/50 border border-slate-300/60 dark:border-slate-700/70 outline-none focus:border-sky-400 transition"
            />
          </div>

          <span id="fc-count" class="font-mono text-[11px] opacity-65 px-1 shrink-0"></span>
        </div>

        <div id="fc-content" class="space-y-4"></div>
      `;

      const searchInput = root.querySelector('#fc-search-input');
      if (searchInput) {
        searchInput.value = courseState.query || '';
        searchInput.addEventListener('input', (e) => {
          courseState.query = e.target.value || '';
          clearTimeout(courseSearchTimer);
          courseSearchTimer = setTimeout(() => {
            renderNonGeoContent(course);
          }, 70);
        });
      }
    } else {
      root.style.cssText = getCourseAccentVars(course);
    }

    return root;
  }

  function renderNonGeoContent(course) {
    const root = ensureNonGeoShell(course);
    if (!root) return;

    const content = root.querySelector('#fc-content');
    const countEl = root.querySelector('#fc-count');
    const searchInput = root.querySelector('#fc-search-input');
    if (!content) return;

    if (searchInput && searchInput.value !== courseState.query) {
      searchInput.value = courseState.query;
    }

    resetCourseTexObserver();
    content.innerHTML = '';

    const rawFormulas = typeof window.getCourseFormulas === 'function' ? window.getCourseFormulas(course.id) : [];
    const formulas = Array.isArray(rawFormulas) ? rawFormulas : [];
    const folders = buildCourseFolders(course, formulas);
    const hasFormulas = formulas.length > 0;
    const normQuery = normalizeFormulaText(String(courseState.query || '').trim());

    // MODO 1: Buscador en vivo
    if (normQuery) {
      if (!hasFormulas) {
        const matchedFolders = folders.filter((fl) => normalizeFormulaText(`${fl.num} ${fl.title}`).includes(normQuery));
        if (countEl) {
          countEl.textContent = `${matchedFolders.length} ${matchedFolders.length === 1 ? 'bloque' : 'bloques'} · Fórmulas por cargar`;
        }
        if (!matchedFolders.length) {
          const empty = document.createElement('div');
          empty.className = 'fg-glass rounded-2xl p-6 text-center text-xs opacity-75';
          empty.textContent = `No se encontraron bloques de ${course.name} para esa búsqueda.`;
          content.appendChild(empty);
        } else {
          content.appendChild(buildNonGeoFolderGrid(course, matchedFolders, false));
        }
        GeoApp.refreshIcons?.();
        return;
      }

      const matched = [];
      folders.forEach((fl) => {
        fl.items.forEach(({ f, idx }) => {
          const hay = normalizeFormulaText(`${f.name || ''} ${fl.title} ${f.tex || ''} ${f.kind || ''} ${f.explanation || ''}`);
          if (hay.includes(normQuery)) {
            matched.push({ f, folder: fl, idx });
          }
        });
      });

      matched.sort((a, b) => (Number(a.f.level) || 1) - (Number(b.f.level) || 1) || a.idx - b.idx);

      if (countEl) {
        countEl.textContent = `${matched.length} ${matched.length === 1 ? 'resultado' : 'resultados'}`;
      }

      if (!matched.length) {
        const empty = document.createElement('div');
        empty.className = 'fg-glass rounded-2xl p-6 text-center text-xs opacity-75';
        empty.textContent = `No se encontraron fórmulas de ${course.name} para esa búsqueda.`;
        content.appendChild(empty);
      } else {
        const grid = document.createElement('div');
        grid.className = 'grid grid-cols-1 md:grid-cols-2 gap-3';
        matched.forEach(({ f, folder }) => {
          grid.appendChild(createNon3DFormulaCard(f, `${folder.num} · ${folder.title}`));
        });
        content.appendChild(grid);
      }

      GeoApp.refreshIcons?.();
      return;
    }

    // MODO 2: Cuadrícula de bloques / carpetas del curso
    if (!courseState.folderKey) {
      if (countEl) {
        if (!hasFormulas) {
          countEl.textContent = `${folders.length} ${folders.length === 1 ? 'bloque' : 'bloques'} · Fórmulas por cargar`;
        } else {
          countEl.textContent = `${folders.length} carpetas · ${formulas.length} ${formulas.length === 1 ? 'fórmula' : 'fórmulas'}`;
        }
      }

      if (!folders.length) {
        const empty = document.createElement('div');
        empty.className = 'fg-glass rounded-2xl p-6 text-center text-xs opacity-75';
        empty.textContent = `Aún no hay bloques cargados para ${course.name}.`;
        content.appendChild(empty);
      } else {
        content.appendChild(buildNonGeoFolderGrid(course, folders, hasFormulas));
      }

      GeoApp.refreshIcons?.();
      return;
    }

    // MODO 3: Vista interior de un bloque / carpeta
    const activeFolder = folders.find((fl) => fl.key === courseState.folderKey) || folders[0];
    if (!activeFolder) {
      courseState.folderKey = null;
      renderNonGeoContent(course);
      return;
    }

    const pos = folders.findIndex((fl) => fl.key === activeFolder.key);
    const prevFolder = pos > 0 ? folders[pos - 1] : folders[folders.length - 1];
    const nextFolder = pos >= 0 && pos < folders.length - 1 ? folders[pos + 1] : folders[0];
    const folderItems = activeFolder.items
      .slice()
      .sort((a, b) => (Number(a.f.level) || 1) - (Number(b.f.level) || 1) || a.idx - b.idx);

    if (countEl) {
      countEl.textContent = folderItems.length
        ? `${folderItems.length} ${folderItems.length === 1 ? 'fórmula' : 'fórmulas'} en bloque`
        : 'Fórmulas por cargar';
    }

    const header = document.createElement('div');
    header.className = 'fg-glass rounded-2xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5';
    header.innerHTML = `
      <div class="flex items-center gap-2.5 min-w-0 flex-1">
        <button type="button" id="fc-back" class="fg-pill px-2.5 py-1 rounded-full text-xs font-semibold inline-flex items-center gap-1 bg-slate-200/60 dark:bg-slate-800/70 transition shrink-0">
          <i data-lucide="arrow-left" class="w-3.5 h-3.5"></i>
          <span>Bloques</span>
        </button>
        <div class="flex items-center gap-2 min-w-0">
          <span class="px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold shrink-0 fc-accent-chip">${escapeHtml(activeFolder.num)}</span>
          <h3 class="text-sm font-extrabold leading-snug fc-folder-title">${escapeHtml(activeFolder.title)}</h3>
        </div>
      </div>

      <div class="flex items-center gap-1 shrink-0">
        <button type="button" id="fc-prev" title="Bloque anterior: ${escapeHtml(prevFolder.title)}" class="fg-pill w-8 h-8 rounded-full inline-flex items-center justify-center bg-slate-200/50 dark:bg-slate-800/60 transition">
          <i data-lucide="chevron-left" class="w-4 h-4"></i>
        </button>
        <button type="button" id="fc-next" title="Bloque siguiente: ${escapeHtml(nextFolder.title)}" class="fg-pill w-8 h-8 rounded-full inline-flex items-center justify-center bg-slate-200/50 dark:bg-slate-800/60 transition">
          <i data-lucide="chevron-right" class="w-4 h-4"></i>
        </button>
      </div>
    `;

    header.querySelector('#fc-back')?.addEventListener('click', () => {
      courseState.folderKey = null;
      renderNonGeoContent(course);
    });
    header.querySelector('#fc-prev')?.addEventListener('click', () => {
      courseState.folderKey = prevFolder.key;
      renderNonGeoContent(course);
    });
    header.querySelector('#fc-next')?.addEventListener('click', () => {
      courseState.folderKey = nextFolder.key;
      renderNonGeoContent(course);
    });

    content.appendChild(header);

    if (!folderItems.length) {
      const emptyCard = document.createElement('div');
      emptyCard.className = 'fg-glass rounded-2xl p-6 text-center space-y-2';
      emptyCard.innerHTML = `
        <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold fc-accent-chip">
          <i data-lucide="layers" class="w-3.5 h-3.5"></i>
          <span>Fórmulas por cargar</span>
        </div>
        <p class="text-xs opacity-75 max-w-md mx-auto leading-relaxed">
          La estructura del bloque <strong>${escapeHtml(activeFolder.title)}</strong> ya está lista para recibir sus fórmulas KaTeX y teoremas de ${escapeHtml(course.name)}.
        </p>
      `;
      content.appendChild(emptyCard);
    } else {
      for (const sec of FORMULA_LEVEL_SECTIONS) {
        const groupItems = folderItems.filter(({ f }) => (Number(f.level) || 1) === sec.level);
        if (!groupItems.length) continue;

        const section = document.createElement('section');
        section.className = 'flex flex-col gap-2.5';

        const secHeader = document.createElement('div');
        secHeader.className = 'flex items-center gap-2 px-1 pt-1';
        secHeader.innerHTML = `
          <span class="w-2 h-2 rounded-full shrink-0 ${sec.dotCls}"></span>
          <h4 class="text-xs font-extrabold tracking-wide uppercase ${sec.titleCls}">${sec.title}</h4>
          <span class="text-[10px] font-mono opacity-55">(${groupItems.length})</span>
          <span class="h-px flex-1 bg-gradient-to-r ${sec.lineCls}"></span>
        `;
        section.appendChild(secHeader);

        const grid = document.createElement('div');
        grid.className = 'grid grid-cols-1 md:grid-cols-2 gap-3';
        groupItems.forEach(({ f }) => {
          grid.appendChild(createNon3DFormulaCard(f, null));
        });
        section.appendChild(grid);
        content.appendChild(section);
      }
    }

    GeoApp.refreshIcons?.();
  }

  function buildNonGeoFolderGrid(course, folders, hasFormulas) {
    const grid = document.createElement('div');
    grid.className = 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5';

    folders.forEach((folder) => {
      const count = folder.items.length;
      const folderWrap = document.createElement('div');
      folderWrap.className = 'fg-folder-wrap';

      const tab = document.createElement('div');
      tab.className = 'fg-folder-tab';
      tab.innerHTML = `
        <span class="font-mono font-bold" style="color: var(--fc-text);">${escapeHtml(folder.num)}</span>
        <span class="opacity-40">·</span>
        <span class="uppercase text-[9px] opacity-75">${escapeHtml(course.name)}</span>
      `;

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'fg-glass fg-interactive fg-folder-card w-full text-left p-3.5 flex flex-col justify-between gap-3';

      let footerHtml = '';
      if (count === 0) {
        footerHtml = `
          <div class="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/50 dark:border-slate-700/40">
            <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-semibold fc-accent-chip">Fórmulas por cargar</span>
            <span class="text-[10px] font-mono opacity-55">${hasFormulas ? '0 fórmulas' : 'Bloque listo'}</span>
          </div>
        `;
      } else {
        const c1 = folder.items.filter(({ f }) => (Number(f.level) || 1) === 1).length;
        const c2 = folder.items.filter(({ f }) => (Number(f.level) || 1) === 2).length;
        const c3 = folder.items.filter(({ f }) => (Number(f.level) || 1) === 3).length;
        footerHtml = `
          <div class="flex items-center gap-2 pt-2 border-t border-slate-200/50 dark:border-slate-700/40 text-[10px] font-mono">
            <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-500/12 text-emerald-600 dark:text-emerald-400" title="Nivel Esencial">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>${c1}
            </span>
            <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-sky-500/12 text-sky-600 dark:text-sky-400" title="Nivel Intermedio">
              <span class="w-1.5 h-1.5 rounded-full bg-sky-400"></span>${c2}
            </span>
            <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-500/12 text-amber-600 dark:text-amber-400" title="Nivel Avanzado">
              <span class="w-1.5 h-1.5 rounded-full bg-amber-400"></span>${c3}
            </span>
          </div>
        `;
      }

      card.innerHTML = `
        <div class="flex items-start justify-between gap-2.5">
          <div class="flex items-start gap-2.5 min-w-0">
            <div class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 fc-accent-chip">
              <i data-lucide="${escapeHtml(course.icon || 'folder-open')}" class="w-4 h-4"></i>
            </div>
            <div class="min-w-0">
              <div class="text-xs font-bold leading-snug fc-folder-title">${escapeHtml(folder.title)}</div>
              <div class="text-[11px] opacity-60 font-mono mt-0.5">${
                count > 0 ? `${count} ${count === 1 ? 'fórmula' : 'fórmulas'}` : 'Estructura lista'
              }</div>
            </div>
          </div>
          <i data-lucide="chevron-right" class="w-4 h-4 opacity-45 shrink-0 mt-1"></i>
        </div>
        ${footerHtml}
      `;

      card.addEventListener('click', () => {
        courseState.folderKey = folder.key;
        renderNonGeoContent(course);
      });

      folderWrap.appendChild(tab);
      folderWrap.appendChild(card);
      grid.appendChild(folderWrap);
    });

    return grid;
  }

  function syncCourseView(resetSubState = false) {
    injectCourseSwitcherStyles();
    renderCourseBar();

    const v2Root = document.getElementById('formulas-v2-root');
    const courseRoot = document.getElementById('formulas-course-root');
    if (!v2Root || !courseRoot) return;

    const activeId = window.activeCourseId || 'geometria';
    const course = window.APP_COURSES && window.APP_COURSES[activeId];

    if (resetSubState || courseState.courseId !== activeId) {
      courseState.courseId = activeId;
      courseState.folderKey = null;
      courseState.query = '';
    }

    if (!course || activeId === 'geometria') {
      v2Root.classList.remove('hidden');
      courseRoot.classList.add('hidden');
      if (GeoApp.state?.activeTab === 'formulas') {
        GeoApp.inicio?.renderFormulas?.();
      }
      return;
    }

    v2Root.classList.add('hidden');
    courseRoot.classList.remove('hidden');
    renderNonGeoContent(course);
  }

  function handleCourseChange() {
    syncCourseView(true);
  }

  function isFormulasGridVisible() {
    const grid = dom.formulasGrid;
    if (!grid) return false;
    if (typeof grid.getClientRects === 'function' && grid.getClientRects().length === 0) return false;
    return true;
  }

  function init() {
    if (initialized) return;
    initialized = true;

    dom.formulasGrid = document.getElementById('formulas-grid');

    injectFormulaGlassStyles();
    injectCourseSwitcherStyles();
    mountFormulaCategories();

    if (!courseListenerBound) {
      courseListenerBound = true;
      window.addEventListener('coursechange', handleCourseChange);
    }

    window.addEventListener('load', () => {
      if (GeoApp.state?.activeTab === 'formulas') {
        syncCourseView(false);
        if (isFormulasGridVisible()) renderFormulasUI();
      }
    });

    GeoApp.on?.('tabChange', ({ tab }) => {
      if (tab === 'formulas') {
        syncCourseView(false);
        if (isFormulasGridVisible()) renderFormulasUI();
      }
    });

    GeoApp.on?.('themeChange', () => {
      renderCourseBar();
      const activeId = window.activeCourseId || 'geometria';
      const course = window.APP_COURSES && window.APP_COURSES[activeId];
      if (course && activeId !== 'geometria') {
        const courseRoot = document.getElementById('formulas-course-root');
        if (courseRoot) courseRoot.style.cssText = getCourseAccentVars(course);
      }
    });

    syncCourseView(false);
    if (isFormulasGridVisible()) renderFormulasUI();
  }

  GeoApp.formulas = {
    init,
    FORMULAS,
    get FORMULA_FOLDERS() {
      return FORMULA_FOLDERS;
    },
    registerExtraFormulas,
    injectFormulaGlassStyles,
    syncCourseView,
  };
})();
