import type { AgreementCategory, CalmCategory, MoodType, PartnerAckType } from './types';

export const APP_IMAGES = {
  heroTea: '/src/assets/images/hero_morning_tea_1798619418036.jpg',
  calmWater: '/src/assets/images/calm_pause_water_1798619418253.jpg',
  gratitudeNotes: '/src/assets/images/gratitude_linen_notes_1798619417957.jpg',
} as const;

export interface DailyReminder {
  theme: string;
  text: string;
  tip: string;
}

export const DAILY_REMINDERS: DailyReminder[] = [
  {
    theme: 'Paciencia',
    text: 'El enojo busca ganar la discusión; la paciencia busca cuidar la relación.',
    tip: 'Antes de responder algo hiriente, cuenta cinco segundos y baja el tono de voz.',
  },
  {
    theme: 'Escucha',
    text: 'No siempre hace falta tener la razón para estar en paz juntos.',
    tip: 'Intenta repetir con tus palabras lo que entendiste de tu pareja antes de defenderte.',
  },
  {
    theme: 'Equipo',
    text: 'Cuando surge un problema, no somos tú contra mí: somos los dos frente al problema.',
    tip: 'Cambia "¿por qué hiciste esto?" por "¿cómo lo resolvemos mejor juntos?".',
  },
  {
    theme: 'Calma',
    text: 'Una palabra dicha en caliente tarda minutos en salir y días en sanar.',
    tip: 'Si sientes el corazón acelerado, pide una pausa de 20 minutos con cariño.',
  },
  {
    theme: 'Empatía',
    text: 'Detrás de un tono duro casi siempre hay cansancio, miedo o ganas de sentirse comprendido.',
    tip: 'Pregunta "¿cómo estuvo tu día de verdad?" antes de hablar de pendientes.',
  },
  {
    theme: 'Ternura',
    text: 'El cariño cotidiano evita que los desacuerdos pequeños se vuelvan muros grandes.',
    tip: 'Un abrazo de veinte segundos ayuda al cuerpo a soltar tensión real.',
  },
  {
    theme: 'Respeto',
    text: 'Puedes expresar un desacuerdo firme sin alzar la voz ni minimizar lo que el otro siente.',
    tip: 'Evita las palabras absolutas como "siempre" o "nunca". Habla de hoy.',
  },
  {
    theme: 'Pausa',
    text: 'Tomar un respiro no es huir de la plática; es volver siendo la mejor versión de ti.',
    tip: 'Avisa a qué hora regresas para que tu pareja no sienta abandono.',
  },
  {
    theme: 'Humildad',
    text: 'Pedir perdón a tiempo no te hace débil; protege la confianza que tanto cuesta construir.',
    tip: 'Una disculpa sincera no lleva la palabra "pero".',
  },
  {
    theme: 'Gratitud',
    text: 'Aquello en lo que te enfocas crece: notar lo bueno hoy baja la irritación mañana.',
    tip: 'Agradece hoy un detalle simple que normalmente pasas por alto.',
  },
  {
    theme: 'Expectativas',
    text: 'La pareja no puede leer la mente: decir lo que necesitas con claridad evita muchas peleas.',
    tip: 'Completa esta frase: "Hoy me ayudaría mucho si...".',
  },
  {
    theme: 'Tiempo',
    text: 'No todas las diferencias se tienen que resolver de madrugada ni con hambre o sueño.',
    tip: 'Acuerden posponer temas pesados cuando ambos hayan descansado.',
  },
  {
    theme: 'Cuidado',
    text: 'La paciencia no es aguantar en silencio; es elegir cómo hablar mientras se enfría el impulso.',
    tip: 'Si hoy estás sensible, dilo al principio en lugar de esperar a estallar.',
  },
  {
    theme: 'Reparación',
    text: 'Las parejas que pelean menos no son perfectas: saben reparar rápido cuando se equivocan.',
    tip: 'Usa una frase suave para reiniciar: "Empecemos de nuevo, te quiero escuchar".',
  },
];

