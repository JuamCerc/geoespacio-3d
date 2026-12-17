/**
 * teoria_aritmetica_1.js — Aritmética: Bloques 1 al 5
 * 1. Fracciones
 * 2. Razones y Proporciones
 * 3. Problemas de Cantidad
 * 4. Sucesiones y Sumatorias
 * 5. Cuatro Operaciones
 *
 * Se registra en window.TEORIA_ARITMETICA_1 y window.ARITMETICA_FORMULAS.
 */
(function () {
  'use strict';

  const ARITMETICA_BLOQUE_1 = [
    // ==================== 1. FRACCIONES ====================
    {
      id: 'arit-01',
      cat: '1. Fracciones',
      level: 1,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Clasificación fundamental de fracciones',
      tex: '\\begin{aligned} \\text{Propia: } & \\frac{a}{b} < 1 \\;(a < b) \\qquad \\text{Impropia: } \\frac{a}{b} > 1 \\;(a > b) \\\\ \\text{Irreductible: } & \\operatorname{MCD}(a,b) = 1 \\qquad \\text{Equivalentes: } \\frac{a}{b} = \\frac{ak}{bk} \\;(k \\in \\mathbb{Z}^+) \\\\ \\text{Homogéneas: } & \\frac{a}{d},\\; \\frac{b}{d},\\; \\frac{c}{d} \\;(\\text{igual denominador}) \\end{aligned}',
      explanation: 'Donde a es el numerador (partes tomadas), b es el denominador (partes en que se divide la unidad, con b ≠ 0), d es un denominador común y k es un entero positivo amplificador. Esta clasificación permite identificar rápidamente si una fracción es menor o mayor que la unidad y si está simplificada al máximo.',
      proof: 'Paso 1: Al comparar a con b (ambos positivos), dividir entre b da a/b < 1 si a < b (propia) y a/b > 1 si a > b (impropia). Paso 2: Multiplicar numerador y denominador por k no altera el cociente porque k/k = 1; cuando no hay divisor común mayor que 1, la fracción es irreductible. Ejemplo: 6/9 = 2/3 son equivalentes, 2/3 es propia e irreductible, y 7/4 es impropia.',
      tips: 'En exámenes de admisión, una fracción "propia e irreductible" de denominador b exige dos filtros a la vez: 0 < a < b y MCD(a, b) = 1. Nunca olvides descartar los múltiplos de los factores primos de b.'
    },
    {
      id: 'arit-02',
      cat: '1. Fracciones',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Número mixto y conversión a fracción impropia',
      tex: 'q\\,\\frac{r}{b} = q + \\frac{r}{b} = \\frac{q \\cdot b + r}{b}, \\qquad a = b \\cdot q + r \\;(0 < r < b)',
      explanation: 'Toda fracción impropia a/b (con a > b y b no divisor de a) equivale a un número mixto formado por una parte entera q (cociente) y una fracción propia r/b (residuo sobre divisor).',
      proof: 'Paso 1: Por el algoritmo de la división euclidiana, a = b·q + r con 0 < r < b. Paso 2: Dividiendo ambos miembros entre b se obtiene a/b = (b·q + r)/b = q + r/b. Paso 3: Para el camino inverso, se expresa q como (q·b)/b y se suma con r/b. Ejemplo: 17/5 = 3 + 2/5 = 3 2/5, y de regreso (3·5 + 2)/5 = 17/5.',
      tips: '¡Cuidado con los números mixtos negativos! −3 2/5 significa −(3 + 2/5) = −17/5, y NO (−3) + 2/5 = −13/5. El signo menos afecta tanto al entero como a la fracción.'
    },
    {
      id: 'arit-03',
      cat: '1. Fracciones',
      level: 1,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Comparación de fracciones: producto cruzado y homogeneización',
      tex: '\\frac{a}{b} \\lessgtr \\frac{c}{d} \\iff a \\cdot d \\lessgtr b \\cdot c \\quad (b > 0,\\; d > 0) \\\\ \\frac{a}{b} = \\frac{a \\cdot (M/b)}{M}, \\quad M = \\operatorname{MCM}(b, d)',
      explanation: 'Permite ordenar dos o más fracciones sin pasar a decimales. Aquí a/b y c/d son fracciones con denominadores positivos b y d, y M es el mínimo común múltiplo de los denominadores para homogeneizarlas.',
      proof: 'Paso 1: Como b > 0 y d > 0, su producto b·d es positivo; al multiplicar ambos lados de a/b ≶ c/d por b·d el sentido de la desigualdad se conserva y queda a·d ≶ b·c. Paso 2: Si hay tres o más fracciones, llevarlas al denominador común M = MCM permite comparar solo numeradores. Ejemplo: para comparar 5/7 y 7/10, 5·10 = 50 > 7·7 = 49, luego 5/7 > 7/10.',
      tips: 'Atajo veloz: si dos fracciones propias tienen la misma diferencia (b − a = d − c), es mayor la que tiene términos más grandes (por ejemplo, 99/100 > 9/10). Si son impropias con igual diferencia, ocurre al revés (10/9 > 100/99).'
    },
    {
      id: 'arit-04',
      cat: '1. Fracciones',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Operaciones básicas con fracciones',
      tex: '\\frac{a}{b} \\pm \\frac{c}{d} = \\frac{ad \\pm bc}{bd} \\\\ \\frac{a}{b} \\cdot \\frac{c}{d} = \\frac{ac}{bd}, \\qquad \\frac{a}{b} \\div \\frac{c}{d} = \\frac{a}{b} \\cdot \\frac{d}{c} = \\frac{ad}{bc} \\;(c \\neq 0)',
      explanation: 'Reglas operativas para sumar, restar, multiplicar y dividir fracciones racionales, donde a, b, c, d son enteros con b ≠ 0, d ≠ 0 (y c ≠ 0 en la división).',
      proof: 'Paso 1: En suma/resta, se homogeneiza al denominador común b·d multiplicando a/b por d/d y c/d por b/b. Paso 2: En multiplicación se operan numeradores entre sí y denominadores entre sí. Paso 3: Dividir entre c/d equivale a multiplicar por su inverso multiplicativo d/c. Ejemplo: 2/3 + 1/4 = (8 + 3)/12 = 11/12; (2/3) ÷ (4/9) = (2/3)·(9/4) = 3/2.',
      tips: 'Antes de multiplicar fracciones grandes, simplifica en cruz o verticalmente; así evitas números enormes y errores de cálculo. En sumas con varios denominadores, usa el MCM en lugar del producto total.'
    },
    {
      id: 'arit-05',
      cat: '1. Fracciones',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Fracción de fracción ("de, del, de los") y relación parte-todo',
      tex: '\\text{Cantidad} = \\frac{a}{b} \\cdot \\frac{c}{d} \\cdot N, \\qquad f = \\frac{\\text{Parte (es, son)}}{\\text{Todo (de, del, respecto de)}}',
      explanation: 'En problemas verbales, las preposiciones "de", "del" y "de los" traducen multiplicación sucesiva de fracciones aplicadas a un total N. Para hallar qué fracción representa una cantidad respecto de otra, se divide la parte entre el todo de referencia.',
      proof: 'Paso 1: Tomar c/d de N produce (c/d)·N. Paso 2: Tomar a/b de ese resultado vuelve a escalar por a/b, obteniendo (a/b)·(c/d)·N. Paso 3: Si preguntan qué fracción de T es P, se busca f tal que f·T = P, de donde f = P/T. Ejemplo: los 3/5 de los 2/3 de 45 son (3/5)·(2/3)·45 = 18; y 18 respecto de 45 es 18/45 = 2/5.',
      tips: 'Lee con lupa quién va después de "de" o "respecto de": esa cantidad SIEMPRE va en el denominador. En "¿qué fracción de A es B?", la respuesta es B/A, nunca A/B.'
    },
    {
      id: 'arit-06',
      cat: '1. Fracciones',
      level: 2,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Aumentos y pérdidas sucesivas con fracciones',
      tex: 'M_f = M_0 \\left(1 \\pm f_1\\right)\\left(1 \\pm f_2\\right)\\cdots\\left(1 \\pm f_n\\right)',
      explanation: 'Calcula el monto final M_f a partir de una cantidad inicial M_0 luego de aplicar n variaciones fraccionarias consecutivas f_1, f_2, ..., f_n, usando signo (+) si aumenta/gana y (−) si disminuye/pierde cada vez sobre lo que va quedando.',
      proof: 'Paso 1: Tras la primera variación sobre M_0 queda M_1 = M_0 ± f_1·M_0 = M_0(1 ± f_1). Paso 2: La segunda variación se aplica sobre M_1, no sobre M_0, dando M_2 = M_1(1 ± f_2) = M_0(1 ± f_1)(1 ± f_2). Paso 3: Por inducción sobre n pasos se obtiene el producto acumulado. Ejemplo: si un precio de 120 sube 1/4 y luego baja 1/5, queda 120·(5/4)·(4/5) = 120.',
      tips: 'Trampa clásica de admisión: subir 1/4 y luego bajar 1/4 NO regresa al valor original, porque (5/4)·(3/4) = 15/16 (se pierde 1/16). Cada fracción actúa sobre el saldo actualizado.'
    },
    {
      id: 'arit-07',
      cat: '1. Fracciones',
      level: 2,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Fracción generatriz de un decimal exacto',
      tex: '0{,}a_1a_2\\dots a_k = \\frac{\\overline{a_1a_2\\dots a_k}}{10^k}',
      explanation: 'Convierte un número decimal finito (exacto) de k cifras decimales en su fracción generatriz. En el numerador va el numeral formado por las cifras decimales y en el denominador la unidad seguida de k ceros (10^k), que luego se simplifica.',
      proof: 'Paso 1: Sea x = 0,a₁a₂…a_k. Paso 2: Al multiplicar ambos miembros por 10^k, la coma decimal se desplaza k lugares a la derecha y resulta un entero: 10^k·x = a₁a₂…a_k. Paso 3: Despejando x se obtiene x = a₁a₂…a_k / 10^k. Ejemplo: 0,375 = 375/1000 = 3/8.',
      tips: 'Si el decimal tiene parte entera E, puedes escribirlo directamente como el numeral completo sin coma dividido entre 10^k (por ejemplo, 2,45 = 245/100 = 49/20) y simplificar por factores de 2 y 5.'
    },
    {
      id: 'arit-08',
      cat: '1. Fracciones',
      level: 2,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Fracción generatriz de decimal periódico puro y periódico mixto',
      tex: '\\begin{aligned} 0{,}\\overline{a_1\\dots a_p} &= \\frac{\\overline{a_1\\dots a_p}}{\\underbrace{99\\dots 9}_{p \\text{ nueves}}} \\\\ 0{,}a_1\\dots a_m\\overline{b_1\\dots b_p} &= \\frac{\\overline{a_1\\dots a_m b_1\\dots b_p} - \\overline{a_1\\dots a_m}}{\\underbrace{99\\dots 9}_{p}\\underbrace{00\\dots 0}_{m}} \\end{aligned}',
      explanation: 'Transforma decimales infinitos periódicos en fracciones exactas. Aquí p es la cantidad de cifras del período (las que se repiten bajo la barra) y m es la cantidad de cifras decimales no periódicas (anteperíodo).',
      proof: 'Paso 1 (Puro): Sea x = 0,ā con período de p cifras; multiplicando por 10^p y restando x se elimina la cola infinita: (10^p − 1)x = ā, donde 10^p − 1 son p nueves. Paso 2 (Mixto): Multiplicando por 10^(m+p) y restando 10^m·x se cancela el período: 10^m(10^p − 1)x = parte completa − anteperíodo. Ejemplo: 0,2727… = 27/99 = 3/11; 0,1666… = (16 − 1)/90 = 15/90 = 1/6.',
      tips: 'Recuerda siempre que 0,999… = 9/9 = 1. Cuando haya parte entera E en un periódico puro o mixto, suma E al final o toma toda la parte entera + decimal en el numerador y réstale la parte entera + anteperíodo.'
    },
    {
      id: 'arit-09',
      cat: '1. Fracciones',
      level: 2,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Reducción a la unidad (caños, grifos y obreros)',
      tex: '\\frac{1}{T} = \\frac{1}{t_1} + \\frac{1}{t_2} - \\frac{1}{t_3}',
      explanation: 'Permite hallar el tiempo total T que demoran varios agentes trabajando juntos (llenando un tanque o haciendo una obra). Aquí t₁ y t₂ son los tiempos individuales de los que aportan/llenan, y t₃ es el tiempo de un desagüe o agente que resta.',
      proof: 'Paso 1: Si un caño llena el tanque en t₁ horas, en 1 hora llena 1/t₁ del tanque (su rapidez por unidad de tiempo). Paso 2: Al abrir todos simultáneamente, sus fracciones por hora se suman si llenan y se restan si vacían. Paso 3: Como juntos llenan 1/T en 1 hora, se iguala 1/T = 1/t₁ + 1/t₂ − 1/t₃. Ejemplo: dos caños de 6 h y 3 h llenan juntos en 1/T = 1/6 + 1/3 = 1/2 ⇒ T = 2 h.',
      tips: 'Nunca sumes ni promedies tiempos directamente (6 h y 3 h NO dan 4,5 h). Si un problema dice que un caño se abre 2 horas después, calcula primero qué fracción se llenó en esas 2 horas y aplica la fórmula solo a la fracción faltante.'
    },
    {
      id: 'arit-10',
      cat: '1. Fracciones',
      level: 3,
      kind: 'Teorema',
      supports3D: false,
      name: 'Cantidad de cifras decimales no periódicas y periódicas (tabla de nueves)',
      tex: '\\frac{a}{b} \\text{ irreductible},\\; b = 2^\\alpha \\cdot 5^\\beta \\cdot K \\;(\\operatorname{MCD}(K,10)=1) \\\\ n_{\\text{no per}} = \\max(\\alpha, \\beta), \\qquad n_{\\text{per}} = \\min\\{p \\ge 1 : K \\mid (10^p - 1)\\}',
      explanation: 'Determina sin dividir cuántas cifras no periódicas y periódicas genera una fracción irreductible a/b. Los exponentes α y β de 2 y 5 fijan la parte no periódica, mientras que el factor K (coprimo con 10) fija el período según el menor número de nueves que lo contiene.',
      proof: 'Paso 1: Multiplicar numerador y denominador por 2 o 5 completa potencias de 10 hasta 10^max(α,β), lo cual corre la coma exactamente max(α,β) lugares (cifras no periódicas). Paso 2: El resto tiene denominador K coprimo con 10; para convertirse en decimal periódico puro debe igualarse a M/(10^p − 1), lo que exige K | (10^p − 1). Tabla de nueves: 9=3², 99=3²·11, 999=3³·37, 9999=3²·11·101, 99999=3²·41·271, 999999=3³·7·11·13·37. Ejemplo: en 7/(2³·5·37), α=3, β=1 ⇒ 3 no periódicas; y 37 divide a 999 ⇒ 3 periódicas.',
      tips: 'Paso obligatorio antes de contar exponentes: SIMPLIFICA la fracción hasta que sea irreductible. Si K es producto de varios factores (ej. 11·37), la cantidad de cifras periódicas es el MCM de los niveles individuales (MCM(2, 3) = 6).'
    },
    {
      id: 'arit-11',
      cat: '1. Fracciones',
      level: 3,
      kind: 'Teorema',
      supports3D: false,
      name: 'Propiedad de la medianta',
      tex: '\\frac{a}{b} < \\frac{c}{d} \\implies \\frac{a}{b} < \\frac{a + c}{b + d} < \\frac{c}{d} \\qquad (b > 0,\\; d > 0)',
      explanation: 'Al sumar numeradores entre sí y denominadores entre sí de dos fracciones con denominadores positivos, la fracción resultante (medianta) siempre queda estrictamente comprendida entre ambas fracciones originales.',
      proof: 'Paso 1: De a/b < c/d (con b, d > 0) se cumple a·d < b·c. Paso 2: Sumando a·b a ambos lados: a(b + d) < b(a + c) ⇒ a/b < (a + c)/(b + d). Paso 3: Sumando c·d a ambos lados de a·d < b·c: d(a + c) < c(b + d) ⇒ (a + c)/(b + d) < c/d. Ejemplo: entre 1/3 y 1/2, la medianta es (1+1)/(3+2) = 2/5 = 0,4, que cumple 0,333… < 0,4 < 0,5.',
      tips: 'Excelente recurso para interpolar rápidamente una fracción de denominador pequeño entre dos fracciones dadas sin calcular el MCM ni pasar a decimales.'
    },
    {
      id: 'arit-12',
      cat: '1. Fracciones',
      level: 3,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Fracciones irreductibles cuya suma es un número entero',
      tex: '\\frac{a}{b} + \\frac{c}{d} = k \\in \\mathbb{Z},\\; \\operatorname{MCD}(a,b) = \\operatorname{MCD}(c,d) = 1 \\implies b = d \\;\\land\\; a + c = k \\cdot b',
      explanation: 'Si dos fracciones irreductibles con denominadores positivos b y d suman un número entero k, necesariamente ambas deben tener exactamente el mismo denominador (son homogéneas) y sus numeradores suman un múltiplo de dicho denominador.',
      proof: 'Paso 1: De a/b + c/d = k se despeja a·d + b·c = k·b·d. Paso 2: Como b divide a b·c y a k·b·d, entonces b divide a a·d; al ser MCD(a, b) = 1, por lema de Euclides b | d. Paso 3: Análogamente d | b; siendo ambos positivos, b = d y resulta (a + c)/b = k. Ejemplo: 5/6 + 7/6 = 2 (mismo denominador 6 y 5 + 7 = 12 = 2·6).',
      tips: 'Muy usado en problemas de "dos fracciones irreductibles suman 3 y sus numeradores suman 15": de inmediato sabes que b = d y que b = 15/3 = 5, ahorrando todo el planteo algebraico.'
    },

    // ==================== 2. RAZONES Y PROPORCIONES ====================
    {
      id: 'arit-13',
      cat: '2. Razones y Proporciones',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Razón aritmética y razón geométrica',
      tex: '\\text{Razón aritmética: } a - b = r \\qquad\\qquad \\text{Razón geométrica: } \\frac{a}{b} = k \\;(b \\neq 0)',
      explanation: 'Una razón compara dos cantidades a (antecedente) y b (consecuente). La razón aritmética r mide cuánto excede a sobre b (por diferencia), mientras que la razón geométrica k mide cuántas veces contiene a a b (por cociente).',
      proof: 'Paso 1: Comparar por sustracción responde "¿en cuánto excede a a b?" ⇒ a − b = r. Paso 2: Comparar por división responde "¿en qué relación están a y b?" ⇒ a/b = k, lo que permite parametrizar a = b·k. Ejemplo: entre 24 y 6, la razón aritmética es 24 − 6 = 18 y la razón geométrica es 24/6 = 4.',
      tips: 'Cuando un enunciado dice simplemente "la razón de dos números es 3/5" sin especificar el tipo, SIEMPRE se refiere a la razón geométrica: escribe de inmediato a = 3k y b = 5k.'
    },
    {
      id: 'arit-14',
      cat: '2. Razones y Proporciones',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Proporción aritmética discreta (cuarta diferencial)',
      tex: 'a - b = c - d \\implies a + d = b + c, \\qquad d = b + c - a',
      explanation: 'Iguala dos razones aritméticas con cuatro términos distintos: a y d son los términos extremos, b y c son los términos medios. Al cuarto término d se le llama cuarta diferencial de a, b y c (en ese orden).',
      proof: 'Paso 1: Partiendo de a − b = c − d, sumamos b y d a ambos miembros. Paso 2: Se obtiene la propiedad fundamental: la suma de extremos es igual a la suma de medios (a + d = b + c). Paso 3: Despejando d queda d = b + c − a. Ejemplo: la cuarta diferencial de 18, 11 y 15 es d = 11 + 15 − 18 = 8 (verifica: 18 − 11 = 15 − 8 = 7).',
      tips: 'El orden en que se mencionan los tres números es estricto: "cuarta diferencial de a, b y c" SIEMPRE se arma como a − b = c − d.'
    },
    {
      id: 'arit-15',
      cat: '2. Razones y Proporciones',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Proporción aritmética continua (media y tercera diferencial)',
      tex: 'a - b = b - c \\implies b = \\frac{a + c}{2}, \\qquad c = 2b - a',
      explanation: 'Es la proporción aritmética cuyos términos medios son iguales. Aquí b es la media diferencial de a y c, y c es la tercera diferencial de a y b (en ese orden).',
      proof: 'Paso 1: En a − b = b − c, trasladamos −b al segundo miembro y −c al primero: a + c = 2b. Paso 2: Dividiendo entre 2 resulta b = (a + c)/2 (el promedio aritmético de los extremos). Paso 3: Despejando c se obtiene c = 2b − a. Ejemplo: la media diferencial de 20 y 12 es (20+12)/2 = 16; la tercera diferencial de 20 y 16 es 2(16) − 20 = 12.',
      tips: 'Si un problema dice "la suma de los 4 términos de una proporción aritmética continua es S", recuerda que a + b + b + c = 4b = S, de modo que la media diferencial es directamente S/4.'
    },
    {
      id: 'arit-16',
      cat: '2. Razones y Proporciones',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Proporción geométrica discreta (cuarta proporcional)',
      tex: '\\frac{a}{b} = \\frac{c}{d} \\implies a \\cdot d = b \\cdot c, \\qquad d = \\frac{b \\cdot c}{a} \\;(a,b,d \\neq 0)',
      explanation: 'Iguala dos razones geométricas con cuatro términos distintos: a y d son extremos, b y c son medios. El término d es la cuarta proporcional de a, b y c (en ese orden).',
      proof: 'Paso 1: Multiplicando ambos lados de a/b = c/d por b·d se obtiene la propiedad fundamental: producto de extremos igual a producto de medios (a·d = b·c). Paso 2: Dividiendo entre a resulta d = (b·c)/a. Ejemplo: la cuarta proporcional de 4, 6 y 10 es d = (6·10)/4 = 15 (verifica: 4/6 = 10/15 = 2/3).',
      tips: 'No confundas "diferencial" (aritmética, con restas) con "proporcional" (geométrica, con divisiones). La palabra clave al final define la operación.'
    },
    {
      id: 'arit-17',
      cat: '2. Razones y Proporciones',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Proporción geométrica continua (media y tercera proporcional)',
      tex: '\\frac{a}{b} = \\frac{b}{c} \\implies b^2 = a \\cdot c \\implies b = \\sqrt{a \\cdot c}, \\qquad c = \\frac{b^2}{a}',
      explanation: 'Proporción geométrica cuyos términos medios son iguales (con a, b, c > 0). Aquí b es la media proporcional (o media geométrica) de a y c, y c es la tercera proporcional de a y b.',
      proof: 'Paso 1: Aplicando producto de extremos igual a producto de medios en a/b = b/c resulta a·c = b². Paso 2: Extrayendo raíz cuadrada positiva se obtiene b = √(a·c). Paso 3: Despejando c queda c = b²/a. Ejemplo: la media proporcional de 4 y 9 es √(4·9) = 6; la tercera proporcional de 4 y 6 es 6²/4 = 9.',
      tips: 'Si el producto de los 4 términos de una proporción geométrica continua es P, entonces a·b·b·c = (a·c)·b² = b⁴ = P, así que la media proporcional se halla al instante como b = ⁴√P.'
    },
    {
      id: 'arit-18',
      cat: '2. Razones y Proporciones',
      level: 2,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Propiedades derivadas de una proporción geométrica',
      tex: '\\frac{a}{b} = \\frac{c}{d} \\implies \\begin{cases} \\dfrac{a \\pm b}{b} = \\dfrac{c \\pm d}{d} \\\\[6pt] \\dfrac{a \\pm b}{a} = \\dfrac{c \\pm d}{c} \\\\[6pt] \\dfrac{a + b}{a - b} = \\dfrac{c + d}{c - d} \\;(a \\neq b,\\; c \\neq d) \\end{cases}',
      explanation: 'Permiten combinar numeradores y denominadores de una proporción geométrica sin perder la igualdad, muy útil cuando los datos del problema entregan sumas o diferencias de términos (como a + b o a − b).',
      proof: 'Paso 1: Sumando o restando 1 a ambos lados de a/b = c/d se obtiene (a ± b)/b = (c ± d)/d. Paso 2: Invirtiendo primero la proporción a b/a = d/c y sumando o restando 1 se logra (a ± b)/a = (c ± d)/c. Paso 3: Dividiendo la versión con (+) entre la versión con (−) se cancelan b y d y queda (a + b)/(a − b) = (c + d)/(c − d). Ejemplo: de 6/4 = 9/6 se cumple (6+4)/(6−4) = 10/2 = 5 y (9+6)/(9−6) = 15/3 = 5.',
      tips: 'Aplica estas identidades antes de introducir una constante k cuando veas expresiones como (a + b)/(a − b) en el enunciado: te ahorran varios despejes.'
    },
    {
      id: 'arit-19',
      cat: '2. Razones y Proporciones',
      level: 2,
      kind: 'Teorema',
      supports3D: false,
      name: 'Serie de razones geométricas equivalentes (SRGE): propiedad de la suma',
      tex: '\\frac{a_1}{b_1} = \\frac{a_2}{b_2} = \\dots = \\frac{a_n}{b_n} = k \\implies \\frac{a_1 + a_2 + \\dots + a_n}{b_1 + b_2 + \\dots + b_n} = k',
      explanation: 'En una serie de n razones geométricas iguales a una constante k, la suma de los antecedentes dividida entre la suma de los consecuentes (si esta no es cero) sigue siendo igual a la misma constante k.',
      proof: 'Paso 1: De cada razón se despeja a_i = b_i·k para i = 1, 2, …, n. Paso 2: Sumando todas las igualdades: a₁ + a₂ + … + a_n = (b₁ + b₂ + … + b_n)·k. Paso 3: Dividiendo entre la suma de consecuentes queda exactamente k. Ejemplo: en 6/2 = 9/3 = 15/5 = 3, la suma da (6+9+15)/(2+3+5) = 30/10 = 3.',
      tips: 'La propiedad también funciona si combinas sumas y restas con el mismo signo arriba y abajo, por ejemplo (a₁ + a₂ − a₃)/(b₁ + b₂ − b₃) = k, siempre que el denominador no sea cero.'
    },
    {
      id: 'arit-20',
      cat: '2. Razones y Proporciones',
      level: 2,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Reparto proporcional directo',
      tex: 'P_i = N \\cdot \\frac{a_i}{a_1 + a_2 + \\dots + a_n} = a_i \\cdot k, \\qquad k = \\frac{N}{\\sum_{j=1}^n a_j}',
      explanation: 'Divide una cantidad total N en partes P₁, P₂, …, P_n directamente proporcionales a los índices positivos a₁, a₂, …, a_n: a mayor índice le corresponde mayor parte.',
      proof: 'Paso 1: Por proporcionalidad directa, P₁/a₁ = P₂/a₂ = … = P_n/a_n = k, luego P_i = a_i·k. Paso 2: La suma de las partes debe igualar al total: (a₁ + a₂ + … + a_n)·k = N. Paso 3: Despejando k = N / Σa_j y sustituyendo se halla cada parte P_i. Ejemplo: repartir 180 DP a 2, 3 y 4 ⇒ k = 180/(2+3+4) = 20 ⇒ partes: 40, 60 y 80.',
      tips: 'Puedes multiplicar o dividir TODOS los índices por un mismo número positivo antes de repartir (para eliminar fracciones o simplificar factores comunes) sin alterar el resultado final.'
    },
    {
      id: 'arit-21',
      cat: '2. Razones y Proporciones',
      level: 2,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Reparto proporcional inverso',
      tex: 'P_i \\text{ IP } b_i \\iff P_i \\text{ DP } \\frac{1}{b_i} \\implies P_i = N \\cdot \\frac{\\frac{1}{b_i}}{\\sum_{j=1}^n \\frac{1}{b_j}}',
      explanation: 'Reparte un total N en partes P_i inversamente proporcionales a los índices positivos b_i: a mayor índice le corresponde menor parte, convirtiendo el reparto inverso en uno directo respecto a los recíprocos 1/b_i.',
      proof: 'Paso 1: Que P_i sea IP a b_i significa P₁·b₁ = P₂·b₂ = … = P_n·b_n = k. Paso 2: Reescribiendo como P_i / (1/b_i) = k, el problema se reduce a un reparto directo con índices 1/b_i. Paso 3: Multiplicar todos los 1/b_i por el MCM de los denominadores convierte los índices en enteros cómodos. Ejemplo: repartir 260 IP a 2, 3 y 4 equivale a DP a 1/2, 1/3, 1/4 → (×12) → DP a 6, 4, 3 ⇒ k = 260/13 = 20 ⇒ partes: 120, 80 y 60.',
      tips: 'Nunca operes con las fracciones 1/b_i directamente si puedes multiplicarlas por su MCM: trabajar con índices enteros reduce drásticamente el riesgo de error aritmético.'
    },
    {
      id: 'arit-22',
      cat: '2. Razones y Proporciones',
      level: 3,
      kind: 'Teorema',
      supports3D: false,
      name: 'SRGE: producto de razones y suma de potencias',
      tex: '\\frac{a_1 \\cdot a_2 \\cdots a_n}{b_1 \\cdot b_2 \\cdots b_n} = k^n \\\\ \\frac{a_1^m + a_2^m + \\dots + a_n^m}{b_1^m + b_2^m + \\dots + b_n^m} = k^m',
      explanation: 'En una SRGE de n razones con constante k, el cociente entre el producto de antecedentes y el producto de consecuentes vale k^n; y la suma de antecedentes elevados a la potencia m dividida entre la suma de consecuentes elevados a la misma potencia m vale k^m.',
      proof: 'Paso 1: Sustituyendo a_i = b_i·k en el producto, aparecen n factores k, por lo que (b₁k)(b₂k)…(b_nk)/(b₁…b_n) = k^n. Paso 2: Al elevar cada igualdad a la potencia m resulta a_i^m / b_i^m = k^m, formando una nueva SRGE de constante k^m. Paso 3: Aplicando la propiedad de la suma a esa nueva serie se obtiene Σa_i^m / Σb_i^m = k^m. Ejemplo: si a/2 = b/3 = c/5 = k y a² + b² + c² = 342, entonces k² = 342/(4+9+25) = 9 ⇒ k = 3.',
      tips: '¡Cuidado con el exponente! La suma de razones mantiene k¹, pero el PRODUCTO de n razones eleva la constante a k^n. Muchos errores ocurren por olvidar elevar k al número de razones multiplicadas.'
    },
    {
      id: 'arit-23',
      cat: '2. Razones y Proporciones',
      level: 3,
      kind: 'Propiedad',
      supports3D: false,
      name: 'SRGE continua (serie encadenada de razones)',
      tex: '\\frac{a}{b} = \\frac{b}{c} = \\frac{c}{d} = \\frac{d}{e} = k \\implies \\begin{cases} d = ek,\\; c = ek^2,\\; b = ek^3,\\; a = ek^4 \\\\ \\dfrac{a}{e} = k^4 \\end{cases}',
      explanation: 'En una SRGE continua de n razones, cada consecuente se repite como el siguiente antecedente. Esto permite expresar todos los términos en función únicamente del último consecuente e y potencias crecientes de la constante k.',
      proof: 'Paso 1: Empezando desde el final, d/e = k ⇒ d = ek. Paso 2: Luego c/d = k ⇒ c = dk = ek², b = ck = ek³ y a = bk = ek⁴. Paso 3: Multiplicando las 4 razones se simplifican b, c y d y queda a/e = k⁴ (en general, primer término / último término = k^n). Ejemplo: si a/b = b/c = c/d = k y a/d = 27, entonces k³ = 27 ⇒ k = 3.',
      tips: 'Siempre parametriza desde el ÚLTIMO consecuente hacia atrás (e, ek, ek², ek³…): así evitas fracciones y factorizas potencias de k al instante.'
    },
    {
      id: 'arit-24',
      cat: '2. Razones y Proporciones',
      level: 3,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Reparto proporcional compuesto y regla de compañía',
      tex: '\\text{Reparto compuesto: } P_i \\text{ DP } \\frac{a_i}{b_i} \\implies P_i = N \\cdot \\frac{a_i / b_i}{\\sum (a_j / b_j)} \\\\ \\text{Regla de compañía: } \\frac{G_1}{C_1 \\cdot t_1} = \\frac{G_2}{C_2 \\cdot t_2} = \\dots = \\frac{G_n}{C_n \\cdot t_n} = k',
      explanation: 'El reparto compuesto combina criterios directos (a_i) e inversos (b_i) en un solo índice efectivo a_i/b_i. Su aplicación más célebre es la regla de compañía, donde la ganancia o pérdida G_i de cada socio es DP al producto de su capital C_i por el tiempo t_i que permaneció invertido.',
      proof: 'Paso 1: Si P_i es DP a a_i e IP a b_i, entonces P_i·b_i / a_i = k, lo que equivale a P_i / (a_i/b_i) = k. Paso 2: En una sociedad comercial, a mayor capital y mayor tiempo corresponde mayor ganancia (DP a C_i y DP a t_i), por lo que G_i / (C_i·t_i) = k. Ejemplo: Ana aporta S/ 2000 por 6 meses (C·t = 12 000) y Luis S/ 3000 por 4 meses (C·t = 12 000); aunque aportaron distinto, se reparten la ganancia por igual (1 : 1).',
      tips: 'Si un socio retira o aumenta su capital a mitad del negocio, trátalo como si fueran dos aportes separados sumando sus productos C·t por cada tramo de tiempo (y siempre en la misma unidad: meses o días).'
    },

    // ==================== 3. PROBLEMAS DE CANTIDAD ====================
    {
      id: 'arit-25',
      cat: '3. Problemas de Cantidad',
      level: 1,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Magnitudes directamente proporcionales (DP)',
      tex: 'A \\;\\text{DP}\\; B \\iff \\frac{A}{B} = k \\iff \\frac{a_1}{b_1} = \\frac{a_2}{b_2} = \\dots = k',
      explanation: 'Dos magnitudes A y B son directamente proporcionales cuando al multiplicar o dividir una por un número positivo, la otra queda multiplicada o dividida por ese mismo número; su cociente es siempre constante (k) y su gráfica en el plano es una recta que pasa por el origen.',
      proof: 'Paso 1: Si A aumenta en el mismo factor m que B, entonces (m·a₁)/(m·b₁) = a₁/b₁ = k. Paso 2: Como A = k·B representa una función lineal sin término independiente, todos los pares (B, A) se alinean sobre una recta desde (0, 0) con pendiente k. Ejemplo: si 4 kg de arroz cuestan S/ 14, 10 kg costarán x tal que 14/4 = x/10 ⇒ x = S/ 35.',
      tips: 'No toda relación creciente es DP: el área de un cuadrado crece con su lado L, pero es DP a L² (no a L). Verifica siempre si al duplicar B también se duplica exactamente A.'
    },
    {
      id: 'arit-26',
      cat: '3. Problemas de Cantidad',
      level: 1,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Magnitudes inversamente proporcionales (IP)',
      tex: 'A \\;\\text{IP}\\; B \\iff A \\cdot B = k \\iff a_1 \\cdot b_1 = a_2 \\cdot b_2 = \\dots = k',
      explanation: 'Dos magnitudes A y B son inversamente proporcionales cuando al multiplicar una por un factor positivo m, la otra se divide entre m; su producto es constante (k) y su gráfica es una rama de hipérbola equilátera.',
      proof: 'Paso 1: Si B cambia a m·B, entonces A cambia a A/m, por lo que (A/m)·(m·B) = A·B = k. Paso 2: Despejando A = k/B se observa que el área del rectángulo bajo cualquier punto (B, A) de la curva vale siempre k. Ejemplo: si 6 obreros terminan una tarea en 10 días, 15 obreros la harán en d días con 6·10 = 15·d ⇒ d = 4 días.',
      tips: 'En gráficos de hipérbola (A vs. B), iguala directamente el producto de coordenadas de cada punto conocido sobre la misma curva: x₁·y₁ = x₂·y₂.'
    },
    {
      id: 'arit-27',
      cat: '3. Problemas de Cantidad',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Regla de tres simple directa e inversa',
      tex: '\\begin{aligned} \\text{Directa (DP): } & \\frac{a}{b} = \\frac{c}{x} \\implies x = \\frac{b \\cdot c}{a} \\\\ \\text{Inversa (IP): } & a \\cdot b = c \\cdot x \\implies x = \\frac{a \\cdot b}{c} \\end{aligned}',
      explanation: 'Permite hallar una cuarta cantidad desconocida x conociendo tres valores (a, b, c) de dos magnitudes relacionadas de forma directa o inversa.',
      proof: 'Paso 1: Si las magnitudes son DP, su cociente es constante: a/b = c/x, multiplicando en aspa se despeja x = (b·c)/a. Paso 2: Si son IP, su producto es constante: a·b = c·x, dividiendo entre c se obtiene x = (a·b)/c. Ejemplo: a 60 km/h un viaje toma 4 h; a 80 km/h (más velocidad → menos tiempo, IP) tomará x = (60·4)/80 = 3 h.',
      tips: 'Antes de multiplicar en aspa o en línea, hazte siempre la pregunta de sentido común: "si esta magnitud sube, ¿la incógnita sube (DP) o baja (IP)?".'
    },
    {
      id: 'arit-28',
      cat: '3. Problemas de Cantidad',
      level: 1,
      kind: 'Método',
      supports3D: false,
      name: 'Método del cangrejo (operaciones inversas)',
      tex: 'x_0 \\xrightarrow{f_1} x_1 \\xrightarrow{f_2} \\dots \\xrightarrow{f_n} x_f \\implies x_0 = f_1^{-1}\\!\\left(f_2^{-1}\\!\\left(\\dots f_n^{-1}(x_f)\\right)\\right)',
      explanation: 'Resuelve problemas donde una cantidad inicial desconocida x₀ sufre una secuencia conocida de operaciones f₁, f₂, …, f_n hasta llegar a un resultado final x_f, deshaciendo cada paso desde el final hacia el inicio con su operación inversa.',
      proof: 'Paso 1: Cada operación invertible tiene su inversa exacta: (+a ↔ −a), (×a ↔ ÷a), (potencia n ↔ raíz n-ésima). Paso 2: Aplicando f_n⁻¹ a x_f se recupera x_{n−1}, y repitiendo en orden inverso se llega a x₀. Ejemplo: a un número se le duplica, se le suma 6 y se divide entre 4 obteniendo 5 ⇒ hacia atrás: 5×4 = 20, 20−6 = 14, 14÷2 = 7.',
      tips: 'Aplica este método solo cuando cada operación actúa sobre el total acumulado inmediatamente anterior. Escribe la cadena de flechas hacia adelante y luego las inversas debajo para no saltarte ningún paso.'
    },
    {
      id: 'arit-29',
      cat: '3. Problemas de Cantidad',
      level: 2,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Proporcionalidad compuesta (ley de composición)',
      tex: '\\left. \\begin{aligned} A &\\;\\text{DP}\\; B \\;(\\text{si } C \\text{ cte.}) \\\\ A &\\;\\text{IP}\\; C \\;(\\text{si } B \\text{ cte.}) \\end{aligned} \\right\\} \\implies \\frac{A \\cdot C}{B} = k',
      explanation: 'Cuando una magnitud principal A depende simultáneamente de varias magnitudes, todas las que son IP con A la multiplican en el numerador y todas las que son DP con A la dividen en el denominador, formando una única constante k.',
      proof: 'Paso 1: Con C fijo, A/B es constante; al variar C con B fijo, A·C es constante. Paso 2: Si pasamos de (A₁, B₁, C₁) a (A₂, B₂, C₂) en dos etapas —primero cambiando B a B₂ y luego C a C₂—, el valor intermedio es A′ = A₁(B₂/B₁) y luego A₂ = A′(C₁/C₂), de donde A₂·C₂/B₂ = A₁·C₁/B₁ = k. Ejemplo: si A DP B² y A IP √C, entonces (A·√C)/B² = k.',
      tips: 'Elige una sola magnitud como pivote (A) y compárala de a pares con cada una de las demás manteniendo fijas las restantes: DP va abajo, IP va arriba.'
    },
    {
      id: 'arit-30',
      cat: '3. Problemas de Cantidad',
      level: 2,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Fórmula maestra de obra (regla de tres compuesta)',
      tex: '\\frac{\\text{Obreros} \\cdot \\text{Días} \\cdot \\text{h/d} \\cdot \\text{Eficiencia}}{\\text{Obra} \\cdot \\text{Dificultad}} = k',
      explanation: 'Sintetiza la regla de tres compuesta para problemas de trabajo: arriba van los factores de capacidad/tiempo que producen trabajo (obreros, días, horas por día, rendimiento/eficiencia) y abajo van la magnitud de la obra y su dificultad o dureza.',
      proof: 'Paso 1: El trabajo efectivo producido por el equipo es proporcional a Obreros × Días × (h/d) × Eficiencia. Paso 2: El esfuerzo requerido por la tarea es proporcional a Obra × Dificultad. Paso 3: Igualando ambos en dos escenarios distintos se obtiene que su cociente es constante. Ejemplo: si 12 obreros en 10 días (8 h/d) hacen 200 m², 15 obreros en x días (6 h/d) harán 300 m² con (12·10·8)/200 = (15·x·6)/300 ⇒ x = 16 días.',
      tips: 'Recuerda la regla nemotécnica "QUIÉN × CUÁNDO × CÓMO / QUÉ": todo lo que aporta esfuerzo va en el numerador y todo lo que describe el trabajo a realizar (metros, volumen, dificultad) va en el denominador.'
    },
    {
      id: 'arit-31',
      cat: '3. Problemas de Cantidad',
      level: 2,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Sistema de engranajes y poleas (dientes, vueltas y ejes)',
      tex: '\\text{En contacto / correa: } D_1 \\cdot V_1 = D_2 \\cdot V_2 \\qquad\\qquad \\text{Eje solidario: } V_1 = V_2',
      explanation: 'Modela transmisiones mecánicas donde D_i es el número de dientes (o radio/perímetro en poleas) y V_i es el número de vueltas (o RPM). Las ruedas engranadas o unidas por faja cumplen relación IP, mientras que las montadas en un mismo eje giran igual número de vueltas.',
      proof: 'Paso 1: Cuando dos ruedas engranan, cada diente que pasa de la primera empuja exactamente un diente de la segunda; en un mismo intervalo recorren igual cantidad total de dientes: D₁·V₁ = D₂·V₂. Paso 2: Si dos ruedas comparten el mismo eje rígido (solidarias), giran juntas como una sola pieza, por lo que V₁ = V₂ sin importar sus dientes. Ejemplo: A (40 dientes) engrana con B (20 dientes) y B comparte eje con C (60 dientes); si A da 15 vueltas, B da (40·15)/20 = 30 vueltas y C también da 30 vueltas.',
      tips: 'En cadenas largas de engranajes (A con B, B con C, C con D) sin ejes compartidos, las ruedas intermedias se cancelan y basta igualar D_A·V_A = D_D·V_D. Solo corta la cadena cuando aparezca un eje solidario.'
    },
    {
      id: 'arit-32',
      cat: '3. Problemas de Cantidad',
      level: 2,
      kind: 'Método',
      supports3D: false,
      name: 'Método de falsa suposición (método del rombo)',
      tex: 'N_m = \\frac{T \\cdot M - R}{M - m}, \\qquad N_M = T - N_m',
      explanation: 'Resuelve sistemas de dos tipos de elementos cuando conoces el total de elementos T, el valor recaudado/total R, el valor unitario mayor M y el valor unitario menor m. Calcula primero N_m (cantidad de elementos de valor menor) y luego N_M.',
      proof: 'Paso 1: Supón falsamente que los T elementos tienen el valor mayor M; el total supuesto sería T·M. Paso 2: El exceso cometido es (T·M − R), y cada elemento que en realidad vale m en vez de M explica una diferencia unitaria de (M − m). Paso 3: Dividiendo error total entre error unitario resulta N_m = (T·M − R)/(M − m). Ejemplo: 30 vehículos (autos de 4 llantas y motos de 2) suman 96 llantas ⇒ motos = (30·4 − 96)/(4 − 2) = 12 y autos = 18.',
      tips: 'El resultado directo de la fórmula SIEMPRE corresponde al tipo de elemento cuyo valor unitario colocaste abajo (el menor m). Si te piden el mayor, resta de T o invierte la falsa suposición.'
    },
    {
      id: 'arit-33',
      cat: '3. Problemas de Cantidad',
      level: 2,
      kind: 'Método',
      supports3D: false,
      name: 'Método del rectángulo (diferencias totales y unitarias)',
      tex: 'N = \\frac{\\text{Falta} + \\text{Sobra}}{a - b} \\;(\\text{sobra y falta}) \\\\ N = \\frac{|e_1 - e_2|}{|a - b|} \\;(\\text{ambos sobran o ambos faltan})',
      explanation: 'Halla el número de personas u objetos N cuando un mismo presupuesto o cantidad se reparte o gasta bajo dos tarifas unitarias a y b, produciendo sobrantes o faltantes (e₁, e₂).',
      proof: 'Paso 1: Si al pagar a por unidad falta F, el monto disponible es M = a·N − F; si al pagar b sobra S, entonces M = b·N + S. Paso 2: Igualando ambas expresiones: a·N − F = b·N + S ⇒ (a − b)N = F + S ⇒ N = (F + S)/(a − b). Paso 3: Si en ambos casos sobra (o en ambos falta), los errores llevan igual signo y al igualar se restan: |e₁ − e₂|/|a − b|. Ejemplo: si doy S/ 5 a cada niño me faltan S/ 8, pero si doy S/ 3 me sobran S/ 6 ⇒ niños N = (8 + 6)/(5 − 3) = 7.',
      tips: 'Dibuja mentalmente los signos: distinto tipo (sobra/falta) SE SUMAN; mismo tipo (sobra/sobra o falta/falta) SE RESTAN. Luego verifica reemplazando N para hallar el monto total M.'
    },
    {
      id: 'arit-34',
      cat: '3. Problemas de Cantidad',
      level: 3,
      kind: 'Método',
      supports3D: false,
      name: 'Regla conjunta (equivalencias encadenadas)',
      tex: '\\left. \\begin{aligned} a_1 A &= b_1 B \\\\ a_2 B &= b_2 C \\\\ &\\vdots \\\\ a_n Z &= b_n A \\end{aligned} \\right\\} \\implies a_1 \\cdot a_2 \\cdots a_n = b_1 \\cdot b_2 \\cdots b_n',
      explanation: 'Resuelve cadenas de trueques, monedas o equivalencias entre varias magnitudes distintas A, B, C, …, Z. Al disponer las igualdades en dos columnas sin que una misma especie se repita en la misma columna, el producto de la columna izquierda iguala al producto de la derecha.',
      proof: 'Paso 1: Multiplicando miembro a miembro todas las n equivalencias queda (a₁a₂…a_n)(A·B·…·Z) = (b₁b₂…b_n)(B·C·…·A). Paso 2: Como cada magnitud aparece exactamente una vez a la izquierda y una vez a la derecha (y son positivas), se cancelan todas y sobrevive a₁a₂…a_n = b₁b₂…b_n. Ejemplo: si 3 lápices = 2 cuadernos, 4 cuadernos = 5 reglas y x reglas = 6 lápices ⇒ 3·4·x = 2·5·6 ⇒ x = 5 reglas.',
      tips: 'La única regla de oro: nunca pongas la misma unidad dos veces en la misma columna; si aparece repetida en la izquierda, invierte esa fila antes de multiplicar.'
    },
    {
      id: 'arit-35',
      cat: '3. Problemas de Cantidad',
      level: 3,
      kind: 'Método',
      supports3D: false,
      name: 'Fracciones sucesivas del resto',
      tex: 'R_n = I \\cdot (1 - f_1)(1 - f_2)\\cdots(1 - f_n) \\\\ \\text{Con monto fijo: } R_k = (1 - f_k)R_{k-1} - c_k \\implies R_{k-1} = \\frac{R_k + c_k}{1 - f_k}',
      explanation: 'Calcula el saldo final R_n tras gastar fracciones f₁, f₂, …, f_n "de lo que queda" a partir de una cantidad inicial I. Si además en cada etapa se gasta una suma fija c_k ("la mitad más S/ 2"), se combina con el método del cangrejo despejando R_{k−1}.',
      proof: 'Paso 1: Si gastas f₁ de I, te queda la fracción complementaria (1 − f₁)·I. Paso 2: Al gastar f₂ del nuevo resto, queda (1 − f₂)(1 − f₁)·I, y así sucesivamente. Paso 3: Si tras gastar f_k del resto se restan c_k soles adicionales, R_k = (1 − f_k)R_{k−1} − c_k, cuya inversa paso a paso es sumar c_k y dividir entre (1 − f_k). Ejemplo: gasto 1/3 y luego 1/4 del resto y me quedan S/ 60 ⇒ I·(2/3)·(3/4) = 60 ⇒ I = S/ 120.',
      tips: 'Distingue si el enunciado dice "gasta 1/3 y luego 1/4 DEL TOTAL" (se suman: 1 − 1/3 − 1/4) o "gasta 1/3 y luego 1/4 DEL RESTO" (se multiplican complementos: (2/3)(3/4)).'
    },
    {
      id: 'arit-36',
      cat: '3. Problemas de Cantidad',
      level: 3,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Proporcionalidad con potencias y obra por etapas',
      tex: 'A \\;\\text{DP}\\; B^p \\;\\land\\; A \\;\\text{IP}\\; C^q \\implies \\frac{A \\cdot C^q}{B^p} = k \\\\ \\text{Obra por etapas: } \\sum_{i=1}^m \\left(\\text{Obreros}_i \\cdot \\text{Días}_i \\cdot \\text{h/d}_i \\cdot \\text{Ef}_i\\right) = \\text{Trabajo total}',
      explanation: 'Extiende la proporcionalidad compuesta cuando intervienen potencias o raíces (ej. precio DP al peso al cuadrado) y permite resolver problemas de obra donde el número de obreros o el horario cambia a mitad del proyecto.',
      proof: 'Paso 1: Sustituyendo B por B^p y C por C^q en la ley de composición resulta A·C^q / B^p = k. Paso 2: En una obra por etapas, el trabajo es aditivo: el aporte de cada tramo (obreros × días × h/d × eficiencia) suma el trabajo total planificado originalmente. Ejemplo: 10 obreros harían una obra en 12 días (trabajo = 120 obrero-días); tras 4 días (40 obrero-días) se van 2 obreros ⇒ quedan 8 obreros para los 80 obrero-días restantes ⇒ 80/8 = 10 días más.',
      tips: 'En problemas de "después de tantos días se retiran/contratan obreros", calcula el trabajo total en unidades de "obrero-día" (o "obrero-hora"): convierte el problema en una simple resta y división.'
    },

    // ==================== 4. SUCESIONES Y SUMATORIAS ====================
    {
      id: 'arit-37',
      cat: '4. Sucesiones y Sumatorias',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Progresión aritmética (PA): término enésimo y número de términos',
      tex: 'a_n = a_1 + (n - 1)r = r \\cdot n + a_0 \\\\ n = \\frac{a_n - a_1}{r} + 1',
      explanation: 'En una progresión aritmética cada término se obtiene sumando una razón constante r al anterior. Aquí a₁ es el primer término, a_n el término de lugar n, a₀ = a₁ − r el término anterior al primero y n la cantidad total de términos.',
      proof: 'Paso 1: Escribiendo los primeros términos: a₂ = a₁ + r, a₃ = a₁ + 2r, …, para llegar al término n se dan (n − 1) saltos de tamaño r, luego a_n = a₁ + (n − 1)r. Paso 2: Despejando n se obtiene (a_n − a₁)/r = n − 1 ⇒ n = (a_n − a₁)/r + 1. Ejemplo: en 5, 9, 13, …, 81 (r = 4), el número de términos es n = (81 − 5)/4 + 1 = 20.',
      tips: 'El error más frecuente es olvidar el "+1" al contar términos. Verifica mentalmente con un caso pequeño: del 5 al 9 con r = 4 hay (9 − 5)/4 + 1 = 2 términos.'
    },
    {
      id: 'arit-38',
      cat: '4. Sucesiones y Sumatorias',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Suma de términos y término central de una PA',
      tex: 'S_n = \\left(\\frac{a_1 + a_n}{2}\\right) n = \\frac{2a_1 + (n - 1)r}{2} \\cdot n \\\\ t_c = \\frac{a_1 + a_n}{2} = \\frac{S_n}{n} \\quad (n \\text{ impar})',
      explanation: 'Calcula la suma S_n de los primeros n términos de una PA y su término central t_c (cuando n es impar). Los términos equidistantes de los extremos siempre suman lo mismo que a₁ + a_n.',
      proof: 'Paso 1 (Método de Gauss): Escribimos S_n = a₁ + a₂ + … + a_n y debajo la misma suma invertida S_n = a_n + a_{n−1} + … + a₁. Paso 2: Al sumar por columnas, cada una de las n parejas suma (a₁ + a_n), por lo que 2S_n = n(a₁ + a_n) ⇒ S_n = n(a₁ + a_n)/2. Paso 3: Si n es impar, el término central equidista de los extremos y equivale al promedio (a₁ + a_n)/2 = S_n/n. Ejemplo: la suma de 5 términos en PA con término central 14 es S₅ = 14·5 = 70.',
      tips: 'Si un enunciado te dice "la suma de 7 términos consecutivos de una PA es 91", divide de inmediato 91/7 = 13: ese es el término central (el 4.º término).'
    },
    {
      id: 'arit-39',
      cat: '4. Sucesiones y Sumatorias',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Progresión geométrica (PG): término enésimo',
      tex: 't_n = t_1 \\cdot q^{n - 1}, \\qquad t_n = t_k \\cdot q^{n - k} \\;(q \\neq 0)',
      explanation: 'En una progresión geométrica cada término se obtiene multiplicando el anterior por una razón constante q. Aquí t₁ es el primer término, t_k cualquier término de posición k y t_n el término de posición n.',
      proof: 'Paso 1: Partiendo de t₁, se tiene t₂ = t₁·q, t₃ = t₁·q², …, tras (n − 1) multiplicaciones resulta t_n = t₁·q^(n−1). Paso 2: Dividiendo t_n = t₁·q^(n−1) entre t_k = t₁·q^(k−1) se cancela t₁ y queda t_n/t_k = q^(n−k). Ejemplo: si en una PG t₃ = 12 y t₆ = 96, entonces q³ = 96/12 = 8 ⇒ q = 2.',
      tips: 'Cuando el problema te dé dos términos cualesquiera t_k y t_n (sin darte t₁), usa directamente t_n / t_k = q^(n−k) para hallar la razón q en un solo paso.'
    },
    {
      id: 'arit-40',
      cat: '4. Sucesiones y Sumatorias',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Sumas notables básicas: naturales, pares e impares',
      tex: '\\begin{aligned} \\sum_{k=1}^{n} k &= 1 + 2 + \\dots + n = \\frac{n(n+1)}{2} \\\\ \\sum_{k=1}^{n} 2k &= 2 + 4 + \\dots + 2n = n(n+1) \\\\ \\sum_{k=1}^{n} (2k - 1) &= 1 + 3 + \\dots + (2n - 1) = n^2 \\end{aligned}',
      explanation: 'Fórmulas cerradas para sumar los primeros n enteros positivos, los primeros n números pares positivos y los primeros n números impares positivos.',
      proof: 'Paso 1: Los naturales forman una PA con a₁ = 1, a_n = n y n términos, luego S = n(n+1)/2. Paso 2: Multiplicando por 2 toda la serie natural se obtiene la suma de pares: 2·[n(n+1)/2] = n(n+1). Paso 3: Los impares forman una PA con a₁ = 1, a_n = 2n − 1 y n términos, cuya suma es n(1 + 2n − 1)/2 = n². Ejemplo: 1 + 3 + 5 + … + 19 tiene 2n − 1 = 19 ⇒ n = 10 ⇒ suma = 10² = 100.',
      tips: '¡Cuidado en pares e impares! El valor de n es la CANTIDAD de sumandos, no el último número: si el último par es 40, n = 20; si el último impar es 39, n = (39 + 1)/2 = 20.'
    },
    {
      id: 'arit-41',
      cat: '4. Sucesiones y Sumatorias',
      level: 2,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Interpolación de medios aritméticos y geométricos',
      tex: '\\text{PA (} m \\text{ medios entre } a \\text{ y } b\\text{): } r = \\frac{b - a}{m + 1} \\\\ \\text{PG (} m \\text{ medios entre } a \\text{ y } b\\text{): } q = \\sqrt[m+1]{\\frac{b}{a}}',
      explanation: 'Interpolar m medios entre dos extremos a y b consiste en insertar m términos entre ellos para formar una progresión (aritmética o geométrica) de m + 2 términos en total, hallando su razón r o q.',
      proof: 'Paso 1: Con a al inicio, b al final y m términos en medio, el total de términos es n = m + 2, de modo que b ocupa la posición (m + 2). Paso 2: En PA, b = a + (m + 2 − 1)r ⇒ r = (b − a)/(m + 1). Paso 3: En PG, b = a·q^(m+1) ⇒ q = (b/a)^(1/(m+1)). Ejemplo: interpolar 3 medios aritméticos entre 4 y 20 da r = (20 − 4)/(3 + 1) = 4 ⇒ 4, 8, 12, 16, 20.',
      tips: 'Recuerda siempre dividir (o sacar raíz) entre m + 1, NO entre m: insertar m términos genera exactamente m + 1 saltos entre a y b.'
    },
    {
      id: 'arit-42',
      cat: '4. Sucesiones y Sumatorias',
      level: 2,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Sucesión cuadrática de 2.º orden (diferencias finitas)',
      tex: 'a_n = A n^2 + B n + C \\\\ A = \\frac{r}{2}, \\qquad B = m_0 - A, \\qquad C = t_0',
      explanation: 'Permite hallar el término general de cualquier sucesión cuyas segundas diferencias son constantes e iguales a r. Aquí t₀ es el término anterior al primero (retrocediendo un paso), m₀ es la primera diferencia anterior y r es la razón constante de segundo orden.',
      proof: 'Paso 1: Para a_n = An² + Bn + C, la primera diferencia es Δa_n = a_{n+1} − a_n = 2An + (A + B), y la segunda diferencia es Δ²a_n = 2A = r ⇒ A = r/2. Paso 2: Evaluando en n = 0 se tiene a₀ = C = t₀. Paso 3: Como t₁ − t₀ = m₀ y t₁ = A + B + C, resulta A + B = m₀ ⇒ B = m₀ − A. Ejemplo: en 4, 9, 16, 25… (1.ª dif: 5, 7, 9; 2.ª dif: r = 2), retrocediendo m₀ = 3 y t₀ = 1 ⇒ A = 1, B = 2, C = 1 ⇒ a_n = n² + 2n + 1 = (n+1)².',
      tips: 'El método "MIR" (retroceder una columna hacia la izquierda para hallar t₀ y m₀) es rapidísimo: solo divide r entre 2 para A, resta A a m₀ para B, y copia t₀ directo en C.'
    },
    {
      id: 'arit-43',
      cat: '4. Sucesiones y Sumatorias',
      level: 2,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Suma finita, suma límite infinita y producto de una PG',
      tex: 'S_n = t_1 \\cdot \\frac{q^n - 1}{q - 1} \\;(q \\neq 1), \\qquad S_\\infty = \\frac{t_1}{1 - q} \\;(|q| < 1) \\\\ P_n = \\sqrt{(t_1 \\cdot t_n)^n}',
      explanation: 'Resume las tres operaciones globales en una progresión geométrica: suma de los primeros n términos (S_n), suma convergente de infinitos términos cuando |q| < 1 (S_∞) y producto de los primeros n términos (P_n, con términos positivos).',
      proof: 'Paso 1: Multiplicando S_n = t₁ + t₁q + … + t₁q^(n−1) por q y restando S_n se cancelan los términos intermedios: (q − 1)S_n = t₁(q^n − 1). Paso 2: Si |q| < 1, cuando n → ∞ se cumple q^n → 0, dando S_∞ = t₁/(1 − q). Paso 3: Al multiplicar P_n consigo mismo en orden inverso, cada pareja equidistante vale t₁·t_n, por lo que P_n² = (t₁·t_n)^n. Ejemplo: 1 + 1/2 + 1/4 + 1/8 + … tiene t₁ = 1, q = 1/2 ⇒ S_∞ = 1/(1 − 1/2) = 2.',
      tips: 'Verifica SIEMPRE la condición |q| < 1 antes de usar la suma límite infinita S_∞. Si |q| ≥ 1, la serie diverge y la fórmula carece de sentido.'
    },
    {
      id: 'arit-44',
      cat: '4. Sucesiones y Sumatorias',
      level: 2,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Propiedades del operador sigma (Σ) y propiedad telescópica',
      tex: '\\begin{aligned} \\sum_{k=1}^{n} c &= n \\cdot c, \\qquad \\sum_{k=1}^{n} (c \\cdot a_k \\pm b_k) = c \\sum_{k=1}^{n} a_k \\pm \\sum_{k=1}^{n} b_k \\\\ \\sum_{k=1}^{n} \\bigl[f(k+1) - f(k)\\bigr] &= f(n+1) - f(1) \\end{aligned}',
      explanation: 'El operador sigma (Σ) es lineal: saca constantes multiplicativas c y se distribuye sobre sumas y restas. Además, si el término general se escribe como diferencia consecutiva f(k+1) − f(k), todos los términos intermedios se cancelan (propiedad telescópica).',
      proof: 'Paso 1: Sumar c exactamente n veces da n·c; por asociatividad y factor común se separan constantes y sumandos. Paso 2: Desarrollando la suma telescópica: [f(2) − f(1)] + [f(3) − f(2)] + … + [f(n+1) − f(n)], cada término positivo se anula con el negativo siguiente, quedando solo f(n+1) − f(1). Ejemplo: Σ_{k=1}^{10} [(k+1)² − k²] = 11² − 1² = 120.',
      tips: 'Si el límite inferior no es 1 sino m (con m > 1), la suma de una constante c es (n − m + 1)·c, y cualquier sumatoria desde m hasta n se puede calcular restando (desde 1 hasta n) menos (desde 1 hasta m − 1).'
    },
    {
      id: 'arit-45',
      cat: '4. Sucesiones y Sumatorias',
      level: 2,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Sumas notables de cuadrados y cubos',
      tex: '\\sum_{k=1}^{n} k^2 = \\frac{n(n+1)(2n+1)}{6} \\\\ \\sum_{k=1}^{n} k^3 = \\left[\\frac{n(n+1)}{2}\\right]^2',
      explanation: 'Fórmulas cerradas para la suma de los cuadrados y de los cubos de los n primeros enteros positivos.',
      proof: 'Paso 1: Usando (k+1)³ − k³ = 3k² + 3k + 1 y sumando telescópicamente de k = 1 a n se obtiene (n+1)³ − 1 = 3Σk² + 3Σk + n; despejando Σk² queda n(n+1)(2n+1)/6. Paso 2: Análogamente, con (k+1)⁴ − k⁴ = 4k³ + 6k² + 4k + 1 se deduce que Σk³ = [n(n+1)/2]² (el cuadrado de la suma de los naturales). Ejemplo: para n = 5, 1²+2²+3²+4²+5² = 5·6·11/6 = 55 y 1³+2³+3³+4³+5³ = (5·6/2)² = 225.',
      tips: 'Fíjate en la simetría: en Σk² el tercer factor (2n + 1) es exactamente la suma de los dos primeros factores n + (n + 1). Y en Σk³, basta calcular la suma triangular n(n+1)/2 y elevarla al cuadrado.'
    },
    {
      id: 'arit-46',
      cat: '4. Sucesiones y Sumatorias',
      level: 3,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Sumas de productos consecutivos',
      tex: '\\sum_{k=1}^{n} k(k+1) = \\frac{n(n+1)(n+2)}{3} \\\\ \\sum_{k=1}^{n} k(k+1)(k+2) = \\frac{n(n+1)(n+2)(n+3)}{4}',
      explanation: 'Suma productos de dos o tres enteros consecutivos desde k = 1 hasta n. En general, el producto de m factores consecutivos se suma agregando el factor siguiente y dividiendo entre (m + 1).',
      proof: 'Paso 1: Se reescribe k(k+1) = [k(k+1)(k+2) − (k−1)k(k+1)] / 3. Paso 2: Al sumar de k = 1 hasta n se produce una cancelación telescópica exacta y sobrevive el último término n(n+1)(n+2)/3. Paso 3: Con el mismo truco dividiendo entre 4 se demuestra el caso de tres factores consecutivos. Ejemplo: 1·2 + 2·3 + 3·4 + 4·5 = (4·5·6)/3 = 40.',
      tips: 'Esta fórmula es mucho más rápida que expandir k(k+1) = k² + k y sumar por separado. Úsala también cuando te pidan la suma de los primeros n números triangulares: Σ k(k+1)/2 = n(n+1)(n+2)/6.'
    },
    {
      id: 'arit-47',
      cat: '4. Sucesiones y Sumatorias',
      level: 3,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Fracciones telescópicas y serie aritmético-geométrica',
      tex: '\\sum_{k=1}^{n} \\frac{1}{k(k+r)} = \\frac{1}{r} \\sum_{k=1}^{n} \\left(\\frac{1}{k} - \\frac{1}{k+r}\\right), \\qquad \\sum_{k=1}^{n} \\frac{1}{k(k+1)} = \\frac{n}{n+1} \\\\ \\sum_{k=1}^{\\infty} k \\cdot q^{k-1} = \\frac{1}{(1 - q)^2} \\quad (|q| < 1)',
      explanation: 'Agrupa dos series clásicas de nivel admisión: las fracciones telescópicas cuyo denominador es el producto de dos factores separados por r, y la serie aritmético-geométrica infinita donde un factor crece en PA (1, 2, 3…) mientras otro decrece en PG (1, q, q²…).',
      proof: 'Paso 1: Como 1/k − 1/(k+r) = r/[k(k+r)], dividir entre r descompone la fracción en diferencias que se cancelan al sumar; para r = 1 queda 1 − 1/(n+1) = n/(n+1). Paso 2: En S = 1 + 2q + 3q² + …, restando q·S = q + 2q² + 3q³ + … se obtiene (1 − q)S = 1 + q + q² + … = 1/(1 − q), de donde S = 1/(1 − q)². Ejemplo: 1/(1·2) + 1/(2·3) + … + 1/(9·10) = 9/10; y 1 + 2(1/3) + 3(1/3)² + … = 1/(2/3)² = 9/4.',
      tips: 'En fracciones telescópicas con salto r > 1 (por ejemplo r = 2), sobreviven los r primeros términos positivos y los r últimos negativos. En series aritmético-geométricas, el truco universal es multiplicar S por q y restar S − q·S.'
    },
    {
      id: 'arit-48',
      cat: '4. Sucesiones y Sumatorias',
      level: 3,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Conteo de cifras al numerar páginas del 1 al N',
      tex: '\\#\\text{cifras}(1 \\to N) = (N + 1) \\cdot k - \\underbrace{11\\dots 1}_{k \\text{ unos}}',
      explanation: 'Calcula directamente cuántos dígitos (o tipos de imprenta) se emplean al escribir todos los enteros consecutivos desde 1 hasta N, donde k es la cantidad de cifras que tiene el número N.',
      proof: 'Paso 1: Si todos los números del 1 al N tuvieran k cifras, habría N·k cifras; pero los de 1 cifra (del 1 al 9) usan (k−1) cifras menos, los de 2 cifras usan (k−2) menos, etc. Paso 2: Agrupando los faltantes por posición: faltan 9 dígitos en decenas, 99 en centenas, 999 en millares…, cuya suma más k equivale a 11…1 (k unos) menos k. Paso 3: Al simplificar queda (N + 1)·k − 11…1. Ejemplo: para un libro de N = 250 páginas (k = 3 cifras), se usan (250 + 1)·3 − 111 = 753 − 111 = 642 cifras.',
      tips: 'Si te dan el total de cifras y te piden N, primero ubica el rango de k usando los topes clásicos: hasta 9 son 9 cifras, hasta 99 son 189 cifras y hasta 999 son 2889 cifras; así sabes al instante qué valor de k usar.'
    },

    // ==================== 5. CUATRO OPERACIONES ====================
    {
      id: 'arit-49',
      cat: '5. Cuatro Operaciones',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Descomposición polinómica en base 10 y en base n',
      tex: '\\overline{abcd}_{(n)} = a \\cdot n^3 + b \\cdot n^2 + c \\cdot n + d \\\\ \\overline{abcd} = 1000a + 100b + 10c + d \\qquad (0 \\le a,b,c,d < n,\\; a \\neq 0)',
      explanation: 'Expresa el valor real de cualquier numeral según el valor posicional de cada cifra en base n (o base decimal n = 10). Todas las cifras son enteros menores que la base y la primera cifra izquierda a es distinta de cero.',
      proof: 'Paso 1: En un sistema posicional de base n, cada orden hacia la izquierda vale n veces el orden anterior: unidades (n⁰), orden 1 (n¹), orden 2 (n²), etc. Paso 2: Multiplicando cada cifra por su peso posicional y sumando se obtiene el valor en base 10. Ejemplo: 234_(5) = 2·5² + 3·5 + 4 = 50 + 15 + 4 = 69.',
      tips: 'Cuando un numeral tiene bloques repetidos como abab, aplica descomposición por bloques: abab = 101·ab (y en base n, abab_(n) = (n² + 1)·ab_(n)). Ahorra mucho trabajo en ecuaciones de numeración.'
    },
    {
      id: 'arit-50',
      cat: '5. Cuatro Operaciones',
      level: 1,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Adición en base 10 y en base n (regla del acarreo)',
      tex: 'S = a_1 + a_2 + \\dots + a_k \\\\ \\text{En base } n:\\; C_{\\text{col}} = q \\cdot n + r \\;(0 \\le r < n) \\implies \\text{se escribe } r \\text{ y se lleva } q',
      explanation: 'En la adición, cada sumando a_i aporta a la suma total S. Al sumar en columna en una base n cualquiera, si la suma C_col de una columna alcanza o supera n, se divide entre n: el residuo r queda en esa columna y el cociente q se acarrea a la columna izquierda.',
      proof: 'Paso 1: Cada grupo de n unidades en un orden equivale exactamente a 1 unidad del orden inmediato superior. Paso 2: Al expresar C_col = q·n + r, los q grupos completos pasan a la siguiente columna y sobran r unidades en la columna actual. Ejemplo: en base 6, 45_(6) + 34_(6): unidades 5+4 = 9 = 1·6 + 3 (escribo 3, llevo 1); siguiente columna 4+3+1 = 8 = 1·6 + 2 ⇒ resultado 123_(6).',
      tips: 'En problemas criptoaritméticos (letras por cifras), la suma máxima de dos cifras en base n es 2(n − 1), por lo que el acarreo máximo al sumar dos números es siempre 1.'
    },
    {
      id: 'arit-51',
      cat: '5. Cuatro Operaciones',
      level: 1,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Sustracción: elementos y suma de los tres términos',
      tex: 'M - S = D \\iff M = S + D \\\\ M + S + D = 2M',
      explanation: 'Relaciona los tres términos de toda sustracción: minuendo (M), sustraendo (S) y diferencia (D). La suma de los tres términos siempre es igual al doble del minuendo.',
      proof: 'Paso 1: Por definición de sustracción, M − S = D, de donde S + D = M. Paso 2: Sustituyendo S + D por M en la suma total resulta M + (S + D) = M + M = 2M. Ejemplo: si en una resta la suma de los tres términos es 480, de inmediato el minuendo es M = 480/2 = 240.',
      tips: 'Este es uno de los atajos más preguntados en admisión: apenas leas "la suma de los términos de una sustracción es X", escribe M = X/2 sin dudarlo.'
    },
    {
      id: 'arit-52',
      cat: '5. Cuatro Operaciones',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Multiplicación: productos parciales y suma de productos parciales',
      tex: 'P = M \\cdot \\overline{abc} = 100(M \\cdot a) + 10(M \\cdot b) + (M \\cdot c) \\\\ \\text{SPP} = M \\cdot a + M \\cdot b + M \\cdot c = M \\cdot (a + b + c)',
      explanation: 'En una multiplicación de un multiplicando M por un multiplicador de varias cifras abc, cada fila intermedia sin desplazar es un producto parcial (M·c, M·b, M·a). La suma de productos parciales (SPP) es el producto de M por la suma de cifras del multiplicador.',
      proof: 'Paso 1: El algoritmo tradicional calcula por separado M·c, M·b y M·a, y luego los corre hacia la izquierda para sumar 100(M·a) + 10(M·b) + M·c. Paso 2: Si un alumno olvida correr las filas y los suma alineados a la derecha, obtiene M·a + M·b + M·c = M(a + b + c). Ejemplo: al multiplicar 42 × 135, la SPP es 42·(1 + 3 + 5) = 42·9 = 378.',
      tips: 'Muchos problemas clásicos dicen "un estudiante olvidó correr los productos parciales hacia la izquierda y obtuvo X": ese X es exactamente la SPP = M · (suma de cifras del multiplicador).'
    },
    {
      id: 'arit-53',
      cat: '5. Cuatro Operaciones',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'División entera exacta e inexacta por defecto',
      tex: '\\text{Exacta: } D = d \\cdot q \\;(r = 0) \\\\ \\text{Inexacta por defecto: } D = d \\cdot q + r, \\qquad 0 < r < d',
      explanation: 'Algoritmo fundamental de la división entera en naturales: D es el dividendo, d el divisor (d > 0), q el cociente por defecto y r el residuo por defecto, siempre estrictamente menor que el divisor.',
      proof: 'Paso 1: Al repartir D en grupos iguales de tamaño d, se forman q grupos completos (d·q) y queda un sobrante r que ya no alcanza para formar otro grupo. Paso 2: Si r = 0 la división es exacta; si no, 1 ≤ r ≤ d − 1. Ejemplo: al dividir 53 entre 7, 53 = 7·7 + 4 (q = 7, r = 4 < 7).',
      tips: 'Nunca olvides la cota r < d: en muchos problemas de admisión, esta desigualdad es la clave oculta que fija el único valor entero posible del divisor d.'
    },
    {
      id: 'arit-54',
      cat: '5. Cuatro Operaciones',
      level: 2,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Numeral de 3 cifras menos su invertido en base 10',
      tex: '\\overline{abc} - \\overline{cba} = \\overline{xyz} \\;(a > c) \\implies \\begin{cases} y = 9 \\\\ x + z = 9 \\\\ a - c = x + 1 \\end{cases}',
      explanation: 'Al restar a cualquier numeral de 3 cifras su numeral invertido (con a > c), la cifra central del resultado siempre es 9, las cifras extremas suman 9 y la diferencia entre la primera y la última cifra original vale x + 1.',
      proof: 'Paso 1: Descomponiendo polinómicamente: (100a + 10b + c) − (100c + 10b + a) = 99(a − c). Paso 2: Reescribiendo 99(a − c) = 100(a − c − 1) + 90 + (10 − (a − c)), y como 1 ≤ a − c ≤ 9, cada bloque es una cifra decimal válida. Paso 3: Por comparación directa, x = a − c − 1, y = 9 y z = 10 − (a − c), luego x + z = 9 y a − c = x + 1. Ejemplo: 742 − 247 = 495 (y = 9, 4 + 5 = 9, 7 − 2 = 4 + 1 = 5).',
      tips: 'Si te dan abc − cba = mnp, el resultado SIEMPRE es múltiplo de 99 (puede ser 099, 198, 297, 396, 495, 594, 693, 792 u 891). Y si a − c = 1, recuerda que la diferencia es 099 (x = 0, y = 9, z = 9).'
    },
    {
      id: 'arit-55',
      cat: '5. Cuatro Operaciones',
      level: 2,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Complemento aritmético (CA) y regla práctica',
      tex: '\\operatorname{CA}(N) = 10^k - N \\quad (N \\text{ tiene } k \\text{ cifras}) \\\\ \\operatorname{CA}(\\overline{abc}) = \\overline{(9-a)(9-b)(10-c)} \\quad (c \\neq 0)',
      explanation: 'El complemento aritmético de un entero positivo N de k cifras es lo que le falta para igualar a la unidad de orden inmediato superior (10^k). Su regla práctica consiste en restar de 9 todas las cifras a la izquierda y de 10 la última cifra significativa (no nula).',
      proof: 'Paso 1: Por definición, CA(abc) = 1000 − (100a + 10b + c). Paso 2: Escribiendo 1000 = 990 + 10 = 9·100 + 9·10 + 10, al agrupar por órdenes queda 100(9 − a) + 10(9 − b) + (10 − c). Paso 3: Si N termina en ceros, esos ceros se conservan al final y el 10 se aplica a la última cifra distinta de cero. Ejemplo: CA(347) = 653; CA(2500) = 7500.',
      tips: '¡Ojo con los ceros finales! En CA(4200), el 10 va sobre el 2 (no sobre el 0): (9 − 4)(10 − 2)00 = 5800. Y recuerda que si a = 9, el CA tendrá menos de k cifras.'
    },
    {
      id: 'arit-56',
      cat: '5. Cuatro Operaciones',
      level: 2,
      kind: 'Fórmula',
      supports3D: false,
      name: 'División inexacta por exceso y relación entre residuos',
      tex: 'D = d \\cdot q_e - r_e, \\qquad q_e = q + 1 \\\\ r + r_e = d, \\qquad r_{\\min} = 1, \\qquad r_{\\max} = d - 1',
      explanation: 'En una división inexacta, el cociente por exceso q_e es una unidad mayor que el cociente por defecto q, y el residuo por exceso r_e indica cuánto falta para llegar a d·q_e. Ambos residuos suman exactamente el divisor d.',
      proof: 'Paso 1: Igualando las dos formas del dividendo: d·q + r = d(q + 1) − r_e. Paso 2: Desarrollando d·q + r = d·q + d − r_e y cancelando d·q se obtiene r + r_e = d. Paso 3: Como 0 < r < d y ambos son enteros, el menor residuo posible es 1 y el mayor es d − 1. Ejemplo: al dividir 53 entre 7, por defecto 53 = 7·7 + 4 (r = 4) y por exceso 53 = 7·8 − 3 (r_e = 3); cumple 4 + 3 = 7.',
      tips: 'Si un problema dice "el residuo por defecto es máximo", reemplaza de inmediato r = d − 1 y r_e = 1. Si dice "los residuos por defecto y exceso son iguales", entonces r = r_e = d/2 (d es par).'
    },
    {
      id: 'arit-57',
      cat: '5. Cuatro Operaciones',
      level: 2,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Alteración del dividendo y divisor por un factor k',
      tex: 'D = d \\cdot q + r \\implies k \\cdot D = (k \\cdot d) \\cdot q + (k \\cdot r) \\qquad (k \\in \\mathbb{Z}^+)',
      explanation: 'Si el dividendo D y el divisor d de una división inexacta se multiplican (o dividen exactamente) por un mismo entero positivo k, el cociente q NO varía, pero el residuo r queda multiplicado (o dividido) por ese mismo factor k.',
      proof: 'Paso 1: Multiplicando ambos miembros de D = d·q + r por k > 0 resulta kD = (kd)q + kr. Paso 2: Como 0 ≤ r < d, al multiplicar por k se conserva 0 ≤ kr < kd, cumpliendo la condición de residuo válido respecto al nuevo divisor kd. Ejemplo: 23 ÷ 5 da q = 4, r = 3; multiplicando por 3, 69 ÷ 15 sigue dando q = 4, pero el nuevo residuo es 3·3 = 9.',
      tips: 'Trampa clásica: si solo se multiplica el dividendo por k (sin cambiar d), el cociente SÍ puede aumentar cuando k·r ≥ d; en ese caso debes dividir k·r entre d para obtener el incremento del cociente y el residuo final.'
    },
    {
      id: 'arit-58',
      cat: '5. Cuatro Operaciones',
      level: 3,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Numeral de 3 cifras menos su invertido en base n',
      tex: '\\overline{abc}_{(n)} - \\overline{cba}_{(n)} = \\overline{xyz}_{(n)} \\;(a > c) \\implies \\begin{cases} y = n - 1 \\\\ x + z = n - 1 \\\\ a - c = x + 1 \\end{cases}',
      explanation: 'Generaliza la propiedad de la sustracción con invertidos a cualquier base n ≥ 3: la cifra central siempre es la máxima cifra de la base (n − 1), las cifras extremas suman (n − 1) y a − c = x + 1.',
      proof: 'Paso 1: Por descomposición polinómica en base n: (an² + bn + c) − (cn² + bn + a) = (n² − 1)(a − c). Paso 2: Reescribiendo (n² − 1)(a − c) = (a − c − 1)n² + (n − 1)n + (n − (a − c)), cada coeficiente está entre 0 y n − 1 porque 1 ≤ a − c ≤ n − 1. Paso 3: Por unicidad de la representación en base n, y = n − 1, x = a − c − 1 y z = n − (a − c), luego x + z = n − 1. Ejemplo: en base 8, 621_(8) − 126_(8) = 473_(8) (y = 7, 4 + 3 = 7, 6 − 1 = 4 + 1 = 5).',
      tips: 'Si un ejercicio te da abc_(n) − cba_(n) = 3(n−1)4_(n), sumando las cifras extremas hallas la base al instante: n − 1 = 3 + 4 = 7 ⇒ n = 8.'
    },
    {
      id: 'arit-59',
      cat: '5. Cuatro Operaciones',
      level: 3,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Complemento aritmético en base n',
      tex: '\\operatorname{CA}\\!\\left(\\overline{a_1a_2\\dots a_k}_{(n)}\\right) = n^k - \\overline{a_1a_2\\dots a_k}_{(n)} \\\\ \\operatorname{CA}\\!\\left(\\overline{abc}_{(n)}\\right) = \\overline{(n-1-a)(n-1-b)(n-c)}_{(n)} \\quad (c \\neq 0)',
      explanation: 'Extiende el complemento aritmético a cualquier sistema de numeración de base n: se resta el numeral de n^k, o con la regla práctica se resta cada cifra izquierda de (n − 1) y la última cifra significativa de n.',
      proof: 'Paso 1: En base n, la unidad de orden k es 100…0_(n) = n^k. Paso 2: Descomponiendo n^k = (n − 1)n^(k−1) + … + (n − 1)n + n, al restar orden por orden se obtiene (n − 1 − a_i) en todas las posiciones a la izquierda y (n − a_k) en la última cifra no nula. Ejemplo: en base 7, CA(243_(7)) = (6−2)(6−4)(7−3)_(7) = 424_(7) (verifica: 243_(7) + 424_(7) = 1000_(7)).',
      tips: 'Fíjate en la identidad de verificación rápida: N + CA(N) = 100…0_(n). Si el problema pide hallar cifras del numeral a partir de su CA, iguala cifra a cifra usando (n − 1) y n.'
    },
    {
      id: 'arit-60',
      cat: '5. Cuatro Operaciones',
      level: 3,
      kind: 'Teorema',
      supports3D: false,
      name: 'Variación máxima y mínima del dividendo sin alterar el cociente',
      tex: '\\begin{aligned} \\text{Al sumar } x \\text{ a } D \\text{ (} q \\text{ cte.): } & 0 \\le x \\le d - 1 - r = r_e - 1 \\\\ \\text{Al restar } y \\text{ a } D \\text{ (} q \\text{ cte.): } & 0 \\le y \\le r \\\\ \\text{Para aumentar } q \\text{ en } 1: \\; & r_e \\le x \\le r_e + d - 1 \\end{aligned}',
      explanation: 'Determina cuánto se puede aumentar (x) o disminuir (y) el dividendo D de una división D = dq + r (con divisor d fijo) sin que cambie el cociente q, o para que el cociente aumente exactamente en 1 unidad.',
      proof: 'Paso 1: Al sumar x al dividendo, D + x = dq + (r + x); para que q no varíe, el nuevo residuo debe ser menor que d: r + x ≤ d − 1 ⇒ x ≤ d − 1 − r = r_e − 1. Paso 2: Al restar y, D − y = dq + (r − y); para que q no baje, el nuevo residuo debe ser al menos 0: r − y ≥ 0 ⇒ y ≤ r. Paso 3: Para que q aumente exactamente en 1, el nuevo resto respecto a d(q+1) debe cumplir 0 ≤ r + x − d ≤ d − 1 ⇒ d − r ≤ x ≤ 2d − 1 − r. Ejemplo: en 53 = 7·7 + 4 (r = 4, r_e = 3), puedes sumar hasta 2 sin cambiar q, restar hasta 4 sin cambiar q, y sumar desde 3 hasta 9 para que q suba a 8.',
      tips: 'Recuerda que si sumas x_max = r_e − 1, el nuevo residuo queda en su máximo (d − 1); en cambio, apenas sumas 1 unidad más (r_e), la división se vuelve exacta y el cociente salta a q + 1.'
    }
  ];

  window.TEORIA_ARITMETICA_1 = ARITMETICA_BLOQUE_1;
  window.ARITMETICA_FORMULAS = Array.isArray(window.ARITMETICA_FORMULAS)
    ? window.ARITMETICA_FORMULAS.concat(ARITMETICA_BLOQUE_1)
    : ARITMETICA_BLOQUE_1.slice();
})();
