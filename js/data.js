// Forja — datos base: ejercicios, rutinas recomendadas, objetivos, frases, niveles y logros

export const GROUPS = {
  pecho: 'Pecho', espalda: 'Espalda', hombros: 'Hombros', biceps: 'Bíceps', triceps: 'Tríceps',
  piernas: 'Piernas', gluteos: 'Glúteos', core: 'Core', cardio: 'Cardio',
};

export const EQUIP = { barra: 'Barra', mancuernas: 'Mancuernas', polea: 'Polea', maquina: 'Máquina', corporal: 'Peso corporal' };

// tipo: 'peso' (kg × reps) · 'corporal' (reps, lastre opcional) · 'tiempo' (segundos)
// c: 1 = ejercicio compuesto (va primero al generar rutinas)
export const EXERCISES = [
  // Pecho
  { id: 'press_banca', n: 'Press de banca con barra', g: 'pecho', eq: 'barra', a: 'bench', t: 'peso', c: 1, tip: 'Escápulas juntas y apoyadas, pies firmes. Bajá la barra a la línea del pecho y empujá sin rebotar.' },
  { id: 'press_banca_mancuernas', n: 'Press de banca con mancuernas', g: 'pecho', eq: 'mancuernas', a: 'benchdb', t: 'peso', c: 1, tip: 'Bajá controlado hasta sentir el estiramiento y subí juntando un poco las mancuernas.' },
  { id: 'press_inclinado', n: 'Press inclinado con barra', g: 'pecho', eq: 'barra', a: 'incline', t: 'peso', c: 1, tip: 'Banco a 30–45°. Llevá la barra a la parte alta del pecho, codos a unos 60° del torso.' },
  { id: 'press_inclinado_mancuernas', n: 'Press inclinado con mancuernas', g: 'pecho', eq: 'mancuernas', a: 'inclinedb', t: 'peso', c: 1, tip: 'Muñecas firmes sobre los codos; subí sin chocar las mancuernas.' },
  { id: 'aperturas', n: 'Aperturas con mancuernas', g: 'pecho', eq: 'mancuernas', a: 'benchfly', t: 'peso', tip: 'Codos apenas flexionados, abrí en arco y cerrá como si abrazaras un árbol.' },
  { id: 'cruce_poleas', n: 'Cruce de poleas', g: 'pecho', eq: 'polea', a: 'fly', t: 'peso', tip: 'Un paso adelante, torso levemente inclinado. Juntá las manos delante del pecho y apretá un segundo.' },
  { id: 'pec_deck', n: 'Pec deck (máquina)', g: 'pecho', eq: 'maquina', a: 'fly', t: 'peso', tip: 'Espalda pegada al respaldo, cerrá con el pecho, no con los hombros.' },
  { id: 'press_pecho_maquina', n: 'Press de pecho en máquina', g: 'pecho', eq: 'maquina', a: 'seatpush', t: 'peso', c: 1, tip: 'Agarres a la altura del pecho. Empujá sin despegar la espalda del respaldo.' },
  { id: 'flexiones', n: 'Flexiones de brazos', g: 'pecho', eq: 'corporal', a: 'pushup', t: 'corporal', c: 1, tip: 'Cuerpo recto como una tabla, manos debajo de los hombros. Pecho cerca del piso.' },
  { id: 'fondos', n: 'Fondos en paralelas', g: 'pecho', eq: 'corporal', a: 'dips', t: 'corporal', c: 1, tip: 'Inclinate un poco adelante para pecho; bajá hasta 90° de codo sin forzar el hombro.' },
  // Espalda
  { id: 'dominadas', n: 'Dominadas', g: 'espalda', eq: 'corporal', a: 'pullup', t: 'corporal', c: 1, tip: 'Desde brazos estirados, tirá con la espalda hasta pasar el mentón por la barra. Sin balanceo.' },
  { id: 'jalon_pecho', n: 'Jalón al pecho', g: 'espalda', eq: 'polea', a: 'pulldown', t: 'peso', c: 1, tip: 'Pecho arriba, llevá la barra a la clavícula bajando los codos. Subí lento.' },
  { id: 'remo_barra', n: 'Remo con barra', g: 'espalda', eq: 'barra', a: 'row', t: 'peso', c: 1, tip: 'Torso a ~45°, espalda neutra. Llevá la barra al ombligo apretando las escápulas.' },
  { id: 'remo_mancuerna', n: 'Remo con mancuerna a una mano', g: 'espalda', eq: 'mancuernas', a: 'rowdb', t: 'peso', c: 1, tip: 'Apoyá mano y rodilla en el banco. Llevá el codo hacia la cadera.' },
  { id: 'remo_polea', n: 'Remo sentado en polea', g: 'espalda', eq: 'polea', a: 'seatrow', t: 'peso', c: 1, tip: 'Torso quieto, tirá hacia el abdomen y apretá la espalda un segundo.' },
  { id: 'peso_muerto', n: 'Peso muerto', g: 'espalda', eq: 'barra', a: 'deadlift', t: 'peso', c: 1, tip: 'Barra pegada a las piernas, espalda neutra. Empujá el piso y extendé cadera y rodillas a la vez.' },
  // Hombros
  { id: 'press_militar', n: 'Press militar con barra', g: 'hombros', eq: 'barra', a: 'ohp', t: 'peso', c: 1, tip: 'Glúteos y abdomen firmes. Empujá la barra en línea recta por encima de la cabeza.' },
  { id: 'press_hombros_mancuernas', n: 'Press de hombros con mancuernas', g: 'hombros', eq: 'mancuernas', a: 'ohpdb', t: 'peso', c: 1, tip: 'Sentado o de pie, subí sin arquear la zona lumbar.' },
  { id: 'elevaciones_laterales', n: 'Elevaciones laterales', g: 'hombros', eq: 'mancuernas', a: 'lateral', t: 'peso', tip: 'Subí hasta la altura de los hombros con codos apenas flexionados. Poco peso, mucho control.' },
  { id: 'elevaciones_frontales', n: 'Elevaciones frontales', g: 'hombros', eq: 'mancuernas', a: 'frontraise', t: 'peso', tip: 'Brazo casi recto hasta la altura de los ojos, sin impulso.' },
  { id: 'pajaros', n: 'Pájaros (deltoides posterior)', g: 'hombros', eq: 'mancuernas', a: 'rearfly', t: 'peso', tip: 'Torso inclinado, abrí los brazos hacia los costados apretando la parte de atrás del hombro.' },
  { id: 'face_pull', n: 'Face pull', g: 'hombros', eq: 'polea', a: 'facepull', t: 'peso', tip: 'Polea a la altura de la cara. Tirá separando las manos y codos altos.' },
  { id: 'encogimientos', n: 'Encogimientos de trapecio', g: 'hombros', eq: 'mancuernas', a: 'shrug', t: 'peso', tip: 'Subí los hombros hacia las orejas, pausa arriba y bajá lento.' },
  // Bíceps
  { id: 'curl_barra', n: 'Curl con barra', g: 'biceps', eq: 'barra', a: 'curlbar', t: 'peso', c: 1, tip: 'Codos pegados al cuerpo, sin balancear el torso.' },
  { id: 'curl_mancuernas', n: 'Curl con mancuernas', g: 'biceps', eq: 'mancuernas', a: 'curl', t: 'peso', tip: 'Girá la palma hacia arriba al subir. Bajá en 2–3 segundos.' },
  { id: 'curl_martillo', n: 'Curl martillo', g: 'biceps', eq: 'mancuernas', a: 'curl', t: 'peso', tip: 'Palmas enfrentadas todo el recorrido. Trabaja también el antebrazo.' },
  { id: 'curl_polea', n: 'Curl en polea', g: 'biceps', eq: 'polea', a: 'curlcable', t: 'peso', tip: 'La polea mantiene la tensión: no sueltes abajo.' },
  { id: 'curl_concentrado', n: 'Curl concentrado', g: 'biceps', eq: 'mancuernas', a: 'curl', t: 'peso', tip: 'Codo apoyado en el muslo, subí apretando arriba.' },
  // Tríceps
  { id: 'extension_polea', n: 'Extensión de tríceps en polea', g: 'triceps', eq: 'polea', a: 'pushdown', t: 'peso', tip: 'Codos fijos a los costados, extendé completo y volvé hasta 90°.' },
  { id: 'press_frances', n: 'Press francés', g: 'triceps', eq: 'barra', a: 'skull', t: 'peso', c: 1, tip: 'Acostado, bajá la barra hacia la frente moviendo solo los antebrazos.' },
  { id: 'extension_sobre_cabeza', n: 'Extensión por encima de la cabeza', g: 'triceps', eq: 'mancuernas', a: 'ohext', t: 'peso', tip: 'Codos apuntando al techo, bajá la mancuerna detrás de la cabeza.' },
  { id: 'patada_triceps', n: 'Patada de tríceps', g: 'triceps', eq: 'mancuernas', a: 'tkick', t: 'peso', tip: 'Brazo pegado al torso, extendé el codo hacia atrás y apretá.' },
  { id: 'fondos_banco', n: 'Fondos en banco', g: 'triceps', eq: 'corporal', a: 'dips', t: 'corporal', tip: 'Manos en el borde del banco, bajá doblando codos hacia atrás.' },
  // Piernas
  { id: 'sentadilla', n: 'Sentadilla con barra', g: 'piernas', eq: 'barra', a: 'squat', t: 'peso', c: 1, tip: 'Pies al ancho de hombros, rodillas en dirección a los pies. Bajá al menos a paralelo, pecho arriba.' },
  { id: 'sentadilla_goblet', n: 'Sentadilla goblet', g: 'piernas', eq: 'mancuernas', a: 'goblet', t: 'peso', c: 1, tip: 'Mancuerna pegada al pecho, codos entre las rodillas al bajar.' },
  { id: 'sentadilla_libre', n: 'Sentadilla sin peso', g: 'piernas', eq: 'corporal', a: 'airsquat', t: 'corporal', c: 1, tip: 'Brazos adelante para equilibrar, talones apoyados.' },
  { id: 'prensa', n: 'Prensa de piernas', g: 'piernas', eq: 'maquina', a: 'legpress', t: 'peso', c: 1, tip: 'Zona lumbar pegada al respaldo. No bloquees las rodillas arriba.' },
  { id: 'zancadas', n: 'Estocadas / zancadas', g: 'piernas', eq: 'mancuernas', a: 'lunge', t: 'peso', c: 1, tip: 'Paso largo, rodilla de atrás casi toca el piso. Torso erguido.' },
  { id: 'sentadilla_bulgara', n: 'Sentadilla búlgara', g: 'piernas', eq: 'mancuernas', a: 'bulgarian', t: 'peso', c: 1, tip: 'Pie trasero sobre el banco. Bajá vertical, el peso en la pierna de adelante.' },
  { id: 'extension_cuadriceps', n: 'Extensión de cuádriceps', g: 'piernas', eq: 'maquina', a: 'legext', t: 'peso', tip: 'Extendé completo, pausa arriba y bajá controlado.' },
  { id: 'curl_femoral', n: 'Curl femoral acostado', g: 'piernas', eq: 'maquina', a: 'legcurl', t: 'peso', tip: 'Cadera pegada al banco, llevá los talones hacia los glúteos.' },
  { id: 'peso_muerto_rumano', n: 'Peso muerto rumano', g: 'piernas', eq: 'barra', a: 'rdl', t: 'peso', c: 1, tip: 'Rodillas apenas flexionadas, llevá la cadera atrás hasta sentir el isquio.' },
  { id: 'elevacion_talones', n: 'Elevación de talones (gemelos)', g: 'piernas', eq: 'maquina', a: 'calf', t: 'peso', tip: 'Recorrido completo: estirá abajo y subí en puntas con pausa.' },
  // Glúteos
  { id: 'hip_thrust', n: 'Hip thrust con barra', g: 'gluteos', eq: 'barra', a: 'hipthrust', t: 'peso', c: 1, tip: 'Escápulas en el banco, mentón al pecho. Subí la cadera y apretá glúteos arriba.' },
  { id: 'puente_gluteo', n: 'Puente de glúteos', g: 'gluteos', eq: 'corporal', a: 'bridge', t: 'corporal', tip: 'Talones cerca de la cadera, subí y sostené un segundo arriba.' },
  { id: 'patada_gluteo', n: 'Patada de glúteo en cuadrupedia', g: 'gluteos', eq: 'corporal', a: 'kickback', t: 'corporal', tip: 'Espalda quieta, empujá el talón hacia el techo.' },
  // Core
  { id: 'plancha', n: 'Plancha', g: 'core', eq: 'corporal', a: 'plank', t: 'tiempo', tip: 'Antebrazos bajo los hombros, abdomen y glúteos apretados. Respirá.' },
  { id: 'crunch', n: 'Crunch abdominal', g: 'core', eq: 'corporal', a: 'crunch', t: 'corporal', tip: 'Despegá los omóplatos del piso sin tirar del cuello.' },
  { id: 'elevacion_piernas', n: 'Elevación de piernas', g: 'core', eq: 'corporal', a: 'legraise', t: 'corporal', tip: 'Zona lumbar apoyada; subí las piernas y bajá sin tocar el piso.' },
  { id: 'mountain_climbers', n: 'Mountain climbers', g: 'core', eq: 'corporal', a: 'climber', t: 'tiempo', tip: 'Posición de flexión, llevá rodillas al pecho alternando rápido.' },
  // Cardio
  { id: 'saltos_tijera', n: 'Saltos de tijera', g: 'cardio', eq: 'corporal', a: 'jack', t: 'tiempo', tip: 'Ritmo constante, aterrizá suave en la punta de los pies.' },
  { id: 'cinta', n: 'Cinta / correr', g: 'cardio', eq: 'maquina', a: 'run', t: 'tiempo', tip: 'Ritmo en el que puedas hablar con frases cortas.' },
  { id: 'bici', n: 'Bicicleta fija', g: 'cardio', eq: 'maquina', a: 'bike', t: 'tiempo', tip: 'Asiento a la altura de la cadera, rodilla apenas flexionada abajo.' },
];

