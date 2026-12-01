export type Accidental = -2 | -1 | 0 | 1 | 2;

export interface NoteName {
  letter: 'C' | 'D' | 'E' | 'F' | 'G' | 'A' | 'B';
  accidental: Accidental;
  pitchClass: number; // 0-11
  ascii: string;      // e.g. "C", "Eb", "F#"
  display: string;    // e.g. "C", "E♭", "F♯"
  spanish: string;    // e.g. "Do", "Mi♭", "Fa♯"
}

export interface ScaleNote {
  note: NoteName;
  midi: number;          // Written MIDI for Alto Sax
  concertMidi: number;   // Sounding Concert MIDI (written - 9)
  concertNote: NoteName; // Sounding Concert NoteName
  degree: string;        // e.g. "1", "2", "♭3", "5"
  intervalFromRoot: number; // semitones 0..11 (or 12 for octave)
  staffStep: number;     // Diatonic step relative to C4 = 0 (D4=1, E4=2, ..., C5=7)
  isAltered?: boolean;   // Highlighted as altered from Major (e.g. b3 in melodic)
  isOctave?: boolean;
}

export type RegisterMode = 'low' | 'mid' | 'high';

export type PentatonicId =
  | 'major_pentatonic'
  | 'minor_pentatonic'
  | 'dominant_pentatonic'
  | 'minor6_pentatonic'
  | 'suspended_pentatonic'
  | 'man_gong_pentatonic'
  | 'ritusen_pentatonic'
  | 'lydian_pentatonic'
  | 'hirajoshi_pentatonic'
  | 'in_sen_pentatonic'
  | 'altered_pentatonic';

export interface PentatonicDefinition {
  id: PentatonicId;
  name: string;
  subtitle: string;
  semitones: number[];
  degrees: string[];
  majorSourceDegrees: (number | null)[]; // Corresponding 1..7 major degree or null if chromatic alteration
  intervalSteps: string[]; // Step distances e.g. ["T", "T", "1½T", "T", "1½T"]
  chordFit: string;
  constructionNote: string;
  modeOfMajorPentatonic?: number;
}

export interface MelodicModeDefinition {
  modeNumber: number; // 1..7
  name: string;
  alias: string;
  semitones: number[];
  degrees: string[];
  chordFit: string;
  description: string;
  /** Parent melodic minor root offset in semitones below this mode's root */
  parentOffsetSemitones: number;
}

export type HarmonicScaleId =
  | 'natural_major'
  | 'natural_minor'
  | 'harmonic_minor'
  | 'harmonic_major'
  | 'phrygian_dominant'
  | 'dorian_sharp4'
  | 'locrian_nat6'
  | 'ionian_sharp5'
  | 'lydian_sharp2'
  | 'superlocrian_bb7';

export interface HarmonicScaleDefinition {
  id: HarmonicScaleId;
  name: string;
  subtitle: string;
  semitones: number[];
  degrees: string[];
  intervalSteps: string[];
  chordFit: string;
  description: string;
  alteredLabel: string;
}

const LETTERS: NoteName['letter'][] = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const LETTER_SEMITONES: Record<NoteName['letter'], number> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};

const SPANISH_LETTERS: Record<NoteName['letter'], string> = {
  C: 'Do',
  D: 'Re',
  E: 'Mi',
  F: 'Fa',
  G: 'Sol',
  A: 'La',
  B: 'Si',
};

export function mod12(n: number): number {
  return ((n % 12) + 12) % 12;
}

export function accidentalToDisplay(acc: Accidental): string {
  switch (acc) {
    case -2:
      return '𝄫';
    case -1:
      return '♭';
    case 0:
      return '';
    case 1:
      return '♯';
    case 2:
      return '𝄪';
  }
}

export function accidentalToAscii(acc: Accidental): string {
  switch (acc) {
    case -2:
      return 'bb';
    case -1:
      return 'b';
    case 0:
      return '';
    case 1:
      return '#';
    case 2:
      return '##';
  }
}

export function makeNoteName(letter: NoteName['letter'], accidental: Accidental): NoteName {
  const pitchClass = mod12(LETTER_SEMITONES[letter] + accidental);
  return {
    letter,
    accidental,
    pitchClass,
    ascii: `${letter}${accidentalToAscii(accidental)}`,
    display: `${letter}${accidentalToDisplay(accidental)}`,
    spanish: `${SPANISH_LETTERS[letter]}${accidentalToDisplay(accidental)}`,
  };
}

export interface RootChoice {
  id: string;
  pitchClass: number;
  note: NoteName;
  label: string;
  /** Default alto sax starting MIDI for mid register */
  midStartMidi: number;
}

