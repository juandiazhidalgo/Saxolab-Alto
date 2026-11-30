import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { SaxKeyId, getAltoFingering } from '../music/altoFingerings';
import { ScaleNote, formatMidiOctave, midiToFrequency } from '../music/theory';

interface AltoSaxDiagramProps {
  activeNote: ScaleNote;
  showSpanishNames: boolean;
  onPlayNote: () => void;
}

export const AltoSaxDiagram: React.FC<AltoSaxDiagramProps> = ({
  activeNote,
  showSpanishNames,
  onPlayNote,
}) => {
  const [useAlternate, setUseAlternate] = useState(false);
  const fingering = getAltoFingering(activeNote.midi);
  const activeKeys: SaxKeyId[] =
    useAlternate && fingering.alternate ? fingering.alternate.keys : fingering.keys;

  const isPressed = (key: SaxKeyId) => activeKeys.includes(key);
  const freq = midiToFrequency(activeNote.concertMidi);

  const keyFill = (key: SaxKeyId, defaultFill = '#FFFFFF') =>
    isPressed(key) ? '#D97706' : defaultFill;
  const keyStroke = (key: SaxKeyId) => (isPressed(key) ? '#78350F' : '#57534E');
  const keyTextFill = (key: SaxKeyId) => (isPressed(key) ? '#FFFFFF' : '#44403C');

  return (
    <aside className="bg-white border border-stone-200 rounded-xl p-5 flex flex-col justify-between h-full">
      <div>
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-stone-100">
          <div>
            <p className="text-xs font-medium text-stone-500">
              Digitación · Saxofón Alto (Mi♭)
            </p>
            <div className="flex items-baseline gap-2.5 mt-1">
              <h3 className="font-display text-2xl font-bold text-stone-950 tabular-nums">
                {showSpanishNames
                  ? activeNote.note.spanish
                  : formatMidiOctave(activeNote.midi, activeNote.note)}
              </h3>
              <span className="text-sm font-mono text-stone-500 tabular-nums">
                Grado {activeNote.degree}
              </span>
            </div>
            <p className="text-xs text-stone-600 mt-1 tabular-nums">
              Sonido real: <strong className="text-stone-900">{formatMidiOctave(activeNote.concertMidi, activeNote.concertNote)}</strong>
              {' · '}
              <span className="font-mono">{freq.toFixed(1)} Hz</span>
            </p>
          </div>

          <button
            type="button"
            onClick={onPlayNote}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-stone-100 text-stone-900 hover:bg-amber-100 hover:text-amber-900 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
            title="Escuchar esta nota"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Sonar</span>
          </button>
        </div>

        {/* Interactive Alto Sax Keywork SVG */}
        <div className="my-4 flex justify-center">
          <svg
            viewBox="0 0 260 410"
            className="w-full max-w-[250px] h-auto select-none"
            role="img"
            aria-label={`Diagrama de digitación para ${fingering.writtenLabel}`}
          >
            {/* Subtle Saxophone Body Backbone */}
            <rect
              x="108"
              y="26"
              width="44"
              height="364"
              rx="22"
              fill="#FAF8F5"
              stroke="#E7E5E4"
              strokeWidth="1.5"
            />

            {/* Zone Divider: Left Hand / Right Hand */}
            <line
              x1="62"
              y1="218"
              x2="198"
              y2="218"
              stroke="#E7E5E4"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
            <text x="16" y="130" fontSize="10" fontWeight="600" fill="#78716C">
              M. IZQ
            </text>
            <text x="16" y="295" fontSize="10" fontWeight="600" fill="#78716C">
              M. DER
            </text>

            {/* Octave Key (Top Left Thumb) */}
            <g>
              <rect
                x="56"
                y="24"
                width="30"
                height="22"
                rx="6"
                fill={keyFill('oct')}
                stroke={keyStroke('oct')}
                strokeWidth="2"
              />
              <text
                x="71"
                y="38"
                fontSize="10"
                fontWeight="700"
                textAnchor="middle"
                fill={keyTextFill('oct')}
              >
                OCT
              </text>
            </g>

            {/* Front F (X) */}
            <g>
              <ellipse
                cx="130"
                cy="42"
                rx="11"
                ry="8"
                fill={keyFill('frontF')}
                stroke={keyStroke('frontF')}
                strokeWidth="1.8"
              />
              <text
                x="130"
                y="45.5"
                fontSize="9.5"
                fontWeight="700"
                textAnchor="middle"
                fill={keyTextFill('frontF')}
              >
                X
              </text>
            </g>

            {/* Left Hand Palm Keys (Top: D#, Middle: D, Bottom: F) */}
            <g>
              <rect
                x="162"
                y="32"
                width="26"
                height="16"
                rx="8"
                transform="rotate(-18 175 40)"
                fill={keyFill('palmEb')}
                stroke={keyStroke('palmEb')}
                strokeWidth="1.7"
              />
              <text x="196" y="42" fontSize="9" fontWeight="600" fill={isPressed('palmEb') ? '#B45309' : '#78716C'}>
                P. D♯
              </text>

              <rect
                x="164"
                y="54"
                width="26"
                height="16"
                rx="8"
                transform="rotate(-18 177 62)"
                fill={keyFill('palmD')}
                stroke={keyStroke('palmD')}
                strokeWidth="1.7"
              />
              <text x="198" y="65" fontSize="9" fontWeight="600" fill={isPressed('palmD') ? '#B45309' : '#78716C'}>
                P. D
              </text>

              <rect
                x="160"
                y="76"
                width="26"
                height="16"
                rx="8"
                transform="rotate(-18 173 84)"
                fill={keyFill('palmF')}
                stroke={keyStroke('palmF')}
                strokeWidth="1.7"
              />
              <text x="194" y="88" fontSize="9" fontWeight="600" fill={isPressed('palmF') ? '#B45309' : '#78716C'}>
                P. F
              </text>
            </g>

            {/* Left Hand Main Keys: 1, Bis Bb, 2, 3 */}
            <g>
              {/* LH 1 (B) */}
              <circle
                cx="130"
                cy="74"
                r="17"
                fill={keyFill('lh1')}
                stroke={keyStroke('lh1')}
                strokeWidth="2.2"
              />
              <text
                x="130"
                y="78"
                fontSize="12"
                fontWeight="700"
                textAnchor="middle"
                fill={keyTextFill('lh1')}
              >
                1
              </text>

              {/* Bis Bb */}
              <circle
                cx="130"
                cy="102"
                r="9.5"
                fill={keyFill('bis')}
                stroke={keyStroke('bis')}
                strokeWidth="1.8"
              />
              <text
                x="130"
                y="105.5"
                fontSize="8.5"
                fontWeight="700"
                textAnchor="middle"
                fill={keyTextFill('bis')}
              >
                Bis
              </text>

              {/* LH 2 (A) */}
              <circle
                cx="130"
                cy="132"
                r="17"
                fill={keyFill('lh2')}
                stroke={keyStroke('lh2')}
                strokeWidth="2.2"
              />
              <text
                x="130"
                y="136"
                fontSize="12"
                fontWeight="700"
                textAnchor="middle"
                fill={keyTextFill('lh2')}
              >
                2
              </text>

              {/* LH 3 (G) */}
              <circle
                cx="130"
                cy="176"
                r="17"
                fill={keyFill('lh3')}
                stroke={keyStroke('lh3')}
                strokeWidth="2.2"
              />
              <text
                x="130"
                y="180"
                fontSize="12"
                fontWeight="700"
                textAnchor="middle"
                fill={keyTextFill('lh3')}
              >
                3
              </text>
            </g>

            {/* Left Hand Pinky Table (G#, C#, B, Bb) */}
            <g>
              {/* G# top */}
              <rect
                x="166"
                y="150"
                width="34"
                height="16"
                rx="4"
                fill={keyFill('gSharp')}
                stroke={keyStroke('gSharp')}
                strokeWidth="1.8"
              />
              <text
                x="183"
                y="161"
                fontSize="9.5"
                fontWeight="700"
                textAnchor="middle"
                fill={keyTextFill('gSharp')}
              >
                Sol♯
              </text>

              {/* B inner-left */}
              <rect
                x="162"
                y="170"
                width="20"
                height="24"
                rx="4"
                fill={keyFill('pinkyB')}
                stroke={keyStroke('pinkyB')}
                strokeWidth="1.8"
              />
              <text
                x="172"
                y="185"
                fontSize="8.5"
                fontWeight="700"
                textAnchor="middle"
                fill={keyTextFill('pinkyB')}
              >
                Si
              </text>

              {/* C# outer-right */}
              <rect
                x="185"
                y="170"
                width="20"
                height="24"
                rx="4"
                fill={keyFill('pinkyCSharp')}
                stroke={keyStroke('pinkyCSharp')}
                strokeWidth="1.8"
              />
              <text
                x="195"
                y="185"
                fontSize="8.5"
                fontWeight="700"
                textAnchor="middle"
                fill={keyTextFill('pinkyCSharp')}
              >
                Do♯
              </text>

              {/* Low Bb bottom */}
              <rect
                x="166"
                y="197"
                width="34"
                height="15"
                rx="4"
                fill={keyFill('pinkyBb')}
                stroke={keyStroke('pinkyBb')}
                strokeWidth="1.8"
              />
              <text
                x="183"
                y="207.5"
                fontSize="9"
                fontWeight="700"
                textAnchor="middle"
                fill={keyTextFill('pinkyBb')}
              >
                Si♭
              </text>
            </g>

            {/* Right Hand Side Keys (High E, Side C, Side Bb) */}
            <g>
              <rect
                x="76"
                y="192"
                width="14"
                height="22"
                rx="7"
                fill={keyFill('highE')}
                stroke={keyStroke('highE')}
                strokeWidth="1.7"
              />
              <text x="61" y="206" fontSize="9" fontWeight="600" fill={isPressed('highE') ? '#B45309' : '#78716C'}>
                E
              </text>

              <rect
                x="76"
                y="222"
                width="14"
                height="22"
                rx="7"
                fill={keyFill('sideC')}
                stroke={keyStroke('sideC')}
                strokeWidth="1.7"
              />
              <text x="58" y="236" fontSize="9" fontWeight="600" fill={isPressed('sideC') ? '#B45309' : '#78716C'}>
                Tc
              </text>

              <rect
                x="76"
                y="249"
                width="14"
                height="22"
                rx="7"
                fill={keyFill('sideBb')}
                stroke={keyStroke('sideBb')}
                strokeWidth="1.7"
              />
              <text x="58" y="263" fontSize="9" fontWeight="600" fill={isPressed('sideBb') ? '#B45309' : '#78716C'}>
                Ta
              </text>
            </g>

            {/* Right Hand Main Stack: 4, 5, 6 + Side F# */}
            <g>
              <circle
                cx="130"
                cy="248"
                r="17"
                fill={keyFill('rh1')}
                stroke={keyStroke('rh1')}
                strokeWidth="2.2"
              />
              <text
                x="130"
                y="252"
                fontSize="12"
                fontWeight="700"
                textAnchor="middle"
                fill={keyTextFill('rh1')}
              >
                4
              </text>

              <circle
                cx="130"
                cy="292"
                r="17"
                fill={keyFill('rh2')}
                stroke={keyStroke('rh2')}
                strokeWidth="2.2"
              />
              <text
                x="130"
                y="296"
                fontSize="12"
                fontWeight="700"
                textAnchor="middle"
                fill={keyTextFill('rh2')}
              >
                5
              </text>

              {/* Side F# (Tf) */}
              <rect
                x="80"
                y="296"
                width="13"
                height="24"
                rx="6"
                fill={keyFill('sideFSharp')}
                stroke={keyStroke('sideFSharp')}
                strokeWidth="1.7"
              />
              <text x="60" y="311" fontSize="9" fontWeight="600" fill={isPressed('sideFSharp') ? '#B45309' : '#78716C'}>
                Fa♯
              </text>

              <circle
                cx="130"
                cy="336"
                r="17"
                fill={keyFill('rh3')}
                stroke={keyStroke('rh3')}
                strokeWidth="2.2"
              />
              <text
                x="130"
                y="340"
                fontSize="12"
                fontWeight="700"
                textAnchor="middle"
                fill={keyTextFill('rh3')}
              >
                6
              </text>
            </g>

            {/* Right Hand Pinky Keys: Low Eb, Low C */}
            <g>
              <rect
                x="162"
                y="342"
                width="30"
                height="16"
                rx="8"
                fill={keyFill('lowEb')}
                stroke={keyStroke('lowEb')}
                strokeWidth="1.8"
              />
              <text
                x="177"
                y="353.5"
                fontSize="9"
                fontWeight="700"
                textAnchor="middle"
                fill={keyTextFill('lowEb')}
              >
                Mi♭
              </text>

              <rect
                x="162"
                y="364"
                width="30"
                height="16"
                rx="8"
                fill={keyFill('lowC')}
                stroke={keyStroke('lowC')}
                strokeWidth="1.8"
              />
              <text
                x="177"
                y="375.5"
                fontSize="9"
                fontWeight="700"
                textAnchor="middle"
                fill={keyTextFill('lowC')}
              >
                Do
              </text>
            </g>
          </svg>
        </div>
      </div>

      {(fingering.alternate || fingering.registerTip) && (
        <div className="pt-3 border-t border-stone-100 space-y-2.5">
          {fingering.alternate && (
            <button
              type="button"
              onClick={() => setUseAlternate((prev) => !prev)}
              className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                useAlternate
                  ? 'bg-amber-50 border-amber-300 text-amber-900'
                  : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
              }`}
            >
              {useAlternate ? 'Volver a digitación estándar' : fingering.alternate.label}
            </button>
          )}

          {fingering.registerTip && (
            <p className="text-xs text-stone-600 bg-stone-50 border border-stone-200/80 rounded-lg px-3 py-2">
              {fingering.registerTip}
            </p>
          )}
        </div>
      )}
    </aside>
  );
};
