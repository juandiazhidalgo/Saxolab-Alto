import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Play,
  Repeat,
  Square,
  Volume2,
} from 'lucide-react';
import { AltoSaxDiagram } from './components/AltoSaxDiagram';
import { FingeringReference } from './components/FingeringReference';
import { ActiveSection, Header } from './components/Header';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { ScaleConstructionLab } from './components/ScaleConstructionLab';
import { StaffNotation } from './components/StaffNotation';
import { TwelveKeysMatrix } from './components/TwelveKeysMatrix';
import { saxAudio } from './music/audio';
import { Analytics } from '@vercel/analytics/react';
import {
  HARMONIC_NATURAL_SCALES,
  HarmonicScaleId,
  KeySignatureMode,
  MAJOR_SEMITONES,
  MELODIC_MODES,
  PENTATONIC_DEFINITIONS,
  ROOT_CHOICES,
  RegisterMode,
  RootChoice,
  TWELVE_CANONICAL_ROOTS,
  buildHarmonicNaturalScale,
  buildMelodicScale,
  buildPentatonicScale,
  concertPcToWrittenRoot,
  getStartingMidi,
  writtenRootToConcertLabel,
  writtenToConcertMidi,
} from './music/theory';

export default function App() {
  const [activeSection, setActiveSection] = useState<ActiveSection>('pentatonics');
  const [builderMode, setBuilderMode] = useState<'pentatonics' | 'melodics' | 'harmonics'>('pentatonics');

  // Root & Transposition controls
  const [selectedRootId, setSelectedRootId] = useState<string>('C');
  const [selectionMode, setSelectionMode] = useState<'written' | 'concert'>('written');
  const [showSpanishNames, setShowSpanishNames] = useState<boolean>(false);
  const [register, setRegister] = useState<RegisterMode>('mid');
  const [includeOctave, setIncludeOctave] = useState<boolean>(true);
  const [keySigMode, setKeySigMode] = useState<KeySignatureMode>('auto');

  // Scale selectors
  const [pentatonicId, setPentatonicId] = useState(PENTATONIC_DEFINITIONS[0].id);
  const [melodicModeNumber, setMelodicModeNumber] = useState<number>(1);
  const [melodicStyle, setMelodicStyle] = useState<'jazz' | 'classical'>('jazz');
  const [harmonicId, setHarmonicId] = useState<HarmonicScaleId>('harmonic_minor');

  // Playback state
  const [activeNoteIndex, setActiveNoteIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playDirection, setPlayDirection] = useState<'asc' | 'asc-desc'>('asc-desc');
  const [tempoBpm, setTempoBpm] = useState<number>(96);
  const [metronomeOn, setMetronomeOn] = useState<boolean>(false);

  const playbackTimerRef = useRef<number | null>(null);
  const matrixRef = useRef<HTMLDivElement | null>(null);

  const selectedRoot: RootChoice = useMemo(() => {
    return ROOT_CHOICES.find((r) => r.id === selectedRootId) || ROOT_CHOICES[0];
  }, [selectedRootId]);

  const pentatonicDef = useMemo(() => {
    return (
      PENTATONIC_DEFINITIONS.find((p) => p.id === pentatonicId) ||
      PENTATONIC_DEFINITIONS[0]
    );
  }, [pentatonicId]);

  const melodicMode = useMemo(() => {
    return (
      MELODIC_MODES.find((m) => m.modeNumber === melodicModeNumber) ||
      MELODIC_MODES[0]
    );
  }, [melodicModeNumber]);

  const harmonicDef = useMemo(() => {
    return (
      HARMONIC_NATURAL_SCALES.find((h) => h.id === harmonicId) ||
      HARMONIC_NATURAL_SCALES[0]
    );
  }, [harmonicId]);

  const scaleNotes = useMemo(() => {
    if (builderMode === 'pentatonics') {
      return buildPentatonicScale(selectedRoot.note, pentatonicDef, register, includeOctave);
    }
    if (builderMode === 'melodics') {
      return buildMelodicScale(selectedRoot.note, melodicMode, register, includeOctave);
    }
    return buildHarmonicNaturalScale(selectedRoot.note, harmonicDef, register, includeOctave);
  }, [builderMode, selectedRoot, pentatonicDef, melodicMode, harmonicDef, register, includeOctave]);

  const safeActiveIndex = Math.min(activeNoteIndex, Math.max(0, scaleNotes.length - 1));
  const activeScaleNote = scaleNotes[safeActiveIndex];

  const concertRootNote = useMemo(
    () => writtenRootToConcertLabel(selectedRoot.note),
    [selectedRoot]
  );

  const stopPlayback = useCallback(() => {
    if (playbackTimerRef.current !== null) {
      window.clearTimeout(playbackTimerRef.current);
      playbackTimerRef.current = null;
    }
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    return () => {
      if (playbackTimerRef.current !== null) {
        window.clearTimeout(playbackTimerRef.current);
      }
    };
  }, []);

  // Stop playback when scale structure changes
  useEffect(() => {
    stopPlayback();
    setActiveNoteIndex(0);
  }, [builderMode, selectedRootId, pentatonicId, melodicModeNumber, harmonicId, register, includeOctave, stopPlayback]);

  const handleNavigate = (section: ActiveSection) => {
    setActiveSection(section);
    if (section === 'pentatonics') {
      setBuilderMode('pentatonics');
    } else if (section === 'melodics') {
      setBuilderMode('melodics');
    } else if (section === 'harmonics') {
      setBuilderMode('harmonics');
    } else if (section === 'matrix') {
      setTimeout(() => {
        matrixRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 40);
    }
  };

  const handleSelectRoot = (root: RootChoice) => {
    setSelectedRootId(root.id);
  };

  const handleSelectNote = (idx: number) => {
    stopPlayback();
    setActiveNoteIndex(idx);
    const target = scaleNotes[idx];
    if (target) {
      saxAudio.playSaxNote(target.concertMidi, 0.55);
    }
  };

  const handleStep = (delta: number) => {
    stopPlayback();
    const nextIdx = (safeActiveIndex + delta + scaleNotes.length) % scaleNotes.length;
    setActiveNoteIndex(nextIdx);
    saxAudio.playSaxNote(scaleNotes[nextIdx].concertMidi, 0.55);
  };

  const startPlayback = useCallback(() => {
    if (scaleNotes.length === 0) return;
    stopPlayback();
    setIsPlaying(true);

    // Build playback sequence (indices + concert MIDI overrides for classical descending)
    interface PlaybackStep {
      highlightIdx: number;
      concertMidi: number;
    }

    const ascSteps: PlaybackStep[] = scaleNotes.map((n, i) => ({
      highlightIdx: i,
      concertMidi: n.concertMidi,
    }));

    let sequence: PlaybackStep[] = [...ascSteps];

    if (playDirection === 'asc-desc') {
      if (
        builderMode === 'melodics' &&
        melodicMode.modeNumber === 1 &&
        melodicStyle === 'classical'
      ) {
        // Descending uses natural minor (b7, b6)
        const startMidi = getStartingMidi(selectedRoot.note.pitchClass, register);
        const descNaturalSemis = [10, 8, 7, 5, 3, 2, 0];
        const descSteps: PlaybackStep[] = descNaturalSemis.map((semi, idx) => ({
          highlightIdx: Math.max(0, 6 - idx),
          concertMidi: writtenToConcertMidi(startMidi + semi),
        }));
        sequence = [...ascSteps, ...descSteps];
      } else {
        const descSteps = [...ascSteps].slice(0, -1).reverse();
        sequence = [...ascSteps, ...descSteps];
      }
    }

    const stepMs = (60 / tempoBpm) * 1000;
    const noteDurSec = Math.max(0.22, (stepMs / 1000) * 0.88);
    let cursor = 0;

    const tick = () => {
      if (cursor >= sequence.length) {
        setIsPlaying(false);
        playbackTimerRef.current = null;
        return;
      }
      const step = sequence[cursor];
      setActiveNoteIndex(step.highlightIdx);
      if (metronomeOn) {
        saxAudio.playMetronomeClick(cursor === 0 || cursor === ascSteps.length);
      }
      saxAudio.playSaxNote(step.concertMidi, noteDurSec);
      cursor += 1;
      playbackTimerRef.current = window.setTimeout(tick, stepMs);
    };

    tick();
  }, [
    scaleNotes,
    stopPlayback,
    playDirection,
    builderMode,
    melodicMode.modeNumber,
    melodicStyle,
    selectedRoot.note.pitchClass,
    register,
    tempoBpm,
    metronomeOn,
  ]);

  const handleTogglePlay = () => {
    if (isPlaying) {
      stopPlayback();
    } else {
      startPlayback();
    }
  };

  const handlePlayMajorComparison = () => {
    stopPlayback();
    setIsPlaying(true);
    const startMidi = getStartingMidi(selectedRoot.note.pitchClass, register);
    const majorMidis = [...MAJOR_SEMITONES, 12].map((s) =>
      writtenToConcertMidi(startMidi + s)
    );
    const stepMs = (60 / tempoBpm) * 1000;
    let cursor = 0;

    const tick = () => {
      if (cursor >= majorMidis.length) {
        setIsPlaying(false);
        playbackTimerRef.current = null;
        return;
      }
      setActiveNoteIndex(Math.min(cursor, scaleNotes.length - 1));
      saxAudio.playSaxNote(majorMidis[cursor], Math.max(0.22, (stepMs / 1000) * 0.85));
      cursor += 1;
      playbackTimerRef.current = window.setTimeout(tick, stepMs);
    };
    tick();
  };

  const fmtName = (c: RootChoice) =>
    showSpanishNames ? c.note.spanish : c.note.display;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F4] text-stone-900">
      <Header
        activeSection={activeSection}
        onNavigate={handleNavigate}
        isPlaying={isPlaying}
        onTogglePlay={handleTogglePlay}
      />

      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
        {activeSection === 'fingerings' ? (
          <FingeringReference showSpanishNames={showSpanishNames} />
        ) : (
          <>
            {/* Intro Hero Strip + Global Workspace Controls */}
            <section className="space-y-5">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-stone-500">
                    Saxofón Alto en Mi♭ · Transposición +9 semitonos respecto al piano
                  </p>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-stone-950 mt-1 text-balance">
                    {builderMode === 'pentatonics'
                      ? 'Constructor de Escalas Pentatónicas para Saxofón Alto'
                      : builderMode === 'melodics'
                      ? 'Escalas Melódicas construidas desde la Escala Mayor'
                      : 'Escala Armónica, Menor Natural y sus Modos'}
                  </h1>
                </div>

                {/* Primary Mode Switcher + Display Preferences */}
                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <div
                    role="tablist"
                    aria-label="Tipo de constructor"
                    className="flex items-center p-1 bg-stone-200/75 rounded-lg"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={builderMode === 'pentatonics'}
                      onClick={() => {
                        setBuilderMode('pentatonics');
                        setActiveSection('pentatonics');
                      }}
                      className={`px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        builderMode === 'pentatonics'
                          ? 'bg-white text-stone-950 shadow-sm'
                          : 'text-stone-600 hover:text-stone-950'
                      }`}
                    >
                      Pentatónicas
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={builderMode === 'melodics'}
                      onClick={() => {
                        setBuilderMode('melodics');
                        setActiveSection('melodics');
                      }}
                      className={`px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        builderMode === 'melodics'
                          ? 'bg-white text-stone-950 shadow-sm'
                          : 'text-stone-600 hover:text-stone-950'
                      }`}
                    >
                      Melódicas desde Mayor
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={builderMode === 'harmonics'}
                      onClick={() => {
                        setBuilderMode('harmonics');
                        setActiveSection('harmonics');
                      }}
                      className={`px-3.5 py-1.5 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        builderMode === 'harmonics'
                          ? 'bg-white text-stone-950 shadow-sm'
                          : 'text-stone-600 hover:text-stone-950'
                      }`}
                    >
                      Armónica y Natural
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowSpanishNames((prev) => !prev)}
                    className="px-3 py-2 text-xs font-semibold rounded-lg border border-stone-300 bg-white text-stone-800 hover:bg-stone-50 transition-colors whitespace-nowrap shrink-0"
                  >
                    Nomenclatura: {showSpanishNames ? 'Do Re Mi' : 'C D E'}
                  </button>

                  <PWAInstallButton />
                </div>
              </div>

              {/* Root Key Selector Bar + Transposition Mode */}
              <div className="bg-white border border-stone-200 rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-xs font-semibold text-stone-700">
                      Tonalidad base:
                    </span>
                    <div className="flex items-center p-0.5 bg-stone-100 rounded-lg">
                      <button
                        type="button"
                        onClick={() => setSelectionMode('written')}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                          selectionMode === 'written'
                            ? 'bg-white text-stone-950 shadow-sm'
                            : 'text-stone-600 hover:text-stone-950'
                        }`}
                      >
                        Escrito en Saxo Alto
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectionMode('concert')}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                          selectionMode === 'concert'
                            ? 'bg-white text-stone-950 shadow-sm'
                            : 'text-stone-600 hover:text-stone-950'
                        }`}
                      >
                        Tono Real (Concierto)
                      </button>
                    </div>
                  </div>

                  <div className="text-xs text-stone-600 tabular-nums">
                    Saxo Alto toca en <strong className="text-stone-950">{showSpanishNames ? selectedRoot.note.spanish : selectedRoot.note.display}</strong>
                    {' · '}
                    Suena real en <strong className="text-amber-800">{showSpanishNames ? concertRootNote.spanish : concertRootNote.display}</strong>
                  </div>
                </div>

                {/* 12 Root buttons + enharmonics */}
                {selectionMode === 'written' ? (
                  <div className="flex flex-wrap gap-1.5">
                    {ROOT_CHOICES.map((choice) => {
                      const isActive = choice.id === selectedRoot.id;
                      return (
                        <button
                          key={choice.id}
                          type="button"
                          onClick={() => handleSelectRoot(choice)}
                          className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${
                            isActive
                              ? 'bg-stone-900 text-white'
                              : 'bg-stone-100 text-stone-800 hover:bg-stone-200'
                          }`}
                        >
                          {fmtName(choice)}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {TWELVE_CANONICAL_ROOTS.map((concertChoice) => {
                      const targetWritten = concertPcToWrittenRoot(concertChoice.pitchClass);
                      const isActive = targetWritten.pitchClass === selectedRoot.pitchClass;
                      return (
                        <button
                          key={`conc-${concertChoice.id}`}
                          type="button"
                          onClick={() => handleSelectRoot(targetWritten)}
                          className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${
                            isActive
                              ? 'bg-amber-600 text-white'
                              : 'bg-stone-100 text-stone-800 hover:bg-stone-200'
                          }`}
                        >
                          {fmtName(concertChoice)} real → {fmtName(targetWritten)} alto
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>

            {/* Two-Zone Educational Sandbox: Left Stage (65%) + Right Saxophone Inspector (35%) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Left / Main Stage */}
              <div className="lg:col-span-8 flex flex-col gap-5">
                {/* Scale Family / Mode Selector */}
                <div className="bg-white border border-stone-200 rounded-xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-stone-700">
                      {builderMode === 'pentatonics'
                        ? 'Selecciona la familia pentatónica (11 escalas)'
                        : builderMode === 'melodics'
                        ? 'Selecciona el modo de la escala melódica (7 modos)'
                        : 'Selecciona escala armónica, natural o sus modos (10 escalas)'}
                    </span>

                    <div className="flex items-center gap-2">
                      <span className="text-xs text-stone-500">Registro:</span>
                      <div className="flex items-center p-0.5 bg-stone-100 rounded-lg">
                        {(
                          [
                            { id: 'low', label: 'Grave' },
                            { id: 'mid', label: 'Medio' },
                            { id: 'high', label: 'Agudo' },
                          ] as { id: RegisterMode; label: string }[]
                        ).map((reg) => (
                          <button
                            key={reg.id}
                            type="button"
                            onClick={() => setRegister(reg.id)}
                            className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                              register === reg.id
                                ? 'bg-white text-stone-950 shadow-sm'
                                : 'text-stone-600 hover:text-stone-950'
                            }`}
                          >
                            {reg.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {builderMode === 'pentatonics' ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                      {PENTATONIC_DEFINITIONS.map((def) => {
                        const isSelected = def.id === pentatonicId;
                        return (
                          <button
                            key={def.id}
                            type="button"
                            onClick={() => setPentatonicId(def.id)}
                            className={`p-2.5 rounded-lg border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${
                              isSelected
                                ? 'bg-amber-50 border-amber-500 text-amber-950'
                                : 'bg-stone-50/70 border-stone-200 text-stone-800 hover:bg-stone-100'
                            }`}
                          >
                            <span className="block text-xs font-bold leading-snug">
                              {def.name}
                            </span>
                            <span className="block text-[11px] font-mono text-stone-500 mt-0.5">
                              {def.degrees.join(' · ')}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : builderMode === 'melodics' ? (
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                      {MELODIC_MODES.map((m) => {
                        const isSelected = m.modeNumber === melodicModeNumber;
                        return (
                          <button
                            key={m.modeNumber}
                            type="button"
                            onClick={() => setMelodicModeNumber(m.modeNumber)}
                            className={`p-2.5 rounded-lg border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${
                              isSelected
                                ? 'bg-amber-50 border-amber-500 text-amber-950'
                                : 'bg-stone-50/70 border-stone-200 text-stone-800 hover:bg-stone-100'
                            }`}
                          >
                            <span className="block text-[10px] font-mono text-stone-500">
                              Modo {m.modeNumber}
                            </span>
                            <span className="block text-xs font-bold leading-snug mt-0.5">
                              {m.name}
                            </span>
                            <span className="block text-[11px] font-mono text-stone-500 mt-0.5 truncate">
                              {m.chordFit}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {HARMONIC_NATURAL_SCALES.map((h) => {
                        const isSelected = h.id === harmonicId;
                        return (
                          <button
                            key={h.id}
                            type="button"
                            onClick={() => setHarmonicId(h.id)}
                            className={`p-2.5 rounded-lg border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${
                              isSelected
                                ? 'bg-amber-50 border-amber-500 text-amber-950'
                                : 'bg-stone-50/70 border-stone-200 text-stone-800 hover:bg-stone-100'
                            }`}
                          >
                            <span className="block text-xs font-bold leading-snug">
                              {h.name}
                            </span>
                            <span className="block text-[11px] font-mono text-stone-500 mt-0.5 truncate">
                              {h.degrees.join(' · ')}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Scale Construction Derivation Lab */}
                <ScaleConstructionLab
                  mode={builderMode}
                  rootNote={selectedRoot.note}
                  scaleNotes={scaleNotes}
                  activeIndex={safeActiveIndex}
                  onSelectNote={handleSelectNote}
                  showSpanishNames={showSpanishNames}
                  pentatonicDef={pentatonicDef}
                  melodicMode={melodicMode}
                  melodicStyle={melodicStyle}
                  onChangeMelodicStyle={setMelodicStyle}
                  harmonicDef={harmonicDef}
                  onPlayMajorComparison={handlePlayMajorComparison}
                />

                {/* Interactive Musical Staff */}
                <StaffNotation
                  notes={scaleNotes}
                  rootNote={selectedRoot.note}
                  isMinorScale={scaleNotes.some((n) => n.degree === '♭3')}
                  keySigMode={keySigMode}
                  onChangeKeySigMode={setKeySigMode}
                  activeIndex={safeActiveIndex}
                  onSelectNote={handleSelectNote}
                  showSpanishNames={showSpanishNames}
                />

                {/* Playback & Practice Deck */}
                <div className="bg-white border border-stone-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleStep(-1)}
                      className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100 transition-colors"
                      aria-label="Nota anterior"
                      title="Nota anterior"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={handleTogglePlay}
                      className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
                        isPlaying
                          ? 'bg-stone-900 text-white hover:bg-stone-800'
                          : 'bg-amber-600 text-white hover:bg-amber-700'
                      }`}
                    >
                      {isPlaying ? (
                        <>
                          <Square className="w-3.5 h-3.5 fill-current" />
                          <span>Detener</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>Reproducir escala</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleStep(1)}
                      className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100 transition-colors"
                      aria-label="Nota siguiente"
                      title="Nota siguiente"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setPlayDirection((d) => (d === 'asc' ? 'asc-desc' : 'asc'))
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                        playDirection === 'asc-desc'
                          ? 'bg-stone-900 text-white border-stone-900'
                          : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
                      }`}
                    >
                      <Repeat className="w-3.5 h-3.5" />
                      <span>{playDirection === 'asc-desc' ? 'Sube y baja' : 'Solo sube'}</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <label className="flex items-center gap-2.5 text-xs text-stone-700">
                      <span className="font-medium whitespace-nowrap tabular-nums">
                        Tempo: <strong className="font-mono">{tempoBpm} BPM</strong>
                      </span>
                      <input
                        type="range"
                        min={56}
                        max={180}
                        step={4}
                        value={tempoBpm}
                        onChange={(e) => setTempoBpm(Number(e.target.value))}
                        className="w-24 sm:w-28 accent-amber-600 cursor-pointer"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={() => setMetronomeOn((m) => !m)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                        metronomeOn
                          ? 'bg-amber-50 border-amber-300 text-amber-900'
                          : 'bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100'
                      }`}
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Metrónomo: {metronomeOn ? 'Sí' : 'No'}</span>
                    </button>

                    <label className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-700 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={includeOctave}
                        onChange={(e) => setIncludeOctave(e.target.checked)}
                        className="rounded accent-amber-600"
                      />
                      <span>Incluir octava</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Right Inspector: Live Alto Saxophone Fingering Diagram */}
              <div className="lg:col-span-4">
                {activeScaleNote && (
                  <AltoSaxDiagram
                    activeNote={activeScaleNote}
                    showSpanishNames={showSpanishNames}
                    onPlayNote={() => saxAudio.playSaxNote(activeScaleNote.concertMidi, 0.55)}
                  />
                )}
              </div>
            </div>

            {/* Complete 12-Key Matrix for the selected scale */}
            <div ref={matrixRef} className="scroll-mt-20">
              <TwelveKeysMatrix
                mode={builderMode}
                selectedRoot={selectedRoot}
                pentatonicDef={pentatonicDef}
                melodicMode={melodicMode}
                harmonicDef={harmonicDef}
                register={register}
                showSpanishNames={showSpanishNames}
                onSelectKeyAndLoad={(root) => {
                  handleSelectRoot(root);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onPlaySingleMidi={(concertMidi) => saxAudio.playSaxNote(concertMidi, 0.5)}
              />
            </div>
          </>
        )}
      </main>

      <footer className="border-t border-stone-200 bg-white/60 mt-12">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-wrap items-center justify-between gap-3 text-xs text-stone-500">
          <span>SaxoLab Alto · Constructor teórico y práctico para Saxofón Alto en Mi♭</span>
          <span className="font-mono tabular-nums">
            Afinación de referencia: A4 = 440 Hz (Sonido real = Escrito − 9 semitonos)
          </span>
        </div>
      </footer>

      <OfflineIndicator />
      <Analytics />
    </div>
  );
}