export const ROOT_CHOICES: RootChoice[] = [
  { id: 'C', pitchClass: 0, note: makeNoteName('C', 0), label: 'C (Do)', midStartMidi: 60 },
  { id: 'Db', pitchClass: 1, note: makeNoteName('D', -1), label: 'D♭ (Re♭)', midStartMidi: 61 },
  { id: 'C#', pitchClass: 1, note: makeNoteName('C', 1), label: 'C♯ (Do♯)', midStartMidi: 61 },
  { id: 'D', pitchClass: 2, note: makeNoteName('D', 0), label: 'D (Re)', midStartMidi: 62 },
  { id: 'Eb', pitchClass: 3, note: makeNoteName('E', -1), label: 'E♭ (Mi♭)', midStartMidi: 63 },
  { id: 'E', pitchClass: 4, note: makeNoteName('E', 0), label: 'E (Mi)', midStartMidi: 64 },
  { id: 'F', pitchClass: 5, note: makeNoteName('F', 0), label: 'F (Fa)', midStartMidi: 65 },
  { id: 'F#', pitchClass: 6, note: makeNoteName('F', 1), label: 'F♯ (Fa♯)', midStartMidi: 66 },
  { id: 'Gb', pitchClass: 6, note: makeNoteName('G', -1), label: 'G♭ (Sol♭)', midStartMidi: 66 },
  { id: 'G', pitchClass: 7, note: makeNoteName('G', 0), label: 'G (Sol)', midStartMidi: 67 },
  { id: 'Ab', pitchClass: 8, note: makeNoteName('A', -1), label: 'A♭ (La♭)', midStartMidi: 68 },
  { id: 'A', pitchClass: 9, note: makeNoteName('A', 0), label: 'A (La)', midStartMidi: 69 },
  { id: 'Bb', pitchClass: 10, note: makeNoteName('B', -1), label: 'B♭ (Si♭)', midStartMidi: 70 },
  { id: 'B', pitchClass: 11, note: makeNoteName('B', 0), label: 'B (Si)', midStartMidi: 71 },
];

/** Canonical 12 chromatic keys for the 12-key reference matrix */
export const TWELVE_CANONICAL_ROOTS: RootChoice[] = [
  ROOT_CHOICES.find((r) => r.id === 'C')!,
  ROOT_CHOICES.find((r) => r.id === 'Db')!,
  ROOT_CHOICES.find((r) => r.id === 'D')!,
  ROOT_CHOICES.find((r) => r.id === 'Eb')!,
  ROOT_CHOICES.find((r) => r.id === 'E')!,
  ROOT_CHOICES.find((r) => r.id === 'F')!,
  ROOT_CHOICES.find((r) => r.id === 'F#')!,
  ROOT_CHOICES.find((r) => r.id === 'G')!,
  ROOT_CHOICES.find((r) => r.id === 'Ab')!,
  ROOT_CHOICES.find((r) => r.id === 'A')!,
  ROOT_CHOICES.find((r) => r.id === 'Bb')!,
  ROOT_CHOICES.find((r) => r.id === 'B')!,
];

const CHROMATIC_FLAT: NoteName[] = [
  makeNoteName('C', 0),
  makeNoteName('D', -1),
  makeNoteName('D', 0),
  makeNoteName('E', -1),
  makeNoteName('E', 0),
  makeNoteName('F', 0),
  makeNoteName('G', -1),
  makeNoteName('G', 0),
  makeNoteName('A', -1),
  makeNoteName('A', 0),
  makeNoteName('B', -1),
  makeNoteName('B', 0),
];

const CHROMATIC_SHARP: NoteName[] = [
  makeNoteName('C', 0),
  makeNoteName('C', 1),
  makeNoteName('D', 0),
  makeNoteName('D', 1),
  makeNoteName('E', 0),
  makeNoteName('F', 0),
  makeNoteName('F', 1),
  makeNoteName('G', 0),
  makeNoteName('G', 1),
  makeNoteName('A', 0),
  makeNoteName('A', 1),
  makeNoteName('B', 0),
];

export function spellPitchClass(pitchClass: number, preferFlats: boolean): NoteName {
  const pc = mod12(pitchClass);
  return preferFlats ? CHROMATIC_FLAT[pc] : CHROMATIC_SHARP[pc];
}

/**
 * Given a root NoteName and a 7-degree semitone pattern + degree labels,
 * spells all 7 notes using consecutive diatonic letters (1 letter per degree)
 * whenever possible (or cleans up double accidentals cleanly).
 */
export function spellDiatonicScale(
  root: NoteName,
  semitones: number[]
): NoteName[] {
  const rootLetterIdx = LETTERS.indexOf(root.letter);
  return semitones.map((semi, idx) => {
    const letter = LETTERS[(rootLetterIdx + idx) % 7];
    const targetPc = mod12(root.pitchClass + semi);
    const naturalPc = LETTER_SEMITONES[letter];
    let diff = mod12(targetPc - naturalPc);
    if (diff > 6) diff -= 12;
    if (diff >= -2 && diff <= 2) {
      return makeNoteName(letter, diff as Accidental);
    }
    return spellPitchClass(targetPc, root.accidental < 0);
  });
}

/**
 * Computes the staff step relative to C4 = 0 (D4=1, E4=2, F4=3, G4=4, A4=5, B4=6, C5=7).
 */
export function computeStaffStep(midi: number, letter: NoteName['letter'], accidental: Accidental): number {
  const naturalMidiBase = midi - accidental;
  // Determine octave of the natural letter closest to naturalMidiBase
  const naturalPc = LETTER_SEMITONES[letter];
  const approxOctave = Math.round((naturalMidiBase - naturalPc) / 12) - 1;
  const letterIdx = LETTERS.indexOf(letter);
  return (approxOctave - 4) * 7 + letterIdx;
}

/**
 * Spells a note relative to a root's Major scale given a degree string like "1", "♭3", "♯4", "♭7".
 */
