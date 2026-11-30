export type SaxKeyId =
  | 'oct'
  | 'lh1'
  | 'lh2'
  | 'lh3'
  | 'bis'
  | 'palmD'
  | 'palmEb'
  | 'palmF'
  | 'frontF'
  | 'gSharp'
  | 'pinkyCSharp'
  | 'pinkyB'
  | 'pinkyBb'
  | 'rh1'
  | 'rh2'
  | 'rh3'
  | 'sideBb'
  | 'sideC'
  | 'sideFSharp'
  | 'highE'
  | 'lowEb'
  | 'lowC';

export interface SaxFingering {
  midi: number;
  writtenLabel: string;
  keys: SaxKeyId[];
  summary: string;
  alternate?: {
    keys: SaxKeyId[];
    label: string;
  };
  registerTip?: string;
}

export const SAX_KEY_LABELS: Record<SaxKeyId, string> = {
  oct: 'Llave de octava (Pulgar izq.)',
  lh1: 'Mano izq. 1 (Índice — Si)',
  lh2: 'Mano izq. 2 (Medio — La)',
  lh3: 'Mano izq. 3 (Anular — Sol)',
  bis: 'Bis Si♭ (Índice izq.)',
  palmD: 'Llave palma Re',
  palmEb: 'Llave palma Mi♭',
  palmF: 'Llave palma Fa',
  frontF: 'Fa frontal (X)',
  gSharp: 'Sol♯ (Meñique izq.)',
  pinkyCSharp: 'Do♯ grave (Meñique izq.)',
  pinkyB: 'Si grave (Meñique izq.)',
  pinkyBb: 'Si♭ grave (Meñique izq.)',
  rh1: 'Mano der. 4 (Índice — Fa)',
  rh2: 'Mano der. 5 (Medio — Mi)',
  rh3: 'Mano der. 6 (Anular — Re)',
  sideBb: 'Si♭ lateral (Ta)',
  sideC: 'Do lateral (Tc)',
  sideFSharp: 'Fa♯ lateral (Tf)',
  highE: 'Mi agudo lateral (E)',
  lowEb: 'Mi♭ grave (Meñique der.)',
  lowC: 'Do grave (Meñique der.)',
};

/**
 * Standard Alto Saxophone fingerings from written Bb3 (MIDI 58) up to F#6 (MIDI 90).
 */
