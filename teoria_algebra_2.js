/**
 * teoria_algebra_2.js — Álgebra: Bloques 6 al 11 (Enfoque preuniversitario esencial)
 * 6. Ecuaciones Lineales y Sistemas
 * 7. Ecuación Cuadrática
 * 8. Desigualdades e Inecuaciones
 * 9. Funciones
 * 10. Logaritmos y Ecuaciones Logarítmicas
 * 11. Programación Lineal
 *
 * Se registra en window.TEORIA_ALGEBRA_2 y window.ALGEBRA_FORMULAS.
 */
(function () {
  'use strict';

  const ALGEBRA_BLOQUE_2 = [
    // ==================== 6. ECUACIONES LINEALES Y SISTEMAS ====================
    {
      id: 'alg-37',
      cat: '6. Ecuaciones Lineales y Sistemas',
      level: 1,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Ecuación de 1.er grado ax + b = 0 y análisis de compatibilidad',
      tex: 'ax + b = 0 \\implies \\begin{cases} a \\neq 0: & \\text{Solución única } \\left(x = -\\dfrac{b}{a}\\right) \\\\[6pt] a = 0 \\land b = 0: & \\text{Infinitas soluciones } (\\text{C.S.} = \\mathbb{R}) \\\\ a = 0 \\land b \\neq 0: & \\text{Sin solución / incompatible } (\\text{C.S.} = \\emptyset) \\end{cases}',
      explanation: 'Al agrupar una ecuación lineal como ax + b = 0 (con a coeficiente de x y b constante), los valores de a y b indican si tiene una sola solución, infinitas soluciones o ninguna.',
      proof: 'Por qué funciona: Si a ≠ 0 puedes pasar a dividiendo y queda una única raíz x = −b/a. Si a = 0 y b = 0 queda 0·x = 0 (cualquier x sirve). Si a = 0 y b ≠ 0 queda 0·x = −b ≠ 0 (imposible). Ejemplo paso a paso: Halla m para que (m − 4)x = m − 2 sea incompatible. 1) Pasa todo a un lado: (m − 4)x − (m − 2) = 0. 2) Exige a = 0 y b ≠ 0: m − 4 = 0 ⇒ m = 4 (y −(4 − 2) = −2 ≠ 0, cumple).',
      tips: 'Tip de examen: Antes de analizar a y b, junta SIEMPRE todas las x en un lado y todos los números en el otro.'
    },
    {
      id: 'alg-38',
      cat: '6. Ecuaciones Lineales y Sistemas',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Ecuación básica con valor absoluto',
      tex: '|A| = B \\iff B \\ge 0 \\;\\land\\; (A = B \\;\\lor\\; A = -B) \\\\ |A| = |B| \\iff A = B \\;\\lor\\; A = -B',
      explanation: 'Para quitar las barras en |A| = B, primero aseguras que el lado derecho sea no negativo (B ≥ 0) y luego abres dos ecuaciones: A = B y A = −B. En |A| = |B| ambos lados ya son ≥ 0 y basta igualar A = B o A = −B.',
      proof: 'Por qué funciona: El valor absoluto mide distancia al 0 y nunca es negativo; por eso |A| = −5 no tiene solución, pero |A| = 5 se cumple si A vale +5 o −5. Ejemplo paso a paso: Resuelve |2x − 3| = x + 1. 1) Condición: x + 1 ≥ 0 ⇒ x ≥ −1. 2) Caso 1: 2x − 3 = x + 1 ⇒ x = 4 (cumple x ≥ −1). 3) Caso 2: 2x − 3 = −(x + 1) ⇒ 3x = 2 ⇒ x = 2/3 (cumple x ≥ −1). 4) C.S. = {2/3, 4}.',
      tips: 'Error común: Olvidar verificar B ≥ 0 al final y dejar soluciones extrañas que hacen negativo el lado derecho.'
    },
    {
      id: 'alg-39',
      cat: '6. Ecuaciones Lineales y Sistemas',
      level: 1,
      kind: 'Método',
      supports3D: false,
      name: 'Sistemas 2×2: reducción, sustitución e igualación',
      tex: '\\begin{cases} a_1 x + b_1 y = c_1 \\\\ a_2 x + b_2 y = c_2 \\end{cases}',
      explanation: 'Un sistema 2×2 busca el par (x, y) que cumple ambas ecuaciones a la vez. Se resuelve eliminando una letra mediante reducción (sumar/restar ecuaciones), sustitución (despejar en una y meter en la otra) o igualación (despejar la misma letra en ambas).',
      proof: 'Por qué funciona: Sumar o restar ecuaciones verdaderas mantiene la igualdad y permite cancelar una variable para obtener una sola ecuación lineal fácil de despejar. Ejemplo paso a paso: Resuelve {2x + y = 11; 3x − y = 4}. 1) Suma ambas ecuaciones (reducción): 5x = 15 ⇒ x = 3. 2) Reemplaza en la primera: 2(3) + y = 11 ⇒ y = 5. 3) Solución: (3, 5).',
      tips: 'Tip de examen: El método de reducción casi siempre es el más rápido; si solo te piden x + y, revisa si sumando o restando las ecuaciones sale directo.'
    },
    {
      id: 'alg-40',
      cat: '6. Ecuaciones Lineales y Sistemas',
      level: 2,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Determinante 2×2 y Regla de Cramer básica',
      tex: '\\begin{vmatrix} a & b \\\\ c & d \\end{vmatrix} = ad - bc \\\\ x = \\frac{\\Delta_x}{\\Delta_s}, \\qquad y = \\frac{\\Delta_y}{\\Delta_s} \\qquad (\\Delta_s \\neq 0)',
      explanation: 'El determinante 2×2 multiplica la diagonal principal menos la secundaria (ad − bc). Con la Regla de Cramer hallas x e y dividiendo Δ_x y Δ_y entre el determinante del sistema Δ_s (siendo Δ_x el que cambia la columna de x por los resultados c₁, c₂).',
      proof: 'Por qué funciona: Al despejar x por reducción en {a₁x + b₁y = c₁; a₂x + b₂y = c₂} queda (a₁b₂ − a₂b₁)x = c₁b₂ − c₂b₁, que son exactamente los determinantes Δ_s y Δ_x. Ejemplo paso a paso: Resuelve {2x + 3y = 8; x − y = −1}. 1) Δ_s = 2(−1) − 3(1) = −5. 2) Δ_x = 8(−1) − 3(−1) = −5 ⇒ x = (−5)/(−5) = 1. 3) Δ_y = 2(−1) − 8(1) = −10 ⇒ y = (−10)/(−5) = 2.',
      tips: 'Error común: Olvidar el signo menos al restar la segunda diagonal cuando hay coeficientes negativos; usa paréntesis en cada producto.'
    },
    {
      id: 'alg-41',
      cat: '6. Ecuaciones Lineales y Sistemas',
      level: 2,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Interpretación geométrica de un sistema 2×2',
      tex: '\\begin{cases} \\dfrac{a_1}{a_2} \\neq \\dfrac{b_1}{b_2}: & \\text{Solución única (rectas secantes)} \\\\[6pt] \\dfrac{a_1}{a_2} = \\dfrac{b_1}{b_2} = \\dfrac{c_1}{c_2}: & \\text{Infinitas soluciones (rectas coincidentes)} \\\\[6pt] \\dfrac{a_1}{a_2} = \\dfrac{b_1}{b_2} \\neq \\dfrac{c_1}{c_2}: & \\text{Sin solución (rectas paralelas)} \\end{cases}',
      explanation: 'Cada ecuación lineal representa una recta en el plano. Comparando las razones de los coeficientes de x, de y y de los términos independientes sabes al instante si las rectas se cruzan en un punto, son la misma recta o son paralelas.',
      proof: 'Por qué funciona: Si a₁/a₂ = b₁/b₂ las dos rectas tienen la misma inclinación (pendiente): si además coincide c₁/c₂ son idénticas (coincidentes), y si no coincide son paralelas y nunca se tocan. Ejemplo paso a paso: Halla k para que {kx + 2y = 5; 6x + 4y = 10} tenga infinitas soluciones. 1) Iguala las tres razones: k/6 = 2/4 = 5/10 = 1/2. 2) Despeja: k/6 = 1/2 ⇒ k = 3.',
      tips: 'Tip de examen: Para que sea incompatible ("rectas paralelas"), exige que las dos primeras razones sean iguales y comprueba que la tercera NO lo sea.'
    },

    // ==================== 7. ECUACIÓN CUADRÁTICA ====================
    {
      id: 'alg-42',
      cat: '7. Ecuación Cuadrática',
      level: 1,
      kind: 'Método',
      supports3D: false,
      name: 'Resolución por aspa simple y completando cuadrados',
      tex: 'ax^2 + bx + c = 0 \\xrightarrow{\\text{aspa}} (px + r)(qx + s) = 0 \\\\ x^2 + bx + c = 0 \\xrightarrow{\\text{completar}} \\left(x + \\frac{b}{2}\\right)^2 = \\frac{b^2}{4} - c',
      explanation: 'Dos caminos directos para resolver una cuadrática: factorizar en dos paréntesis por aspa simple e igualar cada factor a 0, o completar un trinomio cuadrado perfecto sumando (b/2)² a ambos lados.',
      proof: 'Por qué funciona: Si un producto de dos factores da cero, al menos uno de los dos tiene que ser cero. Al completar cuadrados se deja la x en un solo término al cuadrado y se extrae raíz ±√. Ejemplo paso a paso: Resuelve x² − 6x + 5 = 0. 1) Por aspa: (x − 5)(x − 1) = 0 ⇒ x = 5 o x = 1. 2) Completando cuadrados: (x − 3)² = 9 − 5 = 4 ⇒ x − 3 = ±2 ⇒ x = 5 o x = 1.',
      tips: 'Tip de examen: Intenta SIEMPRE aspa simple primero; solo pasa a completar cuadrados o fórmula general si el aspa no sale en 10 segundos.'
    },
    {
      id: 'alg-43',
      cat: '7. Ecuación Cuadrática',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Fórmula general de la ecuación cuadrática',
      tex: 'ax^2 + bx + c = 0 \\;(a \\neq 0) \\implies x_{1,2} = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}',
      explanation: 'Encuentra las dos raíces x₁ y x₂ de cualquier ecuación cuadrática usando sus coeficientes a (de x²), b (de x) y c (término independiente).',
      proof: 'Por qué funciona: Nace directamente de completar cuadrados en ax² + bx + c = 0: dividiendo entre a, formando (x + b/(2a))² = (b² − 4ac)/(4a²) y sacando raíz cuadrada ± en ambos lados. Ejemplo paso a paso: Resuelve 2x² − 5x + 2 = 0. 1) a = 2, b = −5, c = 2. 2) x = [5 ± √(25 − 16)] / 4 = (5 ± 3)/4. 3) x₁ = 8/4 = 2 y x₂ = 2/4 = 1/2.',
      tips: 'Error común: Olvidar cambiar el signo de b al inicio (−b) o dividir solo la raíz entre 2a en vez de toda la expresión.'
    },
    {
      id: 'alg-44',
      cat: '7. Ecuación Cuadrática',
      level: 1,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Discriminante Δ y naturaleza de las raíces',
      tex: '\\Delta = b^2 - 4ac \\implies \\begin{cases} \\Delta > 0: & \\text{2 raíces reales y diferentes} \\\\ \\Delta = 0: & \\text{1 raíz real doble (raíces iguales)} \\\\ \\Delta < 0: & \\text{2 raíces complejas (no reales)} \\end{cases}',
      explanation: 'El discriminante Δ = b² − 4ac es lo que va dentro de la raíz en la fórmula general; su signo dice cuántas soluciones reales tiene la ecuación sin necesidad de calcularlas.',
      proof: 'Por qué funciona: Si Δ > 0, √Δ > 0 produce dos valores distintos (+ y −). Si Δ = 0, ±√0 = 0 deja una sola solución repetida (−b/(2a)). Si Δ < 0, no existe raíz cuadrada real de un número negativo. Ejemplo paso a paso: Halla k para que x² − 8x + k = 0 tenga raíces iguales. 1) Exige Δ = 0: (−8)² − 4(1)(k) = 0. 2) 64 − 4k = 0 ⇒ k = 16.',
      tips: 'Tip de examen: Las frases "raíces iguales", "solución única" o "trinomio cuadrado perfecto" siempre se traducen a Δ = 0.'
    },
    {
      id: 'alg-45',
      cat: '7. Ecuación Cuadrática',
      level: 1,
      kind: 'Teorema',
      supports3D: false,
      name: 'Relaciones de Cardano-Vieta (suma y producto de raíces)',
      tex: 'ax^2 + bx + c = 0 \\implies S = x_1 + x_2 = -\\frac{b}{a}, \\qquad P = x_1 \\cdot x_2 = \\frac{c}{a}',
      explanation: 'Permite conocer la suma S y el producto P de las dos raíces x₁ y x₂ directamente desde los coeficientes a, b y c, sin tener que resolver la ecuación.',
      proof: 'Por qué funciona: Si las raíces son x₁ y x₂, entonces a(x − x₁)(x − x₂) = ax² − a(x₁ + x₂)x + a(x₁x₂) = ax² + bx + c. Igualando coeficientes queda −a(x₁ + x₂) = b ⇒ x₁ + x₂ = −b/a y a(x₁x₂) = c ⇒ x₁x₂ = c/a. Ejemplo paso a paso: En 3x² − 12x + 7 = 0, halla x₁ + x₂ y x₁·x₂. 1) a = 3, b = −12, c = 7. 2) S = −(−12)/3 = 4 y P = 7/3.',
      tips: 'Error común: Olvidar el signo menos en la suma (−b/a) o olvidar dividir entre a cuando a ≠ 1.'
    },
    {
      id: 'alg-46',
      cat: '7. Ecuación Cuadrática',
      level: 2,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Identidades prácticas con raíces (x₁² + x₂² y 1/x₁ + 1/x₂)',
      tex: 'x_1^2 + x_2^2 = S^2 - 2P, \\qquad \\frac{1}{x_1} + \\frac{1}{x_2} = \\frac{S}{P} = -\\frac{b}{c}',
      explanation: 'Atajos para calcular la suma de cuadrados y la suma de inversas de las raíces usando únicamente la suma S = x₁ + x₂ y el producto P = x₁·x₂ de Cardano-Vieta.',
      proof: 'Por qué funciona: 1) Como (x₁ + x₂)² = x₁² + 2x₁x₂ + x₂², despejas x₁² + x₂² = S² − 2P. 2) Sumando las fracciones en aspa: 1/x₁ + 1/x₂ = (x₁ + x₂)/(x₁x₂) = S/P. Ejemplo paso a paso: Si x₁ y x₂ son raíces de x² − 5x + 3 = 0, calcula x₁² + x₂² y 1/x₁ + 1/x₂. 1) S = 5, P = 3. 2) x₁² + x₂² = 5² − 2(3) = 25 − 6 = 19. 3) 1/x₁ + 1/x₂ = 5/3.',
      tips: 'Tip de examen: Nunca halles las raíces con fórmula general cuando te pidan expresiones simétricas como x₁² + x₂²; siempre es más rápido expresarlas con S y P.'
    },
    {
      id: 'alg-47',
      cat: '7. Ecuación Cuadrática',
      level: 2,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Reconstrucción desde raíces y casos rápidos (simétricas y recíprocas)',
      tex: 'x^2 - Sx + P = 0 \\\\ \\text{Raíces simétricas } (x_1 + x_2 = 0) \\iff b = 0, \\qquad \\text{Raíces recíprocas } (x_1 x_2 = 1) \\iff a = c',
      explanation: 'Conociendo la suma S y el producto P de dos raíces, reconstruyes la ecuación con x² − Sx + P = 0. Además, si las raíces son opuestas (simétricas) entonces b = 0, y si son inversas (recíprocas) entonces a = c.',
      proof: 'Por qué funciona: Al expandir (x − x₁)(x − x₂) = 0 sale x² − (x₁ + x₂)x + x₁x₂ = 0. Si x₁ + x₂ = 0 ⇒ −b/a = 0 ⇒ b = 0; si x₁·x₂ = 1 ⇒ c/a = 1 ⇒ a = c. Ejemplo paso a paso: Forma la ecuación de raíces 3 y −5. 1) S = 3 + (−5) = −2; P = 3·(−5) = −15. 2) Sustituye en x² − Sx + P = 0: x² − (−2)x − 15 = 0 ⇒ x² + 2x − 15 = 0.',
      tips: 'Error común: Poner "+ Sx" en vez de "− Sx" al reconstruir la ecuación cuadrática.'
    },

    // ==================== 8. DESIGUALDADES E INECUACIONES ====================
    {
      id: 'alg-48',
      cat: '8. Desigualdades e Inecuaciones',
      level: 1,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Intervalos reales y regla de oro con números negativos',
      tex: '(a, b):\\; a < x < b, \\qquad [a, b]:\\; a \\le x \\le b, \\qquad [a, b):\\; a \\le x < b \\\\ a < b \\;\\land\\; c < 0 \\implies a \\cdot c > b \\cdot c \\quad (\\text{se INVIERTE el signo})',
      explanation: 'Los paréntesis ( ) indican extremos abiertos (no incluidos: <, >) y los corchetes [ ] indican extremos cerrados (incluidos: ≤, ≥). Regla de oro: al multiplicar o dividir ambos lados de una desigualdad por un número NEGATIVO, el sentido de la desigualdad se invierte.',
      proof: 'Por qué funciona: Comprueba con 2 < 5: si multiplicas ambos lados por −1 obtienes −2 y −5, y en la recta real −2 está a la derecha de −5, por eso −2 > −5 (el signo se dio vuelta). Ejemplo paso a paso: Resuelve −3x ≥ 12. 1) Pasa dividiendo −3 (negativo) e invierte ≥ a ≤. 2) x ≤ 12/(−3) ⇒ x ≤ −4 ⇒ C.S. = (−∞, −4].',
      tips: 'Error común: Olvidar invertir el signo al pasar dividiendo un negativo, o poner corchete cerrado en +∞ o −∞ (el infinito siempre lleva paréntesis abierto).'
    },
    {
      id: 'alg-49',
      cat: '8. Desigualdades e Inecuaciones',
      level: 1,
      kind: 'Método',
      supports3D: false,
      name: 'Inecuación lineal simple y doble (a < f(x) < b)',
      tex: 'ax + b < c \\implies \\text{despejar } x \\\\ a < mx + n < b \\iff (a < mx + n) \\;\\land\\; (mx + n < b)',
      explanation: 'Una inecuación lineal se resuelve despejando x como en una ecuación (cuidando la regla del negativo). Si es doble con x solo en el centro, operas en los tres lados a la vez; si x aparece en varios lados, la separas en dos inecuaciones y tomas la intersección.',
      proof: 'Por qué funciona: Decir a < f(x) < b significa que f(x) debe cumplir las dos condiciones al mismo tiempo (por eso se intersectan). Sumar o dividir por un positivo en los tres miembros conserva ambas desigualdades a la vez. Ejemplo paso a paso: Resuelve −3 ≤ 2x + 1 < 7. 1) Resta 1 en los tres lados: −4 ≤ 2x < 6. 2) Divide entre 2 (positivo): −2 ≤ x < 3. 3) C.S. = [−2, 3).',
      tips: 'Tip de examen: Si x aparece también en los extremos (ej. x + 1 < 2x − 3 < x + 5), sepárala siempre en dos inecuaciones con "y" e intersecta sus soluciones en la recta.'
    },
    {
      id: 'alg-50',
      cat: '8. Desigualdades e Inecuaciones',
      level: 2,
      kind: 'Método',
      supports3D: false,
      name: 'Inecuación cuadrática por puntos críticos paso a paso',
      tex: 'a(x - r_1)(x - r_2) \\gtrless 0 \\quad (a > 0,\\; r_1 < r_2) \\\\ \\text{Signos en la recta: } (+) \\;\\Big|\\; r_1 \\;\\Big|\\; (-) \\;\\Big|\\; r_2 \\;\\Big|\\; (+)',
      explanation: 'Para resolver ax² + bx + c ≷ 0: asegura que a > 0, factoriza para hallar las raíces r₁ y r₂ (puntos críticos), ubícalas en la recta real y asigna signos de derecha a izquierda (+, −, +). Toma (+) si es > 0 / ≥ 0, o (−) si es < 0 / ≤ 0.',
      proof: 'Por qué funciona: Cuando x es mayor que ambas raíces, los dos paréntesis son positivos (+·+ = +). Entre r₁ y r₂ uno es positivo y otro negativo (+·− = −). A la izquierda de ambos los dos son negativos (−·− = +). Ejemplo paso a paso: Resuelve x² − 5x + 6 ≤ 0. 1) Factoriza: (x − 2)(x − 3) ≤ 0 ⇒ puntos críticos: 2 y 3. 2) Zonas: (+), [2], (−), [3], (+). 3) Como pide ≤ 0, toma la zona negativa cerrada: C.S. = [2, 3].',
      tips: 'Error común: Aplicar los signos (+, −, +) cuando el coeficiente de x² es negativo; primero multiplica toda la inecuación por −1 (invirtiendo el signo) para que x² quede positivo.'
    },
    {
      id: 'alg-51',
      cat: '8. Desigualdades e Inecuaciones',
      level: 2,
      kind: 'Teorema',
      supports3D: false,
      name: 'Trinomio siempre positivo (a > 0 y Δ < 0)',
      tex: 'ax^2 + bx + c > 0 \\;(\\text{para todo } x \\in \\mathbb{R}) \\iff a > 0 \\;\\land\\; \\Delta = b^2 - 4ac < 0',
      explanation: 'Si una cuadrática tiene coeficiente principal positivo (a > 0) y discriminante negativo (Δ < 0), nunca se hace cero ni negativa: es estrictamente positiva para cualquier número real x.',
      proof: 'Por qué funciona: Al completar cuadrados queda a[(x + b/(2a))² − Δ/(4a²)]. Como a > 0 y Δ < 0, −Δ/(4a²) es positivo y sumado a un cuadrado ≥ 0 da siempre un número > 0. Ejemplo paso a paso: Resuelve x² + 2x + 5 > 0. 1) a = 1 > 0 y Δ = 2² − 4(1)(5) = 4 − 20 = −16 < 0. 2) Como es siempre positivo, se cumple para todo real: C.S. = ℝ (y si pidiera < 0 sería C.S. = ∅).',
      tips: 'Tip de examen: Si ves un factor cuadrático con a > 0 y Δ < 0 dentro de una inecuación más grande, puedes cancelarlo directamente sin cambiar el signo de la inecuación.'
    },
    {
      id: 'alg-52',
      cat: '8. Desigualdades e Inecuaciones',
      level: 2,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Inecuaciones básicas con valor absoluto (|x| < a y |x| > a)',
      tex: '|A| < a \\iff -a < A < a \\qquad (a > 0) \\\\ |A| > a \\iff A > a \\;\\lor\\; A < -a',
      explanation: 'Quita las barras de valor absoluto en desigualdades: con "<" (o ≤) la expresión A queda encerrada entre −a y +a (un solo intervalo); con ">" (o ≥) la expresión se abre hacia los dos extremos (unión de dos intervalos).',
      proof: 'Por qué funciona: |A| es la distancia de A al cero. Que la distancia sea menor que a significa estar dentro del tramo (−a, a); que sea mayor que a significa pasarse de +a a la derecha o bajar de −a a la izquierda. Ejemplo paso a paso: Resuelve |x − 3| ≤ 4. 1) Encierra entre −4 y 4: −4 ≤ x − 3 ≤ 4. 2) Suma 3 en los tres lados: −1 ≤ x ≤ 7 ⇒ C.S. = [−1, 7].',
      tips: 'Tip de examen: Si a es negativo (ej. |x − 2| < −3), no hay nada que operar: como un valor absoluto nunca es negativo, "< negativo" da C.S. = ∅ y "> negativo" da C.S. = ℝ.'
    },
    {
      id: 'alg-53',
      cat: '8. Desigualdades e Inecuaciones',
      level: 2,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Ecuación e inecuación fraccionaria (restricción de denominador)',
      tex: '\\frac{P(x)}{Q(x)} \\gtrless 0 \\iff P(x) \\cdot Q(x) \\gtrless 0 \\;\\land\\; Q(x) \\neq 0',
      explanation: 'Para resolver una inecuación fraccionaria: lleva todo a un solo lado dejando 0 en el otro, junta en una sola fracción P(x)/Q(x) y aplica puntos críticos como en un producto, recordando que las raíces del denominador SIEMPRE van abiertas (Q(x) ≠ 0).',
      proof: 'Por qué funciona: Un cociente P/Q tiene exactamente el mismo signo que el producto P·Q (más entre menos da menos, igual que más por menos), con la única diferencia de que Q nunca puede valer 0. Ejemplo paso a paso: Resuelve (x − 3)/(x + 1) ≥ 0. 1) Puntos críticos: x = 3 (cerrado) y x = −1 (ABIERTO por estar abajo). 2) Zonas: (+), (−1), (−), [3], (+). 3) Como pide ≥ 0: C.S. = (−∞, −1) ∪ [3, +∞).',
      tips: 'Error común: Pasar el denominador multiplicando al otro lado sin conocer su signo (si Q(x) puede ser negativo, el signo de la inecuación cambiaría); nunca lo hagas.'
    },
    {
      id: 'alg-54',
      cat: '8. Desigualdades e Inecuaciones',
      level: 2,
      kind: 'Método',
      supports3D: false,
      name: 'Ecuación e inecuación irracional básica (CVA y verificación)',
      tex: '\\sqrt{P(x)} = Q(x) \\iff P(x) \\ge 0 \\;\\land\\; Q(x) \\ge 0 \\;\\land\\; P(x) = \\bigl[Q(x)\\bigr]^2 \\\\ \\sqrt{P(x)} < Q(x) \\iff P(x) \\ge 0 \\;\\land\\; Q(x) > 0 \\;\\land\\; P(x) < \\bigl[Q(x)\\bigr]^2',
      explanation: 'Antes de eliminar una raíz cuadrada elevando al cuadrado, debes exigir el CVA (radicando P(x) ≥ 0) y que el otro lado sea positivo o ≥ 0; en ecuaciones, verifica siempre las soluciones reemplazándolas en la ecuación original.',
      proof: 'Por qué funciona: En ℝ una raíz cuadrada solo existe si P(x) ≥ 0 y su resultado nunca es negativo; además, elevar al cuadrado puede introducir raíces falsas (como al pasar de x = −2 a x² = 4). Ejemplo paso a paso: Resuelve √(x + 2) = x. 1) CVA y signo: x + 2 ≥ 0 y x ≥ 0 ⇒ x ≥ 0. 2) Eleva al cuadrado: x + 2 = x² ⇒ x² − x − 2 = 0 ⇒ (x − 2)(x + 1) = 0. 3) Verifica: x = 2 cumple (√4 = 2), x = −1 se descarta (√1 ≠ −1) ⇒ C.S. = {2}.',
      tips: 'Tip de examen: En cualquier ecuación con raíz cuadrada, comprobar tus candidatos en la ecuación original toma 5 segundos y evita el 100% de errores por soluciones extrañas.'
    },

    // ==================== 9. FUNCIONES ====================
    {
      id: 'alg-55',
      cat: '9. Funciones',
      level: 1,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Definición de función y prueba de la recta vertical',
      tex: 'f \\text{ es función} \\iff \\text{a cada } x \\text{ le corresponde UN ÚNICO } y = f(x) \\\\ (x, y_1) \\in f \\;\\land\\; (x, y_2) \\in f \\implies y_1 = y_2',
      explanation: 'Una función asigna a cada valor de entrada x exactamente un solo valor de salida y = f(x). En una gráfica, puedes comprobarlo con la prueba de la recta vertical: si toda recta vertical corta a la curva en máximo 1 punto, sí es función.',
      proof: 'Por qué funciona: Si una recta vertical x = c cortara la gráfica en dos puntos (c, y₁) y (c, y₂), significaría que la misma entrada c tiene dos salidas distintas, lo cual rompe la definición de función. Ejemplo paso a paso: Si f = {(1, 4), (2, a + 1), (1, b − 2)} es función, halla b. 1) La entrada x = 1 se repite, así que sus salidas deben ser iguales: b − 2 = 4. 2) Despeja: b = 6.',
      tips: 'Error común: Creer que dos x distintas no pueden dar la misma y; sí pueden (en f(x) = x², tanto 2 como −2 dan 4).'
    },
    {
      id: 'alg-56',
      cat: '9. Funciones',
      level: 1,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Las 3 reglas del dominio y cómo hallar el rango básico',
      tex: '\\begin{aligned} 1.\\;& \\text{Denominador} \\neq 0 \\qquad 2.\\; \\text{Dentro de raíz par} \\ge 0 \\qquad 3.\\; \\text{Dentro de logaritmo} > 0 \\\\ &\\text{Rango: conjunto de valores } y = f(x) \\text{ cuando } x \\in \\operatorname{Dom}(f) \\end{aligned}',
      explanation: 'El dominio (Dom) son todos los valores permitidos para x; basta vigilar las 3 operaciones prohibidas en ℝ (dividir por 0, raíz par de negativo, logaritmo de ≤ 0). El rango (Ran) son todos los valores de salida y que logra la función.',
      proof: 'Por qué funciona: Si no hay fracciones con x abajo, ni raíces pares, ni logaritmos (como en cualquier polinomio), el dominio es todo ℝ; si los hay, se intersectan sus restricciones. Para el rango, construyes f(x) a partir del intervalo de x o despejas x en función de y. Ejemplo paso a paso: Halla el dominio de f(x) = √(x − 3) / (x − 5). 1) Raíz par: x − 3 ≥ 0 ⇒ x ≥ 3. 2) Denominador: x − 5 ≠ 0 ⇒ x ≠ 5. 3) Dom(f) = [3, +∞) − {5}.',
      tips: 'Tip de examen: Si una raíz cuadrada está en el DENOMINADOR (como 1/√(x − 3)), las dos reglas se juntan en una sola: x − 3 > 0 (estrictamente mayor que cero).'
    },
    {
      id: 'alg-57',
      cat: '9. Funciones',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Función lineal f(x) = mx + b (pendiente, interceptos, paralelas y perpendiculares)',
      tex: 'f(x) = mx + b, \\qquad m = \\frac{y_2 - y_1}{x_2 - x_1} \\\\ \\text{Paralelas: } m_1 = m_2, \\qquad \\text{Perpendiculares: } m_1 \\cdot m_2 = -1',
      explanation: 'Su gráfica es una recta: m es la pendiente (sube si m > 0, baja si m < 0) y b es el corte con el eje Y en (0, b). El corte con el eje X ocurre cuando y = 0, en (−b/m, 0). Dos rectas son paralelas si tienen igual pendiente y perpendiculares si sus pendientes multiplican −1.',
      proof: 'Por qué funciona: Al avanzar 1 unidad en x, el valor de y cambia exactamente en m; por eso entre dos puntos (x₁, y₁) y (x₂, y₂) la razón de cambio es (y₂ − y₁)/(x₂ − x₁) = m. Ejemplo paso a paso: Halla la función lineal que pasa por (1, 3) y (4, 9). 1) Pendiente: m = (9 − 3)/(4 − 1) = 6/3 = 2. 2) Usa (1, 3) en y = 2x + b: 3 = 2(1) + b ⇒ b = 1. 3) f(x) = 2x + 1.',
      tips: 'Tip de examen: Para graficar cualquier recta en 5 segundos, ubica solo sus dos cortes con los ejes: haz x = 0 para hallar y, y haz y = 0 para hallar x.'
    },
    {
      id: 'alg-58',
      cat: '9. Funciones',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Función valor absoluto f(x) = a|x − h| + k (vértice y forma en V)',
      tex: 'f(x) = a|x - h| + k \\implies \\text{Vértice: } V = (h, k) \\\\ a > 0:\\; \\text{abre arriba } (\\text{Ran} = [k, +\\infty)), \\qquad a < 0:\\; \\text{abre abajo } (\\text{Ran} = (-\\infty, k])',
      explanation: 'Su gráfica tiene forma de "V" simétrica con vértice en (h, k). El signo de a indica si la V abre hacia arriba (mínimo = k) o hacia abajo (máximo = k).',
      proof: 'Por qué funciona: Como |x − h| siempre es ≥ 0 y vale 0 exactamente cuando x = h, ese punto x = h produce el valor extremo f(h) = k; hacia la derecha e izquierda crece (o decrece) de forma lineal y simétrica. Ejemplo paso a paso: Halla vértice y rango de f(x) = 2|x + 3| − 5. 1) Iguala lo de adentro a 0: x + 3 = 0 ⇒ h = −3; afuera k = −5 ⇒ V = (−3, −5). 2) Como a = 2 > 0 abre hacia arriba ⇒ Ran(f) = [−5, +∞).',
      tips: 'Error común: Tomar el signo de h sin cambiarlo; en |x + 3| el vértice tiene h = −3 (el valor que hace cero lo de adentro).'
    },
    {
      id: 'alg-59',
      cat: '9. Funciones',
      level: 2,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Función cuadrática: vértice (h, k) y concavidad',
      tex: 'f(x) = ax^2 + bx + c = a(x - h)^2 + k \\;(a \\neq 0) \\\\ h = -\\frac{b}{2a}, \\qquad k = f(h)',
      explanation: 'Su gráfica es una parábola con vértice en V(h, k). Si a > 0 la parábola abre hacia arriba (forma de U); si a < 0 abre hacia abajo (forma de ∩). El eje de simetría es la recta vertical x = h.',
      proof: 'Por qué funciona: Al completar cuadrados en ax² + bx + c aparece a(x + b/(2a))² + k; como el cuadrado (x − h)² alcanza su mínimo valor 0 justo cuando x = h = −b/(2a), allí se ubica el vértice y su altura es k = f(h). Ejemplo paso a paso: Halla el vértice de f(x) = x² − 6x + 5. 1) a = 1 > 0 (abre arriba), b = −6. 2) h = −(−6)/(2·1) = 3. 3) k = f(3) = 3² − 6(3) + 5 = 9 − 18 + 5 = −4 ⇒ V = (3, −4).',
      tips: 'Tip de examen: Si ya conoces las dos raíces x₁ y x₂ de la cuadrática, el vértice está justo en el punto medio: h = (x₁ + x₂)/2.'
    },
    {
      id: 'alg-60',
      cat: '9. Funciones',
      level: 2,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Función cuadrática: máximo, mínimo y rango',
      tex: 'a > 0 \\implies f_{\\min} = k,\\; \\operatorname{Ran}(f) = [k, +\\infty) \\\\ a < 0 \\implies f_{\\max} = k,\\; \\operatorname{Ran}(f) = (-\\infty, k]',
      explanation: 'Cuando el dominio de una cuadrática es todo ℝ, la ordenada k = f(h) del vértice es directamente su valor mínimo (si a > 0) o su valor máximo (si a < 0), y desde ahí se lee de inmediato su rango.',
      proof: 'Por qué funciona: En f(x) = a(x − h)² + k, el término (x − h)² recorre todos los valores desde 0 hasta +∞. Al multiplicarlo por a > 0 y sumar k, f(x) recorre [k, +∞); si a < 0, recorre (−∞, k]. Ejemplo paso a paso: Halla el valor máximo y el rango de f(x) = −2x² + 8x + 1. 1) Como a = −2 < 0, tiene máximo. 2) h = −8/(2·(−2)) = 2 ⇒ k = f(2) = −2(4) + 8(2) + 1 = 9. 3) Máximo = 9 y Ran(f) = (−∞, 9].',
      tips: 'Tip de examen: En problemas de "área máxima" o "ganancia máxima", solo arma la función cuadrática, halla h = −b/(2a) y evalúa k = f(h).'
    },

    // ==================== 10. LOGARITMOS Y ECUACIONES LOGARÍTMICAS ====================
    {
      id: 'alg-61',
      cat: '10. Logaritmos y Ecuaciones Logarítmicas',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Definición de logaritmo y sus 3 restricciones',
      tex: '\\log_b N = x \\iff b^x = N \\qquad (N > 0,\\; b > 0,\\; b \\neq 1)',
      explanation: 'El logaritmo en base b de N pregunta "¿a qué exponente x debo elevar b para obtener N?". Para que exista en ℝ exige tres condiciones: el número N debe ser positivo, la base b positiva y la base b distinta de 1.',
      proof: 'Por qué funciona: Como cualquier potencia de una base positiva b^x siempre resulta positiva, N tiene que ser > 0; además si b = 1, 1^x siempre daría 1 y no serviría para otros números. Ejemplo paso a paso: Calcula log₂(16) y log₃(1/9). 1) 2^x = 16 = 2⁴ ⇒ log₂(16) = 4. 2) 3^x = 1/9 = 3^(−2) ⇒ log₃(1/9) = −2.',
      tips: 'Tip de examen: Si no se escribe ninguna base en "log N", se sobreentiende base 10 (log 100 = 2); si dice "ln N", la base es el número e.'
    },
    {
      id: 'alg-62',
      cat: '10. Logaritmos y Ecuaciones Logarítmicas',
      level: 1,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Identidades básicas de logaritmos',
      tex: '\\log_b 1 = 0, \\qquad \\log_b b = 1, \\qquad b^{\\log_b N} = N',
      explanation: 'Tres resultados inmediatos para toda base válida b > 0 (b ≠ 1) y N > 0: el logaritmo de 1 siempre es 0, el logaritmo de la propia base siempre es 1, y elevar b a log_b(N) devuelve exactamente N.',
      proof: 'Por qué funciona: Como b⁰ = 1 ⇒ log_b(1) = 0; como b¹ = b ⇒ log_b(b) = 1. Y si x = log_b(N), por definición b^x = N, así que al reemplazar x queda b^(log_b N) = N. Ejemplo paso a paso: Calcula 5^(log₅ 9) + log₇(7) − log₃(1). 1) 5^(log₅ 9) = 9. 2) log₇(7) = 1 y log₃(1) = 0. 3) Resultado: 9 + 1 − 0 = 10.',
      tips: 'Tip de examen: Si ves 9^(log₃ 5), escribe 9 = 3² para usar la identidad: (3^(log₃ 5))² = 5² = 25.'
    },
    {
      id: 'alg-63',
      cat: '10. Logaritmos y Ecuaciones Logarítmicas',
      level: 1,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Propiedades de producto, cociente y potencia ("regla del sombrero")',
      tex: '\\log_b (A \\cdot B) = \\log_b A + \\log_b B, \\qquad \\log_b \\!\\left(\\frac{A}{B}\\right) = \\log_b A - \\log_b B \\\\ \\log_b (N^m) = m \\cdot \\log_b N \\qquad (A, B, N > 0)',
      explanation: 'Los logaritmos de igual base transforman productos en sumas, divisiones en restas y bajan el exponente m del argumento multiplicando adelante ("regla del sombrero").',
      proof: 'Por qué funciona: Como los logaritmos son exponentes, al multiplicar potencias de igual base los exponentes se suman (log(AB) = log A + log B), al dividir se restan y al elevar a m se multiplican por m. Ejemplo paso a paso: Simplifica log₆(4) + log₆(9) + log₂(8⁵). 1) Junta la suma: log₆(4·9) = log₆(36) = 2. 2) Baja el exponente 5: 5·log₂(8) = 5·3 = 15. 3) Total: 2 + 15 = 17.',
      tips: 'Error común: Escribir log(A + B) = log A + log B; recuerda que la suma va AFUERA del logaritmo cuando adentro hay una multiplicación.'
    },
    {
      id: 'alg-64',
      cat: '10. Logaritmos y Ecuaciones Logarítmicas',
      level: 2,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Exponente en la base y en el argumento',
      tex: '\\log_{b^n} (N^m) = \\frac{m}{n} \\cdot \\log_b N \\qquad (n \\neq 0)',
      explanation: 'Cuando tanto el argumento como la base tienen exponentes (N^m y b^n), el exponente de arriba (m) sale multiplicando en el numerador y el exponente de la base (n) sale dividiendo en el denominador.',
      proof: 'Por qué funciona: Sea x = log_{b^n}(N^m), entonces (b^n)^x = N^m ⇒ b^(nx) = N^m; tomando log_b a ambos lados queda nx = m·log_b N ⇒ x = (m/n)·log_b N. Ejemplo paso a paso: Calcula log₈(32). 1) Escribe ambos en base 2: 8 = 2³ y 32 = 2⁵. 2) Aplica la regla: log_{2³}(2⁵) = (5/3)·log₂(2) = (5/3)·1 = 5/3.',
      tips: 'Tip de examen: Como caso útil, si multiplicas o divides por el mismo número los dos exponentes (ej. elevar al cuadrado base y argumento a la vez), el valor del logaritmo no cambia.'
    },
    {
      id: 'alg-65',
      cat: '10. Logaritmos y Ecuaciones Logarítmicas',
      level: 2,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Cambio de base y regla de la cadena',
      tex: '\\log_b N = \\frac{\\log_c N}{\\log_c b}, \\qquad \\log_b a = \\frac{1}{\\log_a b} \\\\ \\log_b a \\cdot \\log_c b \\cdot \\log_d c = \\log_d a',
      explanation: 'Permite pasar cualquier logaritmo a una nueva base cómoda c (como 10 o 2). Al multiplicar varios logaritmos donde la base de uno coincide con el argumento del siguiente, se cancelan en cadena quedando solo los extremos.',
      proof: 'Por qué funciona: De x = log_b N ⇒ b^x = N; tomando log_c a ambos lados queda x·log_c b = log_c N ⇒ x = (log_c N)/(log_c b). Al pasar cada factor de la cadena a base 10 se simplifican arriba y abajo los términos repetidos. Ejemplo paso a paso: Calcula log₂(5) · log₅(7) · log₇(8). 1) Cancela 5 con 5 y 7 con 7 por la regla de la cadena. 2) Queda log₂(8) = 3.',
      tips: 'Tip de examen: Cuando veas log_b(a) junto con log_a(b) en una ecuación, reemplaza uno por el recíproco del otro (u y 1/u).'
    },
    {
      id: 'alg-66',
      cat: '10. Logaritmos y Ecuaciones Logarítmicas',
      level: 2,
      kind: 'Método',
      supports3D: false,
      name: 'Resolución de ecuaciones logarítmicas (verificando el CVA)',
      tex: '\\log_b P(x) = \\log_b Q(x) \\implies P(x) = Q(x) \\quad (\\text{verificando } P(x) > 0 \\text{ y } Q(x) > 0)',
      explanation: 'Para resolver una ecuación logarítmica: (1) anota el CVA exigiendo que cada argumento original sea > 0, (2) junta los logaritmos en la misma base e iguala argumentos (o usa la definición b^x = N), y (3) descarta toda raíz que no cumpla el CVA.',
      proof: 'Por qué funciona: Al juntar log_b A + log_b B = log_b(AB) pueden colarse soluciones donde A y B son ambos negativos (su producto AB da positivo pero los logaritmos originales no existen). Por eso es obligatorio comprobar en el CVA inicial. Ejemplo paso a paso: Resuelve log₂(x) + log₂(x − 2) = 3. 1) CVA: x > 0 y x − 2 > 0 ⇒ x > 2. 2) Junta: log₂(x(x − 2)) = 3 ⇒ x² − 2x = 2³ = 8 ⇒ (x − 4)(x + 2) = 0. 3) Por CVA (x > 2), descarta x = −2 ⇒ única solución: x = 4.',
      tips: 'Error común: Responder x = 4 y x = −2 sin comprobar en la ecuación original; en logaritmos, SIEMPRE revisa que ningún argumento quede ≤ 0.'
    },

    // ==================== 11. PROGRAMACIÓN LINEAL ====================
    {
      id: 'alg-67',
      cat: '11. Programación Lineal',
      level: 1,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Función objetivo Z = ax + by y restricciones',
      tex: '\\text{Maximizar o Minimizar: } Z(x, y) = ax + by \\\\ \\text{sujeto a: } c_i x + d_i y \\le e_i \\;(\\text{o } \\ge), \\qquad x \\ge 0,\\; y \\ge 0',
      explanation: 'Un modelo de Programación Lineal busca el valor máximo o mínimo de una función objetivo Z = ax + by (ganancia, ingreso o costo) respetando un grupo de restricciones lineales (límites de recursos) y las condiciones de no negatividad x ≥ 0, y ≥ 0.',
      proof: 'Por qué funciona: Cada recurso disponible (horas, presupuesto, kilos) limita las cantidades x e y con una desigualdad ≤, y las cantidades físicas producidas no pueden ser negativas (x ≥ 0, y ≥ 0), acotando el problema al primer cuadrante. Ejemplo paso a paso: Un taller gana S/ 40 por camisa (x) y S/ 60 por pantalón (y), con máximo 20 prendas en total. 1) Función objetivo: Máx Z = 40x + 60y. 2) Restricciones: x + y ≤ 20, x ≥ 0, y ≥ 0.',
      tips: 'Tip de examen: Lee primero qué te piden maximizar o minimizar al final del enunciado: de ahí salen de inmediato las variables (x, y) y la fórmula de Z.'
    },
    {
      id: 'alg-68',
      cat: '11. Programación Lineal',
      level: 1,
      kind: 'Método',
      supports3D: false,
      name: 'Cómo graficar inecuaciones y sombrear la región factible',
      tex: 'cx + dy \\le e \\implies \\text{1) Graficar recta } cx + dy = e \\\\ \\text{2) Probar } (0, 0): \\text{ si cumple, sombrear el lado del origen}',
      explanation: 'Para graficar cada restricción: cambia ≤ o ≥ por = para trazar la recta frontera usando sus dos cortes con los ejes, y luego evalúa el punto de prueba (0, 0) para saber qué lado pintar. La zona donde coinciden TODOS los sombreados en el 1.er cuadrante es la región factible.',
      proof: 'Por qué funciona: Una recta divide el plano en dos lados; si un punto de un lado cumple la desigualdad, todos los puntos de ese mismo lado también la cumplen. Ejemplo paso a paso: Grafica 2x + 3y ≤ 12 con x ≥ 0, y ≥ 0. 1) Recta 2x + 3y = 12: si x = 0 ⇒ y = 4 (0, 4); si y = 0 ⇒ x = 6 (6, 0). 2) Prueba (0, 0): 2(0) + 3(0) = 0 ≤ 12 (Verdadero) ⇒ sombrea el triángulo debajo de la recta en el 1.er cuadrante.',
      tips: 'Error común: Usar (0, 0) como punto de prueba cuando la recta pasa justo por el origen (ej. y ≤ 2x); en ese caso prueba con (1, 0) o (0, 1).'
    },
    {
      id: 'alg-69',
      cat: '11. Programación Lineal',
      level: 2,
      kind: 'Método',
      supports3D: false,
      name: 'Cómo hallar los vértices intersectando rectas frontera',
      tex: '\\text{Vértice } V: \\; \\begin{cases} c_1 x + d_1 y = e_1 \\\\ c_2 x + d_2 y = e_2 \\end{cases} \\quad \\text{con } V \\text{ cumpliendo todas las demás restricciones}',
      explanation: 'Los vértices (esquinas) de la región factible son los cortes con los ejes y las intersecciones entre pares de rectas frontera que bordean la región sombreada; cada intersección se halla resolviendo un sistema 2×2.',
      proof: 'Por qué funciona: En el punto exacto donde se cruzan dos bordes del polígono factible, ambas restricciones se cumplen con igualdad a la vez, formando un sistema lineal 2×2 con solución única. Ejemplo paso a paso: Halla el vértice donde se cruzan x + y = 8 y 2x + y = 11. 1) Resta la primera de la segunda: (2x + y) − (x + y) = 11 − 8 ⇒ x = 3. 2) Reemplaza en x + y = 8 ⇒ y = 5. 3) Vértice: (3, 5).',
      tips: 'Tip de examen: Haz siempre un dibujo claro antes de calcular intersecciones para no perder tiempo resolviendo cruces de rectas que caen fuera de la región factible.'
    },
    {
      id: 'alg-70',
      cat: '11. Programación Lineal',
      level: 2,
      kind: 'Teorema',
      supports3D: false,
      name: 'Teorema Fundamental: evaluar Z en cada vértice',
      tex: 'Z_{\\max} = \\max_{V_i} (a x_i + b y_i), \\qquad Z_{\\min} = \\min_{V_i} (a x_i + b y_i)',
      explanation: 'El valor máximo y el valor mínimo de una función objetivo Z = ax + by sobre una región factible cerrada SIEMPRE ocurren en alguno de sus vértices. Basta armar una tabla evaluando Z en cada esquina y elegir el mayor o el menor.',
      proof: 'Por qué funciona: Como Z = ax + by es lineal, crece de manera uniforme en una sola dirección sin curvarse nunca; por eso el punto más alto y el más bajo dentro de un polígono siempre quedan en sus esquinas (vértices), nunca en el interior. Ejemplo paso a paso: Maximiza Z = 5x + 3y en la región de vértices (0, 0), (0, 6), (3, 5) y (5, 0). 1) Evalúa cada vértice: Z(0,0) = 0; Z(0,6) = 18; Z(3,5) = 15 + 15 = 30; Z(5,0) = 25. 2) Máximo: Z_max = 30 en el punto (3, 5).',
      tips: 'Tip de examen: Si dos vértices vecinos empatan con el mismo valor óptimo de Z, significa que TODOS los puntos del segmento que los une también dan ese mismo valor óptimo.'
    }
  ];

  window.TEORIA_ALGEBRA_2 = ALGEBRA_BLOQUE_2;
  window.ALGEBRA_FORMULAS = Array.isArray(window.ALGEBRA_FORMULAS)
    ? window.ALGEBRA_FORMULAS.concat(ALGEBRA_BLOQUE_2)
    : ALGEBRA_BLOQUE_2.slice();
})();
