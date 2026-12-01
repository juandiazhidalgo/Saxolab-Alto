import React from 'react';
import { Volume2, ArrowDown } from 'lucide-react';
import {
  HarmonicScaleDefinition,
  MAJOR_DEGREES,
  MelodicModeDefinition,
  NoteName,
  PentatonicDefinition,
  ScaleNote,
  buildMajorScaleNotes,
  buildNaturalMinorNotes,
} from '../music/theory';

interface ScaleConstructionLabProps {
  mode: 'pentatonics' | 'melodics' | 'harmonics';
  rootNote: NoteName;
  scaleNotes: ScaleNote[];
  activeIndex: number;
  onSelectNote: (index: number) => void;
  showSpanishNames: boolean;
  // Pentatonic props
  pentatonicDef: PentatonicDefinition;
  // Melodic props
  melodicMode: MelodicModeDefinition;
  melodicStyle: 'jazz' | 'classical';
  onChangeMelodicStyle: (style: 'jazz' | 'classical') => void;
  // Harmonic / Natural props
  harmonicDef: HarmonicScaleDefinition;
  onPlayMajorComparison: () => void;
}

export const ScaleConstructionLab: React.FC<ScaleConstructionLabProps> = ({
  mode,
  rootNote,
  scaleNotes,
  activeIndex,
  onSelectNote,
  showSpanishNames,
  pentatonicDef,
  melodicMode,
  melodicStyle,
  onChangeMelodicStyle,
  harmonicDef,
  onPlayMajorComparison,
}) => {
  const majorNotes = buildMajorScaleNotes(rootNote);
  const naturalMinorNotes = buildNaturalMinorNotes(rootNote);

  const fmt = (n: NoteName) => (showSpanishNames ? n.spanish : n.display);

  if (mode === 'pentatonics') {
    // Map each of the 7 major degrees to see whether it's kept, altered, or omitted in this pentatonic
    const majorMapping = MAJOR_DEGREES.map((degLabel, idx) => {
      const degNum = idx + 1;
      const majorNote = majorNotes[idx];
      // Find if a pentatonic note corresponds to this major degree number
      const matchIdx = scaleNotes.findIndex((sn) => {
        if (sn.isOctave) return false;
        const m = sn.degree.match(/(\d)/);
        return m && parseInt(m[1], 10) === degNum;
      });
      const matchedNote = matchIdx >= 0 ? scaleNotes[matchIdx] : null;
      const isKeptUnchanged =
        matchedNote !== null && matchedNote.degree === degLabel;
      const isAltered = matchedNote !== null && !isKeptUnchanged;

      return {
        degLabel,
        majorNote,
        matchedNote,
        matchIdx,
        isKeptUnchanged,
        isAltered,
        isOmitted: matchedNote === null,
      };
    });

    return (
      <section className="bg-white border border-stone-200 rounded-xl p-5 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-stone-500">
              Construcción teórica · Escala de 5 sonidos
            </p>
            <h2 className="font-display text-lg sm:text-xl font-bold text-stone-950 mt-0.5">
              {pentatonicDef.name} de {fmt(rootNote)}
            </h2>
            <p className="text-sm text-stone-600 mt-1 max-w-2xl">
              {pentatonicDef.constructionNote}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onPlayMajorComparison}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-stone-200 bg-stone-50 text-stone-800 hover:bg-stone-100 transition-colors whitespace-nowrap"
            >
              <Volume2 className="w-3.5 h-3.5 text-stone-600" />
              <span>Escuchar {fmt(rootNote)} Mayor base</span>
            </button>
          </div>
        </div>

        {/* Visual comparison against the 7-note Major scale */}
        <div>
          <div className="flex items-center justify-between text-xs text-stone-500 mb-2">
            <span>Derivación desde la escala de {fmt(rootNote)} Mayor</span>
            <span className="font-mono tabular-nums">Acorde: {pentatonicDef.chordFit}</span>
          </div>

          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {majorMapping.map((col) => {
              const isSelected = col.matchIdx >= 0 && col.matchIdx === activeIndex;
              return (
                <div key={col.degLabel} className="flex flex-col items-center gap-1.5">
                  {/* Top row: Parent Major Scale note */}
                  <div className="w-full py-1.5 px-1 rounded-md bg-stone-50 border border-stone-200/70 text-center">
                    <span className="block text-[10px] font-mono text-stone-400">
                      {col.degLabel}º Mayor
                    </span>
                    <span className="block text-xs font-medium text-stone-600">
                      {fmt(col.majorNote)}
                    </span>
                  </div>

                  <ArrowDown
                    className={`w-3.5 h-3.5 ${
                      col.isOmitted ? 'text-stone-300' : 'text-amber-600'
                    }`}
                  />

                  {/* Bottom row: Result in Pentatonic */}
                  {col.matchedNote ? (
                    <button
                      type="button"
                      onClick={() => onSelectNote(col.matchIdx)}
                      className={`w-full py-2.5 px-1 rounded-lg border text-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${
                        isSelected
                          ? 'bg-amber-600 border-amber-700 text-white shadow-sm'
                          : col.isAltered
                          ? 'bg-blue-50/70 border-blue-200 text-blue-950 hover:border-blue-400'
                          : 'bg-white border-stone-300 text-stone-950 hover:border-amber-500'
                      }`}
                    >
                      <span
                        className={`block text-[11px] font-mono font-semibold ${
                          isSelected
                            ? 'text-amber-100'
                            : col.isAltered
                            ? 'text-blue-700'
                            : 'text-amber-700'
                        }`}
                      >
                        {col.matchedNote.degree}
                      </span>
                      <span className="block text-base sm:text-lg font-bold mt-0.5">
                        {fmt(col.matchedNote.note)}
                      </span>
                    </button>
                  ) : (
                    <div className="w-full py-2.5 px-1 rounded-lg border border-dashed border-stone-200 bg-stone-50/50 text-center opacity-60">
                      <span className="block text-[11px] font-mono text-stone-400">
                        {col.degLabel}
                      </span>
                      <span className="block text-xs font-medium text-stone-400 line-through mt-1">
                        Omitida
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Interval distances between the 5 notes */}
        <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-stone-600">
            <span className="font-medium text-stone-800 mr-1">Estructura interválica:</span>
            {pentatonicDef.intervalSteps.map((step, i) => (
              <React.Fragment key={i}>
                <span className="font-mono font-semibold text-stone-900 bg-stone-100 px-2 py-0.5 rounded">
                  {step}
                </span>
                {i < pentatonicDef.intervalSteps.length - 1 && (
                  <span className="text-stone-400">·</span>
                )}
              </React.Fragment>
            ))}
          </div>
          <span className="text-xs text-stone-500">
            T = 1 tono (2 semitonos) · 1½T = 3 semitonos
          </span>
        </div>
      </section>
    );
  }

  if (mode === 'harmonics') {
    const nonOctaveNotes = scaleNotes.slice(0, 7);

    return (
      <section className="bg-white border border-stone-200 rounded-xl p-5 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-stone-500">
              Construcción desde la escala mayor · {harmonicDef.subtitle}
            </p>
            <h2 className="font-display text-lg sm:text-xl font-bold text-stone-950 mt-0.5">
              {fmt(rootNote)} {harmonicDef.name}
            </h2>
            <p className="text-sm text-stone-600 mt-1 max-w-2xl">
              {harmonicDef.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onPlayMajorComparison}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-stone-200 bg-stone-50 text-stone-800 hover:bg-stone-100 transition-colors whitespace-nowrap"
            >
              <Volume2 className="w-3.5 h-3.5 text-stone-600" />
              <span>Comparar con {fmt(rootNote)} Mayor</span>
            </button>
          </div>
        </div>

        {/* Degree-by-degree comparison against Major */}
        <div>
          <div className="flex items-center justify-between text-xs text-stone-500 mb-2">
            <span>
              Comparativa grado por grado frente a {fmt(rootNote)} Mayor
            </span>
            <span className="font-mono tabular-nums">Acorde: {harmonicDef.chordFit}</span>
          </div>

          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {nonOctaveNotes.map((sn, idx) => {
              const majNote = majorNotes[idx];
              const majDeg = MAJOR_DEGREES[idx];
              const isSelected = idx === activeIndex;
              let diff = sn.note.pitchClass - majNote.pitchClass;
              if (diff > 6) diff -= 12;
              if (diff < -6) diff += 12;
              const changedFromMajor = diff !== 0;

              return (
                <div key={idx} className="flex flex-col items-center gap-1.5">
                  <div className="w-full py-1.5 px-1 rounded-md bg-stone-50 border border-stone-200/70 text-center">
                    <span className="block text-[10px] font-mono text-stone-400">
                      {majDeg}º Mayor
                    </span>
                    <span className="block text-xs font-medium text-stone-600">
                      {fmt(majNote)}
                    </span>
                  </div>

                  <div className="h-4 flex items-center justify-center">
                    {changedFromMajor ? (
                      <span className="text-[10px] font-mono font-semibold text-blue-700">
                        {diff > 0 ? `+${diff}` : diff} st
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono text-stone-300">=</span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectNote(idx)}
                    className={`w-full py-2.5 px-1 rounded-lg border text-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${
                      isSelected
                        ? 'bg-amber-600 border-amber-700 text-white shadow-sm'
                        : changedFromMajor
                        ? 'bg-blue-50/80 border-blue-300 text-blue-950 hover:border-blue-500'
                        : 'bg-white border-stone-300 text-stone-950 hover:border-amber-500'
                    }`}
                  >
                    <span
                      className={`block text-[11px] font-mono font-semibold ${
                        isSelected
                          ? 'text-amber-100'
                          : changedFromMajor
                          ? 'text-blue-700'
                          : 'text-amber-700'
                      }`}
                    >
                      {sn.degree}
                    </span>
                    <span className="block text-base sm:text-lg font-bold mt-0.5">
                      {fmt(sn.note)}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Interval structure footer */}
        <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-stone-600">
            <span className="font-medium text-stone-800 mr-1">Estructura interválica:</span>
            {harmonicDef.intervalSteps.map((step, i) => (
              <React.Fragment key={i}>
                <span
                  className={`font-mono font-semibold px-2 py-0.5 rounded ${
                    step === '1½T'
                      ? 'bg-amber-100 text-amber-950'
                      : 'bg-stone-100 text-stone-900'
                  }`}
                >
                  {step}
                </span>
                {i < harmonicDef.intervalSteps.length - 1 && (
                  <span className="text-stone-400">·</span>
                )}
              </React.Fragment>
            ))}
          </div>
          <span className="text-xs text-stone-500">
            {harmonicDef.intervalSteps.includes('1½T')
              ? '1½T = salto característico de 2ª aumentada (3 semitonos)'
              : 'T = 1 tono (2 semitonos) · ½T = 1 semitono'}
          </span>
        </div>
      </section>
    );
  }

  // MELODICS MODE: Building Melodic Scale directly from Major Scale
  const nonOctaveNotes = scaleNotes.slice(0, 7);

  return (
    <section className="bg-white border border-stone-200 rounded-xl p-5 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-stone-500">
            Construcción desde la escala mayor · Modo {melodicMode.modeNumber} de 7
          </p>
          <h2 className="font-display text-lg sm:text-xl font-bold text-stone-950 mt-0.5">
            {fmt(rootNote)} {melodicMode.name}
          </h2>
          <p className="text-sm text-stone-600 mt-1 max-w-2xl">
            {melodicMode.modeNumber === 1
              ? `Parte de la escala de ${fmt(rootNote)} Mayor y rebaja exactamente un semitono el 3er grado (${fmt(
                  majorNotes[2]
                )} ➔ ${fmt(nonOctaveNotes[2].note)}). Los grados 1, 2, 4, 5, 6 y 7 permanecen idénticos.`
              : melodicMode.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {melodicMode.modeNumber === 1 && (
            <div className="flex items-center p-1 bg-stone-100 rounded-lg">
              <button
                type="button"
                onClick={() => onChangeMelodicStyle('jazz')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  melodicStyle === 'jazz'
                    ? 'bg-white text-stone-950 shadow-sm'
                    : 'text-stone-600 hover:text-stone-950'
                }`}
              >
                Jazz (Real)
              </button>
              <button
                type="button"
                onClick={() => onChangeMelodicStyle('classical')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  melodicStyle === 'classical'
                    ? 'bg-white text-stone-950 shadow-sm'
                    : 'text-stone-600 hover:text-stone-950'
                }`}
              >
                Clásica (Asc/Desc)
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onPlayMajorComparison}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-stone-200 bg-stone-50 text-stone-800 hover:bg-stone-100 transition-colors whitespace-nowrap"
          >
            <Volume2 className="w-3.5 h-3.5 text-stone-600" />
            <span>Comparar con {fmt(rootNote)} Mayor</span>
          </button>
        </div>
      </div>

      {/* Step-by-step Major -> Melodic transformation grid */}
      <div>
        <div className="flex items-center justify-between text-xs text-stone-500 mb-2">
          <span>
            Comparativa grado por grado frente a {fmt(rootNote)} Mayor
          </span>
          <span className="font-mono tabular-nums">Acorde: {melodicMode.chordFit}</span>
        </div>

        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {nonOctaveNotes.map((sn, idx) => {
            const majNote = majorNotes[idx];
            const majDeg = MAJOR_DEGREES[idx];
            const isSelected = idx === activeIndex;
            const changedFromMajor = sn.note.pitchClass !== majNote.pitchClass;

            return (
              <div key={idx} className="flex flex-col items-center gap-1.5">
                {/* Major baseline */}
                <div className="w-full py-1.5 px-1 rounded-md bg-stone-50 border border-stone-200/70 text-center">
                  <span className="block text-[10px] font-mono text-stone-400">
                    {majDeg}º Mayor
                  </span>
                  <span className="block text-xs font-medium text-stone-600">
                    {fmt(majNote)}
                  </span>
                </div>

                {/* Transformation marker */}
                <div className="h-4 flex items-center justify-center">
                  {changedFromMajor ? (
                    <span className="text-[10px] font-mono font-semibold text-blue-700">
                      -1 st
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono text-stone-300">=</span>
                  )}
                </div>

                {/* Melodic Result */}
                <button
                  type="button"
                  onClick={() => onSelectNote(idx)}
                  className={`w-full py-2.5 px-1 rounded-lg border text-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${
                    isSelected
                      ? 'bg-amber-600 border-amber-700 text-white shadow-sm'
                      : changedFromMajor
                      ? 'bg-blue-50/80 border-blue-300 text-blue-950 hover:border-blue-500'
                      : 'bg-white border-stone-300 text-stone-950 hover:border-amber-500'
                  }`}
                >
                  <span
                    className={`block text-[11px] font-mono font-semibold ${
                      isSelected
                        ? 'text-amber-100'
                        : changedFromMajor
                        ? 'text-blue-700'
                        : 'text-amber-700'
                    }`}
                  >
                    {sn.degree}
                  </span>
                  <span className="block text-base sm:text-lg font-bold mt-0.5">
                    {fmt(sn.note)}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Classical Descending Note Row when classical style is active */}
      {melodicMode.modeNumber === 1 && melodicStyle === 'classical' && (
        <div className="pt-3 border-t border-stone-100">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span className="text-xs font-semibold text-stone-800">
              Descenso clásico (regresa a menor natural: ♭7 y ♭6)
            </span>
            <span className="text-xs text-stone-500 font-mono">
              8 · ♭7 · ♭6 · 5 · 4 · ♭3 · 2 · 1
            </span>
          </div>
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {naturalMinorNotes.map((natNote, idx) => {
              const revIdx = 6 - idx;
              const n = naturalMinorNotes[revIdx];
              const degs = ['♭7', '♭6', '5', '4', '♭3', '2', '1'];
              const isDescChanged = revIdx === 5 || revIdx === 6;
              return (
                <div
                  key={natNote.letter + idx}
                  className={`py-2 px-1 rounded-lg border text-center ${
                    isDescChanged
                      ? 'bg-amber-50/70 border-amber-200 text-amber-950'
                      : 'bg-stone-50 border-stone-200 text-stone-700'
                  }`}
                >
                  <span className="block text-[10px] font-mono text-stone-500">
                    {degs[idx]}
                  </span>
                  <span className="block text-sm font-bold mt-0.5">{fmt(n)}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