// Objetivos: definen series, repeticiones y descanso por defecto
export const GOALS = {
  volumen: { n: 'Volumen', d: 'Hipertrofia: ganar masa muscular', sets: 4, reps: '8-12', rest: 90, secs: 45, emoji: '💪' },
  definicion: { n: 'Definición', d: 'Más repeticiones, menos descanso', sets: 3, reps: '12-15', rest: 45, secs: 40, emoji: '🔥' },
  fuerza: { n: 'Fuerza', d: 'Cargas altas, pocas repeticiones', sets: 5, reps: '3-5', rest: 180, secs: 30, emoji: '🏋️' },
  salud: { n: 'Salud general', d: 'Equilibrado para empezar o mantener', sets: 3, reps: '10-12', rest: 75, secs: 30, emoji: '🌱' },
};
// En fuerza, los ejercicios de aislamiento van a 3×6-8
export const ACCESSORY = { fuerza: { sets: 3, reps: '6-8', rest: 120 } };

// Rutinas recomendadas (el objetivo se elige al usarlas)
export const RECOMMENDED = [
  { id: 'r_pecho', n: 'Pecho', g: ['pecho'], ex: ['press_banca', 'press_inclinado_mancuernas', 'aperturas', 'cruce_poleas', 'fondos'] },
  { id: 'r_espalda', n: 'Espalda', g: ['espalda'], ex: ['jalon_pecho', 'remo_barra', 'remo_mancuerna', 'remo_polea', 'face_pull'] },
  { id: 'r_hombros', n: 'Hombros', g: ['hombros'], ex: ['press_militar', 'elevaciones_laterales', 'elevaciones_frontales', 'pajaros', 'encogimientos'] },
  { id: 'r_brazos', n: 'Brazos', g: ['biceps', 'triceps'], ex: ['curl_barra', 'press_frances', 'curl_martillo', 'extension_polea', 'curl_concentrado', 'extension_sobre_cabeza'] },
  { id: 'r_piernas', n: 'Piernas', g: ['piernas'], ex: ['sentadilla', 'prensa', 'peso_muerto_rumano', 'extension_cuadriceps', 'curl_femoral', 'elevacion_talones'] },
  { id: 'r_gluteos', n: 'Glúteos', g: ['gluteos', 'piernas'], ex: ['hip_thrust', 'sentadilla_bulgara', 'peso_muerto_rumano', 'patada_gluteo', 'puente_gluteo'] },
  { id: 'r_core', n: 'Core / abdomen', g: ['core'], ex: ['plancha', 'crunch', 'elevacion_piernas', 'mountain_climbers'] },
  { id: 'r_full', n: 'Cuerpo completo', g: ['piernas', 'pecho', 'espalda', 'hombros', 'core'], ex: ['sentadilla', 'press_banca', 'remo_barra', 'press_militar', 'peso_muerto_rumano', 'plancha'] },
  { id: 'r_empuje', n: 'Empuje (Push)', g: ['pecho', 'hombros', 'triceps'], ex: ['press_banca', 'press_militar', 'press_inclinado_mancuernas', 'elevaciones_laterales', 'extension_polea', 'fondos'] },
  { id: 'r_tiron', n: 'Tirón (Pull)', g: ['espalda', 'biceps'], ex: ['dominadas', 'remo_barra', 'remo_polea', 'face_pull', 'curl_barra', 'curl_martillo'] },
  { id: 'r_torso', n: 'Torso (Upper)', g: ['pecho', 'espalda', 'hombros', 'biceps', 'triceps'], ex: ['press_banca', 'remo_barra', 'press_hombros_mancuernas', 'jalon_pecho', 'curl_mancuernas', 'extension_polea'] },
  { id: 'r_casa', n: 'En casa sin equipo', g: ['pecho', 'piernas', 'gluteos', 'core'], ex: ['flexiones', 'sentadilla_libre', 'zancadas', 'puente_gluteo', 'plancha', 'mountain_climbers'] },
  { id: 'r_quema', n: 'Quema / HIIT', g: ['cardio', 'core'], ex: ['saltos_tijera', 'mountain_climbers', 'sentadilla_libre', 'flexiones', 'plancha', 'cinta'] },
];

