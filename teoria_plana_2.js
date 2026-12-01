/**
 * teoria_plana_2.js — Bloque 2: Polígonos, Cuadriláteros y Circunferencia
 * Se registra automáticamente en window.GEO_EXTRA_FORMULAS antes de ejercicios.js.
 */
(function () {
  window.GEO_EXTRA_FORMULAS = window.GEO_EXTRA_FORMULAS || [];

  window.GEO_EXTRA_FORMULAS.push(
    // ==================== 5. POLÍGONOS ====================
    {
      id: 'tp2-01',
      cat: '5. Polígonos',
      level: 1,
      kind: 'Propiedad',
      name: 'Polígono convexo y no convexo (clasificación)',
      title: 'Polígono convexo y no convexo (clasificación)',
      graphKey: 'poligono',
      sceneMode: 'poligono_convexo',
      params: { n: 5, a: 4 },
      tex: '0^\\circ < i_k < 180^\\circ \\; (\\text{convexo}) \\\\ \\exists\\, i_k > 180^\\circ \\; (\\text{no convexo / cóncavo})',
      explanation: 'Un polígono es convexo cuando todos sus ángulos interiores miden menos de 180° (cualquier recta secante lo corta como máximo en 2 puntos). Si al menos un ángulo interior supera los 180°, es no convexo o cóncavo. Donde iₖ = ángulo interior en cada vértice.',
      proof: 'Si todo ángulo interior es menor que 180°, todo segmento que une dos puntos internos queda íntegramente dentro del polígono. En cambio, un ángulo mayor a 180° produce una "abolladura" hacia adentro que deja diagonales fuera de la región.',
      tips: 'En exámenes, si dicen "polígono equiángulo" o "polígono regular", asume automáticamente que es convexo.'
    },
    {
      id: 'tp2-02',
      cat: '5. Polígonos',
      level: 1,
      kind: 'Propiedad',
      name: 'Triangulación desde un vértice de un polígono',
      title: 'Triangulación desde un vértice de un polígono',
      graphKey: 'poligono',
      sceneMode: 'poligono_triangulacion',
      params: { n: 6, a: 4 },
      tex: 'T = n - 2, \\qquad d_1 = n - 3',
      explanation: 'Al trazar todas las diagonales posibles desde un solo vértice de un polígono convexo de n lados, la figura queda partida exactamente en (n − 2) triángulos. Donde n = número de lados, d₁ = diagonales desde un vértice, T = número de triángulos.',
      proof: 'De los n vértices del polígono, el vértice elegido y sus 2 vecinos no forman diagonal, quedando (n − 3) diagonales que trazan (n − 2) triángulos contiguos sin cruzarse.',
      tips: 'De aquí sale la fórmula de suma de ángulos internos: cada uno de los (n − 2) triángulos aporta 180°, por eso Sᵢ = 180°(n − 2).'
    },

    // ==================== 6. CUADRILÁTEROS ====================
    {
      id: 'tp2-03',
      cat: '6. Cuadriláteros',
      level: 1,
      kind: 'Propiedad',
      name: 'Trapezoide asimétrico (clasificación y ángulos)',
      title: 'Trapezoide asimétrico (clasificación y ángulos)',
      graphKey: 'cuadrilatero',
      sceneMode: 'trapezoide_asimetrico',
      params: { a: 5, b: 4, c: 6, d: 3.5 },
      tex: 'AB \\nparallel CD, \\quad BC \\nparallel AD \\\\ \\alpha + \\beta + \\theta + \\omega = 360^\\circ',
      explanation: 'Un trapezoide asimétrico es un cuadrilátero que no tiene ningún par de lados paralelos ni ejes de simetría, pero sus cuatro ángulos interiores siguen sumando exactamente 360°. Donde α, β, θ, ω = ángulos interiores.',
      proof: 'Al trazar una diagonal cualquiera se divide el trapezoide en dos triángulos; cada triángulo aporta 180° en sus ángulos internos, dando un total de 180° + 180° = 360°.',
      tips: 'Como no hay lados paralelos ni iguales garantizados, resuelve los ángulos trazando una diagonal o aplicando la suma total de 360°.'
    },
    {
      id: 'tp2-04',
      cat: '6. Cuadriláteros',
      level: 2,
      kind: 'Propiedad',
      name: 'Trapezoide simétrico (bisósceles o deltoide)',
      title: 'Trapezoide simétrico (bisósceles o deltoide)',
      graphKey: 'cuadrilatero',
      sceneMode: 'trapezoide_simetrico',
      params: { a: 4, b: 4, c: 5, d: 5 },
      tex: 'AB = AD, \\quad BC = CD \\\\ AC \\perp BD, \\quad m\\angle BAC = m\\angle DAC = \\alpha',
      explanation: 'Un trapezoide simétrico tiene dos pares de lados consecutivos iguales, por lo que su diagonal mayor AC actúa como eje de simetría: corta perpendicularmente (90°) a la otra diagonal en su punto medio y biseca los ángulos opuestos. Donde A, B, C, D = vértices y α = semiángulo.',
      proof: 'Los triángulos ABC y ADC tienen sus tres lados respectivamente iguales (LLL: AB=AD, BC=CD, AC común), luego son congruentes: ∠BAC = ∠DAC = α y, por isósceles BAD, AC cae perpendicularmente sobre el punto medio de BD.',
      tips: 'El área de un trapezoide simétrico siempre equivale al semiproducto de sus diagonales: Área = (AC · BD)/2.'
    },
    {
      id: 'tp2-05',
      cat: '6. Cuadriláteros',
      level: 1,
      kind: 'Propiedad',
      name: 'Ángulos conjugados en el trapecio',
      title: 'Ángulos conjugados en el trapecio',
      graphKey: 'trapecio',
      sceneMode: 'trapecio_conjugados',
      params: { a: 6, a2: 3.4, h: 2.8 },
      tex: 'BC \\parallel AD \\implies \\alpha + \\beta = 180^\\circ, \\quad \\theta + \\omega = 180^\\circ',
      explanation: 'En todo trapecio, cada par de ángulos situados sobre un mismo lado no paralelo suman exactamente 180° porque quedan encerrados entre dos bases paralelas. Donde α, β = ángulos de un lado lateral y θ, ω = ángulos del otro lado lateral.',
      proof: 'Al ser las bases BC y AD rectas paralelas cortadas por el lado lateral AB (secante), α y β son ángulos conjugados internos, cuya suma es siempre 180°.',
      tips: 'Cuidado: los ángulos que suman 180° son los de un mismo lado no paralelo (arriba + abajo), NO los dos ángulos de la misma base.'
    },
    {
      id: 'tp2-06',
      cat: '6. Cuadriláteros',
      level: 1,
      kind: 'Propiedad',
      name: 'Trapecio isósceles: lados, ángulos y diagonales',
      title: 'Trapecio isósceles: lados, ángulos y diagonales',
      graphKey: 'trapecio',
      sceneMode: 'trapecio_isosceles',
      params: { a: 6, a2: 3.4, h: 2.7 },
      tex: 'AB = CD, \\quad AC = BD \\\\ m\\angle A = m\\angle D = \\alpha, \\quad m\\angle B = m\\angle C = \\beta',
      explanation: 'Un trapecio isósceles tiene sus lados no paralelos iguales, por lo que sus ángulos en cada base son iguales entre sí y sus dos diagonales miden exactamente lo mismo. Donde B, b = bases, α = ángulo basal agudo, β = ángulo superior obtuso, AC y BD = diagonales.',
      proof: 'Trazando dos alturas desde los vértices superiores hacia la base mayor se forman dos triángulos rectángulos congruentes (hipotenusas iguales y alturas iguales), de donde se igualan los ángulos basales α y, por LAL en △ABD ≅ △DCA, resultan AC = BD.',
      tips: 'Todo trapecio isósceles es automáticamente inscriptible en una circunferencia porque sus ángulos opuestos suman α + β = 180°.'
    },
    {
      id: 'tp2-07',
      cat: '6. Cuadriláteros',
      level: 1,
      kind: 'Propiedad',
      name: 'Trapecio rectángulo: altura y lados',
      title: 'Trapecio rectángulo: altura y lados',
      graphKey: 'trapecio',
      sceneMode: 'trapecio_rectangulo',
      params: { a: 5.3, a2: 3.9, h: 2.7 },
      tex: 'm\\angle A = m\\angle D = 90^\\circ, \\qquad AB = h',
      explanation: 'Un trapecio rectángulo tiene un lado no paralelo perpendicular a ambas bases, por lo que posee dos ángulos rectos (90°) consecutivos y ese lado lateral mide igual que la altura del trapecio. Donde h = altura, B = base mayor, b = base menor.',
      proof: 'Como BC ∥ AD y AB ⊥ AD, la perpendicularidad se transmite a la base paralela BC (AB ⊥ BC), formando un rectángulo al bajar la altura desde C y un triángulo rectángulo lateral de catetos h y (B − b).',
      tips: 'Traza siempre la altura desde el vértice superior oblicuo: descompondrás el trapecio rectángulo en un rectángulo y un triángulo rectángulo.'
    },
    {
      id: 'tp2-08',
      cat: '6. Cuadriláteros',
      level: 2,
      kind: 'Propiedad',
      name: 'Paralelogramos: romboide, rectángulo, rombo y cuadrado',
      title: 'Paralelogramos: romboide, rectángulo, rombo y cuadrado',
      graphKey: 'cuadrilatero',
      sceneMode: 'paralelogramos_cuadro',
      params: { a: 5, b: 3, c: 5, d: 3 },
      tex: '\\text{Romboide: } \\text{lados op. } = \\quad | \\quad \\text{Rectángulo: } 90^\\circ,\\; AC = BD \\\\ \\text{Rombo: } 4\\text{ lados }=,\\; AC \\perp BD \\quad | \\quad \\text{Cuadrado: } 90^\\circ + 4\\text{ lados }= + AC \\perp BD',
      explanation: 'Todos los paralelogramos tienen lados opuestos paralelos e iguales y sus diagonales se bisecan; además, el rectángulo añade 90° y diagonales iguales, el rombo añade 4 lados iguales y diagonales perpendiculares, y el cuadrado reúne todas las propiedades. Donde AC, BD = diagonales.',
      proof: 'En todo paralelogramo los triángulos formados por las diagonales son congruentes por ALA (ángulos alternos internos entre paralelas), por lo que las diagonales se cortan en su punto medio; imponiendo igualdad de ángulos (90°) o de lados aparecen los casos especiales.',
      tips: 'El cuadrado es a la vez rectángulo y rombo: sus diagonales son iguales, perpendiculares, se bisecan y forman 45° con cada lado.'
    },

    // ==================== 7. CIRCUNFERENCIA Y ÁNGULOS ====================
    {
      id: 'tp2-09',
      cat: '7. Circunferencia y Ángulos',
      level: 1,
      kind: 'Teorema',
      name: 'Cuerdas paralelas y arcos congruentes',
      title: 'Cuerdas paralelas y arcos congruentes',
      graphKey: 'circunferencia',
      sceneMode: 'circ_cuerdas_prop',
      params: { r: 4.5 },
      tex: 'AB \\parallel CD \\implies \\alpha = \\beta',
      explanation: 'Cuando dos cuerdas de una circunferencia son paralelas, los dos arcos comprendidos entre ellas tienen exactamente la misma medida angular. Donde α = medida del arco AD y β = medida del arco BC.',
      proof: 'Al trazar la cuerda transversal BD, por rectas paralelas los ángulos alternos internos ∠ABD y ∠BDC son iguales; como ambos son ángulos inscritos, subtienden arcos de igual medida (α/2 = β/2 ⇒ α = β).',
      tips: 'Este teorema también funciona si una de las rectas es tangente y la otra es una cuerda paralela a ella: los arcos desde el punto de tangencia a los extremos son iguales.'
    },
    {
      id: 'tp2-10',
      cat: '7. Circunferencia y Ángulos',
      level: 2,
      kind: 'Teorema',
      name: 'Cuerdas congruentes y equidistancia al centro',
      title: 'Cuerdas congruentes y equidistancia al centro',
      graphKey: 'circunferencia',
      sceneMode: 'circ_cuerdas_eq',
      params: { r: 4.5 },
      tex: 'AB = CD \\iff \\alpha = \\beta \\iff d_1 = d_2',
      explanation: 'En una misma circunferencia, dos cuerdas de igual longitud subtienden arcos de igual medida y se encuentran a la misma distancia perpendicular del centro. Donde α, β = arcos subtendidos y d₁, d₂ = distancias perpendiculares desde el centro O.',
      proof: 'Los triángulos AOB y COD tienen sus tres lados iguales (OA = OB = OC = OD = R y AB = CD), por lo que son congruentes (LLL); de allí igualan sus ángulos centrales (α = β) y sus alturas desde O (d₁ = d₂).',
      tips: 'Si te dan dos cuerdas iguales y la distancia de una al centro, la otra está exactamente a la misma distancia.'
    },
    {
      id: 'tp2-11',
      cat: '7. Circunferencia y Ángulos',
      level: 2,
      kind: 'Fórmula',
      name: 'Ángulo exinscrito en la circunferencia',
      title: 'Ángulo exinscrito en la circunferencia',
      graphKey: 'circunferencia',
      sceneMode: 'circ_exinscrito',
      params: { r: 4.5 },
      tex: 'x = \\frac{\\alpha}{2} = \\frac{m\\widehat{ABC}}{2}',
      explanation: 'El ángulo exinscrito es el formado por una cuerda y la prolongación exterior de otra cuerda secante; su medida equivale exactamente a la mitad de todo el arco comprendido desde A hasta C pasando por B. Donde x = ángulo exinscrito ∠ACP y α = arco mayor ABC.',
      proof: 'El ángulo exinscrito x forma par lineal (180°) con el ángulo inscrito ∠ACB, el cual mide la mitad del arco menor AC; por tanto x = 180° − (360° − α)/2 = α/2.',
      tips: 'No lo confundas con el ángulo exterior: el vértice C del ángulo exinscrito está SOBRE la circunferencia, no afuera.'
    },
    {
      id: 'tp2-12',
      cat: '7. Circunferencia y Ángulos',
      level: 2,
      kind: 'Fórmula',
      name: 'Ángulo exterior: los 3 casos (secantes, tangente-secante, tangentes)',
      title: 'Ángulo exterior: los 3 casos (secantes, tangente-secante, tangentes)',
      graphKey: 'circunferencia',
      sceneMode: 'circ_exterior_casos',
      params: { r: 4 },
      tex: 'x = \\frac{\\alpha - \\beta}{2} \\qquad \\text{y en Tangente–Tangente: } x + \\beta = 180^\\circ',
      explanation: 'Todo ángulo cuyo vértice está fuera de la circunferencia mide la semidiferencia entre el arco mayor α y el arco menor β que interceptan sus lados (ya sean dos secantes, tangente y secante, o dos tangentes). En el caso de dos tangentes, además α + β = 360°, por lo que x + β = 180°. Donde x = ángulo exterior, α = arco lejano, β = arco cercano.',
      proof: 'Uniendo puntos de intersección se forma un triángulo donde el ángulo inscrito que mira a α es ángulo exterior respecto a x y al ángulo inscrito que mira a β, luego α/2 = x + β/2 ⇒ x = (α − β)/2. Si son dos tangentes, α = 360° − β ⇒ x = (360° − 2β)/2 = 180° − β.',
      tips: 'El caso Tangente–Tangente (x + β = 180°) es uno de los más preguntados en examen: si el ángulo exterior mide 50°, el arco menor frente a él mide 130°.'
    },
    {
      id: 'tp2-13',
      cat: '7. Circunferencia y Ángulos',
      level: 3,
      kind: 'Teorema',
      name: 'Cuadrilátero inscrito: rebote de diagonales y ángulo exterior',
      title: 'Cuadrilátero inscrito: rebote de diagonales y ángulo exterior',
      graphKey: 'circunferencia',
      sceneMode: 'circ_inscriptible_rebote',
      params: { r: 4.5 },
      tex: 'm\\angle BAC = m\\angle BDC = \\alpha, \\qquad m\\angle ABC = m\\angle CDP = \\theta',
      explanation: 'En todo cuadrilátero inscrito en una circunferencia, las diagonales cumplen la propiedad del "rebote" (ángulos que miran hacia el mismo lado son iguales) y todo ángulo exterior en un vértice es igual al ángulo interior opuesto. Donde α = ángulo de rebote sobre el lado BC y θ = ángulo interior/exterior opuesto.',
      proof: 'Ambos ángulos α son inscritos que subtienden exactamente el mismo arco BC, por lo que miden igual. Asimismo, como los ángulos opuestos suman 180° (θ + ∠ADC = 180°) y el ángulo exterior forma par lineal con ∠ADC, resulta igual a θ.',
      tips: 'Truco visual del "choca y rebota": sigue la línea desde un vértice hasta el lado opuesto y rebota hacia el otro vértice; si esos dos ángulos son iguales, el cuadrilátero es inscriptible aunque no esté dibujada la circunferencia.'
    }
  );
})();