export const MOOD_OPTIONS: {
  value: MoodType;
  label: string;
  hint: string;
  toneClass: string;
}[] = [
  {
    value: 'tranquilo',
    label: 'Tranquilo',
    hint: 'En paz y disponible para conversar',
    toneClass: 'bg-[#E8EFEA] text-[#355245] border-[#C9D8CE]',
  },
  {
    value: 'feliz',
    label: 'Feliz',
    hint: 'Con buen ánimo y ganas de compartir',
    toneClass: 'bg-[#F2EFE4] text-[#5B522D] border-[#DFD8BE]',
  },
  {
    value: 'cansado',
    label: 'Cansado',
    hint: 'Baja batería, mejor pláticas suaves',
    toneClass: 'bg-[#EAECEB] text-[#45504B] border-[#CED4D1]',
  },
  {
    value: 'estresado',
    label: 'Estresado',
    hint: 'Mucha carga mental hoy, ir con calma',
    toneClass: 'bg-[#F6EFE2] text-[#7A5A2B] border-[#E4D5B8]',
  },
  {
    value: 'sensible',
    label: 'Sensible',
    hint: 'Necesito un poco más de cuidado y tacto',
    toneClass: 'bg-[#EFEAF0] text-[#59465D] border-[#D9CEDC]',
  },
  {
    value: 'molesto',
    label: 'Molesto',
    hint: 'Prefiero respirar antes de hablar fuerte',
    toneClass: 'bg-[#F5ECEA] text-[#844F48] border-[#E2CBC7]',
  },
];

export function getMoodMeta(mood: MoodType) {
  return MOOD_OPTIONS.find((item) => item.value === mood) ?? MOOD_OPTIONS[0];
}

export const NEED_SUGGESTIONS: string[] = [
  'Que me escuches sin juzgar',
  'Un abrazo tranquilo en silencio',
  '30 minutos de espacio para despejarme',
  'Hablar de un tema pendiente con calma',
  'Reírnos un rato y desconectar',
  'Ayuda práctica con las tareas de hoy',
];

export const PARTNER_ACKS: { value: Exclude<PartnerAckType, ''>; label: string }[] = [
  { value: 'te_escucho', label: 'Te escucho' },
  { value: 'abrazos', label: 'Te mando un abrazo' },
  { value: 'gracias', label: 'Gracias por contármelo' },
  { value: 'aqui_estoy', label: 'Estoy aquí contigo' },
];

export function getAckLabel(ack: PartnerAckType): string {
  return PARTNER_ACKS.find((item) => item.value === ack)?.label ?? '';
}

export const CALM_CATEGORIES: { value: CalmCategory; label: string; description: string }[] = [
  { value: 'paciencia', label: 'Paciencia', description: 'Recordar bajar el ritmo y respirar' },
  { value: 'calma', label: 'Calma', description: 'Bajar tensión antes de responder' },
  { value: 'gratitud', label: 'Gratitud', description: 'Reconocer algo bueno del día' },
  { value: 'disculpa', label: 'Disculpa', description: 'Reparar con humildad y cuidado' },
  { value: 'carino', label: 'Cariño', description: 'Un detalle breve para acercarnos' },
];

export const CALM_TEMPLATES: Record<CalmCategory, string[]> = {
  paciencia: [
    'Te quiero mucho. Si hoy nos desesperamos, recordemos que estamos del mismo lado.',
    'Gracias por tenerme paciencia cuando ando cansado. Yo también quiero cuidarte hoy.',
    'No dejemos que un mal rato arruine lo bonito que estamos construyendo.',
  ],
  calma: [
    'Me importas más que ganar cualquier discusión. Hablemos despacio cuando estemos tranquilos.',
    'Respiramos hondo un momento y lo resolvemos con calma, sin lastimarnos.',
    'Si hoy hubo tensión, prefiero bajar el ritmo antes que decir algo de lo que me arrepienta.',
  ],
  gratitud: [
    'Gracias por estar en mi vida y por el esfuerzo que haces todos los días.',
    'Hoy agradecí muchísimo tenerte cerca. No siempre lo digo, pero lo valoro.',
    'Me hace sentir muy bien saber que podemos contar el uno con el otro.',
  ],
  disculpa: [
    'Lo siento por mi tono de hace rato. No quiero hablarte así; te quiero escuchar mejor.',
    'Me equivoqué y te pido perdón sin excusas. Me importa cómo te sentiste.',
    'Perdón si hoy no tuve la paciencia que mereces. Quiero hacerlo diferente.',
  ],
  carino: [
    'Solo pasaba a recordarte que te quiero y que estoy orgulloso de lo que compartimos.',
    'Cuando te vea hoy quiero darte un abrazo largo sin prisa.',
    'Aunque el día esté pesado, me alegra terminar la jornada contigo.',
  ],
};

export interface PhraseTranslation {
  heated: string;
  whyHurts: string;
  calm: string;
  category: string;
}