// Planes semanales sugeridos
export const PLANS = [
  { n: 'Principiante · 3 días', d: 'Cuerpo completo lunes, miércoles y viernes', r: ['r_full', 'r_full', 'r_full'] },
  { n: 'Torso / Pierna · 4 días', d: 'Alternás torso y piernas', r: ['r_torso', 'r_piernas', 'r_torso', 'r_piernas'] },
  { n: 'Push / Pull / Legs · 3 o 6 días', d: 'El clásico: empuje, tirón y piernas', r: ['r_empuje', 'r_tiron', 'r_piernas'] },
  { n: 'Por grupo · 5 días', d: 'Pecho, espalda, piernas, hombros, brazos', r: ['r_pecho', 'r_espalda', 'r_piernas', 'r_hombros', 'r_brazos'] },
];

// Frases para cada vez que abrís la app
export const QUOTES = [
  'El mejor entrenamiento es el que hacés hoy.',
  'No hace falta ganas, hace falta empezar. Las ganas llegan en la segunda serie.',
  'Constancia le gana a intensidad. Siempre.',
  'Cada repetición es un voto por la persona que querés ser.',
  'Un mal entrenamiento vale más que ninguno.',
  'Tu único rival es quien eras la semana pasada.',
  'Que cada día de entrenamiento sume algo.',
  'Lo difícil de hoy es tu calentamiento de mañana.',
  'El progreso se mide en meses, no en espejos.',
  'Si te cansa, te cambia.',
  'Aparecé. Lo demás se va acomodando.',
  'La disciplina es acordarte de lo que querés.',
  'Más fuerte que ayer, más paciente que nunca.',
  'Hoy no se negocia: se entrena.',
  'Tu cuerpo escucha todo lo que tu cabeza le dice. Hablale bien.',
  'Pequeñas mejoras, todos los días. Eso es todo el secreto.',
  'Sudor hoy, orgullo mañana.',
  'No se trata de ser el mejor, sino de ser mejor que antes.',
  'Lo que le ponés al gimnasio, el gimnasio te lo devuelve.',
  'Descansá si hace falta, pero no abandones.',
  'Empezá donde estás, con lo que tenés.',
  'La racha no se cuida sola. Vamos.',
  'Dentro de un año vas a agradecer haber empezado hoy.',
  'Las excusas no levantan peso.',
  'Cada serie terminada es una promesa cumplida.',
  'Entrená con la cabeza, insistí con el corazón.',
  'Tu ritmo es tu ritmo. Lo importante es no frenar.',
  'Hoy hacé lo que tu yo del futuro te va a agradecer.',
  'La fuerza también es volver cuando no tenés ganas.',
  'Respirá, enfocá, empujá.',
  'Un día más, una repetición más.',
  'Ganarle a la pereza ya es la primera victoria del día.',
  'Lo que no se mide no mejora. Anotá todo.',
  'Hoy construís la base de tu mejor versión.',
  'El cansancio pasa, el logro queda.',
  'Postura primero, peso después.',
  'Fuerte por dentro, fuerte por fuera.',
  'Nadie se arrepiente de haber entrenado.',
  'Tu próxima marca personal está a una sesión de distancia.',
  'Disfrutá el proceso: es donde pasa todo.',
];