export function spellFromDegreeLabel(root: NoteName, degreeLabel: string, semitoneOffset: number): NoteName {
  const majorNotes = buildMajorScaleNotes(root);
  const match = degreeLabel.match(/([♭♯♮]*)(\d)/);
  if (match) {
    const degNum = parseInt(match[2], 10);
    if (degNum >= 1 && degNum <= 7) {
      const baseNote = majorNotes[degNum - 1];
      const targetPc = mod12(root.pitchClass + semitoneOffset);
      const naturalPc = LETTER_SEMITONES[baseNote.letter];
      let diff = mod12(targetPc - naturalPc);
      if (diff > 6) diff -= 12;
      if (diff >= -1 && diff <= 1) {
        return makeNoteName(baseNote.letter, diff as Accidental);
      }
      // Avoid double sharps/flats in pentatonic readability
      const preferFlats = degreeLabel.includes('♭') || root.accidental < 0 || root.letter === 'F';
      return spellPitchClass(targetPc, preferFlats);
    }
  }
  const preferFlats = root.accidental < 0 || root.letter === 'F';
  return spellPitchClass(mod12(root.pitchClass + semitoneOffset), preferFlats);
}

export const MAJOR_SEMITONES = [0, 2, 4, 5, 7, 9, 11];
export const MAJOR_DEGREES = ['1', '2', '3', '4', '5', '6', '7'];

export function buildMajorScaleNotes(root: NoteName): NoteName[] {
  return spellDiatonicScale(root, MAJOR_SEMITONES);
}

export function buildMelodicMinorNotes(root: NoteName): NoteName[] {
  // Always derived directly from the Major scale by lowering the 3rd degree by 1 semitone
  const major = buildMajorScaleNotes(root);
  return major.map((n, i) => {
    if (i === 2) {
      const loweredAcc = (n.accidental - 1) as Accidental;
      if (loweredAcc >= -2) {
        return makeNoteName(n.letter, loweredAcc);
      }
      return spellPitchClass(mod12(n.pitchClass - 1), true);
    }
    return n;
  });
}

export function buildNaturalMinorNotes(root: NoteName): NoteName[] {
  // Classical descending melodic minor = Natural minor (1, 2, b3, 4, 5, b6, b7)
  const major = buildMajorScaleNotes(root);
  return major.map((n, i) => {
    if (i === 2 || i === 5 || i === 6) {
      const loweredAcc = (n.accidental - 1) as Accidental;
      if (loweredAcc >= -2) {
        return makeNoteName(n.letter, loweredAcc);
      }
      return spellPitchClass(mod12(n.pitchClass - 1), true);
    }
    return n;
  });
}