export const PHRASE_TRANSLATIONS: PhraseTranslation[] = [
  {
    heated: 'Tú siempre te olvidas de lo que te pido.',
    whyHurts: 'Las palabras "siempre" o "nunca" ponen a la otra persona a la defensiva al instante.',
    calm: 'Cuando se queda pendiente lo que acordamos, me siento un poco saturado. ¿Podemos anotarlo juntos para que no se nos pase?',
    category: 'Pendientes',
  },
  {
    heated: 'Nunca me escuchas cuando te hablo.',
    whyHurts: 'Suena como un juicio total y borra las veces en que sí estuvo presente.',
    calm: 'En este momento necesito sentir que me pones atención. ¿Me das diez minutos sin el teléfono para contarte?',
    category: 'Escucha',
  },
  {
    heated: 'Deja de exagerar, no es para tanto.',
    whyHurts: 'Minimizar lo que alguien siente suele aumentar la frustración y la pelea.',
    calm: 'Entiendo que para ti esto fue muy pesado, aunque yo lo viví distinto. Cuéntame qué fue lo que más te dolió.',
    category: 'Emociones',
  },
  {
    heated: 'Hazlo tú si tanto sabes.',
    whyHurts: 'El sarcasmo cierra la conversación y deja sensación de abandono.',
    calm: 'Me siento un poco criticado ahorita. Prefiero que me digas con calma cómo te gustaría que lo hiciéramos.',
    category: 'Tono',
  },
  {
    heated: 'Ya ni me importa, déjalo así.',
    whyHurts: 'Dejar el problema abierto con frialdad acumula resentimiento para después.',
    calm: 'Ahorita estoy muy molesto para hablar bien. Necesito 20 minutos para calmarme y después retomamos esto.',
    category: 'Pausa',
  },
  {
    heated: 'Todo lo que hago está mal para ti.',
    whyHurts: 'Convierte una corrección puntual en un ataque personal.',
    calm: 'Me dolió ese comentario porque de verdad me estoy esforzando. ¿Podemos enfocarnos solo en lo que toca ajustar hoy?',
    category: 'Reconocimiento',
  },
  {
    heated: 'No me entiendes nada.',
    whyHurts: 'Genera impotencia y distancia sin decir qué ayudaría.',
    calm: 'Siento que no me estoy explicando bien y quiero que me entiendas. ¿Te lo intento contar de otra manera?',
    category: 'Comunicación',
  },
  {
    heated: 'Si te importa, ya deberías saberlo.',
    whyHurts: 'Nadie puede leer la mente; suponerlo casi siempre termina en decepción.',
    calm: 'Me cuesta un poco pedirlo, pero hoy me haría sentir muy querido si pudieras...',
    category: 'Necesidades',
  },
];

export const AGREEMENT_CATEGORIES: { value: AgreementCategory; label: string }[] = [
  { value: 'discusion', label: 'Discusiones' },
  { value: 'comunicacion', label: 'Comunicación' },
  { value: 'tiempos', label: 'Tiempos' },
  { value: 'cuidado', label: 'Cuidado' },
];

export const STARTER_AGREEMENTS: {
  title: string;
  detail: string;
  category: AgreementCategory;
}[] = [
  {
    title: 'Usar la pausa de 20 minutos cuando suba el tono',
    detail: 'Cualquiera puede pedir una pausa respetuosa sin que el otro lo tome como rechazo. Siempre volvemos a hablar cuando bajen las revoluciones.',
    category: 'discusion',
  },
  {
    title: 'Evitar "siempre" y "nunca" al reclamar',
    detail: 'Hablar de la situación concreta de hoy y de cómo nos hizo sentir, sin sacar listas de errores pasados.',
    category: 'comunicacion',
  },
  {
    title: 'No discutir temas pesados de madrugada',
    detail: 'Si ya estamos muy cansados o con hambre, posponemos la conversación importante para el día siguiente con la mente despejada.',
    category: 'tiempos',
  },
  {
    title: 'Check-in breve en el diario antes de dormir',
    detail: 'Anotar cómo estuvo nuestro ánimo y una cosa pequeña que agradecemos del otro para cerrar el día en calma.',
    category: 'cuidado',
  },
];

export const FIGHT_REDUCTION_IDEAS: { title: string; detail: string }[] = [
  {
    title: 'Regla de los primeros 3 minutos',
    detail: 'Como empieza una conversación casi siempre define cómo termina. Si arrancas suave, es mucho más probable que tu pareja escuche.',
  },
  {
    title: 'Señal de "estoy en rojo"',
    detail: 'Usen el diario diario para avisar cuando su nivel de energía o paciencia esté en 1 o 2, así ambos saben ir más despacio ese día.',
  },
  {
    title: 'Reunión semanal de 15 minutos',
    detail: 'Un día tranquilo a la semana revisen sus acuerdos: qué funcionó bien, qué les costó y qué pequeño ajuste les daría más paz.',
  },
  {
    title: 'Cinco gestos buenos por cada roce',
    detail: 'Enviar notas cortas de gratitud y cariño cuando todo está bien amortigua muchísimo los días difíciles.',
  },
];
