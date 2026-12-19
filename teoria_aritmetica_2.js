/**
 * teoria_aritmetica_2.js — Aritmética: Bloques 6 al 9 (Enfoque preuniversitario esencial)
 * 6. Divisibilidad
 * 7. Números Primos y Estudio de Divisores
 * 8. MCD y MCM
 * 9. Potenciación
 *
 * Se registra en window.TEORIA_ARITMETICA_2 y window.ARITMETICA_FORMULAS.
 */
(function () {
  'use strict';

  const ARITMETICA_BLOQUE_2 = [
    // ==================== 6. DIVISIBILIDAD ====================
    {
      id: 'arit-35',
      cat: '6. Divisibilidad',
      level: 1,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Qué significa ser múltiplo o divisor',
      tex: 'B = A \\cdot k \\iff B = \\overset{\\circ}{A} \\iff A \\mid B \\qquad (A \\in \\mathbb{Z}^+,\\; k \\in \\mathbb{Z})',
      explanation: 'Decir que B es múltiplo de A (se escribe con el circulito sobre A) o que A divide a B significa exactamente lo mismo: al dividir B entre A el residuo es 0 y existe un entero k tal que B = A·k.',
      proof: 'Por qué funciona: Si la división B ÷ A es exacta, entonces B = A·k + 0 = A·k. En particular, 0 = A·0 es múltiplo de cualquier número positivo, y todo número es múltiplo de 1 y de sí mismo. Ejemplo paso a paso: ¿Es 56 múltiplo de 7? 1) Divide 56 ÷ 7 = 8 con residuo 0. 2) Como 56 = 7·8, entonces 56 = 7° y 7 es divisor de 56.',
      tips: 'Error común: El 0 es múltiplo de todos los números positivos (0 = n°), pero el 0 NUNCA es divisor de ningún número.'
    },
    {
      id: 'arit-36',
      cat: '6. Divisibilidad',
      level: 1,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Operaciones básicas con múltiplos',
      tex: '\\overset{\\circ}{n} + \\overset{\\circ}{n} = \\overset{\\circ}{n}, \\qquad \\overset{\\circ}{n} - \\overset{\\circ}{n} = \\overset{\\circ}{n} \\\\ k \\cdot \\overset{\\circ}{n} = \\overset{\\circ}{n} \\;(k \\in \\mathbb{Z}), \\qquad (\\overset{\\circ}{n})^m = \\overset{\\circ}{n} \\;(m \\in \\mathbb{Z}^+)',
      explanation: 'Si sumas, restas, multiplicas por cualquier entero k o elevas a una potencia entera positiva m múltiplos de un mismo número n, el resultado sigue siendo múltiplo de n.',
      proof: 'Por qué funciona: Toma dos múltiplos de n: n·a y n·b. Al sumarlos o restarlos sacas factor común n: n(a ± b), que sigue siendo múltiplo de n. Igual pasa al multiplicar por k: n(k·a). Comprueba con n = 5: 15 + 20 = 35 = 5° y 3·15 = 45 = 5°. Ejemplo paso a paso: Si A = 6° y B = 6°, ¿qué es 4A − B²? 1) 4A = 4·6° = 6°. 2) B² = (6°)² = 6°. 3) 6° − 6° = 6°.',
      tips: 'Error común: La división NO cumple esta regla: 18 ÷ 6 = 3 (ambos son 6°, pero el cociente 3 NO es 6°).'
    },
    {
      id: 'arit-37',
      cat: '6. Divisibilidad',
      level: 1,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Residuo por defecto y por exceso en múltiplos',
      tex: 'N = \\overset{\\circ}{n} + r = \\overset{\\circ}{n} - r_e \\implies r + r_e = n \\qquad (0 < r, r_e < n)',
      explanation: 'Si un número N no es múltiplo exacto de n, puedes escribirlo por lo que le sobra (residuo por defecto r) o por lo que le falta para el siguiente múltiplo (residuo por exceso r_e). Ambos residuos siempre suman n.',
      proof: 'Por qué funciona: Entre dos múltiplos consecutivos de n hay exactamente n unidades de distancia; lo que avanzas desde el anterior (r) más lo que falta para el siguiente (r_e) completan esas n unidades. Comprueba con 23 entre 5: 23 = 20 + 3 (5° + 3) y 23 = 25 − 2 (5° − 2); 3 + 2 = 5. Ejemplo paso a paso: Escribe 7° + 6 por exceso. 1) Resta 7 − 6 = 1. 2) Entonces 7° + 6 = 7° − 1.',
      tips: 'Tip de examen: Cambiar un residuo grande como 9° + 8 por 9° − 1 hace facilísimo sumar o multiplicar residuos pequeños.'
    },
    {
      id: 'arit-38',
      cat: '6. Divisibilidad',
      level: 2,
      kind: 'Teorema',
      supports3D: false,
      name: 'Múltiplo común con el mismo residuo',
      tex: '\\left. \\begin{aligned} N &= \\overset{\\circ}{a} \\pm r \\\\ N &= \\overset{\\circ}{b} \\pm r \\end{aligned} \\right\\} \\implies N = \\overset{\\circ}{\\operatorname{MCM}(a, b)} \\pm r',
      explanation: 'Si un número N deja el mismo residuo r (ambos con + o ambos con −) al dividirse entre a y entre b, entonces deja ese mismo residuo r al dividirse entre el MCM de a y b.',
      proof: 'Por qué funciona: Si N = a° + r y N = b° + r, entonces (N − r) es múltiplo exacto de a y de b a la vez, así que es múltiplo de su mínimo común múltiplo MCM(a, b); pasando r de vuelta queda N = MCM(a, b)° + r. Ejemplo paso a paso: Halla el menor entero positivo mayor que 10 que al dividirse entre 4 y 6 siempre deja residuo 3. 1) N = 4° + 3 y N = 6° + 3. 2) MCM(4, 6) = 12 ⇒ N = 12° + 3. 3) Valores: 3, 15, 27… El menor mayor que 10 es 15.',
      tips: 'Tip de examen: Si los residuos por defecto no coinciden (ej. 5° + 3 y 7° + 5), pásalos a exceso: 5° − 2 y 7° − 2 ⇒ ahora sí coinciden y resulta 35° − 2.'
    },
    {
      id: 'arit-39',
      cat: '6. Divisibilidad',
      level: 1,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Criterios de divisibilidad por 2, 4 y 8',
      tex: '\\overline{abcd} = \\overset{\\circ}{2} \\iff d = \\overset{\\circ}{2} \\\\ \\overline{abcd} = \\overset{\\circ}{4} \\iff \\overline{cd} = \\overset{\\circ}{4}, \\qquad \\overline{abcd} = \\overset{\\circ}{8} \\iff \\overline{bcd} = \\overset{\\circ}{8}',
      explanation: 'Un número es divisible por 2 si termina en cifra par (0, 2, 4, 6, 8); por 4 si sus 2 últimas cifras forman un múltiplo de 4; y por 8 si sus 3 últimas cifras forman un múltiplo de 8.',
      proof: 'Por qué funciona: Como 10 = 2°, 100 = 4° y 1000 = 8°, todo lo que queda a la izquierda de las últimas 1, 2 o 3 cifras ya es múltiplo exacto de 2, 4 u 8, así que solo decide la parte final. Ejemplo paso a paso: ¿Es 73 416 divisible por 4 y por 8? 1) Por 4: mira 16 = 4·4 ⇒ sí es 4°. 2) Por 8: mira 416 ÷ 8 = 52 exacto ⇒ sí es 8°.',
      tips: 'Tip de examen: Para probar módulo 4 rápido sin dividir, usa 2c + d = 4°; para módulo 8, usa 4b + 2c + d = 8° (en 416: 4·4 + 2·1 + 6 = 24 = 8°).'
    },
    {
      id: 'arit-40',
      cat: '6. Divisibilidad',
      level: 1,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Criterios de divisibilidad por 3 y por 9',
      tex: '\\overline{abcd} = \\overset{\\circ}{3} \\iff a + b + c + d = \\overset{\\circ}{3} \\\\ \\overline{abcd} = \\overset{\\circ}{9} \\iff a + b + c + d = \\overset{\\circ}{9}',
      explanation: 'Un número es múltiplo de 3 (o de 9) si y solo si la suma de todas sus cifras es múltiplo de 3 (o de 9). Además, la suma de cifras deja exactamente el mismo residuo que el número completo.',
      proof: 'Por qué funciona: Como 10 = 9 + 1, 100 = 99 + 1 y 1000 = 999 + 1, cada potencia de 10 es 9° + 1 (y también 3° + 1). Al descomponer abcd = 1000a + 100b + 10c + d, todos los 999, 99 y 9 son 9° y solo sobrevive la suma a + b + c + d. Ejemplo paso a paso: Halla el valor de a para que 4a72 sea 9°. 1) Suma de cifras: 4 + a + 7 + 2 = 13 + a. 2) El múltiplo de 9 más cercano es 18 ⇒ 13 + a = 18 ⇒ a = 5.',
      tips: 'Tip de examen: Al sumar cifras para el criterio del 9, tacha cualquier 9 o pareja que sume 9 (como 7 y 2) para reducir la suma mentalmente.'
    },
    {
      id: 'arit-41',
      cat: '6. Divisibilidad',
      level: 1,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Criterios de divisibilidad por 5 y por 25',
      tex: '\\overline{abcd} = \\overset{\\circ}{5} \\iff d \\in \\{0, 5\\} \\\\ \\overline{abcd} = \\overset{\\circ}{25} \\iff \\overline{cd} \\in \\{00, 25, 50, 75\\}',
      explanation: 'Un número es divisible por 5 si termina en 0 o 5; y es divisible por 25 si sus dos últimas cifras forman 00, 25, 50 o 75.',
      proof: 'Por qué funciona: Como 10 es múltiplo de 5, las decenas en adelante no afectan la divisibilidad por 5 (solo importa la última cifra d). Como 100 = 25·4 es múltiplo de 25, de las centenas en adelante todo es 25° y solo deciden las dos últimas cifras cd. Ejemplo paso a paso: ¿Qué valores puede tomar x para que 37x5 sea 25°? 1) Como termina en 5, las dos últimas cifras x5 deben ser 25 o 75. 2) Por tanto x = 2 o x = 7.',
      tips: 'Tip de examen: Si un problema pide que un número sea múltiplo de 5 Y par (múltiplo de 10), la última cifra queda fijada de inmediato en 0.'
    },
    {
      id: 'arit-42',
      cat: '6. Divisibilidad',
      level: 2,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Criterio de divisibilidad por 11',
      tex: '\\overline{abcde} = \\overset{\\circ}{11} \\iff (e - d + c - b + a) = \\overset{\\circ}{11}',
      explanation: 'Se asignan signos alternados (+, −, +, −, …) a las cifras empezando siempre desde la DERECHA (unidades) y se suman. El número es múltiplo de 11 si y solo si esa suma alternada da 0, 11, −11 o cualquier múltiplo de 11.',
      proof: 'Por qué funciona: Como 10 = 11 − 1 (deja −1), 100 = 99 + 1 (deja +1), 1000 = 1001 − 1 (deja −1), las posiciones de derecha a izquierda alternan pesos +1 y −1 módulo 11. Ejemplo paso a paso: Halla a para que 5a38 sea 11°. 1) Signos de derecha a izquierda: +8 − 3 + a − 5 = a. 2) Para que a sea 11° siendo una cifra (0 a 9), necesariamente a = 0 (verifica: 5038 ÷ 11 = 458).',
      tips: 'Error común: Olvidar que 0 también es múltiplo de 11 (si la suma alternada da 0, SÍ es divisible por 11).'
    },
    {
      id: 'arit-43',
      cat: '6. Divisibilidad',
      level: 2,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Criterios compuestos clave (6, 12, 15 y 45)',
      tex: '\\overset{\\circ}{6} \\iff \\overset{\\circ}{2} \\land \\overset{\\circ}{3}, \\qquad \\overset{\\circ}{12} \\iff \\overset{\\circ}{4} \\land \\overset{\\circ}{3} \\\\ \\overset{\\circ}{15} \\iff \\overset{\\circ}{5} \\land \\overset{\\circ}{3}, \\qquad \\overset{\\circ}{45} \\iff \\overset{\\circ}{5} \\land \\overset{\\circ}{9}',
      explanation: 'Para probar si un número es divisible por un número compuesto, se divide en dos criterios simples cuyos módulos sean primos entre sí (sin divisores comunes aparte de 1) y se verifican ambos a la vez.',
      proof: 'Por qué funciona: Como 5 y 9 no comparten divisores, su MCM es 5·9 = 45; por eso cumplir ambos criterios garantiza ser múltiplo de 45. En cambio, 2 y 6 comparten el factor 2 (MCM = 6 ≠ 12), así que 12 se prueba con 4 y 3, nunca con 2 y 6. Ejemplo paso a paso: Halla a + b máximo si 3a4b = 45°. 1) Por 5°: b = 0 o b = 5. 2) Por 9°: si b = 0 ⇒ 7 + a = 9° ⇒ a = 2 (a+b = 2); si b = 5 ⇒ 12 + a = 9° ⇒ a = 6 (a+b = 11). 3) Máximo: 11.',
      tips: 'Tip de examen: Aplica SIEMPRE primero el criterio que fija las últimas cifras (2, 4 o 5) y deja para el final el criterio de suma de cifras (3 o 9).'
    },

    // ==================== 7. NÚMEROS PRIMOS Y ESTUDIO DE DIVISORES ====================
    {
      id: 'arit-44',
      cat: '7. Números Primos y Estudio de Divisores',
      level: 1,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Clasificación: unidad, números primos y compuestos',
      tex: '\\mathbb{Z}^+ = \\{1\\} \\;\\cup\\; \\underbrace{\\{2, 3, 5, 7, 11, 13, \\dots\\}}_{\\text{Primos (exactamente 2 divisores)}} \\;\\cup\\; \\underbrace{\\{4, 6, 8, 9, 10, \\dots\\}}_{\\text{Compuestos (3 o más divisores)}}',
      explanation: 'Los enteros positivos se dividen en tres grupos según cuántos divisores tienen: la unidad (solo 1 divisor), los primos (exactamente dos divisores: el 1 y sí mismos) y los compuestos (más de dos divisores).',
      proof: 'Por qué funciona: Todo número mayor que 1 tiene al menos dos divisores (1 y él mismo); si no aparece ningún otro divisor en medio es primo (ej. 7 solo tiene a 1 y 7), y si aparece alguno es compuesto (ej. 6 tiene a 1, 2, 3 y 6). Ejemplo paso a paso: Clasifica 1, 2, 9 y 13. 1) 1 es la unidad (ni primo ni compuesto). 2) 2 y 13 son primos (2 es el único primo par). 3) 9 es compuesto (divisores: 1, 3, 9).',
      tips: 'Error común: Creer que el 1 es primo o que todos los primos son impares; recuerda que el 1 no es primo ni compuesto y que el 2 sí es primo.'
    },
    {
      id: 'arit-45',
      cat: '7. Números Primos y Estudio de Divisores',
      level: 1,
      kind: 'Método',
      supports3D: false,
      name: 'Cómo probar si un número N es primo (hasta √N)',
      tex: 'N \\text{ es primo} \\iff \\text{ningún primo } p \\le \\sqrt{N} \\text{ divide a } N',
      explanation: 'Para comprobar si un número N > 1 es primo no necesitas probar todos los números menores que N: basta probar si es divisible entre los primos menores o iguales que √N.',
      proof: 'Por qué funciona: Si N fuera compuesto (N = a·b), los dos factores no pueden ser ambos mayores que √N porque su producto superaría a N; así que al menos uno es ≤ √N y tiene un divisor primo ≤ √N. Ejemplo paso a paso: ¿Es 137 primo? 1) √137 ≈ 11,7 ⇒ solo probamos primos ≤ 11: 2, 3, 5, 7 y 11. 2) No es par (2), suma 11 (no es 3), no acaba en 0/5 (5), 137 = 7·19 + 4 (no es 7), 7 − 3 + 1 = 5 (no es 11). 3) Ninguno lo divide ⇒ 137 es primo.',
      tips: 'Tip de examen: Si el número no pasa ninguno de los criterios rápidos de 2, 3, 5 y 11, solo te queda dividir a mano por 7, 13, 17… hasta llegar a √N.'
    },
    {
      id: 'arit-46',
      cat: '7. Números Primos y Estudio de Divisores',
      level: 1,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Números PESI (primos entre sí) y casos inmediatos',
      tex: 'A \\text{ y } B \\text{ son PESI} \\iff \\operatorname{MCD}(A, B) = 1 \\\\ \\operatorname{MCD}(n,\\; n + 1) = 1, \\qquad \\operatorname{MCD}(2n - 1,\\; 2n + 1) = 1',
      explanation: 'Dos números son primos entre sí (PESI) cuando su único divisor común positivo es el 1. Dos enteros consecutivos cualesquiera (como 14 y 15) o dos impares consecutivos (como 9 y 11) son SIEMPRE PESI.',
      proof: 'Por qué funciona: Cualquier divisor común de n y n + 1 también divide a su diferencia (n + 1) − n = 1, así que el único divisor común posible es 1. Ejemplo paso a paso: ¿Son 8 y 15 PESI? 1) Divisores de 8: {1, 2, 4, 8}. 2) Divisores de 15: {1, 3, 5, 15}. 3) Único divisor común: 1 ⇒ sí son PESI, aunque ninguno de los dos sea primo.',
      tips: 'Error común: Confundir "ser PESI" con "ser primos"; dos números compuestos como 8 y 9 pueden ser perfectamente PESI entre sí.'
    },
    {
      id: 'arit-47',
      cat: '7. Números Primos y Estudio de Divisores',
      level: 1,
      kind: 'Teorema',
      supports3D: false,
      name: 'Descomposición canónica paso a paso',
      tex: 'N = p_1^{\\alpha_1} \\cdot p_2^{\\alpha_2} \\cdots p_k^{\\alpha_k} \\qquad (p_1, p_2, \\dots, p_k \\text{ primos distintos})',
      explanation: 'Todo entero mayor que 1 se puede escribir de una única manera como producto de potencias de números primos distintos (sus bases p_i deben ser obligatoriamente primas y no repetirse).',
      proof: 'Por qué funciona: Al ir dividiendo repetidamente N entre sus factores primos más pequeños (2, 3, 5, …) hasta llegar a 1, agrupas los primos iguales en potencias y obtienes la huella única del número. Ejemplo paso a paso: Descompón canónicamente 360. 1) 360 = 36 · 10. 2) Factoriza cada parte: 36 = 4·9 = 2²·3² y 10 = 2·5. 3) Junta las bases iguales: 360 = 2³ · 3² · 5¹.',
      tips: 'Error común: Aplicar fórmulas de divisores sobre 6² · 10³ sin descomponer; primero convierte a primos: (2·3)²·(2·5)³ = 2⁵ · 3² · 5³.'
    },
    {
      id: 'arit-48',
      cat: '7. Números Primos y Estudio de Divisores',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Cantidad de divisores CD(N)',
      tex: 'N = p_1^{\\alpha_1} \\cdot p_2^{\\alpha_2} \\cdots p_k^{\\alpha_k} \\implies \\operatorname{CD}(N) = (\\alpha_1 + 1)(\\alpha_2 + 1)\\cdots(\\alpha_k + 1)',
      explanation: 'Cuenta cuántos divisores positivos en total tiene N: tomas cada exponente α_i de su descomposición canónica, le sumas 1 y multiplicas todos los resultados.',
      proof: 'Por qué funciona: Para formar un divisor de 12 = 2²·3¹, puedes elegir el exponente del 2 entre {0, 1, 2} (3 opciones) y el del 3 entre {0, 1} (2 opciones). Combinando todas las parejas salen 3·2 = 6 divisores (1, 2, 3, 4, 6, 12). Ejemplo paso a paso: ¿Cuántos divisores tiene 180? 1) Descomposición canónica: 180 = 2² · 3² · 5¹. 2) Suma 1 a cada exponente: (2+1)(2+1)(1+1) = 3·3·2 = 18 divisores.',
      tips: 'Tip de examen: Si un factor primo aparece sin exponente visible (como el 5 en 2²·3²·5), recuerda que su exponente es 1 y aporta (1 + 1) = 2 al producto.'
    },
    {
      id: 'arit-49',
      cat: '7. Números Primos y Estudio de Divisores',
      level: 2,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Divisores primos, simples y compuestos',
      tex: '\\operatorname{CD}(N) = \\operatorname{CD}_{\\text{primos}} + \\operatorname{CD}_{\\text{compuestos}} + 1 \\\\ \\operatorname{CD}_{\\text{simples}} = \\operatorname{CD}_{\\text{primos}} + 1',
      explanation: 'Separa el total de divisores de N en tres tipos: los divisores primos (las bases distintas de la descomposición canónica), el número 1, y los divisores compuestos. Los divisores simples juntan a los primos con el 1.',
      proof: 'Por qué funciona: Como todo divisor positivo de N es o bien el 1, o un primo, o un compuesto, sumar esas tres cantidades da exactamente CD(N). Así, para hallar los divisores compuestos solo restas (CD_primos + 1) al total. Ejemplo paso a paso: ¿Cuántos divisores compuestos tiene 180 = 2²·3²·5¹? 1) CD(180) = 3·3·2 = 18. 2) CD_primos = 3 (son 2, 3 y 5), luego CD_simples = 3 + 1 = 4. 3) CD_compuestos = 18 − 4 = 14.',
      tips: 'Error común: Olvidar restar el "+ 1" (correspondiente al divisor 1) al calcular los divisores compuestos.'
    },
    {
      id: 'arit-50',
      cat: '7. Números Primos y Estudio de Divisores',
      level: 2,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Divisores múltiplos de m (sacando m aparte)',
      tex: 'm \\mid N \\implies \\operatorname{CD}_{\\overset{\\circ}{m}}(N) = \\operatorname{CD}\\!\\left(\\frac{N}{m}\\right)',
      explanation: 'Cuenta cuántos divisores de N son múltiplos de un número m: simplemente sacas (factorizas) m fuera de N y aplicas la fórmula de cantidad de divisores a lo que queda dentro (N/m).',
      proof: 'Por qué funciona: Todo divisor múltiplo de m tiene la forma m·q; como m ya está fijo afuera, cada divisor q que elijas de lo que sobra (N/m) genera exactamente un divisor múltiplo de m. Ejemplo paso a paso: ¿Cuántos divisores de 360 = 2³·3²·5¹ son múltiplos de 6? 1) Factoriza 6 = 2·3 afuera: 360 = 6 · (2²·3¹·5¹). 2) Cuenta los divisores del paréntesis: (2+1)(1+1)(1+1) = 3·2·2 = 12 divisores múltiplos de 6.',
      tips: 'Tip de examen: Si te piden divisores que NO son múltiplos de m, réstale al total: CD(N) − CD(N/m). Si te piden divisores impares (no múltiplos de 2), simplemente tacha por completo la potencia de 2 y aplica CD al resto.'
    },
    {
      id: 'arit-51',
      cat: '7. Números Primos y Estudio de Divisores',
      level: 2,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Suma de divisores SD(N)',
      tex: '\\operatorname{SD}(N) = \\left(\\frac{p_1^{\\alpha_1 + 1} - 1}{p_1 - 1}\\right) \\left(\\frac{p_2^{\\alpha_2 + 1} - 1}{p_2 - 1}\\right) \\cdots \\left(\\frac{p_k^{\\alpha_k + 1} - 1}{p_k - 1}\\right)',
      explanation: 'Calcula la suma de todos los divisores positivos de N a partir de su descomposición canónica, sin tener que escribir todos los divisores uno por uno.',
      proof: 'Por qué funciona: Para 12 = 2²·3¹, el producto (1 + 2 + 4)(1 + 3) al multiplicarse genera exactamente la suma de los 6 divisores (1 + 2 + 4 + 3 + 6 + 12 = 28), y cada paréntesis es una suma geométrica igual a (p^(α+1) − 1)/(p − 1). Ejemplo paso a paso: Halla SD(72). 1) Descompón: 72 = 2³ · 3². 2) Aplica la fórmula: [(2⁴ − 1)/(2 − 1)] · [(3³ − 1)/(3 − 1)] = (15/1) · (26/2) = 15 · 13 = 195.',
      tips: 'Tip de examen: Si el exponente de un primo es 1 (p¹), su factor en SD(N) es simplemente (p + 1); si es 2 (p²), es (1 + p + p²).'
    },

    // ==================== 8. MCD Y MCM ====================
    {
      id: 'arit-52',
      cat: '8. MCD y MCM',
      level: 1,
      kind: 'Método',
      supports3D: false,
      name: 'MCD y MCM por descomposición simultánea',
      tex: '\\text{MCD: solo factores comunes hasta quedar PESI} \\\\ \\text{MCM: todos los factores hasta llegar a } (1, 1, \\dots, 1)',
      explanation: 'El MCD es el mayor número que divide exactamente a todos; el MCM es el menor múltiplo común positivo. En la tabla simultánea, para el MCD solo divides cuando un factor divide a TODOS a la vez; para el MCM sigues sacando factores hasta dejar todos en 1.',
      proof: 'Por qué funciona: Al dividir todos los números a la vez por factores comunes, el producto de esos divisores acumula el mayor divisor compartido (MCD); seguir extrayendo los factores restantes completa exactamente el menor múltiplo que contiene a todos (MCM). Ejemplo paso a paso: Halla MCD y MCM de 24 y 36. 1) Comunes: ÷2 → (12, 18), ÷2 → (6, 9), ÷3 → (2, 3) ya son PESI ⇒ MCD = 2·2·3 = 12. 2) Restantes: ÷2 → (1, 3), ÷3 → (1, 1) ⇒ MCM = 12·2·3 = 72.',
      tips: 'Tip de examen: Los divisores comunes de dos o más números son exactamente los divisores de su MCD; si te piden cuántos divisores comunes tienen, halla CD(MCD).'
    },
    {
      id: 'arit-53',
      cat: '8. MCD y MCM',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'MCD y MCM por descomposición canónica',
      tex: '\\operatorname{MCD}(A, B) = \\text{primos COMUNES con su MENOR exponente} \\\\ \\operatorname{MCM}(A, B) = \\text{primos COMUNES y NO COMUNES con su MAYOR exponente}',
      explanation: 'Cuando los números ya están escritos como producto de potencias de primos, el MCD elige únicamente los primos que aparecen en todos con el menor exponente, y el MCM elige todos los primos presentes con el mayor exponente.',
      proof: 'Por qué funciona: Para que un número divida a A = 2³·3² y a B = 2²·3⁴·5, solo puede usar primos que estén en ambos y como máximo hasta el menor exponente (2²·3²). Para ser múltiplo de ambos, debe contener todos los primos al menos hasta el mayor exponente (2³·3⁴·5). Ejemplo paso a paso: Si A = 2³·3¹·5² y B = 2²·3³·7¹, halla MCD y MCM. 1) Primos comunes (2 y 3) al menor exponente: MCD = 2²·3¹ = 12. 2) Todos los primos al mayor exponente: MCM = 2³·3³·5²·7.',
      tips: 'Error común: Confundir el exponente al leer las palabras "máximo" y "mínimo": el Máximo Común Divisor usa el MENOR exponente, y el Mínimo Común Múltiplo usa el MAYOR exponente.'
    },
    {
      id: 'arit-54',
      cat: '8. MCD y MCM',
      level: 1,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Propiedad fundamental para 2 números',
      tex: 'A \\cdot B = \\operatorname{MCD}(A, B) \\cdot \\operatorname{MCM}(A, B) \\qquad (\\text{solo para 2 números})',
      explanation: 'Para cualquier pareja de enteros positivos A y B, multiplicar ambos números da exactamente el mismo resultado que multiplicar su MCD por su MCM.',
      proof: 'Por qué funciona: Para cada primo de A y B, el MCD toma el menor exponente y el MCM toma el mayor; al multiplicarlos se suman ambos exponentes, lo mismo que al multiplicar A·B. Comprueba con 12 y 18: 12·18 = 216 y MCD·MCM = 6·36 = 216. Ejemplo paso a paso: El MCD de dos números es 8, su MCM es 96 y uno de los números es 24. Halla el otro. 1) 24 · B = 8 · 96. 2) Simplifica 96/24 = 4 ⇒ B = 8 · 4 = 32.',
      tips: 'Error común: Esta igualdad SOLO sirve para 2 números; para 3 números NO se cumple en general (ej. para 2, 2 y 2: producto = 8, pero MCD·MCM = 2·2 = 4).'
    },
    {
      id: 'arit-55',
      cat: '8. MCD y MCM',
      level: 2,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Representación paramétrica con números PESI',
      tex: '\\operatorname{MCD}(A, B) = d \\implies A = d \\cdot p, \\quad B = d \\cdot q \\quad (\\text{con } p \\text{ y } q \\text{ PESI}) \\\\ \\operatorname{MCM}(A, B) = d \\cdot p \\cdot q',
      explanation: 'Si el MCD de A y B es d, puedes escribir A = d·p y B = d·q donde p y q son primos entre sí (PESI), y automáticamente su MCM es d·p·q. Es el método estrella para problemas con suma, diferencia o producto.',
      proof: 'Por qué funciona: Al dividir A y B entre su máximo divisor común d, los cocientes p y q ya no pueden tener ningún divisor común mayor que 1 (son PESI), y el MCM de d·p y d·q es d·p·q. Ejemplo paso a paso: Dos números tienen MCD = 6 y suman 42. ¿Cuáles son? 1) A = 6p y B = 6q (PESI). 2) 6p + 6q = 42 ⇒ p + q = 7. 3) Parejas PESI que suman 7: (1, 6), (2, 5) y (3, 4) ⇒ pares posibles: (6, 36), (12, 30) y (18, 24).',
      tips: 'Error común: Olvidar filtrar que p y q sean PESI; si hubiera salido p + q = 8, la pareja (2, 6) se descarta porque NO son PESI.'
    },
    {
      id: 'arit-56',
      cat: '8. MCD y MCM',
      level: 2,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Efecto de multiplicar o dividir por k',
      tex: '\\operatorname{MCD}(kA, kB) = k \\cdot \\operatorname{MCD}(A, B), \\qquad \\operatorname{MCM}(kA, kB) = k \\cdot \\operatorname{MCM}(A, B) \\\\ \\operatorname{MCD}\\!\\left(\\frac{A}{k}, \\frac{B}{k}\\right) = \\frac{\\operatorname{MCD}(A, B)}{k}, \\qquad \\operatorname{MCM}\\!\\left(\\frac{A}{k}, \\frac{B}{k}\\right) = \\frac{\\operatorname{MCM}(A, B)}{k}',
      explanation: 'Si multiplicas (o divides exactamente) todos los números por un mismo entero positivo k, su MCD y su MCM también quedan multiplicados (o divididos) por k.',
      proof: 'Por qué funciona: El factor k se incorpora por igual a todos los números, así que aparece tanto en los divisores comunes (MCD) como en los múltiplos comunes (MCM). Comprueba con 6 y 9 (MCD = 3, MCM = 18): al multiplicar por 2 quedan 12 y 18 (MCD = 6 = 2·3, MCM = 36 = 2·18). Ejemplo paso a paso: Si MCD(5A, 5B) = 45, halla MCD(2A, 2B). 1) Divide entre 5: MCD(A, B) = 45/5 = 9. 2) Multiplica por 2: MCD(2A, 2B) = 2·9 = 18.',
      tips: 'Tip de examen: Cuando veas un factor repetido dentro del MCD o MCM (como MCM(4A, 4B) = 120), sácalo afuera dividiendo al instante: MCM(A, B) = 30.'
    },
    {
      id: 'arit-57',
      cat: '8. MCD y MCM',
      level: 2,
      kind: 'Método',
      supports3D: false,
      name: 'Problemas de texto: cuándo usar MCD vs MCM',
      tex: '\\text{MCD: repartir, cortar o embaldosar en trozos IGUALES y MÁXIMOS sin sobrante} \\\\ \\text{MCM: encuentros, alarmas o ciclos periódicos que vuelven a COINCIDIR}',
      explanation: 'Regla práctica para identificar qué operación aplicar en problemas verbales: si divides cantidades grandes en partes iguales lo más grandes posible usas MCD; si buscas cuándo coinciden eventos que se repiten cada cierto tiempo o distancia usas MCM.',
      proof: 'Por qué funciona: Un trozo que corta exactamente listones de longitud a y b sin que sobre nada debe ser divisor común, y para que sea el mayor posible es el MCD(a, b). Dos eventos que ocurren cada t₁ y t₂ minutos coinciden en múltiplos comunes, y el primero es el MCM(t₁, t₂). Ejemplo paso a paso: Tres buses salen juntos a las 8:00 a.m. y pasan cada 12, 15 y 20 minutos. ¿A qué hora vuelven a coincidir? 1) Es un reencuentro periódico ⇒ MCM(12, 15, 20) = 60 min = 1 h. 2) Vuelven a coincidir a las 9:00 a.m.',
      tips: 'Tip de examen: Si el problema pide "menor número de trozos/cajas/baldosas" al cortar o repartir, igual usas MCD (porque trozos más grandes significan menos trozos).'
    },

    // ==================== 9. POTENCIACIÓN ====================
    {
      id: 'arit-58',
      cat: '9. Potenciación',
      level: 1,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Cuadrado perfecto (K²): exponentes pares en la DC',
      tex: 'N = p_1^{\\alpha_1} \\cdot p_2^{\\alpha_2} \\cdots p_k^{\\alpha_k} = K^2 \\iff \\text{todos los exponentes } \\alpha_i \\text{ son pares } (\\overset{\\circ}{2})',
      explanation: 'Un número entero positivo N es un cuadrado perfecto (tiene raíz cuadrada exacta) si y solo si todos los exponentes en su descomposición canónica son múltiplos de 2 (pares).',
      proof: 'Por qué funciona: Al elevar cualquier número K = p₁^a · p₂^b al cuadrado, cada exponente se duplica: K² = p₁^(2a) · p₂^(2b), quedando todos pares. Recíprocamente, si todos son pares puedes sacar la mitad a cada exponente para hallar K. Ejemplo paso a paso: ¿Cuál es el menor entero positivo que multiplica a 72 para volverlo cuadrado perfecto? 1) Descompón: 72 = 2³ · 3². 2) El 3 ya tiene exponente par, pero el 2 tiene exponente 3 (impar): falta un factor 2¹. 3) Respuesta: 2 (verifica: 72·2 = 144 = 12²).',
      tips: 'Tip de examen: Todo cuadrado perfecto tiene una cantidad IMPAR de divisores (porque al sumar 1 a cada exponente par, todos los factores de CD(N) resultan impares).'
    },
    {
      id: 'arit-59',
      cat: '9. Potenciación',
      level: 1,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Cubo perfecto (K³): exponentes múltiplos de 3 en la DC',
      tex: 'N = p_1^{\\alpha_1} \\cdot p_2^{\\alpha_2} \\cdots p_k^{\\alpha_k} = K^3 \\iff \\text{todos los exponentes } \\alpha_i \\text{ son } \\overset{\\circ}{3}',
      explanation: 'Un entero positivo N es un cubo perfecto (tiene raíz cúbica exacta) si y solo si cada exponente en su descomposición canónica es múltiplo de 3.',
      proof: 'Por qué funciona: Al elevar K = p₁^a · p₂^b al cubo, cada exponente se multiplica por 3: K³ = p₁^(3a) · p₂^(3b). Por eso, para completar un cubo perfecto basta llevar cada exponente al siguiente múltiplo de 3. Ejemplo paso a paso: ¿Por qué menor entero positivo hay que multiplicar a 40 para obtener un cubo perfecto? 1) Descompón: 40 = 2³ · 5¹. 2) El 2 ya tiene exponente 3, pero al 5¹ le falta 5² para llegar a 5³. 3) Respuesta: 5² = 25 (verifica: 40·25 = 1000 = 10³).',
      tips: 'Tip de examen: Si un problema pide que N sea cuadrado perfecto Y cubo perfecto a la vez, todos sus exponentes deben ser múltiplos de MCM(2, 3) = 6.'
    },
    {
      id: 'arit-60',
      cat: '9. Potenciación',
      level: 1,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Terminaciones posibles de un cuadrado perfecto (K²)',
      tex: '\\text{Última cifra de } K^2 \\in \\{0, 1, 4, 5, 6, 9\\} \\quad (\\text{NUNCA } 2, 3, 7 \\text{ ni } 8) \\\\ \\text{Si termina en ceros: cantidad PAR de ceros y prefijo } = P^2',
      explanation: 'Criterio rápido para descartar cuadrados perfectos a simple vista: ningún cuadrado perfecto termina en 2, 3, 7 u 8; y si termina en ceros, debe tener un número par de ceros (2, 4, 6…) precedido por otro cuadrado perfecto.',
      proof: 'Por qué funciona: Prueba los cuadrados de las 10 cifras finales: 0²=0, 1²=1, 2²=4, 3²=9, 4²=16, 5²=25, 6²=36, 7²=49, 8²=64, 9²=81; jamás aparece 2, 3, 7 u 8. Y como 10^m = 2^m·5^m, para que los exponentes de 2 y 5 sean pares la cantidad de ceros m debe ser par. Ejemplo paso a paso: ¿Cuál de 1237, 25 000 y 3600 puede ser K²? 1) 1237 termina en 7 ⇒ imposible. 2) 25 000 tiene 3 ceros (impar) ⇒ imposible. 3) 3600 tiene 2 ceros (par) y 36 = 6² ⇒ sí es K² (60²).',
      tips: 'Error común: Creer que terminar en {0, 1, 4, 5, 6, 9} garantiza que sea cuadrado perfecto; solo es una condición necesaria para descartar rápido (ej. 14 termina en 4 pero no es K²).'
    },
    {
      id: 'arit-61',
      cat: '9. Potenciación',
      level: 2,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Regla rápida para cuadrados terminados en 5',
      tex: '(\\overline{n5})^2 = \\overline{\\bigl[n(n + 1)\\bigr]25}',
      explanation: 'Para elevar al cuadrado cualquier número que termina en 5, multiplica la parte que está antes del 5 (n) por su consecutivo (n + 1) y escribe 25 al final. Por eso todo cuadrado perfecto terminado en 5 termina obligatoriamente en 25.',
      proof: 'Por qué funciona: Un número terminado en 5 se escribe 10n + 5. Al elevarlo al cuadrado: (10n + 5)² = 100n² + 100n + 25 = 100·n(n + 1) + 25, es decir, n(n + 1) centenas seguidas de 25. Ejemplo paso a paso: Calcula 65² y verifica si 2025 es cuadrado perfecto. 1) 65²: n = 6 ⇒ 6·7 = 42, agrega 25 ⇒ 4225. 2) En 2025: termina en 25 y 20 = 4·5 ⇒ sí es cuadrado perfecto (45²).',
      tips: 'Tip de examen: Si en un problema ves un cuadrado perfecto ab5 = K², de inmediato sabes que b = 2 y que las cifras a la izquierda de 25 son producto de dos enteros consecutivos.'
    },
    {
      id: 'arit-62',
      cat: '9. Potenciación',
      level: 2,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Raíz cuadrada entera básica (N = k² + r y residuo máximo)',
      tex: 'N = k^2 + r \\qquad (0 \\le r \\le 2k), \\qquad r_{\\max} = 2k',
      explanation: 'Al extraer la raíz cuadrada entera de un número positivo N, k es la raíz entera por defecto y r es el residuo (si r = 0 la raíz es exacta). El mayor residuo posible antes de alcanzar el siguiente cuadrado perfecto es siempre 2k.',
      proof: 'Por qué funciona: Como N queda entre k² y el siguiente cuadrado (k + 1)² = k² + 2k + 1, la diferencia máxima r = N − k² es una unidad menos que (2k + 1), es decir, r_max = 2k. Comprueba con k = 5 (entre 25 y 36): el mayor número con raíz entera 5 es 35 = 5² + 10 (r_max = 10 = 2·5). Ejemplo paso a paso: Halla el mayor número cuya raíz cuadrada entera es 12. 1) k = 12 ⇒ r_max = 2·12 = 24. 2) N = 12² + 24 = 144 + 24 = 168 (verifica: 13² = 169).',
      tips: 'Tip de examen: Cuando el enunciado diga "residuo máximo" en una raíz cuadrada, recuerda que N = (k + 1)² − 1 (solo le falta 1 para ser el siguiente cuadrado perfecto).'
    }
  ];

  window.TEORIA_ARITMETICA_2 = ARITMETICA_BLOQUE_2;
  window.ARITMETICA_FORMULAS = Array.isArray(window.ARITMETICA_FORMULAS)
    ? window.ARITMETICA_FORMULAS.concat(ARITMETICA_BLOQUE_2)
    : ARITMETICA_BLOQUE_2.slice();
})();