export const PENTATONIC_DEFINITIONS: PentatonicDefinition[] = [
  {
    id: 'major_pentatonic',
    name: 'Pentatónica Mayor',
    subtitle: 'Modo I · Sin tritono',
    semitones: [0, 2, 4, 7, 9],
    degrees: ['1', '2', '3', '5', '6'],
    majorSourceDegrees: [1, 2, 3, 5, 6],
    intervalSteps: ['T', 'T', '1½T', 'T', '1½T'],
    chordFit: 'Maj7 / Maj6 / Maj9',
    constructionNote: 'Se construye tomando los grados 1, 2, 3, 5 y 6 de la escala Mayor (se omiten el 4º y el 7º grado para eliminar la tensión del tritono).',
    modeOfMajorPentatonic: 1,
  },
  {
    id: 'minor_pentatonic',
    name: 'Pentatónica Menor',
    subtitle: 'Modo V · Relativa menor',
    semitones: [0, 3, 5, 7, 10],
    degrees: ['1', '♭3', '4', '5', '♭7'],
    majorSourceDegrees: [1, null, 4, 5, null],
    intervalSteps: ['1½T', 'T', 'T', '1½T', 'T'],
    chordFit: 'm7 / m11 / 7sus4 / Blues',
    constructionNote: 'Equivale al 5º modo de la Pentatónica Mayor (una 3ª menor por debajo). Rebaja el 3º y 7º grado respecto a la escala mayor y omite el 2º y 6º.',
    modeOfMajorPentatonic: 5,
  },
  {
    id: 'dominant_pentatonic',
    name: 'Pentatónica Dominante',
    subtitle: 'Mixolidia · Jazz / Funk',
    semitones: [0, 2, 4, 7, 10],
    degrees: ['1', '2', '3', '5', '♭7'],
    majorSourceDegrees: [1, 2, 3, 5, null],
    intervalSteps: ['T', 'T', '1½T', '1½T', 'T'],
    chordFit: '7 / 9 / 13',
    constructionNote: 'Sustituye la 6ª mayor de la pentatónica mayor por la 7ª menor (♭7), perfilando con total claridad el acorde dominante.',
  },
  {
    id: 'minor6_pentatonic',
    name: 'Pentatónica Menor 6',
    subtitle: 'Dórica / Menor Melódica',
    semitones: [0, 3, 5, 7, 9],
    degrees: ['1', '♭3', '4', '5', '6'],
    majorSourceDegrees: [1, null, 4, 5, 6],
    intervalSteps: ['1½T', 'T', 'T', 'T', '1½T'],
    chordFit: 'm6 / m7 (Dórico) / mMaj7',
    constructionNote: 'Cambia la ♭7 de la pentatónica menor por la 6ª mayor natural. Es una sonoridad esencial en el saxofón de jazz moderno.',
  },
  {
    id: 'suspended_pentatonic',
    name: 'Pentatónica Suspendida',
    subtitle: 'Modo II · Egipcia',
    semitones: [0, 2, 5, 7, 10],
    degrees: ['1', '2', '4', '5', '♭7'],
    majorSourceDegrees: [1, 2, 4, 5, null],
    intervalSteps: ['T', '1½T', 'T', '1½T', 'T'],
    chordFit: '7sus4 / m7 / Cuartal',
    constructionNote: 'Modo II de la pentatónica mayor. Carece de 3ª (ni mayor ni menor), generando una sonoridad abierta y simétrica por cuartas.',
    modeOfMajorPentatonic: 2,
  },
  {
    id: 'man_gong_pentatonic',
    name: 'Pentatónica Man Gong',
    subtitle: 'Modo III · Blues Mayor Inversa',
    semitones: [0, 3, 5, 8, 10],
    degrees: ['1', '♭3', '4', '♭6', '♭7'],
    majorSourceDegrees: [1, null, 4, null, null],
    intervalSteps: ['1½T', 'T', '1½T', 'T', 'T'],
    chordFit: 'm7(♭13) / Frigio',
    constructionNote: 'Modo III de la pentatónica mayor. Se obtiene partiendo desde la 3ª de la escala mayor relativa.',
    modeOfMajorPentatonic: 3,
  },
  {
    id: 'ritusen_pentatonic',
    name: 'Pentatónica Ritusen',
    subtitle: 'Modo IV · Escocesa',
    semitones: [0, 2, 5, 7, 9],
    degrees: ['1', '2', '4', '5', '6'],
    majorSourceDegrees: [1, 2, 4, 5, 6],
    intervalSteps: ['T', '1½T', 'T', 'T', '1½T'],
    chordFit: '6sus4 / Maj9 / Dórico',
    constructionNote: 'Modo IV de la pentatónica mayor. Usa los grados 1, 2, 4, 5 y 6 de la escala mayor sin tercera.',
    modeOfMajorPentatonic: 4,
  },
  {
    id: 'lydian_pentatonic',
    name: 'Pentatónica Lidia',
    subtitle: 'Jónica ♯4 · Moderna',
    semitones: [0, 2, 6, 7, 11],
    degrees: ['1', '2', '♯4', '5', '7'],
    majorSourceDegrees: [1, 2, null, 5, 7],
    intervalSteps: ['T', '2T', '½T', '2T', '½T'],
    chordFit: 'Maj7♯11',
    constructionNote: 'Toma 1, 2, 5 y 7 de la escala mayor e incluye la 4ª aumentada (♯4), capturando la tensión luminosa del modo Lidio.',
  },
  {
    id: 'hirajoshi_pentatonic',
    name: 'Pentatónica Hirajoshi',
    subtitle: 'Menor ♭6 · Tradicional japonesa',
    semitones: [0, 2, 3, 7, 8],
    degrees: ['1', '2', '♭3', '5', '♭6'],
    majorSourceDegrees: [1, 2, null, 5, null],
    intervalSteps: ['T', '½T', '2T', '½T', '2T'],
    chordFit: 'm(♭6) / mMaj7',
    constructionNote: 'Escala japonesa con dos semitonos característicos (2–♭3 y 5–♭6), muy expresiva en improvisación sobre acordes menores.',
  },
  {
    id: 'in_sen_pentatonic',
    name: 'Pentatónica In Sen',
    subtitle: 'Frigia japonesa · ♭2',
    semitones: [0, 1, 5, 7, 10],
    degrees: ['1', '♭2', '4', '5', '♭7'],
    majorSourceDegrees: [1, null, 4, 5, null],
    intervalSteps: ['½T', '2T', 'T', '1½T', 'T'],
    chordFit: '7sus4(♭9) / Frigio',
    constructionNote: 'Escala nipona basada en el semitono inicial (1–♭2) y la quinta justa, usada en jazz modal sobre acordes sus♭9.',
  },
  {
    id: 'altered_pentatonic',
    name: 'Pentatónica Locria / Semidisminuida',
    subtitle: '♭5 y ♭6 · Color alterado',
    semitones: [0, 3, 6, 8, 10],
    degrees: ['1', '♭3', '♭5', '♭6', '♭7'],
    majorSourceDegrees: [1, null, null, null, null],
    intervalSteps: ['1½T', '1½T', 'T', 'T', 'T'],
    chordFit: 'm7♭5 / 7alt',
    constructionNote: 'Enfatiza el tritono disminuido (♭5) y la sexta menor; es la pentatónica menor de la 3ª menor por encima tocada sobre un m7♭5.',
  },
];

