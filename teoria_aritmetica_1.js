/**
 * teoria_aritmetica_1.js — Aritmética: Bloques 1 al 5 (Enfoque preuniversitario esencial)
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
      name: 'Fracción propia, impropia y número mixto',
      tex: '\\text{Propia: } \\frac{a}{b} < 1 \\;(a < b), \\qquad \\text{Impropia: } \\frac{a}{b} > 1 \\;(a > b) \\\\ q\\,\\frac{r}{b} = q + \\frac{r}{b} = \\frac{q \\cdot b + r}{b}',
      explanation: 'Aquí a es el numerador (partes que tomas) y b es el denominador (partes iguales en que divides la unidad, con b > 0). Una fracción propia vale menos de 1 entero; una impropia pasa de 1 entero y se escribe como número mixto con parte entera q (cociente) y residuo r.',
      proof: 'Por qué funciona: Al dividir a entre b obtienes q enteros completos y sobran r partes de tamaño 1/b, así que a/b = q + r/b. Para volver a fracción, cada entero vale b/b, por eso q enteros son (q·b)/b y al sumar r/b queda (q·b + r)/b. Ejemplo paso a paso: Convierte 17/5 a mixto y luego vuelve a fracción. 1) 17 ÷ 5 da cociente q = 3 y residuo r = 2, luego 17/5 = 3 2/5. 2) De regreso: (3·5 + 2)/5 = (15 + 2)/5 = 17/5.',
      tips: 'Error común: En un mixto negativo como −2 1/3, el signo menos afecta a todo: −(2 + 1/3) = −7/3, nunca (−2) + 1/3.'
    },
    {
      id: 'arit-02',
      cat: '1. Fracciones',
      level: 1,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Fracciones equivalentes y comparación en aspa',
      tex: '\\frac{a}{b} = \\frac{a \\cdot k}{b \\cdot k} \\;(k \\neq 0) \\\\ \\frac{a}{b} \\lessgtr \\frac{c}{d} \\iff a \\cdot d \\lessgtr b \\cdot c \\qquad (b > 0,\\; d > 0)',
      explanation: 'Dos fracciones son equivalentes cuando representan la misma cantidad (se amplifican o simplifican por un mismo número k). Para comparar dos fracciones a/b y c/d con denominadores positivos b y d, basta multiplicar en aspa y comparar a·d con b·c.',
      proof: 'Por qué funciona: Al multiplicar arriba y abajo por k estás multiplicando por k/k = 1, así que el valor no cambia. Al comparar a/b con c/d, si llevas ambas al mismo denominador b·d obtienes (a·d)/(b·d) y (b·c)/(b·d), por lo que solo importa comparar los numeradores a·d y b·c. Ejemplo paso a paso: ¿Cuál es mayor entre 5/8 y 7/11? 1) Multiplica en aspa de abajo hacia arriba: 5·11 = 55 y 8·7 = 56. 2) Como 55 < 56, entonces 5/8 < 7/11.',
      tips: 'Tip de examen: Al multiplicar en aspa, escribe siempre cada producto encima de su propio numerador (55 sobre 5/8 y 56 sobre 7/11) para no invertir el signo por descuido.'
    },
    {
      id: 'arit-03',
      cat: '1. Fracciones',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Suma y resta de fracciones (homogéneas y heterogéneas)',
      tex: '\\frac{a}{d} \\pm \\frac{b}{d} = \\frac{a \\pm b}{d}, \\qquad \\frac{a}{b} \\pm \\frac{c}{d} = \\frac{ad \\pm bc}{bd}',
      explanation: 'Las fracciones homogéneas comparten el mismo denominador d (solo se suman o restan los numeradores). Las heterogéneas tienen denominadores distintos b y d, por lo que primero se llevan a un denominador común (b·d o el MCM de los denominadores).',
      proof: 'Por qué funciona: Solo puedes sumar o restar porciones del mismo tamaño; por eso con igual denominador d sumas las cantidades a y b directamente. Si son distintos, amplificas a/b por d/d y c/d por b/b para que ambas queden en partes de tamaño 1/(bd). Ejemplo paso a paso: Calcula 2/3 + 3/4 − 1/6. 1) El MCM(3, 4, 6) = 12. 2) Homogeneiza: 8/12 + 9/12 − 2/12. 3) Opera numeradores: (8 + 9 − 2)/12 = 15/12 = 5/4.',
      tips: 'Error común: Nunca sumes numerador con numerador y denominador con denominador (1/2 + 1/3 NO es 2/5, es 5/6).'
    },
    {
      id: 'arit-04',
      cat: '1. Fracciones',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Multiplicación y división de fracciones',
      tex: '\\frac{a}{b} \\cdot \\frac{c}{d} = \\frac{a \\cdot c}{b \\cdot d}, \\qquad \\frac{a}{b} \\div \\frac{c}{d} = \\frac{a}{b} \\cdot \\frac{d}{c} = \\frac{a \\cdot d}{b \\cdot c} \\;(c \\neq 0)',
      explanation: 'Para multiplicar fracciones a/b y c/d se multiplican numeradores entre sí y denominadores entre sí. Para dividir entre c/d, se invierte la segunda fracción (d/c) y se multiplica.',
      proof: 'Por qué funciona: Tomar a/b de c/d parte cada porción 1/d en b trozos iguales (creando denominador b·d) y toma a·c de ellos. Dividir entre c/d es multiplicar por su inverso d/c porque (c/d)·(d/c) = 1. Ejemplo paso a paso: Calcula (4/9) ÷ (8/15). 1) Invierte la segunda fracción: (4/9)·(15/8). 2) Simplifica antes de multiplicar: 4 y 8 (queda 1 y 2); 15 y 9 entre 3 (queda 5 y 3). 3) Multiplica: (1·5)/(3·2) = 5/6.',
      tips: 'Tip de examen: Simplifica siempre en diagonal o vertical ANTES de multiplicar; así trabajas con números pequeños y evitas errores.'
    },
    {
      id: 'arit-05',
      cat: '1. Fracciones',
      level: 2,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Fracción de fracción ("de / del") y gastos sucesivos del resto',
      tex: '\\text{Parte} = \\frac{a}{b} \\cdot \\frac{c}{d} \\cdot N \\\\ \\text{Queda tras gastar del resto: } Q = N \\cdot (1 - f_1)(1 - f_2)\\cdots(1 - f_n)',
      explanation: 'En enunciados, las palabras "de", "del" y "de los" significan multiplicación sobre una cantidad N. Si gastas fracciones f₁, f₂, … sucesivamente "de lo que queda", multiplicas N por lo que te va quedando en cada paso (1 − f_i).',
      proof: 'Por qué funciona: Si tienes N y gastas la fracción f₁, te sobra (1 − f₁)·N. Al gastar f₂ de ese nuevo saldo, vuelves a conservar su complemento (1 − f₂), quedando (1 − f₂)(1 − f₁)·N. Ejemplo paso a paso: Tenía S/ 120, gasté 1/3 y luego 1/4 de lo que me quedaba. ¿Cuánto me sobra? 1) Tras gastar 1/3 queda 1 − 1/3 = 2/3. 2) Tras gastar 1/4 del resto queda 1 − 1/4 = 3/4. 3) Saldo final: 120 · (2/3) · (3/4) = 60 soles.',
      tips: 'Error común: Distingue "gasta 1/4 DEL RESTO" (se multiplican complementos) de "gasta 1/4 DEL TOTAL" (se restan directo del total: 1 − 1/3 − 1/4).'
    },
    {
      id: 'arit-06',
      cat: '1. Fracciones',
      level: 2,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Fracción generatriz de un decimal exacto',
      tex: '0{,}a_1 a_2 \\dots a_k = \\frac{\\overline{a_1 a_2 \\dots a_k}}{10^k}',
      explanation: 'Convierte un decimal finito con k cifras después de la coma en fracción: en el numerador va el número entero sin la coma y en el denominador va un 1 seguido de tantos ceros como cifras decimales tenga (10^k).',
      proof: 'Por qué funciona: Si llamas x al decimal y lo multiplicas por 10^k, la coma corre k lugares a la derecha y desaparece, dejando un entero; luego pasas 10^k dividiendo. Ejemplo paso a paso: Halla la generatriz de 0,45. 1) Tiene k = 2 cifras decimales, así que el denominador es 10² = 100. 2) Escribe 45/100. 3) Simplifica dividiendo entre 5: 9/20.',
      tips: 'Tip de examen: Si el decimal tiene parte entera (como 1,25), puedes poner todo el número sin coma arriba (125/100 = 5/4) sin separarlo primero.'
    },
    {
      id: 'arit-07',
      cat: '1. Fracciones',
      level: 2,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Fracción generatriz de decimal periódico puro y mixto',
      tex: '0{,}\\overline{ab} = \\frac{\\overline{ab}}{99} \\\\ 0{,}a\\overline{bc} = \\frac{\\overline{abc} - a}{990}',
      explanation: 'En un periódico puro se pone el período arriba y tantos 9 como cifras tenga el período abajo. En un periódico mixto se pone arriba (parte decimal completa menos parte no periódica) y abajo tantos 9 como cifras periódicas seguidos de tantos 0 como cifras no periódicas.',
      proof: 'Por qué funciona: Si x = 0,2727…, entonces 100x = 27,2727…; al restar 100x − x = 99x se cancelan los infinitos decimales y queda 99x = 27 ⇒ x = 27/99. En el mixto 0,1666…, 100x − 10x = 90x = 16 − 1 = 15 ⇒ x = 15/90. Ejemplo paso a paso: Halla 0,2333… 1) Parte decimal completa: 23; parte no periódica: 2. 2) Hay 1 cifra periódica (un 9) y 1 no periódica (un 0) ⇒ denominador 90. 3) (23 − 2)/90 = 21/90 = 7/30.',
      tips: 'Error común: En el periódico mixto muchos olvidan restar la parte no periódica en el numerador o ponen los ceros antes que los nueves.'
    },
    {
      id: 'arit-08',
      cat: '1. Fracciones',
      level: 3,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Reducción a la unidad (caños y obreros)',
      tex: '\\frac{1}{T} = \\frac{1}{t_1} + \\frac{1}{t_2} - \\frac{1}{t_3}',
      explanation: 'Calcula el tiempo total T que tardan varios caños u obreros trabajando juntos: t₁ y t₂ son los tiempos individuales de los que llenan o avanzan la obra, y t₃ es el tiempo de un desagüe que vacía.',
      proof: 'Por qué funciona: Si un caño llena el tanque en t₁ horas, en 1 sola hora llena 1/t₁ del tanque. Al abrirlos a la vez, sus avances por hora se suman (y el desagüe se resta), igualando lo que llenan juntos en 1 hora (1/T). Ejemplo paso a paso: Un caño llena un tanque en 4 h, otro en 6 h y un desagüe lo vacía en 12 h. ¿En cuánto se llena? 1) En 1 hora: 1/T = 1/4 + 1/6 − 1/12. 2) Homogeneizando a 12: 1/T = (3 + 2 − 1)/12 = 4/12 = 1/3. 3) Invirtiendo: T = 3 horas.',
      tips: 'Error común: Nunca sumes ni promedies los tiempos (4 h y 6 h juntos NO tardan 5 h); siempre suma los avances por hora (1/t) y al final invierte la fracción.'
    },

    // ==================== 2. RAZONES Y PROPORCIONES ====================
    {
      id: 'arit-09',
      cat: '2. Razones y Proporciones',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Razón aritmética y razón geométrica',
      tex: '\\text{Razón aritmética: } a - b = r, \\qquad \\text{Razón geométrica: } \\frac{a}{b} = k \\;(b \\neq 0)',
      explanation: 'Una razón compara dos cantidades: a (antecedente) y b (consecuente). La razón aritmética r dice cuánto excede a sobre b mediante una resta; la razón geométrica k dice cuántas veces cabe b en a mediante una división.',
      proof: 'Por qué funciona: Si dos cantidades están en razón geométrica 3/5, multiplicar por un mismo factor k da infinitos pares (3k y 5k) que mantienen exactamente el mismo cociente (3k)/(5k) = 3/5. Ejemplo paso a paso: Dos números están en relación de 3 a 5 y suman 48. Halla los números. 1) Escribe a = 3k y b = 5k. 2) Suma: 3k + 5k = 48 ⇒ 8k = 48 ⇒ k = 6. 3) Los números son 3(6) = 18 y 5(6) = 30.',
      tips: 'Tip de examen: Cuando un problema diga simplemente "la razón es 3/5" sin especificar el tipo, siempre se trata de la razón geométrica.'
    },
    {
      id: 'arit-10',
      cat: '2. Razones y Proporciones',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Proporción aritmética (cuarta, media y tercera diferencial)',
      tex: '\\text{Discreta: } a - b = c - d \\implies d = b + c - a \\\\ \\text{Continua: } a - b = b - c \\implies b = \\frac{a + c}{2}, \\quad c = 2b - a',
      explanation: 'Iguala dos razones aritméticas. En la discreta los cuatro términos son distintos y d es la cuarta diferencial. En la continua los medios son iguales: b es la media diferencial de a y c, y c es la tercera diferencial de a y b.',
      proof: 'Por qué funciona: En a − b = c − d, al pasar −b y −d al otro lado resulta a + d = b + c (suma de extremos igual a suma de medios). Si b = c (continua), queda a + c = 2b ⇒ b = (a + c)/2. Ejemplo paso a paso: Halla la media diferencial de 18 y 10, y la cuarta diferencial de 20, 14 y 12. 1) Media: b = (18 + 10)/2 = 14. 2) Cuarta: 20 − 14 = 12 − d ⇒ 6 = 12 − d ⇒ d = 6.',
      tips: 'Error común: Respeta estrictamente el orden en que te dictan los números; "cuarta diferencial de a, b y c" siempre se arma a − b = c − d.'
    },
    {
      id: 'arit-11',
      cat: '2. Razones y Proporciones',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Proporción geométrica (cuarta, media y tercera proporcional)',
      tex: '\\text{Discreta: } \\frac{a}{b} = \\frac{c}{d} \\implies a \\cdot d = b \\cdot c, \\quad d = \\frac{b \\cdot c}{a} \\\\ \\text{Continua: } \\frac{a}{b} = \\frac{b}{c} \\implies b = \\sqrt{a \\cdot c}, \\quad c = \\frac{b^2}{a}',
      explanation: 'Iguala dos razones geométricas (términos positivos). En la discreta, d es la cuarta proporcional. En la continua los medios coinciden: b es la media proporcional de a y c, y c es la tercera proporcional de a y b.',
      proof: 'Por qué funciona: Al multiplicar en aspa a/b = c/d se cumple producto de extremos igual a producto de medios (a·d = b·c). Cuando los medios son iguales (a/b = b/c), resulta b² = a·c, de donde b = √(a·c). Ejemplo paso a paso: Halla la media proporcional de 4 y 9, y la tercera proporcional de 4 y 6. 1) Media: b = √(4·9) = √36 = 6. 2) Tercera: 4/6 = 6/c ⇒ 4c = 36 ⇒ c = 9.',
      tips: 'Error común: No confundas "diferencial" (se arma con restas) con "proporcional" (se arma con divisiones).'
    },
    {
      id: 'arit-12',
      cat: '2. Razones y Proporciones',
      level: 2,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Propiedad de la constante k en una serie de razones',
      tex: '\\frac{a}{b} = \\frac{c}{d} = \\frac{e}{f} = k \\implies \\frac{a + c + e}{b + d + f} = k, \\qquad a = bk,\\; c = dk,\\; e = fk',
      explanation: 'Cuando varias razones geométricas tienen el mismo valor k, puedes expresar cada antecedente como su consecuente por k, y la suma de los antecedentes entre la suma de los consecuentes sigue valiendo exactamente k.',
      proof: 'Por qué funciona: Como a = bk, c = dk y e = fk, al sumarlos se saca factor común k: a + c + e = k(b + d + f); dividiendo entre (b + d + f) vuelve a quedar k. Ejemplo paso a paso: Si a/2 = b/3 = c/5 y a + b + c = 80, halla c. 1) Por la propiedad de la suma: k = (a + b + c)/(2 + 3 + 5) = 80/10 = 8. 2) Como c/5 = 8, entonces c = 5·8 = 40.',
      tips: 'Tip de examen: Esta propiedad también funciona si restas razones con el mismo signo arriba y abajo, por ejemplo (a − c)/(b − d) = k.'
    },
    {
      id: 'arit-13',
      cat: '2. Razones y Proporciones',
      level: 2,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Reparto proporcional directo',
      tex: 'P_i = a_i \\cdot k, \\qquad k = \\frac{N}{a_1 + a_2 + \\dots + a_n}',
      explanation: 'Divide un total N en partes P₁, P₂, … directamente proporcionales a los índices positivos a₁, a₂, …: quien tiene mayor índice recibe una parte más grande.',
      proof: 'Por qué funciona: Que el reparto sea directo significa P₁/a₁ = P₂/a₂ = … = k, así que cada parte vale a_i·k. Como todas las partes juntas deben sumar el total N, (a₁ + a₂ + …)·k = N y despejas k. Ejemplo paso a paso: Reparte S/ 180 directamente proporcional a 2, 3 y 4. 1) Suma de índices: 2 + 3 + 4 = 9. 2) Constante: k = 180/9 = 20. 3) Partes: 2(20) = 40, 3(20) = 60 y 4(20) = 80.',
      tips: 'Tip de examen: Si todos los índices tienen un divisor común (por ejemplo 20, 30 y 40), divídelos entre 10 antes de repartir (2, 3 y 4): el resultado es idéntico y las cuentas son mucho más simples.'
    },
    {
      id: 'arit-14',
      cat: '2. Razones y Proporciones',
      level: 2,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Reparto proporcional inverso',
      tex: 'P_i \\text{ IP } b_i \\iff P_i \\text{ DP } \\frac{1}{b_i} \\implies \\text{multiplicar } \\frac{1}{b_i} \\text{ por el MCM y repartir directo}',
      explanation: 'Divide un total N en partes inversamente proporcionales a los índices b₁, b₂, …: a mayor índice le toca menor parte. Se resuelve convirtiendo cada índice en su recíproco 1/b_i y pasándolo a enteros con el MCM.',
      proof: 'Por qué funciona: Ser inversamente proporcional significa P₁·b₁ = P₂·b₂ = … = k, que es lo mismo que P₁/(1/b₁) = P₂/(1/b₂) = k (reparto directo con los recíprocos). Multiplicar todos los recíprocos por el mismo MCM mantiene la proporción y elimina las fracciones. Ejemplo paso a paso: Reparte S/ 260 IP a 2, 3 y 4. 1) Invierte: 1/2, 1/3, 1/4. 2) Multiplica por MCM(2, 3, 4) = 12 ⇒ índices directos: 6, 4 y 3 (suman 13). 3) k = 260/13 = 20 ⇒ partes: 120, 80 y 60.',
      tips: 'Error común: Nunca sumes los índices originales b_i en un reparto inverso; primero invierte a 1/b_i y pásalos a enteros con el MCM.'
    },

    // ==================== 3. PROBLEMAS DE CANTIDAD ====================
    {
      id: 'arit-15',
      cat: '3. Problemas de Cantidad',
      level: 1,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Magnitudes DP vs IP (cómo identificarlas rápido)',
      tex: '\\text{DP: } \\frac{A}{B} = k \\;(\\text{si } B \\text{ sube } \\times m,\\; A \\text{ sube } \\times m) \\\\ \\text{IP: } A \\cdot B = k \\;(\\text{si } B \\text{ sube } \\times m,\\; A \\text{ baja } \\div m)',
      explanation: 'Dos magnitudes A y B son directamente proporcionales (DP) si cambian en el mismo sentido y en la misma proporción (su cociente es constante). Son inversamente proporcionales (IP) si cambian en sentidos opuestos (su producto es constante).',
      proof: 'Por qué funciona: Comprueba con un ejemplo real: el doble de kilos de pan cuesta el doble (Precio / Peso = cte., DP); en cambio, al doble de velocidad un mismo viaje toma la mitad de tiempo (Velocidad · Tiempo = Distancia = cte., IP). Ejemplo paso a paso: Si A es IP a B, y cuando A = 12 vale B = 5, halla A cuando B = 15. 1) Por ser IP, el producto es constante: A·B = 12·5 = 60. 2) Con B = 15: A·15 = 60 ⇒ A = 4.',
      tips: 'Tip de examen: Pregúntate siempre "al DOBLE de una, ¿la otra se duplica (DP) o se reduce a la mitad (IP)?". Si la edad de una persona se duplica, su estatura no se duplica: eso NO es proporcional.'
    },
    {
      id: 'arit-16',
      cat: '3. Problemas de Cantidad',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Regla de tres simple directa',
      tex: '\\begin{aligned} a &\\longrightarrow b \\\\ c &\\longrightarrow x \\end{aligned} \\qquad \\text{(DP)} \\implies x = \\frac{b \\cdot c}{a}',
      explanation: 'Resuelve problemas con dos magnitudes directamente proporcionales donde conoces tres datos (a, b, c) y buscas el cuarto valor x: se multiplica en aspa y se divide entre el dato opuesto a x.',
      proof: 'Por qué funciona: Como las magnitudes son DP, la razón entre ellas se mantiene constante: a/b = c/x. Multiplicando en aspa queda a·x = b·c y al despejar resulta x = (b·c)/a. Ejemplo paso a paso: Si 6 cuadernos cuestan S/ 27, ¿cuánto cuestan 10 cuadernos? 1) Más cuadernos → más dinero (DP). 2) x = (27·10)/6 = 270/6 = 45 soles.',
      tips: 'Tip de examen: Verifica siempre que las cantidades de la misma columna estén en las mismas unidades (por ejemplo, ambas en metros o ambas en minutos) antes de operar.'
    },
    {
      id: 'arit-17',
      cat: '3. Problemas de Cantidad',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Regla de tres simple inversa',
      tex: '\\begin{aligned} a &\\longrightarrow b \\\\ c &\\longrightarrow x \\end{aligned} \\qquad \\text{(IP)} \\implies x = \\frac{a \\cdot b}{c}',
      explanation: 'Resuelve problemas con dos magnitudes inversamente proporcionales (como obreros vs días o velocidad vs tiempo): se multiplica en línea horizontal (a·b) y se divide entre el dato c de la fila de x.',
      proof: 'Por qué funciona: Como las magnitudes son IP, su producto es constante en ambas filas: a·b = c·x. Dividiendo entre c se despeja directamente x = (a·b)/c. Ejemplo paso a paso: Si 8 obreros terminan una pared en 15 días, ¿cuántos días tardarán 12 obreros? 1) Más obreros → menos días (IP). 2) Multiplica en línea: 8·15 = 12·x ⇒ 120 = 12x ⇒ x = 10 días.',
      tips: 'Error común: Aplicar el aspa automática de la regla directa en problemas de obreros o velocidad; recuerda que en IP se multiplica en horizontal.'
    },
    {
      id: 'arit-18',
      cat: '3. Problemas de Cantidad',
      level: 2,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Regla de tres compuesta (fórmula de obra)',
      tex: '\\frac{\\text{Obreros} \\cdot \\text{Días} \\cdot \\text{h/d}}{\\text{Obra}} = k \\implies \\frac{O_1 \\cdot D_1 \\cdot h_1}{W_1} = \\frac{O_2 \\cdot D_2 \\cdot h_2}{W_2}',
      explanation: 'Integra varias magnitudes a la vez en problemas de trabajo: arriba se multiplican los factores de esfuerzo y tiempo (obreros O, días D, horas diarias h) y abajo va la cantidad de obra realizada W (metros, piezas, etc.).',
      proof: 'Por qué funciona: Más obreros, más días o más horas por día producen proporcionalmente más obra, así que el total de horas-hombre (O·D·h) es DP a la obra W; por eso su cociente (O·D·h)/W se mantiene constante en ambos escenarios. Ejemplo paso a paso: 6 obreros en 8 días (6 h/d) hacen 120 m². ¿Cuántos días tardarán 9 obreros (8 h/d) en hacer 180 m²? 1) Plantea: (6·8·6)/120 = (9·x·8)/180. 2) Simplifica: 288/120 = 72x/180 ⇒ 12/5 = 2x/5. 3) Despeja: 2x = 12 ⇒ x = 6 días.',
      tips: 'Tip de examen: Si el problema agrega eficiencia o rendimiento, multiplícalo arriba junto a los obreros; si agrega dificultad o dureza, multiplícala abajo junto a la obra.'
    },
    {
      id: 'arit-19',
      cat: '3. Problemas de Cantidad',
      level: 2,
      kind: 'Método',
      supports3D: false,
      name: 'Método del cangrejo (operaciones inversas)',
      tex: 'x_0 \\xrightarrow{\\text{op. directas}} x_f \\implies x_0 \\xleftarrow{\\text{op. inversas}} x_f \\quad (+ \\leftrightarrow - ,\\; \\times \\leftrightarrow \\div)',
      explanation: 'Sirve cuando desconoces la cantidad inicial x₀, pero te dan paso a paso las operaciones sucesivas aplicadas hasta obtener el resultado final x_f. Se resuelve retrocediendo desde x_f aplicando la operación inversa en cada paso.',
      proof: 'Por qué funciona: Cada operación básica tiene una inversa que deshace exactamente lo que hizo (+a se deshace con −a, ×a con ÷a, elevar al cuadrado con raíz cuadrada). Al aplicarlas en orden inverso regresas al número original x₀. Ejemplo paso a paso: A un número lo multiplico por 3, le sumo 5 y lo divido entre 4 obteniendo 8. Halla el número. 1) Hacia adelante: ×3 → +5 → ÷4 = 8. 2) Hacia atrás: 8·4 = 32 → 32 − 5 = 27 → 27 ÷ 3 = 9. 3) Comprueba: (9·3 + 5)/4 = 32/4 = 8.',
      tips: 'Error común: Invertir las operaciones pero aplicarlas en el orden inicial; recuerda empezar SIEMPRE por la última operación realizada.'
    },
    {
      id: 'arit-20',
      cat: '3. Problemas de Cantidad',
      level: 2,
      kind: 'Método',
      supports3D: false,
      name: 'Método de falsa suposición (rombo)',
      tex: 'N_{\\text{menor}} = \\frac{T \\cdot M - R}{M - m}, \\qquad N_{\\text{mayor}} = T - N_{\\text{menor}}',
      explanation: 'Resuelve problemas con dos tipos de objetos cuando conoces el total de elementos T, el total recaudado/contado R, el valor unitario mayor M y el valor unitario menor m. Calcula directamente cuántos hay del tipo menor.',
      proof: 'Por qué funciona: Supón falsamente que todos los T elementos tienen el valor mayor M; obtendrías T·M, que se pasa de la realidad en un error total (T·M − R). Cada elemento que en realidad vale m reduce el total en (M − m), así que dividiendo ambos errores hallas exactamente cuántos son del valor menor. Ejemplo paso a paso: Hay 20 animales entre gallinas (2 patas) y conejos (4 patas) y se cuentan 56 patas. ¿Cuántas gallinas hay? 1) T = 20, R = 56, M = 4, m = 2. 2) Gallinas = (20·4 − 56)/(4 − 2) = (80 − 56)/2 = 24/2 = 12. 3) Conejos = 20 − 12 = 8 (verifica: 12·2 + 8·4 = 56).',
      tips: 'Error común: Creer que la fórmula da el tipo mayor; siempre entrega la cantidad del elemento de valor MENOR m (el que va abajo en el rombo).'
    },

    // ==================== 4. SUCESIONES Y SUMATORIAS ====================
    {
      id: 'arit-21',
      cat: '4. Sucesiones y Sumatorias',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Progresión aritmética: término enésimo y cantidad de términos',
      tex: 'a_n = a_1 + (n - 1)r, \\qquad n = \\frac{a_n - a_1}{r} + 1',
      explanation: 'En una progresión aritmética (PA) cada término se forma sumando siempre la misma razón r al anterior. Aquí a₁ es el primer término, a_n el término de posición n y n es la cantidad total de términos.',
      proof: 'Por qué funciona: Para ir del 1.er término al 2.º sumas 1 vez r; al 3.º sumas 2 veces r; en general, para llegar al lugar n das (n − 1) saltos de tamaño r, luego a_n = a₁ + (n − 1)r. Despejando n obtienes (a_n − a₁)/r + 1. Ejemplo paso a paso: ¿Cuántos términos tiene 7, 11, 15, …, 63? 1) Identifica a₁ = 7, a_n = 63 y r = 4. 2) Aplica: n = (63 − 7)/4 + 1 = 56/4 + 1 = 14 + 1 = 15 términos.',
      tips: 'Error común: Olvidar sumar "+ 1" al calcular la cantidad de términos n; compruébalo rápido con una lista corta como 7, 11, 15: (15 − 7)/4 + 1 = 3.'
    },
    {
      id: 'arit-22',
      cat: '4. Sucesiones y Sumatorias',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Progresión aritmética: suma de términos y término central',
      tex: 'S_n = \\left(\\frac{a_1 + a_n}{2}\\right) \\cdot n, \\qquad t_c = \\frac{a_1 + a_n}{2} = \\frac{S_n}{n} \\;(n \\text{ impar})',
      explanation: 'La suma S_n de n términos en PA es el promedio del primero y el último multiplicado por la cantidad de términos n. Cuando n es impar, ese promedio coincide exactamente con el término central t_c.',
      proof: 'Por qué funciona: Si escribes la suma de izquierda a derecha y debajo la escribes al revés, cada pareja vertical suma siempre (a₁ + a_n). Como hay n parejas iguales, el doble de la suma es n(a₁ + a_n), y al dividir entre 2 queda S_n = n(a₁ + a_n)/2. Ejemplo paso a paso: Suma 4 + 7 + 10 + … + 31. 1) Cantidad de términos: n = (31 − 4)/3 + 1 = 10. 2) Suma: S₁₀ = [(4 + 31)/2] · 10 = 35 · 5 = 175.',
      tips: 'Tip de examen: Si te dicen "la suma de 5 números consecutivos en PA es 65", divide 65/5 = 13: ese es el término central al instante.'
    },
    {
      id: 'arit-23',
      cat: '4. Sucesiones y Sumatorias',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Progresión geométrica básica: término enésimo',
      tex: 't_n = t_1 \\cdot q^{n - 1} \\qquad (q \\neq 0)',
      explanation: 'En una progresión geométrica (PG) cada término se obtiene multiplicando el anterior por una razón constante q. Aquí t₁ es el primer término, q la razón y t_n el término que ocupa la posición n.',
      proof: 'Por qué funciona: Desde t₁ multiplicas por q una vez para t₂ = t₁·q, dos veces para t₃ = t₁·q², y así (n − 1) veces para llegar al término n: t_n = t₁·q^(n−1). Ejemplo paso a paso: Halla el 6.º término de 3, 6, 12, 24, … 1) Identifica t₁ = 3, q = 6/3 = 2 y n = 6. 2) Sustituye: t₆ = 3 · 2^(6−1) = 3 · 2⁵ = 3 · 32 = 96.',
      tips: 'Error común: Elevar q a la n en lugar de (n − 1); recuerda que para n = 1 debe cumplirse t₁ = t₁·q⁰ = t₁.'
    },
    {
      id: 'arit-24',
      cat: '4. Sucesiones y Sumatorias',
      level: 2,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Progresión geométrica: suma finita de términos',
      tex: 'S_n = t_1 \\cdot \\frac{q^n - 1}{q - 1} \\qquad (q \\neq 1)',
      explanation: 'Calcula la suma S_n de los primeros n términos de una progresión geométrica con primer término t₁ y razón q distinta de 1.',
      proof: 'Por qué funciona: Escribe S_n = t₁ + t₁q + … + t₁q^(n−1) y multiplícala por q: q·S_n = t₁q + t₁q² + … + t₁q^n. Al restar q·S_n − S_n se cancelan todos los términos intermedios y queda (q − 1)S_n = t₁(q^n − 1). Ejemplo paso a paso: Suma los 5 primeros términos de 2, 6, 18, … 1) t₁ = 2, q = 3, n = 5. 2) S₅ = 2·(3⁵ − 1)/(3 − 1) = 2·(243 − 1)/2 = 242.',
      tips: 'Tip de examen: Si la razón q es una fracción menor que 1 (como q = 1/2), conviene escribirla como t₁·(1 − q^n)/(1 − q) para trabajar solo con números positivos.'
    },
    {
      id: 'arit-25',
      cat: '4. Sucesiones y Sumatorias',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Sumas notables: primeros naturales y pares',
      tex: '\\sum_{k=1}^{n} k = 1 + 2 + \\dots + n = \\frac{n(n + 1)}{2} \\\\ \\sum_{k=1}^{n} 2k = 2 + 4 + \\dots + 2n = n(n + 1)',
      explanation: 'Fórmulas directas para sumar los primeros n números enteros positivos (1 hasta n) y los primeros n números pares positivos (2 hasta 2n). Aquí n siempre representa la cantidad de sumandos.',
      proof: 'Por qué funciona: Del 1 al n es una PA de n términos con a₁ = 1 y a_n = n, luego S = n(1 + n)/2. La suma de pares es exactamente el doble de la de naturales: 2·[n(n + 1)/2] = n(n + 1). Ejemplo paso a paso: Calcula 2 + 4 + 6 + … + 40. 1) Halla n igualando el último término a 2n: 2n = 40 ⇒ n = 20. 2) Aplica: S = 20·21 = 420.',
      tips: 'Error común: En la suma de pares, usar el último número (40) en vez de n (20); recuerda dividir siempre el último par entre 2 para hallar n.'
    },
    {
      id: 'arit-26',
      cat: '4. Sucesiones y Sumatorias',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Suma notable de los primeros impares',
      tex: '\\sum_{k=1}^{n} (2k - 1) = 1 + 3 + 5 + \\dots + (2n - 1) = n^2',
      explanation: 'La suma de los primeros n números impares positivos (empezando desde 1) es siempre igual al cuadrado de la cantidad de términos n.',
      proof: 'Por qué funciona: Comprueba con números pequeños: 1 = 1², 1 + 3 = 4 = 2², 1 + 3 + 5 = 9 = 3². En general, es una PA de n términos con a₁ = 1 y a_n = 2n − 1, luego S = n(1 + 2n − 1)/2 = n(2n)/2 = n². Ejemplo paso a paso: Calcula 1 + 3 + 5 + … + 29. 1) Halla n con 2n − 1 = 29 ⇒ 2n = 30 ⇒ n = 15. 2) Eleva al cuadrado: S = 15² = 225.',
      tips: 'Tip de examen: Para hallar rápido n en los impares, suma 1 al último término y divide entre 2: (29 + 1)/2 = 15.'
    },
    {
      id: 'arit-27',
      cat: '4. Sucesiones y Sumatorias',
      level: 2,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Sumas notables de cuadrados y cubos',
      tex: '\\sum_{k=1}^{n} k^2 = 1^2 + 2^2 + \\dots + n^2 = \\frac{n(n + 1)(2n + 1)}{6} \\\\ \\sum_{k=1}^{n} k^3 = 1^3 + 2^3 + \\dots + n^3 = \\left[\\frac{n(n + 1)}{2}\\right]^2',
      explanation: 'Calcula sin sumar uno por uno la suma de los cuadrados y la suma de los cubos de los primeros n enteros positivos.',
      proof: 'Por qué funciona: Comprueba con n = 4: 1² + 2² + 3² + 4² = 1 + 4 + 9 + 16 = 30 y la fórmula da (4·5·9)/6 = 30; para cubos, 1³ + 2³ + 3³ + 4³ = 1 + 8 + 27 + 64 = 100 y [4·5/2]² = 10² = 100. Ejemplo paso a paso: Calcula 1² + 2² + … + 10². 1) Identifica n = 10. 2) Sustituye: (10·11·21)/6. 3) Simplifica 10/2 = 5 y 21/3 = 7 ⇒ 5·11·7 = 385.',
      tips: 'Tip de examen: Si la suma no empieza en 1 (ej. 5² + 6² + … + 10²), calcula del 1 al 10 y réstale del 1 al 4.'
    },

    // ==================== 5. CUATRO OPERACIONES ====================
    {
      id: 'arit-28',
      cat: '5. Cuatro Operaciones',
      level: 1,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Adición y descomposición polinómica en base 10',
      tex: '\\overline{abc} = 100a + 10b + c, \\qquad S = a_1 + a_2 + \\dots + a_n',
      explanation: 'Todo número de varias cifras en base 10 se puede descomponer según el valor posicional de cada cifra (centenas ×100, decenas ×10, unidades ×1). Esto permite resolver problemas con letras en las cifras.',
      proof: 'Por qué funciona: En el sistema decimal cada posición a la izquierda vale 10 veces más que la anterior; por ejemplo, 347 = 3·100 + 4·10 + 7. Al sumar numerales con letras, agrupar por órdenes (unidades, decenas, centenas) convierte el problema en una ecuación sencilla. Ejemplo paso a paso: Si a + b = 12, calcula ab + ba. 1) Descompón: (10a + b) + (10b + a) = 11a + 11b. 2) Factoriza: 11(a + b). 3) Sustituye: 11·12 = 132.',
      tips: 'Tip de examen: Recuerda que una barra sobre las letras (como ab) indica un número de dos cifras (10a + b), nunca la multiplicación a·b.'
    },
    {
      id: 'arit-29',
      cat: '5. Cuatro Operaciones',
      level: 1,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Sustracción: M − S = D y suma de los tres términos',
      tex: 'M - S = D \\iff M = S + D \\\\ M + S + D = 2M',
      explanation: 'En toda resta intervienen el minuendo (M), el sustraendo (S) y la diferencia (D). La suma de los tres términos siempre es exactamente el doble del minuendo.',
      proof: 'Por qué funciona: De M − S = D se despeja S + D = M. Si reemplazas S + D por M dentro de M + S + D, obtienes M + M = 2M. Comprueba con 15 − 6 = 9: 15 + 6 + 9 = 30 = 2·15. Ejemplo paso a paso: La suma de los tres términos de una sustracción es 420 y el sustraendo es 85. Halla la diferencia. 1) 2M = 420 ⇒ M = 210. 2) D = M − S = 210 − 85 = 125.',
      tips: 'Tip de examen: Apenas leas "la suma de los términos de una sustracción es X", divide entre 2 al instante para obtener el minuendo M = X/2.'
    },
    {
      id: 'arit-30',
      cat: '5. Cuatro Operaciones',
      level: 2,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Complemento aritmético en base 10 (regla práctica)',
      tex: '\\operatorname{CA}(N) = 10^k - N \\quad (N \\text{ tiene } k \\text{ cifras}) \\\\ \\operatorname{CA}(\\overline{abc}) = \\overline{(9 - a)(9 - b)(10 - c)} \\quad (c \\neq 0)',
      explanation: 'El complemento aritmético de un número entero positivo N de k cifras es cuánto le falta para llegar a 10^k (10, 100, 1000, …). Con la regla práctica se resta de 9 cada cifra de la izquierda y de 10 la última cifra distinta de cero.',
      proof: 'Por qué funciona: 1000 se puede escribir como 990 + 10 = 9·100 + 9·10 + 10; al restarle 100a + 10b + c cifra por cifra queda (9 − a) centenas, (9 − b) decenas y (10 − c) unidades. Ejemplo paso a paso: Halla CA(347) y CA(2600). 1) Para 347: (9−3)(9−4)(10−7) = 653 (verifica: 347 + 653 = 1000). 2) Para 2600: los ceros finales se copian y el 10 va sobre el 6 ⇒ (9−2)(10−6)00 = 7400.',
      tips: 'Error común: Aplicar el 10 sobre un cero final; recuerda que los ceros de la derecha se copian igual y el 10 se aplica a la última cifra NO nula.'
    },
    {
      id: 'arit-31',
      cat: '5. Cuatro Operaciones',
      level: 2,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Multiplicación y suma de productos parciales',
      tex: 'P = M \\cdot \\overline{abc} \\implies \\text{SPP} = M \\cdot a + M \\cdot b + M \\cdot c = M \\cdot (a + b + c)',
      explanation: 'Al multiplicar un número M (multiplicando) por un multiplicador de varias cifras abc, cada fila intermedia que escribes antes de correrla a la izquierda es un producto parcial. Su suma directa (SPP) equivale a M multiplicado por la suma de cifras del multiplicador.',
      proof: 'Por qué funciona: Las filas intermedias sin correr son exactamente M·c, M·b y M·a; si las sumas alineadas a la derecha y sacas factor común M, resulta M(a + b + c). Ejemplo paso a paso: Al multiplicar N por 235, un alumno olvidó correr los productos parciales y obtuvo 480. Halla N. 1) Suma de cifras del multiplicador: 2 + 3 + 5 = 10. 2) SPP = N·10 = 480 ⇒ N = 48.',
      tips: 'Tip de examen: Cuando el enunciado diga "olvidó correr los productos parciales hacia la izquierda", ese resultado erróneo es directamente SPP = M · (suma de cifras del multiplicador).'
    },
    {
      id: 'arit-32',
      cat: '5. Cuatro Operaciones',
      level: 1,
      kind: 'Fórmula',
      supports3D: false,
      name: 'Algoritmo de la división entera (D = d·q + r)',
      tex: 'D = d \\cdot q + r, \\qquad 0 \\le r < d',
      explanation: 'Relaciona los cuatro elementos de toda división entera: dividendo (D), divisor (d > 0), cociente (q) y residuo (r). Si r = 0 la división es exacta; si r > 0 es inexacta, y el residuo siempre es estrictamente menor que el divisor.',
      proof: 'Por qué funciona: Al repartir D objetos en grupos de tamaño d, armas q grupos completos (d·q objetos) y sobra un resto r que no alcanza para formar otro grupo completo, por eso obligatoriamente r < d. Ejemplo paso a paso: En una división inexacta, el divisor es 12, el cociente es 9 y el residuo es 5. Halla el dividendo. 1) Verifica que r = 5 < 12. 2) Reemplaza: D = 12·9 + 5 = 108 + 5 = 113.',
      tips: 'Error común: Olvidar la condición r < d; en muchos problemas de admisión, ese límite es el único dato que permite hallar el valor exacto del divisor d.'
    },
    {
      id: 'arit-33',
      cat: '5. Cuatro Operaciones',
      level: 2,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Residuo mínimo y residuo máximo en una división inexacta',
      tex: 'r_{\\min} = 1, \\qquad r_{\\max} = d - 1 \\qquad (\\text{división inexacta})',
      explanation: 'En una división entera inexacta (donde el residuo no puede ser 0) con divisor d, el menor residuo posible es 1 y el mayor residuo posible es una unidad menos que el divisor (d − 1).',
      proof: 'Por qué funciona: Como el residuo es un entero que cumple 0 < r < d, el primer entero mayor que 0 es 1 y el último entero menor que d es d − 1. Comprueba con d = 7: los residuos posibles son 1, 2, 3, 4, 5 y 6 (= 7 − 1). Ejemplo paso a paso: Halla el dividendo si el divisor es 15, el cociente es 8 y el residuo es máximo. 1) r_max = 15 − 1 = 14. 2) D = 15·8 + 14 = 120 + 14 = 134.',
      tips: 'Tip de examen: Cuando el enunciado diga "residuo máximo", sustituye inmediatamente r = d − 1 en D = dq + r.'
    },
    {
      id: 'arit-34',
      cat: '5. Cuatro Operaciones',
      level: 2,
      kind: 'Propiedad',
      supports3D: false,
      name: 'Relación entre residuo por defecto y residuo por exceso',
      tex: 'D = d \\cdot q + r = d \\cdot (q + 1) - r_e \\implies r + r_e = d',
      explanation: 'Una división inexacta se puede expresar por defecto (sobra r respecto a d·q) o por exceso (falta r_e para llegar al siguiente múltiplo d(q + 1)). Ambos residuos siempre suman exactamente el divisor d.',
      proof: 'Por qué funciona: Igualando d·q + r = d·q + d − r_e y cancelando d·q de ambos lados queda r = d − r_e, es decir, r + r_e = d. Comprueba con 29 ÷ 6: por defecto 29 = 6·4 + 5 (r = 5) y por exceso 29 = 6·5 − 1 (r_e = 1); suma: 5 + 1 = 6. Ejemplo paso a paso: En una división inexacta, el residuo por defecto es 8 y el residuo por exceso es 5; si el cociente por defecto es 10, halla D. 1) Divisor: d = 8 + 5 = 13. 2) Dividendo: D = 13·10 + 8 = 138.',
      tips: 'Tip de examen: Si te dicen que el residuo por defecto y el residuo por exceso son iguales, entonces cada uno vale d/2 (el divisor d es necesariamente par).'
    }
  ];

  window.TEORIA_ARITMETICA_1 = ARITMETICA_BLOQUE_1;
  window.ARITMETICA_FORMULAS = Array.isArray(window.ARITMETICA_FORMULAS)
    ? window.ARITMETICA_FORMULAS.concat(ARITMETICA_BLOQUE_1)
    : ARITMETICA_BLOQUE_1.slice();
})();