// Niveles
export const TITLES = [[1, 'Novato'], [3, 'Aprendiz'], [5, 'Constante'], [8, 'Dedicado'], [12, 'Guerrero'], [16, 'Atleta'], [20, 'Bestia'], [25, 'Titán'], [30, 'Leyenda'], [40, 'Inmortal']];
export const xpForLevel = (L) => Math.round(120 * Math.pow(Math.max(0, L - 1), 1.6));

// Colores que se desbloquean subiendo de nivel
export const ACCENTS = [
  { id: 'naranja', n: 'Brasa', c: '#e4572e', c2: '#ff7a45', lvl: 1 },
  { id: 'lima', n: 'Lima', c: '#7cc242', c2: '#9be35f', lvl: 3 },
  { id: 'azul', n: 'Eléctrico', c: '#2f7cf6', c2: '#5c9dff', lvl: 5 },
  { id: 'violeta', n: 'Violeta', c: '#8b5cf6', c2: '#a98bff', lvl: 8 },
  { id: 'rosa', n: 'Fucsia', c: '#e83e8c', c2: '#ff6aab', lvl: 12 },
  { id: 'oro', n: 'Oro', c: '#d4a017', c2: '#f2c94c', lvl: 20 },
];

// Logros: cada uno suma 50 XP
export const ACHIEVEMENTS = [
  { id: 'primer', e: '🎉', n: 'Primer paso', d: 'Terminaste tu primer entrenamiento' },
  { id: 'e10', e: '💪', n: 'En marcha', d: '10 entrenamientos' },
  { id: 'e25', e: '🥉', n: 'Hábito formado', d: '25 entrenamientos' },
  { id: 'e50', e: '🥈', n: 'Medio centenar', d: '50 entrenamientos' },
  { id: 'e100', e: '🏆', n: 'Club de los 100', d: '100 entrenamientos' },
  { id: 'semana', e: '📅', n: 'Semana cumplida', d: 'Llegaste a tu objetivo semanal' },
  { id: 'racha4', e: '🔥', n: 'Un mes en llamas', d: '4 semanas seguidas cumpliendo el objetivo' },
  { id: 'racha12', e: '⚡', n: 'Imparable', d: '12 semanas seguidas' },
  { id: 'racha26', e: '🌋', n: 'Medio año', d: '26 semanas seguidas' },
  { id: 'pr1', e: '🥇', n: 'Récord personal', d: 'Superaste tu mejor marca en un ejercicio' },
  { id: 'pr10', e: '🎖️', n: 'Rompe récords', d: '10 récords personales' },
  { id: 'vol10', e: '🏗️', n: '10 toneladas', d: 'Moviste 10.000 kg en total' },
  { id: 'vol100', e: '🚛', n: '100 toneladas', d: 'Moviste 100.000 kg en total' },
  { id: 'completo', e: '✅', n: 'Sin dejar nada', d: 'Completaste todas las series de una rutina' },
  { id: 'madrugador', e: '🌅', n: 'Madrugador', d: 'Entrenaste antes de las 8' },
  { id: 'nocturno', e: '🌙', n: 'Búho', d: 'Entrenaste después de las 22' },
  { id: 'variado', e: '🧩', n: 'Completo', d: 'Entrenaste 6 grupos musculares distintos' },
  { id: 'diario', e: '📝', n: 'Bitácora', d: 'Dejaste 10 comentarios sobre tus ejercicios' },
  { id: 'largo', e: '⏱️', n: 'Maratón', d: 'Un entrenamiento de más de 75 minutos' },
  { id: 'lector', e: '📖', n: 'Tiempo con Dios', d: 'Guardaste tu primera reflexión' },
  { id: 'lector10', e: '📜', n: 'Palabra en el descanso', d: '10 reflexiones guardadas' },
  { id: 'lector30', e: '🕊️', n: 'Raíces profundas', d: '30 reflexiones guardadas' },
  { id: 'creador', e: '🛠️', n: 'Arquitecto', d: 'Creaste tu propia rutina' },
  { id: 'nivel5', e: '⭐', n: 'Nivel 5', d: 'Llegaste al nivel 5' },
  { id: 'nivel10', e: '🌟', n: 'Nivel 10', d: 'Llegaste al nivel 10' },
  { id: 'nivel20', e: '👑', n: 'Nivel 20', d: 'Llegaste al nivel 20' },
];

// Versiones para abrir en YouVersion (número de versión en bible.com)
export const BIBLE_VERSIONS = { RVC: 146, NBLA: 103, NVI: 128, RVR1960: 149, NTV: 127 };
export const REFLECT_QS = [
  '¿Cuál es el punto principal de este pasaje?',
  '¿Qué versículo o frase te habló más?',
  '¿Cómo se relaciona con lo que Dios te viene hablando en estos días?',
  '¿Qué vas a aplicar hoy o por qué vas a orar?',
];
