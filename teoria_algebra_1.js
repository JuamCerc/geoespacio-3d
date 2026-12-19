/**
 * teoria_algebra_1.js — Álgebra: Bloques 1 al 5 (Enfoque preuniversitario esencial)
 * 1. Exponentes y Radicales en ℝ
 * 2. Polinomios
 * 3. Productos Notables
 * 4. División Algebraica y Cocientes Notables
 * 5. Factorización, MCD/MCM y Fracciones Algebraicas
 *
 * Se registra en window.TEORIA_ALGEBRA_1 y window.ALGEBRA_FORMULAS.
 */
(function () {
  'use strict';

  const ALGEBRA_BLOQUE_1 = [
    // ==================== 1. EXPONENTES Y RADICALES EN ℝ ====================
    {
      id: 'alg-01',
      cat: '1. Exponentes y Radicales en ℝ',
      level: 1,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Producto y cociente de potencias de igual base',
      tex: 'a^m \\cdot a^n = a^{m + n}, \\qquad \\frac{a^m}{a^n} = a^{m - n} \\quad (a \\neq 0)',
      explanation: 'Cuando operas potencias que tienen la misma base real a y exponentes m y n: al multiplicar se suman los exponentes, y al dividir se resta el exponente de arriba menos el de abajo.',
      proof: 'Por qué funciona: Comprueba con números pequeños: 2³ · 2² = (2·2·2)·(2·2) = 2⁵ (se juntan 3 + 2 = 5 factores). En 2⁵ / 2² = (2·2·2·2·2)/(2·2), se cancelan dos factores 2 y quedan 2³ (5 − 2 = 3). Ejemplo paso a paso: Simplifica (3⁴ · 3⁵) / 3⁷. 1) Arriba suma exponentes: 3^(4+5) = 3⁹. 2) Divide restando exponentes: 3^(9−7) = 3² = 9.',
      tips: 'Error común: Aplicar esta regla a una suma (2³ + 2² NO es 2⁵; solo sirve para multiplicación y división).'
    },
    {
      id: 'alg-02',
      cat: '1. Exponentes y Radicales en ℝ',
      level: 1,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Potencia de potencia vs cadena de exponentes',
      tex: '(a^m)^n = a^{m \\cdot n}, \\qquad a^{b^c} = a^{(b^c)} \\neq (a^b)^c',
      explanation: 'Si hay paréntesis (a^m)^n, los exponentes se multiplican. Si NO hay paréntesis (a^(b^c)), es una cadena o torre de exponentes que se resuelve de arriba hacia abajo.',
      proof: 'Por qué funciona: (2³)² significa 2³ · 2³ = 2^(3+3) = 2⁶ = 64 (se multiplican 3·2). En cambio, sin paréntesis, 2^(3²) significa elevar 2 al resultado de 3² = 9, dando 2⁹ = 512. Ejemplo paso a paso: Calcula (2²)³ y 2^(2³). 1) Con paréntesis: (2²)³ = 2^(2·3) = 2⁶ = 64. 2) Sin paréntesis: primero 2³ = 8, luego 2⁸ = 256.',
      tips: 'Tip de examen: En torres largas sin paréntesis, opera siempre tomando los dos últimos pisos de arriba hacia abajo.'
    },
    {
      id: 'alg-03',
      cat: '1. Exponentes y Radicales en ℝ',
      level: 1,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Exponente cero, exponente negativo y potencia de producto/cociente',
      tex: 'a^0 = 1 \\;(a \\neq 0), \\qquad a^{-n} = \\frac{1}{a^n}, \\qquad \\left(\\frac{a}{b}\\right)^{-n} = \\left(\\frac{b}{a}\\right)^n \\\\ (a \\cdot b)^n = a^n \\cdot b^n, \\qquad \\left(\\frac{a}{b}\\right)^n = \\frac{a^n}{b^n} \\;(b \\neq 0)',
      explanation: 'Todo número distinto de cero elevado a 0 vale 1. Un exponente negativo invierte la base (pasa al denominador o da vuelta a la fracción). Además, el exponente se reparte sobre productos y cocientes.',
      proof: 'Por qué funciona: Por cociente de bases iguales, 5² / 5² = 5⁰, pero un número entre sí mismo siempre da 1, así que 5⁰ = 1. Igualmente 5⁰ / 5² = 5^(−2) = 1/5². Ejemplo paso a paso: Calcula (2/3)^(−2) + 5⁰. 1) Invierte la fracción y cambia el signo del exponente: (3/2)² = 9/4. 2) 5⁰ = 1. 3) Suma: 9/4 + 1 = 13/4.',
      tips: 'Error común: Confundir −3² con (−3)²: el primero es −(3²) = −9 porque el signo no está dentro del paréntesis, mientras que (−3)² = +9.'
    },
    {
      id: 'alg-04',
      cat: '1. Exponentes y Radicales en ℝ',
      level: 1,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Exponente fraccionario y leyes de radicales',
      tex: 'a^{m/n} = \\sqrt[n]{a^m} = \\bigl(\\sqrt[n]{a}\\bigr)^m \\\\ \\sqrt[n]{a \\cdot b} = \\sqrt[n]{a} \\cdot \\sqrt[n]{b}, \\qquad \\sqrt[n]{\\frac{a}{b}} = \\frac{\\sqrt[n]{a}}{\\sqrt[n]{b}}, \\qquad \\sqrt[m]{\\sqrt[n]{a}} = \\sqrt[m \\cdot n]{a}',
      explanation: 'En un exponente fraccionario m/n, el numerador m es la potencia y el denominador n es el índice de la raíz. Los radicales del mismo índice se separan o juntan en productos y cocientes, y en raíz de raíz se multiplican los índices (siempre que existan en ℝ).',
      proof: 'Por qué funciona: Como (8^(1/3))³ = 8¹ = 8, entonces 8^(1/3) es exactamente ∛8 = 2. Al pasar radicales a exponentes fraccionarios, (a·b)^(1/n) = a^(1/n)·b^(1/n) y (a^(1/n))^(1/m) = a^(1/(mn)). Ejemplo paso a paso: Calcula 27^(2/3) + √(∛64). 1) 27^(2/3) = (∛27)² = 3² = 9. 2) √(∛64) = ⁶√64 = 2 (porque 2⁶ = 64). 3) Suma: 9 + 2 = 11.',
      tips: 'Error común: La raíz NO se reparte en sumas ni restas (√(9 + 16) = √25 = 5, nunca √9 + √16 = 7).'
    },
    {
      id: 'alg-05',
      cat: '1. Exponentes y Radicales en ℝ',
      level: 2,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Raíz par con valor absoluto (√x² = |x|)',
      tex: '\\sqrt{x^2} = |x| = \\begin{cases} x & \\text{si } x \\ge 0 \\\\ -x & \\text{si } x < 0 \\end{cases}, \\qquad \\sqrt[3]{x^3} = x',
      explanation: 'En los números reales, la raíz cuadrada (y cualquier raíz de índice par) devuelve SIEMPRE un número mayor o igual que 0; por eso √(x²) vale |x| y no x. En raíces impares (como ∛x³), sí se cancela directo conservando el signo.',
      proof: 'Por qué funciona: Prueba con x = −4: primero elevas (−4)² = 16, luego sacas √16 = +4, que NO es −4 sino |−4| = 4. En cambio con raíz cúbica: ∛((−4)³) = ∛(−64) = −4. Ejemplo paso a paso: Si x < 3, simplifica √((x − 3)²). 1) Aplica la propiedad: √((x − 3)²) = |x − 3|. 2) Como x < 3, la resta (x − 3) es negativa. 3) Quita las barras cambiando el signo: −(x − 3) = 3 − x.',
      tips: 'Error común: Tachar la raíz cuadrada con el exponente 2 sin poner valor absoluto cuando la letra puede ser negativa.'
    },
    {
      id: 'alg-06',
      cat: '1. Exponentes y Radicales en ℝ',
      level: 2,
      kind: 'Método',
      supports3D: false,
      name: 'Racionalización práctica: monomio y binomio conjugado',
      tex: '\\frac{N}{\\sqrt{a}} = \\frac{N \\sqrt{a}}{a}, \\qquad \\frac{N}{\\sqrt{a} \\pm \\sqrt{b}} = \\frac{N(\\sqrt{a} \\mp \\sqrt{b})}{a - b} \\quad (a \\neq b)',
      explanation: 'Racionalizar significa quitar las raíces del denominador multiplicando arriba y abajo por un factor conveniente: si hay una sola raíz cuadrada se multiplica por esa misma raíz; si hay suma o resta de raíces cuadradas se multiplica por su conjugado (mismo binomio con el signo central cambiado).',
      proof: 'Por qué funciona: En el monomio, √a·√a = a. En el binomio, al multiplicar por el conjugado se forma una diferencia de cuadrados: (√a + √b)(√a − √b) = (√a)² − (√b)² = a − b, eliminando las dos raíces de golpe. Ejemplo paso a paso: Racionaliza 6 / (√5 − √2). 1) Multiplica arriba y abajo por (√5 + √2). 2) Abajo queda 5 − 2 = 3. 3) Simplifica 6/3 = 2 ⇒ resultado: 2(√5 + √2).',
      tips: 'Tip de examen: Antes de multiplicar el numerador N por el conjugado, déjalo factorizado: casi siempre se simplifica con el denominador (a − b).'
    },
    {
      id: 'alg-07',
      cat: '1. Exponentes y Radicales en ℝ',
      level: 2,
      kind: 'Método',
      supports3D: false,
      name: 'Ecuaciones exponenciales por bases iguales',
      tex: 'a^M = a^N \\implies M = N \\qquad (a > 0,\\; a \\neq 1)',
      explanation: 'Si logras escribir ambos lados de una ecuación como potencias de la misma base positiva a (distinta de 1), entonces sus exponentes M y N tienen que ser iguales.',
      proof: 'Por qué funciona: Para una base positiva distinta de 1 (como 2 o 3), cada exponente produce un resultado único (si subes el exponente el resultado siempre crece o siempre baja), así que dos potencias iguales obligatoriamente tienen igual exponente. Ejemplo paso a paso: Resuelve 8^(x−1) = 4^(x+2). 1) Lleva todo a base 2: (2³)^(x−1) = (2²)^(x+2). 2) Multiplica exponentes: 2^(3x−3) = 2^(2x+4). 3) Iguala exponentes: 3x − 3 = 2x + 4 ⇒ x = 7.',
      tips: 'Tip de examen: Reconoce de memoria potencias comunes de 2 (4, 8, 16, 32, 64), de 3 (9, 27, 81) y de 5 (25, 125) para unificar bases en segundos.'
    },
    {
      id: 'alg-08',
      cat: '1. Exponentes y Radicales en ℝ',
      level: 2,
      kind: 'Método',
      supports3D: false,
      name: 'Ecuaciones exponenciales por cambio de variable simple',
      tex: 'A(a^x)^2 + B(a^x) + C = 0 \\xrightarrow{u = a^x > 0} Au^2 + Bu + C = 0',
      explanation: 'Cuando aparecen sumas o restas de potencias con exponentes x y 2x (como 4^x y 2^x), se sustituye u = a^x para transformar la ecuación en una cuadrática común y al final se descartan valores u ≤ 0.',
      proof: 'Por qué funciona: Como 4^x = (2²)^x = (2^x)² = u², reemplazar 2^x por u elimina la incógnita del exponente y deja una cuadrática factorizable por aspa simple. Ejemplo paso a paso: Resuelve 4^x − 6·2^x + 8 = 0. 1) Haz u = 2^x ⇒ u² − 6u + 8 = 0. 2) Factoriza: (u − 4)(u − 2) = 0 ⇒ u = 4 o u = 2. 3) Vuelve a x: 2^x = 4 ⇒ x = 2; 2^x = 2 ⇒ x = 1.',
      tips: 'Error común: Aceptar una raíz negativa de u; como una potencia de base positiva (2^x) nunca puede ser negativa ni cero, cualquier u ≤ 0 se descarta.'
    },

    // ==================== 2. POLINOMIOS ====================
    {
      id: 'alg-09',
      cat: '2. Polinomios',
      level: 1,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Qué es un polinomio (exponentes enteros no negativos)',
      tex: 'P(x) = a_n x^n + a_{n-1} x^{n-1} + \\dots + a_1 x + a_0 \\qquad (n \\in \\{0, 1, 2, 3, \\dots\\})',
      explanation: 'Un polinomio es una suma finita de términos donde TODOS los exponentes de las variables son números enteros mayores o iguales que cero (0, 1, 2, …). Aquí a_n es el coeficiente principal y a₀ es el término independiente.',
      proof: 'Por qué funciona: Si un exponente fuera negativo (x^(−2) = 1/x²) o fraccionario (x^(1/2) = √x), la variable quedaría en el denominador o dentro de una raíz y dejaría de ser un polinomio. Ejemplo paso a paso: Halla el entero n para que P(x) = 3x^(n−4) + 5x^(6−n) sea un polinomio. 1) Exige exponentes ≥ 0: n − 4 ≥ 0 (n ≥ 4) y 6 − n ≥ 0 (n ≤ 6). 2) Valores enteros posibles: n ∈ {4, 5, 6}.',
      tips: 'Tip de examen: Si ves un exponente en forma de fracción como n/3, además de ser ≥ 0 debe ser entero, lo que obliga a que n sea múltiplo de 3.'
    },
    {
      id: 'alg-10',
      cat: '2. Polinomios',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Valor numérico P(a), suma de coeficientes P(1) y término independiente P(0)',
      tex: '\\sum \\text{coeficientes} = P(1), \\qquad \\text{Término independiente (T.I.)} = P(0)',
      explanation: 'El valor numérico P(a) se obtiene cambiando cada x por el número a. En particular, evaluar en x = 1 da la suma de todos los coeficientes y evaluar en x = 0 da el término independiente (el número sin x).',
      proof: 'Por qué funciona: En P(x) = 3x² + 2x + 5, al poner x = 1 queda 3(1) + 2(1) + 5 = 3 + 2 + 5 = 10 (la suma de coeficientes); al poner x = 0 se borran los términos con x y queda solo 5 (el T.I.). Ejemplo paso a paso: En P(x) = (2x − 1)³ + 4x + 2, halla Σcoef y T.I. 1) Σcoef = P(1) = (2·1 − 1)³ + 4(1) + 2 = 1 + 4 + 2 = 7. 2) T.I. = P(0) = (0 − 1)³ + 0 + 2 = −1 + 2 = 1.',
      tips: 'Tip de examen: Nunca pierdas tiempo desarrollando potencias como (2x − 1)⁵ para hallar P(1) o P(0); reemplaza x = 1 o x = 0 directo en la fórmula.'
    },
    {
      id: 'alg-11',
      cat: '2. Polinomios',
      level: 2,
      kind: 'Método',
      supports3D: false,
      name: 'Cambio de variable: de P(x + a) a P(x)',
      tex: 'P(x + a) = f(x) \\xrightarrow{u = x + a \\;\\Rightarrow\\; x = u - a} P(u) = f(u - a)',
      explanation: 'Cuando el problema te da P aplicado a una expresión como P(x + 1) o P(2x − 1) y necesitas la fórmula de P(x), llamas u a lo que está dentro del paréntesis, despejas x y reemplazas en el lado derecho.',
      proof: 'Por qué funciona: La letra que usas dentro del paréntesis de P es solo una etiqueta; al despejar x = u − a logras escribir toda la expresión derecha en función de la nueva entrada u, y luego simplemente cambias el nombre u por x. Ejemplo paso a paso: Si P(x + 1) = 3x + 5, halla P(x). 1) Haz u = x + 1 ⇒ x = u − 1. 2) Sustituye: P(u) = 3(u − 1) + 5 = 3u + 2. 3) Renombra: P(x) = 3x + 2 (comprueba: P(x+1) = 3(x+1) + 2 = 3x + 5).',
      tips: 'Tip de examen: Si solo te piden un número puntual como P(7) dada P(x + 1) = 3x + 5, no hace falta hallar P(x): iguala x + 1 = 7 ⇒ x = 6 y evalúa 3(6) + 5 = 23.'
    },
    {
      id: 'alg-12',
      cat: '2. Polinomios',
      level: 1,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Grado relativo (GR) y grado absoluto (GA) en monomios y polinomios',
      tex: '\\text{Monomio } c x^a y^b: \\quad \\operatorname{GR}(x) = a,\\; \\operatorname{GR}(y) = b,\\; \\operatorname{GA} = a + b \\\\ \\text{Polinomio: } \\operatorname{GR}(x) = \\max(\\text{exp. de } x), \\quad \\operatorname{GA}(P) = \\max(\\text{GA de cada término})',
      explanation: 'En un monomio, el GR es el exponente de cada variable y el GA es la suma de los exponentes de sus variables. En un polinomio de varios términos, el GR es el mayor exponente de esa variable y el GA es el mayor grado absoluto entre todos sus términos.',
      proof: 'Por qué funciona: El grado mide el tamaño de la mayor potencia presente. En un polinomio no se suman todos los términos entre sí, sino que "gana" el término de mayor grado. Ejemplo paso a paso: En P(x, y) = 4x³y² + 7x⁵y − 2x²y⁶, halla GR(x), GR(y) y GA(P). 1) GR(x) = max(3, 5, 2) = 5. 2) GR(y) = max(2, 1, 6) = 6. 3) GA de cada término: 3+2 = 5, 5+1 = 6, 2+6 = 8 ⇒ GA(P) = 8.',
      tips: 'Error común: Creer que GA(P) = GR(x) + GR(y) en un polinomio (en el ejemplo 5 + 6 = 11 ≠ 8); eso solo se cumple en un monomio.'
    },
    {
      id: 'alg-13',
      cat: '2. Polinomios',
      level: 2,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Polinomio ordenado y polinomio completo',
      tex: '\\text{Completo en } x \\implies \\#\\text{términos} = \\operatorname{GA}(P) + 1',
      explanation: 'Un polinomio es ordenado si los exponentes de x solo suben o solo bajan. Es completo si aparecen todos los exponentes enteros desde 0 (término independiente) hasta el grado máximo sin faltar ninguno.',
      proof: 'Por qué funciona: Si un polinomio completo tiene grado 3, debe tener los exponentes 0, 1, 2 y 3 (en cualquier orden), que son 3 + 1 = 4 términos. En general, de 0 a n hay exactamente n + 1 términos. Ejemplo paso a paso: Si P(x) = 2x^(a−1) + 5x² − 3x + 7 es completo y ordenado en forma decreciente, halla a. 1) Los exponentes deben bajar de 1 en 1: 3, 2, 1, 0. 2) Luego a − 1 = 3 ⇒ a = 4.',
      tips: 'Tip de examen: Un polinomio puede ser completo sin estar ordenado (ej. 5x + 2 + x²), pero si es completo Y ordenado, sus exponentes siempre van de 1 en 1.'
    },
    {
      id: 'alg-14',
      cat: '2. Polinomios',
      level: 2,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Polinomio homogéneo y polinomios idénticos',
      tex: '\\text{Homogéneo: } \\operatorname{GA}(T_1) = \\operatorname{GA}(T_2) = \\dots = k \\\\ \\text{Idénticos: } ax^2 + bx + c \\equiv mx^2 + nx + p \\iff a = m,\\; b = n,\\; c = p',
      explanation: 'Un polinomio es homogéneo si todos sus términos tienen exactamente el mismo grado absoluto k. Dos polinomios son idénticos (≡) cuando los coeficientes de sus términos semejantes son iguales (dan el mismo valor para cualquier x).',
      proof: 'Por qué funciona: En P(x, y) = 3x⁴y + 2x²y³ − y⁵ cada término suma grado 5 (4+1 = 2+3 = 5), por eso es homogéneo de grado 5. Para que dos polinomios coincidan para todo x, cada potencia debe llevar el mismo coeficiente. Ejemplo paso a paso: Si (a − 2)x² + bx + 5 ≡ 4x² − 3x + c, halla a + b + c. 1) Iguala coeficientes: a − 2 = 4 ⇒ a = 6; b = −3; c = 5. 2) Suma: 6 + (−3) + 5 = 8.',
      tips: 'Tip de examen: Si un polinomio es "idénticamente nulo" (P(x) ≡ 0), simplemente iguala a cero cada coeficiente después de agrupar términos semejantes.'
    },

    // ==================== 3. PRODUCTOS NOTABLES ====================
    {
      id: 'alg-15',
      cat: '3. Productos Notables',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Binomio al cuadrado',
      tex: '(a + b)^2 = a^2 + 2ab + b^2 \\\\ (a - b)^2 = a^2 - 2ab + b^2',
      explanation: 'Desarrolla el cuadrado de una suma o resta de dos términos a y b: el cuadrado del primero, más o menos el doble producto de ambos, más el cuadrado del segundo.',
      proof: 'Por qué funciona: Multiplica término a término: (a + b)(a + b) = a² + ab + ba + b² = a² + 2ab + b². Comprueba con a = 3, b = 2: (3 + 2)² = 25 y 3² + 2(3)(2) + 2² = 9 + 12 + 4 = 25. Ejemplo paso a paso: Si x + 1/x = 5, halla x² + 1/x². 1) Eleva ambos lados al cuadrado: (x + 1/x)² = 25. 2) Desarrolla: x² + 2(x)(1/x) + 1/x² = 25 ⇒ x² + 2 + 1/x² = 25. 3) Despeja: x² + 1/x² = 23.',
      tips: 'Error común: Olvidar el doble producto 2ab y escribir (a + b)² = a² + b²; con a = 3, b = 2 verías de inmediato que 25 ≠ 13.'
    },
    {
      id: 'alg-16',
      cat: '3. Productos Notables',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Identidades de Legendre (suma y resta)',
      tex: '(a + b)^2 + (a - b)^2 = 2(a^2 + b^2) \\\\ (a + b)^2 - (a - b)^2 = 4ab',
      explanation: 'Atajos que combinan directamente (a + b)² y (a − b)²: al sumarlos se queda el doble de la suma de cuadrados, y al restarlos queda cuatro veces el producto ab.',
      proof: 'Por qué funciona: Escribe los dos desarrollos uno debajo del otro: (a² + 2ab + b²) y (a² − 2ab + b²). Si los sumas se cancela ±2ab y queda 2a² + 2b²; si los restas se cancelan a² y b² y queda 2ab − (−2ab) = 4ab. Ejemplo paso a paso: Si a + b = 7 y ab = 10, halla (a − b)². 1) Usa la 2.ª de Legendre: (a + b)² − (a − b)² = 4ab. 2) Reemplaza: 7² − (a − b)² = 4(10) ⇒ 49 − (a − b)² = 40. 3) Despeja: (a − b)² = 9.',
      tips: 'Tip de examen: Si ves (x + 3)² − (x − 3)² en un ejercicio, no desarrolles nada: aplica Legendre directo y obtienes 4(x)(3) = 12x al instante.'
    },
    {
      id: 'alg-17',
      cat: '3. Productos Notables',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Diferencia de cuadrados',
      tex: '(a + b)(a - b) = a^2 - b^2',
      explanation: 'El producto de la suma de dos términos por su diferencia es igual al cuadrado del primero menos el cuadrado del segundo.',
      proof: 'Por qué funciona: Multiplicando término a término: (a + b)(a − b) = a² − ab + ba − b²; los dos términos centrales (−ab y +ba) se eliminan y queda a² − b². Comprueba: (10 + 2)(10 − 2) = 12·8 = 96 y 10² − 2² = 100 − 4 = 96. Ejemplo paso a paso: Calcula 53 · 47 mentalmente. 1) Escribe (50 + 3)(50 − 3). 2) Aplica la fórmula: 50² − 3² = 2500 − 9 = 2491.',
      tips: 'Error común: Confundir (a − b)² = a² − 2ab + b² con a² − b² = (a + b)(a − b); son expresiones totalmente distintas.'
    },
    {
      id: 'alg-18',
      cat: '3. Productos Notables',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Identidad de Stevin (producto con término común)',
      tex: '(x + a)(x + b) = x^2 + (a + b)x + a \\cdot b',
      explanation: 'Para multiplicar dos binomios que comparten el primer término x, elevas x al cuadrado, le sumas la suma (a + b) multiplicada por x, y al final agregas el producto a·b.',
      proof: 'Por qué funciona: Al distribuir (x + a)(x + b) = x² + bx + ax + ab y sacar factor común x en los dos términos del medio queda x² + (a + b)x + ab. Ejemplo paso a paso: Desarrolla (x + 5)(x − 2). 1) Suma: 5 + (−2) = +3. 2) Producto: 5·(−2) = −10. 3) Resultado: x² + 3x − 10.',
      tips: 'Tip de examen: En productos de 4 factores como (x+1)(x+2)(x+3)(x+4), empareja extremos y medios [(x+1)(x+4)][(x+2)(x+3)] = (x²+5x+4)(x²+5x+6) para repetir el bloque (x² + 5x).'
    },
    {
      id: 'alg-19',
      cat: '3. Productos Notables',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Binomio al cubo (forma normal y forma corta de Cauchy)',
      tex: '(a \\pm b)^3 = a^3 \\pm 3a^2 b + 3a b^2 \\pm b^3 \\\\ (a \\pm b)^3 = a^3 \\pm b^3 \\pm 3ab(a \\pm b) \\quad (\\text{Cauchy})',
      explanation: 'Desarrolla el cubo de una suma o resta. La forma corta de Cauchy agrupa los dos términos centrales y es la más usada cuando te dan (a ± b) y ab para hallar (a³ ± b³).',
      proof: 'Por qué funciona: Multiplicando (a + b)²(a + b) = (a² + 2ab + b²)(a + b) sale a³ + 3a²b + 3ab² + b³. Sacando factor común 3ab de los dos términos del medio (3a²b + 3ab² = 3ab(a + b)) obtienes la forma de Cauchy. Ejemplo paso a paso: Si a + b = 4 y ab = 2, halla a³ + b³. 1) Usa Cauchy: (a + b)³ = a³ + b³ + 3ab(a + b). 2) Reemplaza: 4³ = a³ + b³ + 3(2)(4) ⇒ 64 = a³ + b³ + 24. 3) Despeja: a³ + b³ = 40.',
      tips: 'Tip de examen: En problemas de x + 1/x = k, la forma de Cauchy da directo x³ + 1/x³ = k³ − 3k.'
    },
    {
      id: 'alg-20',
      cat: '3. Productos Notables',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Suma y diferencia de cubos',
      tex: 'a^3 + b^3 = (a + b)(a^2 - ab + b^2) \\\\ a^3 - b^3 = (a - b)(a^2 + ab + b^2)',
      explanation: 'Descompone la suma o resta de dos cubos en un binomio con el mismo signo y un trinomio cuadrático donde el término central ab lleva el signo CONTRARIO (y SIN el número 2).',
      proof: 'Por qué funciona: Multiplica (a + b)(a² − ab + b²) = a³ − a²b + ab² + a²b − ab² + b³; los cuatro términos del medio se cancelan por parejas y queda a³ + b³. Comprueba con a = 2, b = 1: (2+1)(4−2+1) = 3·3 = 9 = 2³ + 1³. Ejemplo paso a paso: Factoriza 8x³ − 27. 1) Escribe como cubos: (2x)³ − 3³. 2) Aplica la fórmula: (2x − 3)(4x² + 6x + 9).',
      tips: 'Error común: Poner 2ab en el segundo paréntesis; recuerda que en suma/diferencia de cubos el término central es solo ab (sin el 2).'
    },
    {
      id: 'alg-21',
      cat: '3. Productos Notables',
      level: 2,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Trinomio al cuadrado',
      tex: '(a + b + c)^2 = a^2 + b^2 + c^2 + 2(ab + bc + ca)',
      explanation: 'El cuadrado de la suma de tres términos es igual a la suma de sus tres cuadrados más el doble de la suma de todos los productos de dos en dos.',
      proof: 'Por qué funciona: Agrupa (a + b) como un solo bloque: [(a + b) + c]² = (a + b)² + 2(a + b)c + c² = a² + 2ab + b² + 2ac + 2bc + c², que se ordena como a² + b² + c² + 2(ab + bc + ca). Ejemplo paso a paso: Si a + b + c = 6 y ab + bc + ca = 11, halla a² + b² + c². 1) 6² = (a² + b² + c²) + 2(11). 2) 36 = (a² + b² + c²) + 22 ⇒ a² + b² + c² = 14.',
      tips: 'Tip de examen: Si uno de los términos es negativo (como a − b + c), los tres cuadrados siguen siendo positivos y solo cambian de signo los productos donde aparezca b.'
    },
    {
      id: 'alg-22',
      cat: '3. Productos Notables',
      level: 2,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Identidades condicionales básicas cuando a + b + c = 0',
      tex: '\\text{Si } a + b + c = 0 \\implies \\begin{cases} a^2 + b^2 + c^2 = -2(ab + bc + ca) \\\\ a^3 + b^3 + c^3 = 3abc \\end{cases}',
      explanation: 'Cuando tres números reales a, b y c suman exactamente cero, la suma de sus cuadrados equivale a −2(ab + bc + ca) y la suma de sus cubos equivale directamente a 3abc.',
      proof: 'Por qué funciona: 1) Como (a + b + c)² = 0, del trinomio al cuadrado despejas a² + b² + c² = −2(ab + bc + ca). 2) De a + b = −c, elevando al cubo con Cauchy: a³ + b³ + 3ab(−c) = −c³ ⇒ a³ + b³ + c³ = 3abc. Comprueba con 2, 3 y −5 (suman 0): 8 + 27 − 125 = −90 y 3(2)(3)(−5) = −90. Ejemplo paso a paso: Simplifica (a³ + b³ + c³)/(abc) si a + b + c = 0. 1) Sustituye a³ + b³ + c³ = 3abc. 2) Divide: (3abc)/(abc) = 3.',
      tips: 'Tip de examen: Si ves una suma de tres cubos como (x − y)³ + (y − z)³ + (z − x)³, suma primero las bases: como dan 0, el resultado es 3(x − y)(y − z)(z − x) sin expandir nada.'
    },

    // ==================== 4. DIVISIÓN ALGEBRAICA Y COCIENTES NOTABLES ====================
    {
      id: 'alg-23',
      cat: '4. División Algebraica y Cocientes Notables',
      level: 1,
      kind: 'Teorema',
      supports3D: false,
      name: 'Algoritmo de la división algebraica y grados',
      tex: 'D(x) = d(x) \\cdot q(x) + R(x), \\qquad \\deg(R) < \\deg(d) \\\\ \\deg(q) = \\deg(D) - \\deg(d), \\qquad \\deg_{\\max}(R) = \\deg(d) - 1',
      explanation: 'Al dividir un polinomio dividendo D(x) entre un divisor d(x) se obtienen un cociente q(x) y un resto R(x) cuyo grado es SIEMPRE menor que el grado del divisor (si R(x) = 0, la división es exacta).',
      proof: 'Por qué funciona: En cada paso de la división se cancela el término de mayor grado del dividendo hasta que lo que sobra tiene grado menor que el divisor; además el término mayor de D(x) viene de multiplicar los mayores de d(x) y q(x), por eso deg(q) = deg(D) − deg(d). Ejemplo paso a paso: Al dividir un polinomio de grado 5 entre uno de grado 2: 1) El cociente tiene grado 5 − 2 = 3. 2) El resto tiene grado máximo 2 − 1 = 1 (forma ax + b).',
      tips: 'Tip de examen: Esta identidad se cumple para cualquier valor de x; reemplazar x por una raíz de d(x) borra d(x)·q(x) y deja directo el resto.'
    },
    {
      id: 'alg-24',
      cat: '4. División Algebraica y Cocientes Notables',
      level: 2,
      kind: 'Método',
      supports3D: false,
      name: 'Método de Horner (esquema paso a paso)',
      tex: '\\begin{aligned} 1.\\;& \\text{Completa y ordena } D(x) \\text{ y } d(x) \\text{ de mayor a menor grado (con } 0 \\text{ si faltan)} \\\\ 2.\\;& \\text{1.er coef. de } d(x) \\text{ mantiene signo; los demás cambian de signo} \\\\ 3.\\;& \\text{Traza la línea vertical dejando } \\deg(d) \\text{ columnas finales para el resto } R(x) \\end{aligned}',
      explanation: 'Es el método tabular general para dividir polinomios de cualquier grado. En la zona izquierda (cociente) cada suma de columna se divide entre el primer coeficiente del divisor antes de multiplicar hacia la derecha; en la zona derecha (resto) solo se suma.',
      proof: 'Por qué funciona: Horner hace exactamente las mismas restas y divisiones de la división larga tradicional, pero escribiendo solo los coeficientes; cambiar el signo a los coeficientes del divisor convierte todas las restas en sumas rápidas. Ejemplo paso a paso: Divide (x³ + 2x² − 5x + 6) ÷ (x² − x + 2). 1) Coef. de D: [1, 2, −5, 6]; columna de d: [1 | +1, −2]; 2 columnas para R. 2) Col 1: 1÷1 = 1 (multiplica: +1, −2). 3) Col 2: (2+1)÷1 = 3 (multiplica: +3, −6). 4) Resto: (−5−2+3) = −4 y (6−6) = 0 ⇒ q(x) = x + 3 y R(x) = −4x.',
      tips: 'Error común: Olvidar colocar 0 en las potencias faltantes de D(x) o d(x) y olvidar cambiar de signo a los coeficientes del divisor debajo de la esquina.'
    },
    {
      id: 'alg-25',
      cat: '4. División Algebraica y Cocientes Notables',
      level: 1,
      kind: 'Método',
      supports3D: false,
      name: 'Regla de Ruffini (para x ± a y ajuste en ax + b)',
      tex: '\\frac{D(x)}{x + b} \\implies x = -b \\qquad\\qquad \\frac{D(x)}{ax + b} \\implies x = -\\frac{b}{a},\\; q_{\\text{real}}(x) = \\frac{q_{\\text{obtenido}}(x)}{a}',
      explanation: 'Atajo tabular para dividir un polinomio D(x) entre un divisor de primer grado. Se iguala el divisor a 0 para hallar x, se baja el primer coeficiente y se repite "multiplicar y sumar". Si el divisor es ax + b (a ≠ 1), al final se divide solo el cociente entre a.',
      proof: 'Por qué funciona: Como ax + b = a(x + b/a), usar la raíz −b/a en Ruffini divide por (x + b/a), dejando el cociente multiplicado por a (por eso al final se divide entre a), mientras el resto no cambia. Ejemplo paso a paso: Divide (2x³ − 3x² + 4x − 5) ÷ (x − 2). 1) Raíz: x = 2; coef: [2, −3, 4, −5]. 2) Baja 2 → 2·2−3 = 1 → 1·2+4 = 6 → 6·2−5 = 7. 3) Resultado: q(x) = 2x² + x + 6 y R = 7.',
      tips: 'Error común: Al ajustar por a en ax + b, dividir también el residuo entre a; recuerda que el residuo JAMÁS se divide entre a.'
    },
    {
      id: 'alg-26',
      cat: '4. División Algebraica y Cocientes Notables',
      level: 1,
      kind: 'Teorema',
      supports3D: false,
      name: 'Teorema del Resto (sustitución directa y con potencias)',
      tex: 'R\\!\\left(\\frac{P(x)}{ax + b}\\right) = P\\!\\left(-\\frac{b}{a}\\right) \\\\ \\text{Con potencias: } d(x) = 0 \\implies x^k = c \\xrightarrow{\\text{reemplazar en } P(x)} R(x)',
      explanation: 'Halla el residuo de una división sin tener que dividir: se iguala el divisor a cero, se despeja x (o una potencia x^k) y se reemplaza directamente en el dividendo P(x).',
      proof: 'Por qué funciona: En P(x) = (ax + b)·q(x) + R, cuando reemplazas x = −b/a el factor (ax + b) se vuelve 0 y elimina al cociente q(x), dejando P(−b/a) = R. Ejemplo paso a paso: Halla el resto de (x⁶ + 3x⁴ − 2x² + 5) ÷ (x² − 1). 1) Iguala el divisor a 0: x² − 1 = 0 ⇒ x² = 1. 2) Reescribe en potencias de x²: (x²)³ + 3(x²)² − 2(x²) + 5. 3) Reemplaza x² = 1: 1³ + 3(1)² − 2(1) + 5 = 7.',
      tips: 'Tip de examen: Si el resto resulta 0, significa automáticamente que la división es exacta y que el divisor es un factor de P(x).'
    },
    {
      id: 'alg-27',
      cat: '4. División Algebraica y Cocientes Notables',
      level: 2,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Cocientes Notables: los 3 casos exactos y sus signos',
      tex: '\\begin{aligned} \\text{Caso 1: } & \\frac{x^n - y^n}{x - y} &&\\text{(exacto para todo } n \\in \\mathbb{Z}^+,\\; \\text{todos } +) \\\\ \\text{Caso 2: } & \\frac{x^n - y^n}{x + y} &&\\text{(exacto si } n \\text{ es par},\\; \\text{signos } +, -, +, -) \\\\ \\text{Caso 3: } & \\frac{x^n + y^n}{x + y} &&\\text{(exacto si } n \\text{ es impar},\\; \\text{signos } +, -, +, -) \\end{aligned}',
      explanation: 'Identifica las tres divisiones exactas clásicas de binomios (Cocientes Notables) y el patrón de signos de su desarrollo. Nota que (x^n + y^n)/(x − y) nunca es exacta.',
      proof: 'Por qué funciona: Comprueba con el Teorema del Resto: para divisor (x − y) reemplazas x = y y obtienes y^n − y^n = 0 (siempre exacto). Para divisor (x + y) reemplazas x = −y: (−y)^n − y^n da 0 solo si n es par, y (−y)^n + y^n da 0 solo si n es impar. Ejemplo paso a paso: Desarrolla (x³ + y³)/(x + y). 1) Es Caso 3 con n = 3 (impar) ⇒ sí es exacto y alterna signos. 2) Desarrollo: x² − xy + y².',
      tips: 'Tip de examen: Regla rápida de signos: denominador (−) da TODOS los términos positivos; denominador (+) alterna +, −, +, − empezando con +.'
    },
    {
      id: 'alg-28',
      cat: '4. División Algebraica y Cocientes Notables',
      level: 2,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Condición de existencia y número de términos de un C.N.',
      tex: '\\frac{x^m \\pm y^n}{x^p \\pm y^q} \\text{ es C.N.} \\implies \\frac{m}{p} = \\frac{n}{q} = N \\qquad (N = \\#\\text{términos} \\in \\mathbb{Z}^+)',
      explanation: 'Cuando las variables del denominador llevan exponentes p y q, la división genera un Cociente Notable solo si m/p y n/q dan el mismo número entero positivo N, que además indica cuántos términos tiene el desarrollo.',
      proof: 'Por qué funciona: Llamando u = x^p y v = y^q, para escribir el numerador como u^N ± v^N = x^(pN) ± y^(qN) debe cumplirse p·N = m y q·N = n, es decir, m/p = n/q = N. Ejemplo paso a paso: Halla el valor de a y el número de términos en el C.N. (x²⁰ − y^a)/(x⁴ − y³). 1) Iguala: 20/4 = a/3 ⇒ 5 = a/3. 2) Despeja: a = 15 y el número de términos es N = 5.',
      tips: 'Error común: Olvidar comprobar que N cumpla la paridad del caso (si el C.N. es del Caso 2, N debe ser par; si es del Caso 3, N debe ser impar).'
    },
    {
      id: 'alg-29',
      cat: '4. División Algebraica y Cocientes Notables',
      level: 2,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Fórmula del término general t_k en un Cociente Notable',
      tex: 't_k = (\\text{signo}) \\cdot (x^p)^{N - k} \\cdot (y^q)^{k - 1} \\qquad (1 \\le k \\le N)',
      explanation: 'Calcula directamente el término que ocupa el lugar k (de izquierda a derecha) sin escribir todo el desarrollo: usa las bases del denominador (x^p y y^q), el primer exponente es (N − k) y el segundo es (k − 1).',
      proof: 'Por qué funciona: En el desarrollo de N términos, el exponente de la primera base x^p empieza en N − 1 y baja 1 en cada paso (en el lugar k vale N − k), mientras que el de y^q empieza en 0 y sube 1 en cada paso (en el lugar k vale k − 1). Ejemplo paso a paso: Halla el 3.er término de (x¹⁵ + y¹⁰)/(x³ + y²). 1) N = 15/3 = 5, bases x³ y y², k = 3. 2) Signo: divisor (+) y k = 3 impar ⇒ signo (+). 3) t₃ = +(x³)^(5−3) · (y²)^(3−1) = x⁶ y⁴.',
      tips: 'Error común: Usar x e y sueltas en vez de las bases del denominador (x^p y y^q); verifica siempre que los dos exponentes externos (N − k) y (k − 1) sumen N − 1.'
    },

    // ==================== 5. FACTORIZACIÓN, MCD/MCM Y FRACCIONES ALGEBRAICAS ====================
    {
      id: 'alg-30',
      cat: '5. Factorización, MCD/MCM y Fracciones Algebraicas',
      level: 1,
      kind: 'Método',
      supports3D: false,
      name: 'Factor común y agrupación de términos',
      tex: 'ax + ay = a(x + y) \\\\ ax + ay + bx + by = a(x + y) + b(x + y) = (a + b)(x + y)',
      explanation: 'Es siempre el primer paso al factorizar: extraer el mayor factor que se repite en todos los términos (con su menor exponente). Si no hay un factor común a todos, se agrupan los términos en parejas o tríos para hacer aparecer un paréntesis idéntico.',
      proof: 'Por qué funciona: Es la propiedad distributiva usada al revés: si multiplicas (a + b)(x + y) vuelves exactamente a ax + ay + bx + by. Ejemplo paso a paso: Factoriza x³ + x² + 2x + 2. 1) Agrupa de dos en dos: (x³ + x²) + (2x + 2). 2) Saca factor común en cada grupo: x²(x + 1) + 2(x + 1). 3) Extrae el paréntesis repetido: (x + 1)(x² + 2).',
      tips: 'Tip de examen: Si al factorizar sacas un término completo (como en x² + x), dentro del paréntesis queda un 1: x(x + 1), nunca x(x + 0).'
    },
    {
      id: 'alg-31',
      cat: '5. Factorización, MCD/MCM y Fracciones Algebraicas',
      level: 1,
      kind: 'Método',
      supports3D: false,
      name: 'Factorización por identidades notables',
      tex: 'a^2 - b^2 = (a + b)(a - b), \\qquad a^2 \\pm 2ab + b^2 = (a \\pm b)^2 \\\\ a^3 + b^3 = (a + b)(a^2 - ab + b^2), \\qquad a^3 - b^3 = (a - b)(a^2 + ab + b^2)',
      explanation: 'Aplica los productos notables en sentido inverso para convertir sumas o restas en productos: diferencia de cuadrados (2 términos), trinomio cuadrado perfecto (3 términos) y suma o diferencia de cubos (2 términos cúbicos).',
      proof: 'Por qué funciona: Como una identidad es una igualdad en ambos sentidos, reconocer las raíces cuadradas o cúbicas de los extremos permite reescribir el polinomio como producto de inmediato. Ejemplo paso a paso: Factoriza x⁴ − 16. 1) Diferencia de cuadrados: (x² + 4)(x² − 4). 2) El segundo paréntesis sigue siendo diferencia de cuadrados: (x² + 4)(x + 2)(x − 2).',
      tips: 'Error común: Detenerse demasiado pronto; revisa siempre si los factores que obtuviste (como x² − 4) aún pueden seguir factorizándose.'
    },
    {
      id: 'alg-32',
      cat: '5. Factorización, MCD/MCM y Fracciones Algebraicas',
      level: 1,
      kind: 'Método',
      supports3D: false,
      name: 'Factorización por aspa simple paso a paso',
      tex: 'Ax^2 + Bx + C = (a_1 x + c_1)(a_2 x + c_2) \\\\ a_1 a_2 = A, \\qquad c_1 c_2 = C, \\qquad a_1 c_2 + a_2 c_1 = B',
      explanation: 'Factoriza trinomios cuadráticos (o de la forma Ax^(2n) + Bx^n + C): descompones los dos extremos A y C en pares de factores cuya suma de productos cruzados (en aspa) dé exactamente el término central B; luego los factores se leen en horizontal.',
      proof: 'Por qué funciona: Al multiplicar (a₁x + c₁)(a₂x + c₂) obtienes (a₁a₂)x² + (a₁c₂ + a₂c₁)x + c₁c₂, coincidiendo exactamente con las tres condiciones del aspa. Ejemplo paso a paso: Factoriza 2x² + 7x + 3. 1) Extremos: 2x² = (2x)(x) y 3 = (+1)(+3). 2) Prueba el aspa: (2x)(3) + (x)(1) = 6x + x = 7x (coincide). 3) Lee en horizontal: (2x + 1)(x + 3).',
      tips: 'Error común: Leer los factores en diagonal en vez de en horizontal; recuerda: se comprueba en aspa (diagonal) pero se escribe en línea (horizontal).'
    },
    {
      id: 'alg-33',
      cat: '5. Factorización, MCD/MCM y Fracciones Algebraicas',
      level: 2,
      kind: 'Método',
      supports3D: false,
      name: 'Factorización por aspa doble básica (6 términos en x, y)',
      tex: 'Ax^2 + Bxy + Cy^2 + Dx + Ey + F = (a_1 x + c_1 y + f_1)(a_2 x + c_2 y + f_2)',
      explanation: 'Factoriza polinomios de 6 términos en x e y aplicando tres aspas simples: primero entre x² e y² (para obtener Bxy), segundo entre y² y el término independiente F (para obtener Ey), y tercero el aspa grande entre x² y F para comprobar Dx.',
      proof: 'Por qué funciona: Al expandir (a₁x + c₁y + f₁)(a₂x + c₂y + f₂) aparecen exactamente los 6 términos Ax² + Bxy + Cy² + Dx + Ey + F; cada aspa verifica uno de los tres términos mixtos (Bxy, Ey y Dx). Ejemplo paso a paso: Factoriza x² + 3xy + 2y² + 4x + 7y + 3. 1) Aspa 1 (x², 2y²): (x, x) y (2y, y) ⇒ 3xy. 2) Aspa 2 (2y², 3): (2y, y) y (+1, +3) ⇒ 6y + y = 7y. 3) Aspa grande (x², 3): 3x + x = 4x (cumple) ⇒ (x + 2y + 1)(x + y + 3).',
      tips: 'Tip de examen: Si falta alguno de los 6 términos en el enunciado, rellena su lugar con 0 para no perder el orden de las columnas.'
    },
    {
      id: 'alg-34',
      cat: '5. Factorización, MCD/MCM y Fracciones Algebraicas',
      level: 2,
      kind: 'Método',
      supports3D: false,
      name: 'Divisores binómicos (raíces racionales + Ruffini)',
      tex: '\\text{Posibles raíces } r = \\pm \\frac{\\text{divisores}(|a_0|)}{\\text{divisores}(|a_n|)} \\\\ P(r) = 0 \\implies (x - r) \\text{ es factor de } P(x)',
      explanation: 'Sirve para factorizar polinomios de grado 3 o mayor: pruebas divisores del término independiente (divididos entre divisores del coeficiente principal) hasta hallar un valor r que haga P(r) = 0; luego divides por (x − r) con Ruffini para bajar el grado.',
      proof: 'Por qué funciona: Por el Teorema del Resto, si P(r) = 0 el residuo al dividir entre (x − r) es 0, así que P(x) = (x − r)·q(x), donde q(x) tiene un grado menos y se obtiene directo con Ruffini. Ejemplo paso a paso: Factoriza x³ − 6x² + 11x − 6. 1) Prueba r = 1: 1 − 6 + 11 − 6 = 0 ⇒ (x − 1) es factor. 2) Ruffini con [1, −6, 11, −6] y r = 1 da q(x) = x² − 5x + 6. 3) Aspa simple a q(x): (x − 1)(x − 2)(x − 3).',
      tips: 'Tip de examen: Prueba SIEMPRE primero r = 1 (si los coeficientes suman 0) y r = −1: en la gran mayoría de problemas preuniversitarios una de esas dos es raíz.'
    },
    {
      id: 'alg-35',
      cat: '5. Factorización, MCD/MCM y Fracciones Algebraicas',
      level: 2,
      kind: 'Propiedad',
      supports3D: false,
      name: 'MCD y MCM de polinomios ya factorizados',
      tex: '\\operatorname{MCD}(P, Q) = \\text{factores comunes con su MENOR exponente} \\\\ \\operatorname{MCM}(P, Q) = \\text{factores comunes y no comunes con su MAYOR exponente}',
      explanation: 'Funciona exactamente igual que con números primos: primero se factorizan completamente ambos polinomios; luego el MCD toma solo los factores repetidos al menor exponente y el MCM toma todos los factores al mayor exponente.',
      proof: 'Por qué funciona: Un factor (x − a)^k divide a ambos polinomios solo si aparece en los dos y con exponente no mayor que el mínimo; para ser múltiplo de ambos debe contener todos los factores hasta el máximo exponente. Ejemplo paso a paso: Si P(x) = (x − 1)²(x + 2) y Q(x) = (x − 1)(x + 2)³(x + 5), halla MCD y MCM. 1) Factores comunes al menor exponente: MCD = (x − 1)(x + 2). 2) Todos al mayor exponente: MCM = (x − 1)²(x + 2)³(x + 5).',
      tips: 'Tip de examen: Para exactamente dos polinomios también se cumple P(x) · Q(x) = MCD(P, Q) · MCM(P, Q).'
    },
    {
      id: 'alg-36',
      cat: '5. Factorización, MCD/MCM y Fracciones Algebraicas',
      level: 2,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Fracciones algebraicas: restricciones, simplificación y operaciones',
      tex: 'F(x) = \\frac{N(x)}{D(x)} \\quad (\\text{restricción: } D(x) \\neq 0) \\\\ \\frac{A}{C} \\pm \\frac{B}{C} = \\frac{A \\pm B}{C}, \\qquad \\frac{A}{B} \\cdot \\frac{C}{D} = \\frac{AC}{BD}',
      explanation: 'Una fracción algebraica solo existe para los valores de x que NO anulan su denominador D(x). Para simplificarla se factorizan numerador y denominador y se cancelan factores comunes; para sumar o restar se busca el MCM de los denominadores.',
      proof: 'Por qué funciona: Como dividir entre 0 no existe, las raíces de D(x) = 0 quedan prohibidas antes de cancelar nada. Al factorizar, un mismo factor arriba y abajo vale 1 (para x ≠ raíz) y se simplifica. Ejemplo paso a paso: Simplifica (x² − 9)/(x² − 3x). 1) Factoriza arriba y abajo: [(x − 3)(x + 3)] / [x(x − 3)]. 2) Restricciones: x ≠ 0 y x ≠ 3. 3) Cancela (x − 3): resultado (x + 3)/x.',
      tips: 'Error común: Cancelar términos que se están sumando (en (x + 3)/x JAMÁS puedes tachar la x; solo se cancelan factores que multiplican a todo el numerador y a todo el denominador).'
    }
  ];

  window.TEORIA_ALGEBRA_1 = ALGEBRA_BLOQUE_1;
  window.ALGEBRA_FORMULAS = Array.isArray(window.ALGEBRA_FORMULAS)
    ? window.ALGEBRA_FORMULAS.concat(ALGEBRA_BLOQUE_1)
    : ALGEBRA_BLOQUE_1.slice();
})();