export const MELODIC_MODES: MelodicModeDefinition[] = [
  {
    modeNumber: 1,
    name: 'Menor Melódica',
    alias: 'Jónico ♭3 (Escala Base)',
    semitones: [0, 2, 3, 5, 7, 9, 11],
    degrees: ['1', '2', '♭3', '4', '5', '6', '7'],
    chordFit: 'mMaj7 / m6 / m9',
    description: 'Se forma directamente bajando 1 semitono el 3er grado de la escala Mayor (3 ➔ ♭3).',
    parentOffsetSemitones: 0,
  },
  {
    modeNumber: 2,
    name: 'Dórico ♭2',
    alias: 'Frigio ♮6 / Sus♭9',
    semitones: [0, 1, 3, 5, 7, 9, 10],
    degrees: ['1', '♭2', '♭3', '4', '5', '6', '♭7'],
    chordFit: '7sus4(♭9) / m7(♭9)',
    description: 'Segundo modo de la escala melódica. Combina segunda menor frigia con sexta mayor dórica.',
    parentOffsetSemitones: 2,
  },
  {
    modeNumber: 3,
    name: 'Lidio Aumentado',
    alias: 'Lidio ♯5',
    semitones: [0, 2, 4, 6, 8, 9, 11],
    degrees: ['1', '2', '3', '♯4', '♯5', '6', '7'],
    chordFit: 'Maj7♯5 / Maj7(♯11)',
    description: 'Tercer modo de la escala melódica. Color brillante con 4ª aumentada y 5ª aumentada.',
    parentOffsetSemitones: 3,
  },
  {
    modeNumber: 4,
    name: 'Lidio Dominante',
    alias: 'Lidio ♭7 / Bartók',
    semitones: [0, 2, 4, 6, 7, 9, 10],
    degrees: ['1', '2', '3', '♯4', '5', '6', '♭7'],
    chordFit: '7♯11 / 13♯11',
    description: 'Cuarto modo de la melódica. Imprescindible en jazz para dominantes sustitutos y acordes 7♯11.',
    parentOffsetSemitones: 5,
  },
  {
    modeNumber: 5,
    name: 'Mixolidio ♭6',
    alias: 'Escala Hindú / Eólica Mayor',
    semitones: [0, 2, 4, 5, 7, 8, 10],
    degrees: ['1', '2', '3', '4', '5', '♭6', '♭7'],
    chordFit: '7(♭13) / 9♭13',
    description: 'Quinto modo de la melódica. Primera mitad mayor y segunda mitad menor natural.',
    parentOffsetSemitones: 7,
  },
  {
    modeNumber: 6,
    name: 'Locrio ♮2',
    alias: 'Semidisminuido ♮9',
    semitones: [0, 2, 3, 5, 6, 8, 10],
    degrees: ['1', '2', '♭3', '4', '♭5', '♭6', '♭7'],
    chordFit: 'm7♭5 (♮9)',
    description: 'Sexto modo de la melódica. Suaviza el Locrio tradicional elevando el 2º grado a tono completo.',
    parentOffsetSemitones: 9,
  },
  {
    modeNumber: 7,
    name: 'Escala Alterada',
    alias: 'Superlocrio / Dominante Alterada',
    semitones: [0, 1, 3, 4, 6, 8, 10],
    degrees: ['1', '♭2', '♯2', '3', '♭5', '♯5', '♭7'],
    chordFit: '7alt (♭9, ♯9, ♭5, ♯5)',
    description: 'Séptimo modo de la melódica. Contiene todas las tensiones alteradas sobre un acorde dominante.',
    parentOffsetSemitones: 11,
  },
];

