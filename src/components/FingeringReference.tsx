import React, { useState } from 'react';
import { ALTO_SAX_FINGERINGS } from '../music/altoFingerings';
import {
  ScaleNote,
  computeStaffStep,
  mod12,
  spellPitchClass,
  writtenToConcertMidi,
} from '../music/theory';
import { AltoSaxDiagram } from './AltoSaxDiagram';
import { saxAudio } from '../music/audio';

interface FingeringReferenceProps {
  showSpanishNames: boolean;
}

const REGISTERS = [
  { id: 'low', label: 'Registro Grave (B♭3 – C♯4)', min: 58, max: 61 },
  { id: 'mid', label: 'Registro Medio (D4 – C♯5)', min: 62, max: 73 },
  { id: 'high', label: 'Registro Octava (D5 – C♯6)', min: 74, max: 85 },
  { id: 'altissimo', label: 'Llaves de Palma (D6 – F♯6)', min: 86, max: 90 },
] as const;

export const FingeringReference: React.FC<FingeringReferenceProps> = ({
  showSpanishNames,
}) => {
  const [selectedMidi, setSelectedMidi] = useState<number>(67); // G4 default

  const buildPreviewNote = (midi: number): ScaleNote => {
    const writtenPc = mod12(midi);
    const note = spellPitchClass(writtenPc, writtenPc === 1 || writtenPc === 3 || writtenPc === 8 || writtenPc === 10);
    const concertMidi = writtenToConcertMidi(midi);
    const concertNote = spellPitchClass(mod12(concertMidi), true);
    return {
      note,
      midi,
      concertMidi,
      concertNote,
      degree: '—',
      intervalFromRoot: 0,
      staffStep: computeStaffStep(midi, note.letter, note.accidental),
    };
  };

  const activeNote = buildPreviewNote(selectedMidi);

  const handleSelectMidi = (midi: number) => {
    setSelectedMidi(midi);
    saxAudio.playSaxNote(writtenToConcertMidi(midi), 0.55);
  };

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-7 bg-white border border-stone-200 rounded-xl p-5 sm:p-6 space-y-6">
        <div>
          <p className="text-xs font-medium text-stone-500">
            Registro completo del instrumento · B♭3 a F♯6
          </p>
          <h2 className="font-display text-xl font-bold text-stone-950 mt-0.5">
            Guía Cromática de Digitaciones — Saxofón Alto (Mi♭)
          </h2>
          <p className="text-sm text-stone-600 mt-1">
            Selecciona cualquier nota cromática para escuchar su afinación real y ver exactamente qué llaves debes presionar.
          </p>
        </div>

        <div className="space-y-5">
          {REGISTERS.map((reg) => {
            const midis: number[] = [];
            for (let m = reg.min; m <= reg.max; m++) {
              midis.push(m);
            }
            return (
              <div key={reg.id} className="space-y-2">
                <h3 className="text-xs font-semibold text-stone-700">
                  {reg.label}
                </h3>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                  {midis.map((midi) => {
                    const f = ALTO_SAX_FINGERINGS[midi];
                    const isSelected = midi === selectedMidi;
                    const concertPc = mod12(writtenToConcertMidi(midi));
                    const concertLabel = spellPitchClass(concertPc, true);
                    return (
                      <button
                        key={midi}
                        type="button"
                        onClick={() => handleSelectMidi(midi)}
                        className={`p-2.5 rounded-lg border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${
                          isSelected
                            ? 'bg-amber-600 border-amber-700 text-white'
                            : 'bg-stone-50 border-stone-200 text-stone-900 hover:border-amber-400 hover:bg-white'
                        }`}
                      >
                        <span className="block text-sm font-bold font-mono tabular-nums">
                          {f.writtenLabel}
                        </span>
                        <span
                          className={`block text-[11px] font-mono mt-0.5 tabular-nums ${
                            isSelected ? 'text-amber-100' : 'text-stone-500'
                          }`}
                        >
                          Real: {showSpanishNames ? concertLabel.spanish : concertLabel.display}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-5">
        <AltoSaxDiagram
          activeNote={activeNote}
          showSpanishNames={showSpanishNames}
          onPlayNote={() => saxAudio.playSaxNote(activeNote.concertMidi, 0.6)}
        />
      </div>
    </section>
  );
};