export const ALTO_SAX_FINGERINGS: Record<number, SaxFingering> = {
  58: {
    midi: 58,
    writtenLabel: 'B♭3',
    keys: ['lh1', 'lh2', 'lh3', 'rh1', 'rh2', 'rh3', 'lowC', 'pinkyBb'],
    summary: '1·2·3 + 4·5·6 + Do grave + Si♭ grave (meñique izq.)',
    registerTip: 'Registro grave: mantén la garganta abierta y buen apoyo de aire.',
  },
  59: {
    midi: 59,
    writtenLabel: 'B3',
    keys: ['lh1', 'lh2', 'lh3', 'rh1', 'rh2', 'rh3', 'lowC', 'pinkyB'],
    summary: '1·2·3 + 4·5·6 + Do grave + Si grave (meñique izq.)',
    registerTip: 'Registro grave: evita morder la boquilla para afinar el Si grave.',
  },
  60: {
    midi: 60,
    writtenLabel: 'C4',
    keys: ['lh1', 'lh2', 'lh3', 'rh1', 'rh2', 'rh3', 'lowC'],
    summary: '1·2·3 + 4·5·6 + Llave Do grave (meñique der.)',
  },
  61: {
    midi: 61,
    writtenLabel: 'C♯4 / D♭4',
    keys: ['lh1', 'lh2', 'lh3', 'rh1', 'rh2', 'rh3', 'lowC', 'pinkyCSharp'],
    summary: '1·2·3 + 4·5·6 + Do grave + Do♯ grave (meñique izq.)',
  },
  62: {
    midi: 62,
    writtenLabel: 'D4',
    keys: ['lh1', 'lh2', 'lh3', 'rh1', 'rh2', 'rh3'],
    summary: '1·2·3 (Mano izq.) + 4·5·6 (Mano der.)',
  },
  63: {
    midi: 63,
    writtenLabel: 'D♯4 / E♭4',
    keys: ['lh1', 'lh2', 'lh3', 'rh1', 'rh2', 'rh3', 'lowEb'],
    summary: '1·2·3 + 4·5·6 + Mi♭ grave (meñique der.)',
  },
  64: {
    midi: 64,
    writtenLabel: 'E4',
    keys: ['lh1', 'lh2', 'lh3', 'rh1', 'rh2'],
    summary: '1·2·3 (Mano izq.) + 4·5 (Mano der.)',
  },
  65: {
    midi: 65,
    writtenLabel: 'F4',
    keys: ['lh1', 'lh2', 'lh3', 'rh1'],
    summary: '1·2·3 (Mano izq.) + 4 (Mano der.)',
  },
  66: {
    midi: 66,
    writtenLabel: 'F♯4 / G♭4',
    keys: ['lh1', 'lh2', 'lh3', 'rh2'],
    summary: '1·2·3 (Mano izq.) + 5 (Dedo medio der.)',
    alternate: {
      keys: ['lh1', 'lh2', 'lh3', 'rh1', 'sideFSharp'],
      label: 'Alternativa cromática: 1·2·3 + 4 + Fa♯ lateral',
    },
  },
  67: {
    midi: 67,
    writtenLabel: 'G4',
    keys: ['lh1', 'lh2', 'lh3'],
    summary: '1·2·3 (Mano izq.)',
  },
  68: {
    midi: 68,
    writtenLabel: 'G♯4 / A♭4',
    keys: ['lh1', 'lh2', 'lh3', 'gSharp'],
    summary: '1·2·3 (Mano izq.) + Sol♯ (meñique izq.)',
  },
  69: {
    midi: 69,
    writtenLabel: 'A4',
    keys: ['lh1', 'lh2'],
    summary: '1·2 (Mano izq.)',
  },
  70: {
    midi: 70,
    writtenLabel: 'A♯4 / B♭4',
    keys: ['lh1', 'bis'],
    summary: '1 + Bis Si♭ (o 1 + Si♭ lateral)',
    alternate: {
      keys: ['lh1', 'sideBb'],
      label: 'Alternativa cromática / arpegio: 1 + Si♭ lateral (Ta)',
    },
  },
  71: {
    midi: 71,
    writtenLabel: 'B4',
    keys: ['lh1'],
    summary: '1 (Índice izq.)',
  },
  72: {
    midi: 72,
    writtenLabel: 'C5',
    keys: ['lh2'],
    summary: '2 (Dedo medio izq.)',
    alternate: {
      keys: ['lh1', 'sideC'],
      label: 'Alternativa trino Si–Do: 1 + Do lateral (Tc)',
    },
  },
  73: {
    midi: 73,
    writtenLabel: 'C♯5 / D♭5',
    keys: [],
    summary: 'Sin llaves presionadas (al aire)',
    registerTip: 'Suele sonar ligeramente alto; compensa relajando un poco la embocadura o añadiendo 3 + 4·5·6 si necesitas afinar.',
  },
  74: {
    midi: 74,
    writtenLabel: 'D5',
    keys: ['oct', 'lh1', 'lh2', 'lh3', 'rh1', 'rh2', 'rh3'],
    summary: 'Octava + 1·2·3 + 4·5·6',
    registerTip: 'Cambio de registro: añade la llave de octava con el pulgar izquierdo.',
  },
  75: {
    midi: 75,
    writtenLabel: 'D♯5 / E♭5',
    keys: ['oct', 'lh1', 'lh2', 'lh3', 'rh1', 'rh2', 'rh3', 'lowEb'],
    summary: 'Octava + 1·2·3 + 4·5·6 + Mi♭',
  },
  76: {
    midi: 76,
    writtenLabel: 'E5',
    keys: ['oct', 'lh1', 'lh2', 'lh3', 'rh1', 'rh2'],
    summary: 'Octava + 1·2·3 + 4·5',
  },
  77: {
    midi: 77,
    writtenLabel: 'F5',
    keys: ['oct', 'lh1', 'lh2', 'lh3', 'rh1'],
    summary: 'Octava + 1·2·3 + 4',
  },
  78: {
    midi: 78,
    writtenLabel: 'F♯5 / G♭5',
    keys: ['oct', 'lh1', 'lh2', 'lh3', 'rh2'],
    summary: 'Octava + 1·2·3 + 5',
    alternate: {
      keys: ['oct', 'lh1', 'lh2', 'lh3', 'rh1', 'sideFSharp'],
      label: 'Alternativa: Octava + 1·2·3 + 4 + Fa♯ lateral',
    },
  },
  79: {
    midi: 79,
    writtenLabel: 'G5',
    keys: ['oct', 'lh1', 'lh2', 'lh3'],
    summary: 'Octava + 1·2·3',
  },
  80: {
    midi: 80,
    writtenLabel: 'G♯5 / A♭5',
    keys: ['oct', 'lh1', 'lh2', 'lh3', 'gSharp'],
    summary: 'Octava + 1·2·3 + Sol♯',
  },
  81: {
    midi: 81,
    writtenLabel: 'A5',
    keys: ['oct', 'lh1', 'lh2'],
    summary: 'Octava + 1·2',
  },
  82: {
    midi: 82,
    writtenLabel: 'A♯5 / B♭5',
    keys: ['oct', 'lh1', 'bis'],
    summary: 'Octava + 1 + Bis Si♭',
    alternate: {
      keys: ['oct', 'lh1', 'sideBb'],
      label: 'Alternativa: Octava + 1 + Si♭ lateral (Ta)',
    },
  },
  83: {
    midi: 83,
    writtenLabel: 'B5',
    keys: ['oct', 'lh1'],
    summary: 'Octava + 1',
  },
  84: {
    midi: 84,
    writtenLabel: 'C6',
    keys: ['oct', 'lh2'],
    summary: 'Octava + 2',
    alternate: {
      keys: ['oct', 'lh1', 'sideC'],
      label: 'Alternativa: Octava + 1 + Do lateral (Tc)',
    },
  },
  85: {
    midi: 85,
    writtenLabel: 'C♯6 / D♭6',
    keys: ['oct'],
    summary: 'Solo llave de octava',
  },
  86: {
    midi: 86,
    writtenLabel: 'D6',
    keys: ['oct', 'palmD'],
    summary: 'Octava + Palma Re (C1)',
    registerTip: 'Registro agudo (llaves de palma): mantén firme el flujo de aire.',
  },
  87: {
    midi: 87,
    writtenLabel: 'D♯6 / E♭6',
    keys: ['oct', 'palmD', 'palmEb'],
    summary: 'Octava + Palma Re + Palma Mi♭ (C1 + C2)',
  },
  88: {
    midi: 88,
    writtenLabel: 'E6',
    keys: ['oct', 'palmD', 'palmEb', 'highE'],
    summary: 'Octava + Palma Re + Mi♭ + Mi agudo lateral (E)',
    alternate: {
      keys: ['oct', 'frontF', 'lh2'],
      label: 'Alternativa Fa frontal: Octava + Fa frontal + 2',
    },
  },
  89: {
    midi: 89,
    writtenLabel: 'F6',
    keys: ['oct', 'palmD', 'palmEb', 'palmF', 'highE'],
    summary: 'Octava + Palma Re·Mi♭·Fa + Mi agudo lateral',
    alternate: {
      keys: ['oct', 'frontF'],
      label: 'Alternativa Fa frontal: Octava + Fa frontal (X)',
    },
  },
  90: {
    midi: 90,
    writtenLabel: 'F♯6 / G♭6',
    keys: ['oct', 'palmD', 'palmEb', 'palmF', 'highE', 'sideFSharp'],
    summary: 'Octava + Palmas Re·Mi♭·Fa + Mi lateral + Fa♯ lateral',
    alternate: {
      keys: ['oct', 'frontF', 'sideFSharp'],
      label: 'Alternativa: Octava + Fa frontal + Fa♯ lateral (o dedo 4)',
    },
  },
};

export function getAltoFingering(midi: number): SaxFingering {
  const clamped = Math.max(58, Math.min(90, midi));
  return ALTO_SAX_FINGERINGS[clamped];
}
