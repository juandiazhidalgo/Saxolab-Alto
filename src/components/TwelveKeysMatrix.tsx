import React from 'react';
import { Volume2 } from 'lucide-react';
import {
  HarmonicScaleDefinition,
  MelodicModeDefinition,
  NoteName,
  PentatonicDefinition,
  RegisterMode,
  RootChoice,
  TWELVE_CANONICAL_ROOTS,
  buildHarmonicNaturalScale,
  buildMajorScaleNotes,
  buildMelodicScale,
  buildPentatonicScale,
  writtenRootToConcertLabel,
} from '../music/theory';

interface TwelveKeysMatrixProps {
  mode: 'pentatonics' | 'melodics' | 'harmonics';
  selectedRoot: RootChoice;
  pentatonicDef: PentatonicDefinition;
  melodicMode: MelodicModeDefinition;
  harmonicDef: HarmonicScaleDefinition;
  register: RegisterMode;
  showSpanishNames: boolean;
  onSelectKeyAndLoad: (root: RootChoice) => void;
  onPlaySingleMidi: (concertMidi: number) => void;
}

export const TwelveKeysMatrix: React.FC<TwelveKeysMatrixProps> = ({
  mode,
  selectedRoot,
  pentatonicDef,
  melodicMode,
  harmonicDef,
  register,
  showSpanishNames,
  onSelectKeyAndLoad,
  onPlaySingleMidi,
}) => {
  const fmt = (n: NoteName) => (showSpanishNames ? n.spanish : n.display);

  const scaleTitle =
    mode === 'pentatonics'
      ? pentatonicDef.name
      : mode === 'melodics'
      ? melodicMode.name
      : harmonicDef.name;

  return (
    <section className="bg-white border border-stone-200 rounded-xl overflow-hidden">
      <div className="p-5 sm:p-6 border-b border-stone-200 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-stone-500">
            Referencia completa · Las 12 tonalidades
          </p>
          <h2 className="font-display text-xl font-bold text-stone-950 mt-0.5">
            {scaleTitle} en los 12 tonos para Saxofón Alto (Mi♭)
          </h2>
          <p className="text-sm text-stone-600 mt-1">
            Haz clic en cualquier tonalidad para cargarla en el pentagrama y ver sus digitaciones, o pulsa una nota para escucharla.
          </p>
        </div>

        <div className="text-xs text-stone-600 font-mono tabular-nums">
          {mode === 'pentatonics'
            ? `Fórmula: ${pentatonicDef.degrees.join(' · ')}`
            : mode === 'melodics'
            ? `Fórmula: ${melodicMode.degrees.join(' · ')}`
            : `Fórmula: ${harmonicDef.degrees.join(' · ')}`}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-stone-50 border-b border-stone-200 text-xs font-semibold text-stone-600">
              <th className="py-3 px-4 whitespace-nowrap">Tono Alto (Escrito)</th>
              <th className="py-3 px-4 whitespace-nowrap">Tono Real (Concierto)</th>
              {mode === 'melodics' && melodicMode.modeNumber === 1 && (
                <th className="py-3 px-4 whitespace-nowrap">3º Mayor ➔ ♭3</th>
              )}
              <th className="py-3 px-4">Notas de la escala</th>
              <th className="py-3 px-4 text-right whitespace-nowrap">Cargar</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 text-sm">
            {TWELVE_CANONICAL_ROOTS.map((rootChoice) => {
              const isCurrent = rootChoice.pitchClass === selectedRoot.pitchClass;
              const concertRoot = writtenRootToConcertLabel(rootChoice.note);
              const notes =
                mode === 'pentatonics'
                  ? buildPentatonicScale(rootChoice.note, pentatonicDef, register, false)
                  : mode === 'melodics'
                  ? buildMelodicScale(rootChoice.note, melodicMode, register, false)
                  : buildHarmonicNaturalScale(rootChoice.note, harmonicDef, register, false);

              const majorThird = buildMajorScaleNotes(rootChoice.note)[2];

              return (
                <tr
                  key={rootChoice.id}
                  className={`transition-colors ${
                    isCurrent ? 'bg-amber-50/70' : 'hover:bg-stone-50/80'
                  }`}
                >
                  <td className="py-3 px-4 font-bold text-stone-950 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onSelectKeyAndLoad(rootChoice)}
                      className="text-left hover:text-amber-700 transition-colors focus-visible:outline-none focus-visible:underline"
                    >
                      {fmt(rootChoice.note)}
                    </button>
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-stone-600 whitespace-nowrap tabular-nums">
                    {fmt(concertRoot)}
                  </td>
                  {mode === 'melodics' && melodicMode.modeNumber === 1 && (
                    <td className="py-3 px-4 font-mono text-xs whitespace-nowrap tabular-nums">
                      <span className="text-stone-400">{fmt(majorThird)}</span>
                      <span className="mx-1 text-stone-400">➔</span>
                      <span className="font-semibold text-blue-700">
                        {fmt(notes[2].note)}
                      </span>
                    </td>
                  )}
                  <td className="py-3 px-4">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {notes.map((sn, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => onPlaySingleMidi(sn.concertMidi)}
                          title={`Escuchar ${fmt(sn.note)} (Real: ${fmt(sn.concertNote)})`}
                          className={`px-2 py-1 rounded text-xs font-semibold font-mono transition-colors tabular-nums ${
                            sn.isAltered
                              ? 'bg-blue-50 text-blue-900 border border-blue-200 hover:bg-blue-100'
                              : 'bg-stone-100 text-stone-900 border border-stone-200/80 hover:bg-amber-100 hover:border-amber-300'
                          }`}
                        >
                          {fmt(sn.note)}
                        </button>
                      ))}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onSelectKeyAndLoad(rootChoice)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                        isCurrent
                          ? 'bg-amber-600 text-white'
                          : 'bg-stone-100 text-stone-800 hover:bg-stone-200'
                      }`}
                    >
                      <Volume2 className="w-3 h-3" />
                      <span>{isCurrent ? 'Activa' : 'Estudiar'}</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};