export const HARMONIC_NATURAL_SCALES: HarmonicScaleDefinition[] = [
  {
    id: 'harmonic_minor',
    name: 'Menor Armónica',
    subtitle: 'Escala armónica base · 3➔♭3, 6➔♭6',
    semitones: [0, 2, 3, 5, 7, 8, 11],
    degrees: ['1', '2', '♭3', '4', '5', '♭6', '7'],
    intervalSteps: ['T', '½T', 'T', 'T', '½T', '1½T', '½T'],
    chordFit: 'mMaj7 / m(♭6) / V7',
    description:
      'Parte de la escala Mayor rebajando el 3º y el 6º grado (3➔♭3, 6➔♭6), o bien parte de la Menor Natural elevando la sensible (♭7➔7). Su salto de 1½ tonos entre ♭6 y 7 crea la tensión armónica característica.',
    alteredLabel: '♭3, ♭6',
  },
  {
    id: 'natural_major',
    name: 'Mayor Natural (Jónica)',
    subtitle: 'Escala mayor diatónica base · 1 2 3 4 5 6 7',
    semitones: [0, 2, 4, 5, 7, 9, 11],
    degrees: ['1', '2', '3', '4', '5', '6', '7'],
    intervalSteps: ['T', 'T', '½T', 'T', 'T', 'T', '½T'],
    chordFit: 'Maj7 / Maj6 / Maj9',
    description:
      'Escala mayor natural o modo Jónico sin alteraciones (T · T · ½T · T · T · T · ½T). Sirve como referencia base para construir todas las demás escalas.',
    alteredLabel: 'Ninguna (base)',
  },
  {
    id: 'natural_minor',
    name: 'Menor Natural (Eólica)',
    subtitle: 'Escala menor pura · 3➔♭3, 6➔♭6, 7➔♭7',
    semitones: [0, 2, 3, 5, 7, 8, 10],
    degrees: ['1', '2', '♭3', '4', '5', '♭6', '♭7'],
    intervalSteps: ['T', '½T', 'T', 'T', '½T', 'T', 'T'],
    chordFit: 'm7 / m(♭13)',
    description:
      'Relativa menor natural de la escala Mayor. Rebaja los grados 3º, 6º y 7º un semitono respecto a la escala Mayor natural.',
    alteredLabel: '♭3, ♭6, ♭7',
  },
  {
    id: 'harmonic_major',
    name: 'Mayor Armónica',
    subtitle: 'Mayor con 6ª menor · 6➔♭6',
    semitones: [0, 2, 4, 5, 7, 8, 11],
    degrees: ['1', '2', '3', '4', '5', '♭6', '7'],
    intervalSteps: ['T', 'T', '½T', 'T', '½T', '1½T', '½T'],
    chordFit: 'Maj7 / IVmMaj7',
    description:
      'Se construye rebajando únicamente el 6º grado de la escala Mayor (6➔♭6). Conserva la 3ª mayor y añade el salto de 1½ tonos entre ♭6 y 7.',
    alteredLabel: '♭6',
  },
  {
    id: 'phrygian_dominant',
    name: 'Frigio Dominante',
    subtitle: 'Modo V Armónica · Flamenco / Jazz',
    semitones: [0, 1, 4, 5, 7, 8, 10],
    degrees: ['1', '♭2', '3', '4', '5', '♭6', '♭7'],
    intervalSteps: ['½T', '1½T', '½T', 'T', '½T', 'T', 'T'],
    chordFit: '7(♭9, ♭13)',
    description:
      'Quinto modo de la escala Menor Armónica. Muy utilizada en el saxofón sobre acordes dominantes que resuelven a menor.',
    alteredLabel: '♭2, ♭6, ♭7',
  },
  {
    id: 'dorian_sharp4',
    name: 'Dórico ♯4 (Menor Ucraniana)',
    subtitle: 'Modo IV Armónica',
    semitones: [0, 2, 3, 6, 7, 9, 10],
    degrees: ['1', '2', '♭3', '♯4', '5', '6', '♭7'],
    intervalSteps: ['T', '½T', '1½T', '½T', 'T', '½T', 'T'],
    chordFit: 'm7(♯11) / m6',
    description:
      'Cuarto modo de la Menor Armónica. Introduce la 4ª aumentada (♯4) sobre un acorde menor dórico.',
    alteredLabel: '♭3, ♯4, ♭7',
  },
  {
    id: 'locrian_nat6',
    name: 'Locrio ♮6',
    subtitle: 'Modo II Armónica',
    semitones: [0, 1, 3, 5, 6, 9, 10],
    degrees: ['1', '♭2', '♭3', '4', '♭5', '6', '♭7'],
    intervalSteps: ['½T', 'T', 'T', '½T', '1½T', '½T', 'T'],
    chordFit: 'm7♭5',
    description:
      'Segundo modo de la Menor Armónica. Combina la 5ª disminuida con la 6ª mayor natural.',
    alteredLabel: '♭2, ♭3, ♭5, ♭7',
  },
  {
    id: 'ionian_sharp5',
    name: 'Jónico ♯5',
    subtitle: 'Modo III Armónica',
    semitones: [0, 2, 4, 5, 8, 9, 11],
    degrees: ['1', '2', '3', '4', '♯5', '6', '7'],
    intervalSteps: ['T', 'T', '½T', '1½T', '½T', 'T', '½T'],
    chordFit: 'Maj7♯5',
    description:
      'Tercer modo de la Menor Armónica. Sonoridad mayor con 5ª aumentada.',
    alteredLabel: '♯5',
  },
  {
    id: 'lydian_sharp2',
    name: 'Lidio ♯2',
    subtitle: 'Modo VI Armónica',
    semitones: [0, 3, 4, 6, 7, 9, 11],
    degrees: ['1', '♯2', '3', '♯4', '5', '6', '7'],
    intervalSteps: ['1½T', '½T', 'T', '½T', 'T', 'T', '½T'],
    chordFit: 'Maj7(♯9, ♯11)',
    description:
      'Sexto modo de la Menor Armónica. Escala brillante con 2ª aumentada y 4ª aumentada.',
    alteredLabel: '♯2, ♯4',
  },
  {
    id: 'superlocrian_bb7',
    name: 'Superlocrio ♭♭7',
    subtitle: 'Modo VII Armónica · Disminuida',
    semitones: [0, 1, 3, 4, 6, 8, 9],
    degrees: ['1', '♭2', '♭3', '♭4', '♭5', '♭6', '♭♭7'],
    intervalSteps: ['½T', 'T', '½T', 'T', 'T', '½T', '1½T'],
    chordFit: 'dim7',
    description:
      'Séptimo modo de la Menor Armónica. Escala simétrica-alterada que encaja sobre acordes disminuidos de paso.',
    alteredLabel: '♭2, ♭3, ♭4, ♭5, ♭6, ♭♭7',
  },
];

/**
 * Alto Saxophone MIDI transposition:
 * Written MIDI - 9 semitones = Concert Pitch MIDI.
 */
export function writtenToConcertMidi(writtenMidi: number): number {
  return writtenMidi - 9;
}

export function concertToWrittenMidi(concertMidi: number): number {
  return concertMidi + 9;
}

