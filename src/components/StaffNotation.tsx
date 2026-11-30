import React from 'react';
import {
  Accidental,
  KeySignatureMode,
  NoteName,
  ScaleNote,
  accidentalToDisplay,
  formatMidiOctave,
  getKeySignatureInfo,
} from '../music/theory';

interface StaffNotationProps {
  notes: ScaleNote[];
  rootNote: NoteName;
  isMinorScale: boolean;
  keySigMode: KeySignatureMode;
  onChangeKeySigMode: (mode: KeySignatureMode) => void;
  activeIndex: number;
  onSelectNote: (index: number) => void;
  showSpanishNames: boolean;
  title?: string;
}

/**
 * Renders a crisp Treble Clef musical staff (Clave de Sol) for Alto Saxophone written notes,
 * including proper Key Signature (armadura de clave) placement and courtesy/cancelling accidentals.
 * Reference: E4 (staffStep = 2) sits on the bottom line of the treble staff.
 */
export const StaffNotation: React.FC<StaffNotationProps> = ({
  notes,
  rootNote,
  isMinorScale,
  keySigMode,
  onChangeKeySigMode,
  activeIndex,
  onSelectNote,
  showSpanishNames,
  title = 'Pentagrama escrito — Saxofón Alto (Clave de Sol)',
}) => {
  const stepSpacing = 7; // Half the line spacing (14px between staff lines)
  const e4Y = 126; // Bottom line (E4) Y coordinate
  const staffLines = [2, 4, 6, 8, 10]; // E4, G4, B4, D5, F5

  const getNoteY = (staffStep: number) => e4Y - (staffStep - 2) * stepSpacing;

  const keySig = getKeySignatureInfo(rootNote, isMinorScale, keySigMode);
  const sigCount = keySig.symbols.length;
  const sigStartX = 68;
  const sigStepX = 12.5;
  const sigWidth = sigCount > 0 ? sigCount * sigStepX + 16 : 6;

  const leftMargin = 72 + sigWidth;
  const rightMargin = 28;
  const noteCount = Math.max(notes.length, 5);
  const svgWidth = Math.max(660, leftMargin + noteCount * 74 + rightMargin);
  const svgHeight = 204;

  const getLedgerLines = (staffStep: number): number[] => {
    const ledgers: number[] = [];
    if (staffStep <= 0) {
      for (let s = 0; s >= staffStep; s -= 2) {
        ledgers.push(s);
      }
    } else if (staffStep >= 12) {
      for (let s = 12; s <= staffStep; s += 2) {
        ledgers.push(s);
      }
    }
    return ledgers;
  };

  // Track active accidentals across the staff starting from the key signature
  const activeLetterAcc: Record<NoteName['letter'], Accidental> = {
    ...keySig.letterAccidentalMap,
  };

  const renderedAccidentals = notes.map((item) => {
    const currentInStaff = activeLetterAcc[item.note.letter];
    let symbol = '';
    if (item.note.accidental !== currentInStaff) {
      symbol = item.note.accidental === 0 ? '♮' : accidentalToDisplay(item.note.accidental);
      activeLetterAcc[item.note.letter] = item.note.accidental;
    }
    return symbol;
  });

  const sigSummaryText =
    sigCount === 0
      ? keySigMode === 'none'
        ? 'Sin armadura (alteraciones en cada nota)'
        : 'Sin alteraciones en armadura'
      : `${sigCount} ${
          keySig.type === 'sharp'
            ? sigCount === 1
              ? 'sostenido'
              : 'sostenidos'
            : sigCount === 1
            ? 'bemol'
            : 'bemoles'
        } (${keySig.symbols
          .map((s) => (showSpanishNames ? s.spanish : s.display))
          .join(', ')})`;

  return (
    <div className="bg-white border border-stone-200 rounded-xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div>
          <span className="block text-xs font-medium text-stone-500">{title}</span>
          <span className="block text-xs font-semibold text-stone-800 mt-0.5 tabular-nums">
            Armadura: {sigSummaryText}
          </span>
        </div>

        <div className="flex items-center p-0.5 bg-stone-100 rounded-lg">
          {(
            [
              { id: 'auto', label: 'Armadura tonal' },
              { id: 'major', label: 'Armadura mayor' },
              { id: 'none', label: 'Sin armadura' },
            ] as { id: KeySignatureMode; label: string }[]
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChangeKeySigMode(opt.id)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                keySigMode === opt.id
                  ? 'bg-white text-stone-950 shadow-sm'
                  : 'text-stone-600 hover:text-stone-950'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full min-w-[560px] h-auto select-none"
          role="img"
          aria-label="Pentagrama musical con armadura de clave y notas de la escala para saxofón alto"
        >
          {/* Five Treble Staff Lines */}
          {staffLines.map((step) => {
            const y = getNoteY(step);
            return (
              <line
                key={step}
                x1={16}
                y1={y}
                x2={svgWidth - 16}
                y2={y}
                stroke="#D6D3CD"
                strokeWidth={1.3}
              />
            );
          })}

          {/* Barlines at start and end */}
          <line
            x1={16}
            y1={getNoteY(10)}
            x2={16}
            y2={getNoteY(2)}
            stroke="#57534E"
            strokeWidth={1.8}
          />
          <line
            x1={svgWidth - 20}
            y1={getNoteY(10)}
            x2={svgWidth - 20}
            y2={getNoteY(2)}
            stroke="#57534E"
            strokeWidth={1.2}
          />
          <line
            x1={svgWidth - 15}
            y1={getNoteY(10)}
            x2={svgWidth - 15}
            y2={getNoteY(2)}
            stroke="#292524"
            strokeWidth={3.2}
          />

          {/* Treble Clef Glyph */}
          <text
            x={24}
            y={getNoteY(3.6)}
            fontSize="74"
            fontFamily="Georgia, 'Times New Roman', serif"
            fill="#1C1917"
            aria-hidden="true"
          >
            𝄞
          </text>

          {/* Key Signature (Armadura de Clave) */}
          {keySig.symbols.map((sym, idx) => {
            const sx = sigStartX + idx * sigStepX;
            const sy = getNoteY(sym.staffStep);
            const glyph = sym.accidental === 1 ? '♯' : '♭';
            return (
              <text
                key={`${sym.letter}-${idx}`}
                x={sx}
                y={sym.accidental === 1 ? sy + 6.5 : sy + 5.5}
                fontSize="21"
                fontWeight="600"
                fill="#292524"
                textAnchor="middle"
              >
                {glyph}
              </text>
            );
          })}

          {/* Scale Notes */}
          {notes.map((item, idx) => {
            const x = leftMargin + idx * ((svgWidth - leftMargin - rightMargin) / noteCount) + 28;
            const y = getNoteY(item.staffStep);
            const isActive = idx === activeIndex;
            const ledgers = getLedgerLines(item.staffStep);
            const accSymbol = renderedAccidentals[idx];
            const labelText = showSpanishNames ? item.note.spanish : item.note.display;
            const stemDown = item.staffStep >= 6; // B4 and above stem down

            return (
              <g
                key={`${item.midi}-${idx}`}
                onClick={() => onSelectNote(idx)}
                className="cursor-pointer group"
                role="button"
                tabIndex={0}
                aria-label={`Nota ${formatMidiOctave(item.midi, item.note)}, grado ${item.degree}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectNote(idx);
                  }
                }}
              >
                {/* Invisible generous hit target */}
                <rect
                  x={x - 26}
                  y={16}
                  width={52}
                  height={svgHeight - 24}
                  rx={8}
                  fill={isActive ? 'rgba(217, 119, 6, 0.08)' : 'transparent'}
                  className="transition-colors group-hover:fill-stone-100/80"
                />

                {/* Ledger lines */}
                {ledgers.map((lStep) => (
                  <line
                    key={lStep}
                    x1={x - 16}
                    y1={getNoteY(lStep)}
                    x2={x + 16}
                    y2={getNoteY(lStep)}
                    stroke="#78716C"
                    strokeWidth={1.4}
                  />
                ))}

                {/* Accidental (only shown if differing from key signature / previous measure accidental) */}
                {accSymbol && (
                  <text
                    x={x - 21}
                    y={y + 6}
                    fontSize="20"
                    fontWeight="600"
                    fill={isActive ? '#B45309' : item.isAltered ? '#1D4ED8' : '#292524'}
                    textAnchor="middle"
                  >
                    {accSymbol}
                  </text>
                )}

                {/* Stem */}
                <line
                  x1={stemDown ? x - 7.5 : x + 7.5}
                  y1={y}
                  x2={stemDown ? x - 7.5 : x + 7.5}
                  y2={stemDown ? y + 34 : y - 34}
                  stroke={isActive ? '#B45309' : item.isAltered ? '#1D4ED8' : '#1C1917'}
                  strokeWidth={1.8}
                />

                {/* Notehead */}
                <ellipse
                  cx={x}
                  cy={y}
                  rx={8.5}
                  ry={6}
                  transform={`rotate(-18 ${x} ${y})`}
                  fill={isActive ? '#D97706' : item.isAltered ? '#1D4ED8' : '#1C1917'}
                  className="transition-colors"
                />

                {/* Degree above */}
                <text
                  x={x}
                  y={24}
                  fontSize="11.5"
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight={isActive ? '700' : '500'}
                  fill={isActive ? '#B45309' : item.isAltered ? '#1D4ED8' : '#78716C'}
                  textAnchor="middle"
                >
                  {item.degree}
                </text>

                {/* Note Name below staff */}
                <text
                  x={x}
                  y={168}
                  fontSize="13.5"
                  fontWeight={isActive ? '700' : '600'}
                  fill={isActive ? '#92400E' : '#1C1917'}
                  textAnchor="middle"
                >
                  {labelText}
                </text>

                {/* Concert pitch subtle readout below written note */}
                <text
                  x={x}
                  y={186}
                  fontSize="10.5"
                  fontFamily="IBM Plex Mono, monospace"
                  fill="#78716C"
                  textAnchor="middle"
                >
                  Real: {showSpanishNames ? item.concertNote.spanish : item.concertNote.display}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
