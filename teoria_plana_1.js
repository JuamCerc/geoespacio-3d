/**
 * teoria_plana_1.js — Bloque 1: Ángulos, Triángulos, Congruencia y Notables
 * Se registra automáticamente en window.GEO_EXTRA_FORMULAS antes de ejercicios.js.
 */
(function () {
  window.GEO_EXTRA_FORMULAS = window.GEO_EXTRA_FORMULAS || [];

  window.GEO_EXTRA_FORMULAS.push(
    // ==================== 2. ÁNGULOS Y PARALELAS ====================
    {
      cat: '2. Ángulos y Paralelas',
      level: 1,
      kind: 'Propiedad',
      name: 'Clasificación de ángulos según su medida',
      graphKey: 'angulos',
      sceneMode: 'ang_clasificacion',
      params: { angle: 42, beta: 128 },
      tex: '0^\\circ < \\alpha_{\\text{agudo}} < 90^\\circ, \\quad \\alpha_{\\text{recto}} = 90^\\circ, \\quad 90^\\circ < \\beta_{\\text{obtuso}} < 180^\\circ',
      explanation: 'Todo ángulo geométrico convexo se clasifica comparando su abertura con el ángulo recto (90°) y el ángulo llano (180°).',
      proof: 'Tomando un rayo fijo OA y una perpendicular en O (90°), cualquier rayo interior al primer cuadrante forma un ángulo agudo; al cruzar la perpendicular hacia la prolongación opuesta forma un ángulo obtuso hasta completar 180° (llano).',
      tips: 'En problemas con condiciones "si el ángulo es agudo/obtuso", traduce inmediatamente a la inecuación 0° < α < 90° o 90° < β < 180° para acotar valores enteros.'
    },
    {
      cat: '2. Ángulos y Paralelas',
      level: 1,
      kind: 'Propiedad',
      name: 'Ángulos opuestos por el vértice y par lineal',
      graphKey: 'angulos',
      sceneMode: 'ang_opuestos',
      params: { angle: 52 },
      tex: '\\alpha = \\beta, \\qquad \\alpha + \\theta = 180^\\circ',
      explanation: 'Al intersecarse dos rectas, los ángulos opuestos por el vértice tienen igual medida, y dos ángulos adyacentes sobre una misma recta suman 180° (par lineal).',
      proof: 'Como θ forma par lineal con α (α + θ = 180°) y también con β (β + θ = 180°), al restar ambas igualdades se obtiene α = β.',
      tips: 'Úsalo para trasladar ángulos conocidos al otro lado de una intersección sin introducir nuevas incógnitas.'
    },
    {
      cat: '2. Ángulos y Paralelas',
      level: 1,
      kind: 'Propiedad',
      name: 'Ángulos sobre una recta y alrededor de un punto',
      graphKey: 'angulos',
      sceneMode: 'ang_alrededor',
      params: { angle: 45, beta: 65 },
      tex: '\\alpha + \\beta + \\theta = 180^\\circ \\; (\\text{recta}), \\qquad \\sum \\omega_i = 360^\\circ \\; (\\text{punto})',
      explanation: 'Los ángulos consecutivos a un mismo lado de una recta suman 180°, mientras que los ángulos consecutivos que rodean completamente a un punto suman 360°.',
      proof: 'Una recta divide el plano en dos semiplanos de 180° cada uno; al unir ambos semiplanos alrededor del vértice O se completa una vuelta entera de 360°.',
      tips: 'Si ves varios rayos partiendo de un mismo vértice sobre una línea recta, plantea de inmediato la suma igual a 180°.'
    },
    {
      cat: '2. Ángulos y Paralelas',
      level: 2,
      kind: 'Teorema',
      name: 'Ángulos de lados paralelos o perpendiculares',
      graphKey: 'angulos',
      sceneMode: 'ang_lados_paralelos',
      params: { angle: 55 },
      tex: '\\alpha = \\beta \\; (\\text{mismo sentido}) \\quad \\lor \\quad \\alpha + \\beta = 180^\\circ \\; (\\text{sentido opuesto})',
      explanation: 'Dos ángulos cuyos lados son respectivamente paralelos (o respectivamente perpendiculares) son congruentes si ambos son agudos u obtusos, o suplementarios si uno es agudo y el otro obtuso.',
      proof: 'Prolongando los lados hasta cortarse, los ángulos correspondientes entre paralelas trasladan α hasta coincidir con β o formar su suplemento.',
      tips: 'En rectángulos o alturas cruzadas, busca pares de lados perpendiculares: te permiten igualar ángulos agudos al instante.'
    },
    {
      cat: '2. Ángulos y Paralelas',
      level: 2,
      kind: 'Teorema',
      name: 'Bisectrices de dos ángulos adyacentes suplementarios',
      graphKey: 'angulos',
      sceneMode: 'ang_bisectrices_sup',
      params: { angle: 64 },
      tex: '2\\alpha + 2\\beta = 180^\\circ \\implies m\\angle MON = \\alpha + \\beta = 90^\\circ',
      explanation: 'Las bisectrices OM y ON de dos ángulos adyacentes que forman un par lineal son siempre perpendiculares entre sí.',
      proof: 'Si m∠AOB = 2α y m∠BOC = 2β sobre la recta AOC, entonces 2α + 2β = 180°. Dividiendo entre 2 resulta α + β = 90°, que es exactamente m∠MON.',
      tips: 'Atajo clásico: si dos bisectrices salen de un par lineal, el ángulo entre ellas vale 90° sin importar cuánto midan los ángulos originales.'
    },

    // ==================== 3. TRIÁNGULOS Y PROPIEDADES ====================
    {
      cat: '3. Triángulos y Propiedades',
      level: 1,
      kind: 'Teorema',
      name: 'Correspondencia lado-ángulo en el triángulo',
      graphKey: 'triangulo_oblicuo',
      sceneMode: 'tri_correspondencia',
      params: { a: 7, b: 4.5, c: 5.5 },
      tex: 'a > b \\iff \\alpha > \\beta',
      explanation: 'En todo triángulo, a mayor lado se opone mayor ángulo y recíprocamente; si dos lados son iguales, sus ángulos opuestos también lo son.',
      proof: 'Si BC = a > AC = b, se toma D sobre BC tal que CD = b; en el isósceles ACD resulta ∠CAD = ∠CDA > ∠B por ángulo exterior, luego α = ∠CAB > ∠CAD > β.',
      tips: 'Combinado con la desigualdad triangular, permite hallar el mínimo o máximo valor entero de un lado cuando un ángulo supera a otro (p. ej. si α > 90°, el lado opuesto es el mayor).'
    },

    // ==================== 4. LÍNEAS NOTABLES Y CONGRUENCIA ====================
    {
      cat: '4. Líneas Notables y Congruencia',
      level: 1,
      kind: 'Propiedad',
      name: 'Ceviana, mediana y altura en el triángulo',
      graphKey: 'triangulo_oblicuo',
      sceneMode: 'tri_lineas',
      params: { a: 6, b: 5, h: 3.6, subtype: 'mediana' },
      tex: 'AM = MC \\; (\\text{mediana } BM), \\qquad BH \\perp AC \\; (\\text{altura } BH)',
      explanation: 'Una ceviana une un vértice con cualquier punto del lado opuesto; la mediana cae en el punto medio (divide la base en dos segmentos iguales) y la altura cae perpendicularmente.',
      proof: 'Por definición, el punto medio M satisface AM = MC (y divide el área en dos regiones equivalentes), mientras que el pie H de la altura forma 90° con la recta soporte del lado opuesto.',
      tips: 'En triángulos obtusángulos, la altura relativa a un lado adyacente al ángulo obtuso cae en la prolongación exterior de dicho lado.'
    },
    {
      cat: '4. Líneas Notables y Congruencia',
      level: 1,
      kind: 'Propiedad',
      name: 'Bisectriz interior y mediatriz de un lado',
      graphKey: 'triangulo_oblicuo',
      sceneMode: 'tri_lineas',
      params: { a: 6, b: 5, h: 3.6, subtype: 'bisectriz' },
      tex: 'm\\angle ABD = m\\angle DBC = \\alpha, \\qquad L \\perp AC \\land AM = MC',
      explanation: 'La bisectriz interior divide al ángulo en dos medidas iguales; la mediatriz es la recta perpendicular que pasa por el punto medio de un lado (no necesariamente por el vértice opuesto).',
      proof: 'La bisectriz es el lugar geométrico de los puntos equidistantes de los lados del ángulo, y la mediatriz el de los puntos equidistantes de los extremos del segmento.',
      tips: 'No confundas mediana con mediatriz: la mediatriz es una recta perpendicular en el punto medio y solo pasa por el vértice opuesto si el triángulo es isósceles.'
    },
    {
      cat: '4. Líneas Notables y Congruencia',
      level: 1,
      kind: 'Teorema',
      name: 'Propiedad fundamental del triángulo isósceles',
      graphKey: 'triangulo_oblicuo',
      sceneMode: 'tri_isosceles_prop',
      params: { a: 4.8, h: 3.8 },
      tex: 'AB = BC \\implies BH = \\text{altura} = \\text{mediana} = \\text{bisectriz} = \\text{mediatriz}',
      explanation: 'En todo triángulo isósceles, la altura trazada hacia la base (lado desigual) coincide exactamente con la mediana, la bisectriz del ángulo opuesto y la mediatriz.',
      proof: 'Al trazar la altura BH, los triángulos rectángulos AHB y CHB tienen hipotenusas AB = BC y cateto común BH, luego son congruentes (RHL): AH = HC y ∠ABH = ∠CBH.',
      tips: 'Siempre que veas una bisectriz que además es altura (o mediana que es altura), el triángulo es isósceles de inmediato.'
    },
    {
      cat: '4. Líneas Notables y Congruencia',
      level: 1,
      kind: 'Teorema',
      name: 'Criterios de congruencia de triángulos (LAL, ALA, LLL)',
      graphKey: 'triangulo_oblicuo',
      sceneMode: 'tri_semejanza',
      params: { a: 3.6, h: 2.8, congruente: true },
      tex: '\\triangle ABC \\cong \\triangle A\'B\'C\' \\quad (\\text{LAL, ALA, LLL})',
      explanation: 'Dos triángulos son congruentes si tienen igual forma y tamaño: basta que coincidan en dos lados y el ángulo comprendido (LAL), un lado y dos ángulos (ALA), o sus tres lados (LLL).',
      proof: 'Cualquiera de las tres ternas determina de forma única la posición del tercer vértice respecto al segmento base mediante intersección de arcos o rayos.',
      tips: 'A ángulos iguales se oponen lados iguales en triángulos congruentes; busca ángulos complementarios α y θ en triángulos rectángulos pegados para detectar ALA.'
    },

    // ==================== 4b. TRIÁNGULOS RECTÁNGULOS NOTABLES ====================
    {
      cat: '4b. Triángulos Rectángulos Notables',
      level: 1,
      kind: 'Fórmula',
      name: 'Triángulo notable exacto de 30° y 60°',
      graphKey: 'triangulo_rect',
      sceneMode: 'tri_notable',
      params: { ang1: 30, ang2: 60, lblA: 'k√3', lblB: 'k', lblC: '2k' },
      tex: '30^\\circ \\to k, \\quad 60^\\circ \\to k\\sqrt{3}, \\quad 90^\\circ \\to 2k',
      explanation: 'Es la mitad de un triángulo equilátero de lado 2k: el cateto opuesto a 30° mide la mitad de la hipotenusa.',
      proof: 'Al trazar la altura de un triángulo equilátero de lado 2k, la base queda dividida en k y k; por Pitágoras la altura vale √((2k)² − k²) = k√3.',
      tips: 'Si conoces el cateto opuesto a 60°, divide entre √3 (racionaliza multiplicando por √3/3) para obtener k.'
    },
    {
      cat: '4b. Triángulos Rectángulos Notables',
      level: 1,
      kind: 'Fórmula',
      name: 'Triángulo notable exacto de 45° y 45°',
      graphKey: 'triangulo_rect',
      sceneMode: 'tri_notable',
      params: { ang1: 45, ang2: 45, lblA: 'k', lblB: 'k', lblC: 'k√2' },
      tex: '45^\\circ \\to k, \\quad 45^\\circ \\to k, \\quad 90^\\circ \\to k\\sqrt{2}',
      explanation: 'Triángulo rectángulo isósceles (mitad de un cuadrado de lado k): sus dos catetos son iguales y la hipotenusa vale k√2.',
      proof: 'Por el teorema de Pitágoras con catetos k y k, la hipotenusa es √(k² + k²) = √(2k²) = k√2.',
      tips: 'Si la hipotenusa es un entero c, cada cateto mide (c√2)/2.'
    },
    {
      cat: '4b. Triángulos Rectángulos Notables',
      level: 1,
      kind: 'Fórmula',
      name: 'Triángulo notable aproximado de 37° y 53°',
      graphKey: 'triangulo_rect',
      sceneMode: 'tri_notable',
      params: { ang1: 37, ang2: 53, lblA: '4k', lblB: '3k', lblC: '5k' },
      tex: '37^\\circ \\to 3k, \\quad 53^\\circ \\to 4k, \\quad 90^\\circ \\to 5k',
      explanation: 'Triángulo pitagórico clásico de lados proporcionales a 3, 4 y 5 (aproximación estándar preuniversitaria de arctan(3/4) ≈ 36.87°).',
      proof: 'Los números 3k, 4k y 5k cumplen exactamente (3k)² + (4k)² = 9k² + 16k² = 25k² = (5k)².',
      tips: 'Recuerda el orden creciente: menor ángulo (37°) → 3k, mediano (53°) → 4k, mayor (90°) → 5k.'
    },
    {
      cat: '4b. Triángulos Rectángulos Notables',
      level: 2,
      kind: 'Fórmula',
      name: 'Triángulo notable exacto de 15° y 75°',
      graphKey: 'triangulo_rect',
      sceneMode: 'tri_notable',
      params: { ang1: 15, ang2: 75, lblA: '(√6+√2)k', lblB: '(√6−√2)k', lblC: '4k', showAlt: true, lblH: 'h = c/4 = k' },
      tex: 'h = \\frac{c}{4}, \\qquad 15^\\circ \\to (\\sqrt{6}-\\sqrt{2})k, \\quad 75^\\circ \\to (\\sqrt{6}+\\sqrt{2})k, \\quad 90^\\circ \\to 4k',
      explanation: 'Su propiedad más usada en examen es que la altura relativa a la hipotenusa mide exactamente la cuarta parte de la hipotenusa (h = c/4).',
      proof: 'Trazando la mediana BM = c/2 = 2k, el triángulo ABM es isósceles con ángulo exterior 30° en M; en el triángulo rectángulo BHM de 30°-60°, la altura BH = BM/2 = c/4 = k.',
      tips: 'Si te piden el área de un triángulo rectángulo de 15° y 75° con hipotenusa c, aplica directo Área = c·(c/4)/2 = c²/8.'
    },
    {
      cat: '4b. Triángulos Rectángulos Notables',
      level: 2,
      kind: 'Fórmula',
      name: 'Triángulo notable aproximado de 16° y 74°',
      graphKey: 'triangulo_rect',
      sceneMode: 'tri_notable',
      params: { ang1: 16, ang2: 74, lblA: '24k', lblB: '7k', lblC: '25k' },
      tex: '16^\\circ \\to 7k, \\quad 74^\\circ \\to 24k, \\quad 90^\\circ \\to 25k',
      explanation: 'Terna pitagórica exacta 7-24-25 asociada a los ángulos aproximados 16° y 74° (arctan(7/24) ≈ 16.26°).',
      proof: 'Se verifica (7k)² + (24k)² = 49k² + 576k² = 625k² = (25k)².',
      tips: 'Aparece con frecuencia al trazar la bisectriz de 37° o al combinar ángulos de 53° − 37° = 16°.'
    },
    {
      cat: '4b. Triángulos Rectángulos Notables',
      level: 2,
      kind: 'Fórmula',
      name: 'Triángulo notable de 53°/2 (26.5°)',
      graphKey: 'triangulo_rect',
      sceneMode: 'tri_notable',
      params: { ang1: 26.5, ang2: 63.5, lblA: '2k', lblB: 'k', lblC: 'k√5', ang1Label: '53°/2', ang2Label: '127°/2' },
      tex: '\\frac{53^\\circ}{2} \\to k, \\quad \\text{cateto ady.} \\to 2k, \\quad 90^\\circ \\to k\\sqrt{5}',
      explanation: 'Los catetos están en relación de 1 a 2; surge directamente al prolongar el cateto 4k con la hipotenusa 5k en el triángulo de 37°-53°.',
      proof: 'En el triángulo 3-4-5, prolonga el cateto adyacente a 53° (de medida 3) en 5 unidades (longitud de la hipotenusa) para formar un triángulo isósceles de ángulo exterior 53°; el ángulo agudo resultante es 53°/2 y la razón de catetos es 4 : (3 + 5) = 1 : 2.',
      tips: 'Cada vez que veas catetos en proporción 1 : 2, identifica al instante el ángulo de 53°/2 opuesto al menor.'
    },
    {
      cat: '4b. Triángulos Rectángulos Notables',
      level: 2,
      kind: 'Fórmula',
      name: 'Triángulo notable de 37°/2 (18.5°)',
      graphKey: 'triangulo_rect',
      sceneMode: 'tri_notable',
      params: { ang1: 18.5, ang2: 71.5, lblA: '3k', lblB: 'k', lblC: 'k√10', ang1Label: '37°/2', ang2Label: '143°/2' },
      tex: '\\frac{37^\\circ}{2} \\to k, \\quad \\text{cateto ady.} \\to 3k, \\quad 90^\\circ \\to k\\sqrt{10}',
      explanation: 'Los catetos están en relación de 1 a 3; aparece al prolongar el cateto adyacente a 37° (4k) en la longitud de la hipotenusa (5k).',
      proof: 'En el triángulo 3-4-5, al prolongar el cateto 4 en 5 unidades (4 + 5 = 9) se forma un triángulo isósceles con ángulo exterior 37°, por lo que el ángulo agudo vale 37°/2 y la razón de catetos es 3 : 9 = 1 : 3.',
      tips: 'Proporción de catetos 1 : 3 → ángulo menor de 37°/2 e hipotenusa k√10.'
    }
  );
})();