export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Resolves the starting written MIDI note on the Alto Saxophone (range Bb3=58 .. F#6=90)
 * for a chosen register.
 */
export function getStartingMidi(pitchClass: number, register: RegisterMode): number {
  const pc = mod12(pitchClass);
  if (register === 'low') {
    // Bb3 (58) or B3 (59) or C4..A4 (60..69)
    return pc >= 10 ? 48 + pc : 60 + pc;
  }
  if (register === 'high') {
    // C5..B5 (72..83)
    const candidate = 72 + pc;
    // Keep octave within F#6 (90)
    return candidate + 12 <= 90 ? candidate : candidate - 12;
  }
  // 'mid' default: C4..B4 (60..71)
  return 60 + pc;
}

export function buildPentatonicScale(
  root: NoteName,
  definition: PentatonicDefinition,
  register: RegisterMode,
  includeOctave = true
): ScaleNote[] {
  const startMidi = getStartingMidi(root.pitchClass, register);
  const preferFlats = root.accidental < 0 || root.letter === 'F';

  const baseNotes: ScaleNote[] = definition.semitones.map((semi, idx) => {
    const midi = startMidi + semi;
    const concertMidi = writtenToConcertMidi(midi);
    const note = spellFromDegreeLabel(root, definition.degrees[idx], semi);
    const concertPc = mod12(concertMidi);
    const concertNote = spellPitchClass(concertPc, preferFlats);
    return {
      note,
      midi,
      concertMidi,
      concertNote,
      degree: definition.degrees[idx],
      intervalFromRoot: semi,
      staffStep: computeStaffStep(midi, note.letter, note.accidental),
      isAltered: definition.degrees[idx].includes('♭') || definition.degrees[idx].includes('♯'),
    };
  });

  if (includeOctave && startMidi + 12 <= 90) {
    const octMidi = startMidi + 12;
    const concertMidi = writtenToConcertMidi(octMidi);
    baseNotes.push({
      note: root,
      midi: octMidi,
      concertMidi,
      concertNote: spellPitchClass(mod12(concertMidi), preferFlats),
      degree: '8 (1)',
      intervalFromRoot: 12,
      staffStep: computeStaffStep(octMidi, root.letter, root.accidental),
      isOctave: true,
    });
  }

  return baseNotes;
}

export function buildMelodicScale(
  root: NoteName,
  mode: MelodicModeDefinition,
  register: RegisterMode,
  includeOctave = true
): ScaleNote[] {
  const startMidi = getStartingMidi(root.pitchClass, register);
  const preferFlats = root.accidental < 0 || root.letter === 'F';

  let spelledNotes: NoteName[];
  if (mode.modeNumber === 1) {
    spelledNotes = buildMelodicMinorNotes(root);
  } else if (mode.modeNumber === 7) {
    // Altered scale has enharmonic jazz spelling (1 b2 #2 3 b5 #5 b7)
    spelledNotes = mode.semitones.map((semi, idx) =>
      spellFromDegreeLabel(root, mode.degrees[idx], semi)
    );
  } else {
    spelledNotes = spellDiatonicScale(root, mode.semitones);
  }

  const baseNotes: ScaleNote[] = mode.semitones.map((semi, idx) => {
    const midi = startMidi + semi;
    const concertMidi = writtenToConcertMidi(midi);
    const note = spelledNotes[idx];
    const concertNote = spellPitchClass(mod12(concertMidi), preferFlats);
    return {
      note,
      midi,
      concertMidi,
      concertNote,
      degree: mode.degrees[idx],
      intervalFromRoot: semi,
      staffStep: computeStaffStep(midi, note.letter, note.accidental),
      isAltered:
        mode.modeNumber === 1
          ? idx === 2 // ♭3 is the signature alteration from Major
          : mode.degrees[idx].includes('♭') || mode.degrees[idx].includes('♯'),
    };
  });

  if (includeOctave && startMidi + 12 <= 90) {
    const octMidi = startMidi + 12;
    const concertMidi = writtenToConcertMidi(octMidi);
    baseNotes.push({
      note: root,
      midi: octMidi,
      concertMidi,
      concertNote: spellPitchClass(mod12(concertMidi), preferFlats),
      degree: '8 (1)',
      intervalFromRoot: 12,
      staffStep: computeStaffStep(octMidi, root.letter, root.accidental),
      isOctave: true,
    });
  }

  return baseNotes;
}

export function buildHarmonicNaturalScale(
  root: NoteName,
  definition: HarmonicScaleDefinition,
  register: RegisterMode,
  includeOctave = true
): ScaleNote[] {
  const startMidi = getStartingMidi(root.pitchClass, register);
  const preferFlats = root.accidental < 0 || root.letter === 'F';

  const spelledNotes = spellDiatonicScale(root, definition.semitones);
  const majorNotes = buildMajorScaleNotes(root);

  const baseNotes: ScaleNote[] = definition.semitones.map((semi, idx) => {
    const midi = startMidi + semi;
    const concertMidi = writtenToConcertMidi(midi);
    const note = spelledNotes[idx];
    const concertNote = spellPitchClass(mod12(concertMidi), preferFlats);
    return {
      note,
      midi,
      concertMidi,
      concertNote,
      degree: definition.degrees[idx],
      intervalFromRoot: semi,
      staffStep: computeStaffStep(midi, note.letter, note.accidental),
      isAltered: note.pitchClass !== majorNotes[idx].pitchClass,
    };
  });

  if (includeOctave && startMidi + 12 <= 90) {
    const octMidi = startMidi + 12;
    const concertMidi = writtenToConcertMidi(octMidi);
    baseNotes.push({
      note: root,
      midi: octMidi,
      concertMidi,
      concertNote: spellPitchClass(mod12(concertMidi), preferFlats),
      degree: '8 (1)',
      intervalFromRoot: 12,
      staffStep: computeStaffStep(octMidi, root.letter, root.accidental),
      isOctave: true,
    });
  }

  return baseNotes;
}

/**
 * Returns the Concert (Sounding) Root Choice corresponding to a Written Alto Sax Root,
 * or vice versa.
 */
export function writtenRootToConcertLabel(writtenRoot: NoteName): NoteName {
  const concertPc = mod12(writtenRoot.pitchClass - 9);
  const preferFlats = writtenRoot.accidental <= 0;
  return spellPitchClass(concertPc, preferFlats);
}

export function concertPcToWrittenRoot(concertPc: number): RootChoice {
  const writtenPc = mod12(concertPc + 9);
  return TWELVE_CANONICAL_ROOTS.find((r) => r.pitchClass === writtenPc) || TWELVE_CANONICAL_ROOTS[0];
}

export function formatMidiOctave(midi: number, note: NoteName): string {
  const naturalMidi = midi - note.accidental;
  const octave = Math.floor(naturalMidi / 12) - 1;
  return `${note.display}${octave}`;
}

export type KeySignatureMode = 'auto' | 'major' | 'none';

export interface KeySignatureSymbol {
  letter: NoteName['letter'];
  accidental: -1 | 1;
  staffStep: number;
  display: string;
  spanish: string;
}

export interface KeySignatureInfo {
  count: number;
  type: 'sharp' | 'flat' | 'none';
  symbols: KeySignatureSymbol[];
  letterAccidentalMap: Record<NoteName['letter'], Accidental>;
  modeLabel: string;
}

const MAJOR_KEY_SIG_COUNTS: Record<string, number> = {
  C: 0,
  G: 1,
  D: 2,
  A: 3,
  E: 4,
  B: 5,
  'F#': 6,
  'C#': 7,
  F: -1,
  Bb: -2,
  Eb: -3,
  Ab: -4,
  Db: -5,
  Gb: -6,
  Cb: -7,
};

const SHARP_ORDER: { letter: NoteName['letter']; staffStep: number }[] = [
  { letter: 'F', staffStep: 10 }, // F5
  { letter: 'C', staffStep: 7 },  // C5
  { letter: 'G', staffStep: 11 }, // G5
  { letter: 'D', staffStep: 8 },  // D5
  { letter: 'A', staffStep: 5 },  // A4
  { letter: 'E', staffStep: 9 },  // E5
  { letter: 'B', staffStep: 6 },  // B4
];

const FLAT_ORDER: { letter: NoteName['letter']; staffStep: number }[] = [
  { letter: 'B', staffStep: 6 },  // B4
  { letter: 'E', staffStep: 9 },  // E5
  { letter: 'A', staffStep: 5 },  // A4
  { letter: 'D', staffStep: 8 },  // D5
  { letter: 'G', staffStep: 4 },  // G4
  { letter: 'C', staffStep: 7 },  // C5
  { letter: 'F', staffStep: 3 },  // F4
];

export function getKeySignatureInfo(
  root: NoteName,
  isMinorScale: boolean,
  sigMode: KeySignatureMode
): KeySignatureInfo {
  const emptyMap: Record<NoteName['letter'], Accidental> = {
    C: 0,
    D: 0,
    E: 0,
    F: 0,
    G: 0,
    A: 0,
    B: 0,
  };

  if (sigMode === 'none') {
    return {
      count: 0,
      type: 'none',
      symbols: [],
      letterAccidentalMap: emptyMap,
      modeLabel: 'Sin armadura',
    };
  }

  const majorCount = MAJOR_KEY_SIG_COUNTS[root.ascii] ?? 0;
  let count = majorCount;
  let usedMinorRelative = false;

  if (sigMode === 'auto' && isMinorScale) {
    const candidateMinor = majorCount - 3;
    if (candidateMinor >= -7 && candidateMinor <= 7) {
      count = candidateMinor;
      usedMinorRelative = true;
    }
  }

  const map: Record<NoteName['letter'], Accidental> = { ...emptyMap };
  const symbols: KeySignatureSymbol[] = [];

  if (count > 0) {
    for (let i = 0; i < count; i++) {
      const item = SHARP_ORDER[i];
      map[item.letter] = 1;
      const nn = makeNoteName(item.letter, 1);
      symbols.push({
        letter: item.letter,
        accidental: 1,
        staffStep: item.staffStep,
        display: nn.display,
        spanish: nn.spanish,
      });
    }
  } else if (count < 0) {
    for (let i = 0; i < Math.abs(count); i++) {
      const item = FLAT_ORDER[i];
      map[item.letter] = -1;
      const nn = makeNoteName(item.letter, -1);
      symbols.push({
        letter: item.letter,
        accidental: -1,
        staffStep: item.staffStep,
        display: nn.display,
        spanish: nn.spanish,
      });
    }
  }

  return {
    count,
    type: count > 0 ? 'sharp' : count < 0 ? 'flat' : 'none',
    symbols,
    letterAccidentalMap: map,
    modeLabel: usedMinorRelative ? 'Armadura menor' : 'Armadura mayor',
  };
}

