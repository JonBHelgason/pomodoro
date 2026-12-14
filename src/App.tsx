import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Flame,
  Flower2,
  Moon,
  Pause,
  PictureInPicture2,
  Play,
  Plus,
  RotateCcw,
  Settings,
  SkipForward,
  Sparkles,
  Sprout,
  Sun,
  Timer,
  Waves,
} from 'lucide-react';
import {
  ActiveFocus,
  GrownPlant,
  ParkingLotItem,
  PlantSpeciesId,
  TimerMode,
  TimerPhase,
  UserSettings,
} from './types';
import {
  createBackupPayload,
  loadActiveFocus,
  loadParkingLot,
  loadPlants,
  loadSettings,
  makeId,
  parseBackupPayload,
  saveActiveFocus,
  saveParkingLot,
  savePlants,
  saveSettings,
} from './utils/storage';
import {
  getTierForMinutes,
  getVisualGrowthProgress,
  pickSpecies,
  SPECIES_MAP,
  TIER_META,
} from './utils/plants';
import { audioEngine } from './utils/audio';
import { sendGentleNotification } from './utils/notifications';
import { FloatingPipController, isPipSupported } from './utils/pip';
import { TerrariumStage } from './components/TerrariumStage';
import { FocusCard } from './components/FocusCard';
import { BrainDumpBox } from './components/BrainDumpBox';
import { SoundscapeMixer } from './components/SoundscapeMixer';
import { GreenhouseShelf } from './components/GreenhouseShelf';
import { SettingsModal } from './components/SettingsModal';

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const mm = String(mins).padStart(2, '0');
  const ss = String(secs).padStart(2, '0');
  return hrs > 0 ? `${hrs}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function App() {
  const [tab, setTab] = useState<'timer' | 'greenhouse'>('timer');
  const [settings, setSettings] = useState<UserSettings>(() => loadSettings());
  const [plants, setPlants] = useState<GrownPlant[]>(() => loadPlants());
  const [activeFocus, setActiveFocus] = useState<ActiveFocus>(() =>
    loadActiveFocus()
  );
  const [parkingLot, setParkingLot] = useState<ParkingLotItem[]>(() =>
    loadParkingLot()
  );

  // Timer state
  const [mode, setMode] = useState<TimerMode>('ignite');
  const [phase, setPhase] = useState<TimerPhase>('focus');
  const [isRunning, setIsRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [targetSeconds, setTargetSeconds] = useState<number | null>(5 * 60);
  const [currentSpecies, setCurrentSpecies] = useState<PlantSpeciesId>(() =>
    pickSpecies(loadSettings().preferredSpecies)
  );
  const [ignitionPromptOpen, setIgnitionPromptOpen] = useState(false);

  // UI state
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [audioMuted, setAudioMuted] = useState(false);
  const [pipOpen, setPipOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Refs for drift-free timestamp ticking
  const lastTickRef = useRef<number | null>(null);
  const halfwayFiredRef = useRef(false);
  const pipRef = useRef<FloatingPipController | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 4600);
  }, []);

  // Theme sync
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        settings.theme === 'dark' ? '#101814' : '#faf7f2'
      );
    }
  }, [settings.theme]);

  // Persistence sync
  useEffect(() => saveSettings(settings), [settings]);
  useEffect(() => savePlants(plants), [plants]);
  useEffect(() => saveActiveFocus(activeFocus), [activeFocus]);
  useEffect(() => saveParkingLot(parkingLot), [parkingLot]);

  // Audio soundscape sync: plays only while the timer is actively running
  useEffect(() => {
    audioEngine.setMuted(audioMuted || !isRunning);
    audioEngine.updateLevels(settings.soundscapes);
  }, [settings.soundscapes, audioMuted, isRunning]);

  const harvestPlant = useCallback(
    (focusedSecs: number, usedMode: TimerMode, earlyStop: boolean) => {
      const minutes = Math.max(1, Math.round(focusedSecs / 60));
      const tier = getTierForMinutes(minutes);
      const newPlant: GrownPlant = {
        id: makeId(),
        species: currentSpecies,
        tier,
        minutesFocused: minutes,
        mode: usedMode,
        taskLabel: activeFocus.title.trim(),
        completedAt: new Date().toISOString(),
        earlyStop,
      };
      setPlants((prev) => [newPlant, ...prev]);
      const spName = SPECIES_MAP[currentSpecies].name;
      const tierLabel = TIER_META[tier].label;
      showToast(
        earlyStop
          ? `Zero-guilt harvest! ${tierLabel} ${spName} (${minutes}m) added to your greenhouse.`
          : `Bloomed a ${tierLabel} ${spName} (${minutes}m) in your greenhouse!`
      );
      setCurrentSpecies(pickSpecies(settings.preferredSpecies));
    },
    [
      activeFocus.title,
      currentSpecies,
      settings.preferredSpecies,
      showToast,
    ]
  );

  const startBreak = useCallback(
    (breakMinutes: number) => {
      setPhase('break');
      setElapsedSeconds(0);
      setTargetSeconds(Math.max(1, breakMinutes) * 60);
      setIsRunning(true);
      lastTickRef.current = Date.now();
      halfwayFiredRef.current = false;
      setIgnitionPromptOpen(false);
    },
    []
  );

  const resetToMode = useCallback(
    (nextMode: TimerMode) => {
      setMode(nextMode);
      setPhase('focus');
      setIsRunning(false);
      setElapsedSeconds(0);
      setIgnitionPromptOpen(false);
      lastTickRef.current = null;
      halfwayFiredRef.current = false;
      if (nextMode === 'ignite') {
        setTargetSeconds(5 * 60);
      } else if (nextMode === 'pomodoro') {
        setTargetSeconds(settings.pomodoroMinutes * 60);
      } else {
        setTargetSeconds(null);
      }
    },
    [settings.pomodoroMinutes]
  );

  // Sync Pomodoro target if user changes settings while idle
  useEffect(() => {
    if (!isRunning && phase === 'focus' && elapsedSeconds === 0) {
      if (mode === 'pomodoro') {
        setTargetSeconds(settings.pomodoroMinutes * 60);
      } else if (mode === 'ignite') {
        setTargetSeconds(5 * 60);
      } else {
        setTargetSeconds(null);
      }
    }
  }, [
    settings.pomodoroMinutes,
    isRunning,
    phase,
    elapsedSeconds,
    mode,
  ]);

  // Drift-free timer loop
  useEffect(() => {
    if (!isRunning) {
      lastTickRef.current = null;
      return;
    }

    lastTickRef.current = Date.now();

    const interval = window.setInterval(() => {
      const now = Date.now();
      const prev = lastTickRef.current ?? now;
      const deltaSec = (now - prev) / 1000;
      if (deltaSec < 0.25) return;
      lastTickRef.current = now;

      setElapsedSeconds((curr) => {
        const next = curr + deltaSec;

        // Halfway gentle nudge
        if (
          phase === 'focus' &&
          targetSeconds &&
          settings.halfwayNudgeEnabled &&
          !halfwayFiredRef.current &&
          next >= targetSeconds / 2
        ) {
          halfwayFiredRef.current = true;
          audioEngine.playHalfwayNudge(settings.chimesEnabled);
        }

        // Check countdown completion
        if (targetSeconds !== null && next >= targetSeconds) {
          window.setTimeout(() => {
            setIsRunning(false);
            if (phase === 'focus') {
              if (mode === 'ignite') {
                audioEngine.playIgnitionChime(settings.chimesEnabled);
                sendGentleNotification(
                  settings.notificationsEnabled,
                  '5-min Ignition Complete!',
                  'You broke the friction! Keep flowing or harvest your sprout.'
                );
                setIgnitionPromptOpen(true);
              } else {
                audioEngine.playCompleteChime(settings.chimesEnabled);
                sendGentleNotification(
                  settings.notificationsEnabled,
                  'Focus Session Complete',
                  `Your ${SPECIES_MAP[currentSpecies].name} is ready for the greenhouse!`
                );
                harvestPlant(targetSeconds, mode, false);
                startBreak(settings.shortBreakMinutes);
              }
            } else {
              // Break finished
              audioEngine.playStartChime(settings.chimesEnabled);
              sendGentleNotification(
                settings.notificationsEnabled,
                'Break Complete',
                'Whenever you are ready, your greenhouse is here.'
              );
              showToast('Break complete! Ready for another gentle start?');
              resetToMode(mode);
            }
          }, 0);
          return targetSeconds;
        }

        return next;
      });
    }, 300);

    return () => window.clearInterval(interval);
  }, [
    isRunning,
    phase,
    targetSeconds,
    mode,
    settings.chimesEnabled,
    settings.halfwayNudgeEnabled,
    settings.notificationsEnabled,
    settings.shortBreakMinutes,
    currentSpecies,
    harvestPlant,
    startBreak,
    resetToMode,
    showToast,
  ]);

  const toggleRun = useCallback(() => {
    if (ignitionPromptOpen) return;
    setIsRunning((prev) => {
      if (!prev) {
        if (elapsedSeconds === 0 && phase === 'focus') {
          audioEngine.playStartChime(settings.chimesEnabled);
        }
        lastTickRef.current = Date.now();
      }
      return !prev;
    });
  }, [elapsedSeconds, ignitionPromptOpen, phase, settings.chimesEnabled]);

  const extendPomodoroFiveMin = () => {
    if (targetSeconds === null) return;
    setTargetSeconds((prev) => (prev ?? 0) + 5 * 60);
    showToast('+5 minutes added — ride that hyperfocus wave!');
  };

  // Seamless Ignition Rollover Actions
  const rolloverToFlowmodoro = () => {
    setIgnitionPromptOpen(false);
    setMode('flowmodoro');
    setTargetSeconds(null);
    setIsRunning(true);
    lastTickRef.current = Date.now();
    showToast('Momentum unlocked! Rolling smoothly into Flowmodoro.');
  };

  const rolloverToPomodoro = () => {
    const fullSec = Math.max(10, settings.pomodoroMinutes) * 60;
    setIgnitionPromptOpen(false);
    setMode('pomodoro');
    setTargetSeconds(fullSec);
    setIsRunning(true);
    lastTickRef.current = Date.now();
    showToast(`Extended to a ${settings.pomodoroMinutes}-minute Pomodoro!`);
  };

  const harvestIgnitionAndRest = () => {
    setIgnitionPromptOpen(false);
    harvestPlant(elapsedSeconds, 'ignite', false);
    startBreak(Math.min(5, settings.shortBreakMinutes));
  };

  const earnedBreakMinutes = useMemo(() => {
    if (mode !== 'flowmodoro' || phase !== 'focus') return 0;
    const focusedMins = elapsedSeconds / 60;
    if (focusedMins < 1) return 0;
    return Math.max(2, Math.round(focusedMins / settings.flowDivisor));
  }, [mode, phase, elapsedSeconds, settings.flowDivisor]);

  const finishFlowmodoro = () => {
    if (elapsedSeconds < 30) {
      resetToMode('flowmodoro');
      return;
    }
    const breakMins = Math.max(
      2,
      Math.round(elapsedSeconds / 60 / settings.flowDivisor)
    );
    audioEngine.playCompleteChime(settings.chimesEnabled);
    harvestPlant(elapsedSeconds, 'flowmodoro', false);
    startBreak(breakMins);
  };

  const harvestEarly = () => {
    setIsRunning(false);
    if (elapsedSeconds >= 45) {
      audioEngine.playIgnitionChime(settings.chimesEnabled);
      harvestPlant(elapsedSeconds, mode, true);
    }
    resetToMode(mode);
  };

  // Display values
  const displaySeconds =
    targetSeconds !== null
      ? Math.max(0, Math.ceil(targetSeconds - elapsedSeconds))
      : Math.floor(elapsedSeconds);
  const displayTime = formatClock(displaySeconds);

  const ringProgress =
    targetSeconds !== null && targetSeconds > 0
      ? Math.min(1, elapsedSeconds / targetSeconds)
      : Math.min(1, elapsedSeconds / (45 * 60));

  const visualGrowth = getVisualGrowthProgress(elapsedSeconds, targetSeconds);

  const phaseLabel =
    phase === 'break'
      ? 'Gentle Break'
      : mode === 'ignite'
        ? '5-Min Ignition'
        : mode === 'flowmodoro'
          ? 'Flowmodoro'
          : 'Pomodoro';

  // Document title sync
  useEffect(() => {
    if (isRunning || elapsedSeconds > 0) {
      document.title = `${displayTime} · ${phaseLabel} — SproutFlow`;
    } else {
      document.title = 'SproutFlow — Cozy Focus Terrarium';
    }
  }, [displayTime, isRunning, elapsedSeconds, phaseLabel]);

  // Floating Picture-in-Picture sync
  useEffect(() => {
    if (pipRef.current?.isOpen()) {
      pipRef.current.update({
        displayTime,
        phaseLabel,
        taskLabel: activeFocus.title.trim() || 'Quiet Focus',
        isRunning,
        progress: ringProgress,
      });
    }
  }, [displayTime, phaseLabel, activeFocus.title, isRunning, ringProgress]);

  const togglePip = async () => {
    if (!isPipSupported()) {
      showToast(
        'Floating PiP requires Chrome or Edge desktop. You can still install SproutFlow as a standalone PWA window!'
      );
      return;
    }
    if (!pipRef.current) {
      pipRef.current = new FloatingPipController();
    }
    if (pipRef.current.isOpen()) {
      pipRef.current.close();
      setPipOpen(false);
      return;
    }
    const ok = await pipRef.current.open(
      {
        displayTime,
        phaseLabel,
        taskLabel: activeFocus.title.trim() || 'Quiet Focus',
        isRunning,
        progress: ringProgress,
      },
      toggleRun,
      () => setPipOpen(false),
      () => setPipOpen(false)
    );
    setPipOpen(ok);
  };

  const handleReturnFocusToBrainDump = () => {
    const trimmed = activeFocus.title.trim();
    if (trimmed) {
      setParkingLot((prev) => [
        {
          id: makeId(),
          text: trimmed,
          createdAt: new Date().toISOString(),
          done: false,
        },
        ...prev,
      ]);
      showToast('Moved back to Brain Dump — pick it up whenever you are ready.');
    }
    setActiveFocus({ title: '', steps: [] });
  };

  const handleCompleteActiveFocus = () => {
    const trimmed = activeFocus.title.trim();
    if (trimmed) {
      setParkingLot((prev) => [
        {
          id: makeId(),
          text: trimmed,
          createdAt: new Date().toISOString(),
          done: true,
        },
        ...prev,
      ]);
    }
    setActiveFocus({ title: '', steps: [] });
    audioEngine.playIgnitionChime(settings.chimesEnabled);
    showToast('Nice win! Finished and saved in Brain Dump Archive.');
  };

  const handlePromoteToFocus = (text: string, id: string) => {
    const prevTitle = activeFocus.title.trim();
    setParkingLot((prev) => {
      const withoutPromoted = prev.filter((item) => item.id !== id);
      if (prevTitle && prevTitle !== text) {
        return [
          {
            id: makeId(),
            text: prevTitle,
            createdAt: new Date().toISOString(),
            done: false,
          },
          ...withoutPromoted,
        ];
      }
      return withoutPromoted;
    });
    setActiveFocus({ title: text, steps: [] });
    showToast(
      prevTitle && prevTitle !== text
        ? 'Swapped! Previous focus parked safely back in Brain Dump.'
        : 'Moved parked thought into your Active Focus.'
    );
  };

  // Backup Export / Import
  const handleExportBackup = () => {
    const payload = createBackupPayload(
      plants,
      activeFocus,
      parkingLot,
      settings
    );
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sproutflow-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Greenhouse backup exported!');
  };

  const handleImportBackup = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = parseBackupPayload(text);
      if (!parsed) {
        showToast('That file did not look like a valid SproutFlow backup.');
        return;
      }
      setPlants(parsed.plants);
      setActiveFocus(parsed.activeFocus);
      setParkingLot(parsed.parkingLot);
      setSettings(parsed.settings);
      showToast(`Imported ${parsed.plants.length} specimens safely!`);
    } catch {
      showToast('Could not read backup file.');
    }
  };

  return (
    <div className="min-h-dvh bg-linen-50 dark:bg-moss-950 text-moss-950 dark:text-linen-100 transition-colors duration-300 relative overflow-hidden">
      {/* Warm Botanical Background Glows */}
      <div
        className="pointer-events-none fixed -top-32 -left-24 w-96 h-96 rounded-full bg-moss-400/15 dark:bg-moss-500/12 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed -bottom-32 -right-24 w-[28rem] h-[28rem] rounded-full bg-amberwarm-400/15 dark:bg-amberwarm-500/10 blur-3xl"
        aria-hidden="true"
      />

      {/* Top Navigation */}
      <header className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-moss-800 dark:bg-moss-800/90 border border-moss-500/30 flex items-center justify-center shadow-sm">
            <Sprout className="w-5 h-5 text-amberwarm-400" />
          </div>
          <div>
            <h1 className="font-serif text-lg sm:text-xl font-semibold leading-none tracking-tight">
              SproutFlow
            </h1>
            <p className="text-[11px] text-moss-600 dark:text-moss-400 mt-0.5">
              Guilt-free focus terrarium
            </p>
          </div>
        </div>

        {/* View Tabs */}
        <nav className="flex items-center p-1 rounded-2xl bg-linen-100/90 dark:bg-moss-900/80 border border-moss-900/10 dark:border-moss-300/15">
          <button
            type="button"
            onClick={() => setTab('timer')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
              tab === 'timer'
                ? 'bg-moss-800 text-linen-50 dark:bg-moss-700 shadow-sm'
                : 'text-moss-700 dark:text-moss-300 hover:text-moss-950 dark:hover:text-linen-50'
            }`}
          >
            <Timer className="w-3.5 h-3.5" />
            Terrarium
          </button>
          <button
            type="button"
            onClick={() => setTab('greenhouse')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
              tab === 'greenhouse'
                ? 'bg-moss-800 text-linen-50 dark:bg-moss-700 shadow-sm'
                : 'text-moss-700 dark:text-moss-300 hover:text-moss-950 dark:hover:text-linen-50'
            }`}
          >
            <Flower2 className="w-3.5 h-3.5" />
            Greenhouse
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amberwarm-400/25 text-amber-900 dark:text-amberwarm-300">
              {plants.length}
            </span>
          </button>
        </nav>

        {/* Utility Buttons */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={togglePip}
            title="Float always-on-top mini timer (Picture-in-Picture)"
            className={`p-2 rounded-xl border transition ${
              pipOpen
                ? 'bg-amberwarm-400/20 border-amberwarm-400 text-amber-800 dark:text-amberwarm-300'
                : 'bg-linen-100/80 dark:bg-moss-900/80 border-moss-900/10 dark:border-moss-300/15 hover:border-amberwarm-400/50'
            }`}
            aria-label="Toggle floating Picture-in-Picture mini timer"
          >
            <PictureInPicture2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() =>
              setSettings((s) => ({
                ...s,
                theme: s.theme === 'dark' ? 'light' : 'dark',
              }))
            }
            title="Toggle light/dark greenhouse"
            className="p-2 rounded-xl bg-linen-100/80 dark:bg-moss-900/80 border border-moss-900/10 dark:border-moss-300/15 hover:border-amberwarm-400/50 transition"
            aria-label="Toggle color theme"
          >
            {settings.theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amberwarm-300" />
            ) : (
              <Moon className="w-4 h-4 text-moss-700" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            title="Timer & sensory settings"
            className="p-2 rounded-xl bg-linen-100/80 dark:bg-moss-900/80 border border-moss-900/10 dark:border-moss-300/15 hover:border-amberwarm-400/50 transition"
            aria-label="Open settings"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pt-3 pb-14">
        {pipOpen ? (
          <div className="max-w-md mx-auto mt-10 rounded-3xl p-8 text-center bg-linen-100/85 dark:bg-moss-900/70 border border-moss-900/10 dark:border-moss-300/15 shadow-lg space-y-4 animate-popIn">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-amberwarm-400/20 text-amber-800 dark:text-amberwarm-300">
              <PictureInPicture2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-serif text-xl font-semibold">
                Minimized to Floating Mini-Timer
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-moss-600 dark:text-moss-300">
                Click anywhere on the floating mini-timer (or below) to snap back
                into your full greenhouse.
              </p>
            </div>
            <div className="font-mono text-2xl font-semibold text-moss-950 dark:text-linen-50">
              {displayTime}
            </div>
            <button
              type="button"
              onClick={togglePip}
              className="px-5 py-2.5 rounded-2xl bg-amberwarm-400 hover:bg-amberwarm-300 text-moss-950 font-semibold text-xs transition"
            >
              Return to Full Greenhouse
            </button>
          </div>
        ) : tab === 'greenhouse' ? (
          <GreenhouseShelf
            plants={plants}
            onDeletePlant={(id) =>
              setPlants((prev) => prev.filter((p) => p.id !== id))
            }
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Mode Switcher + Terrarium + Controls */}
            <div className="lg:col-span-6 flex flex-col items-center space-y-5">
              {/* Hybrid Mode Switcher */}
              <div className="w-full max-w-md grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-linen-100/90 dark:bg-moss-900/75 border border-moss-900/10 dark:border-moss-300/15">
                {[
                  {
                    id: 'ignite' as TimerMode,
                    label: '5m Ignite',
                    sub: 'Beat friction',
                    Icon: Flame,
                  },
                  {
                    id: 'pomodoro' as TimerMode,
                    label: `${settings.pomodoroMinutes}m Pomo`,
                    sub: 'Steady block',
                    Icon: Timer,
                  },
                  {
                    id: 'flowmodoro' as TimerMode,
                    label: 'Flowmodoro',
                    sub: 'Count up ↑',
                    Icon: Waves,
                  },
                ].map(({ id, label, sub, Icon }) => {
                  const active = mode === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      disabled={isRunning && elapsedSeconds > 0}
                      onClick={() => resetToMode(id)}
                      className={`py-2 px-2 rounded-xl text-center transition disabled:opacity-50 ${
                        active
                          ? 'bg-moss-800 text-linen-50 dark:bg-moss-700 shadow-sm'
                          : 'text-moss-700 dark:text-moss-300 hover:bg-moss-900/5 dark:hover:bg-moss-100/5'
                      }`}
                    >
                      <div className="flex items-center justify-center gap-1 text-xs font-semibold">
                        <Icon
                          className={`w-3.5 h-3.5 ${
                            active ? 'text-amberwarm-300' : ''
                          }`}
                        />
                        {label}
                      </div>
                      <div
                        className={`text-[10px] mt-0.5 ${
                          active
                            ? 'text-moss-200'
                            : 'text-moss-500 dark:text-moss-400'
                        }`}
                      >
                        {sub}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Centerpiece Glass Terrarium & Time-Blindness Ring */}
              <TerrariumStage
                mode={mode}
                phase={phase}
                isRunning={isRunning}
                displayTime={displayTime}
                progress={ringProgress}
                visualGrowth={visualGrowth}
                species={currentSpecies}
                earnedBreakMinutes={earnedBreakMinutes}
                subtitle={
                  phase === 'break'
                    ? 'Stretch, sip water, check parked thoughts'
                    : activeFocus.title.trim() ||
                      (mode === 'ignite'
                        ? 'Just 5 tiny minutes—no pressure'
                        : mode === 'flowmodoro'
                          ? 'Ride hyperfocus, rest proportionally'
                          : 'Growing calmly minute by minute')
                }
              />

              {/* Seamless 5-Min Ignition Rollover Prompt */}
              {ignitionPromptOpen ? (
                <div className="w-full max-w-md rounded-3xl p-5 bg-amberwarm-400/15 dark:bg-amberwarm-400/12 border border-amberwarm-400/45 text-center space-y-3 animate-popIn">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-800 dark:text-amberwarm-300">
                    <Sparkles className="w-4 h-4" />
                    You broke the friction!
                  </div>
                  <p className="text-sm text-moss-900 dark:text-linen-100">
                    The hardest 5 minutes are done. Want to keep riding this
                    momentum?
                  </p>
                  <div className="flex flex-col sm:flex-row gap-2 pt-1">
                    <button
                      type="button"
                      onClick={rolloverToFlowmodoro}
                      className="flex-1 py-2.5 px-3 rounded-2xl bg-amberwarm-400 hover:bg-amberwarm-300 text-moss-950 font-semibold text-xs transition"
                    >
                      Keep Flowing (↑)
                    </button>
                    <button
                      type="button"
                      onClick={rolloverToPomodoro}
                      className="flex-1 py-2.5 px-3 rounded-2xl bg-moss-800 hover:bg-moss-700 text-linen-50 font-semibold text-xs transition"
                    >
                      Extend to {settings.pomodoroMinutes}m
                    </button>
                    <button
                      type="button"
                      onClick={harvestIgnitionAndRest}
                      className="py-2.5 px-3 rounded-2xl border border-moss-900/20 dark:border-moss-300/25 hover:bg-moss-900/10 dark:hover:bg-moss-100/10 font-medium text-xs transition"
                    >
                      Harvest &amp; Rest
                    </button>
                  </div>
                </div>
              ) : (
                /* Main Timer Controls */
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={toggleRun}
                    className={`inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl font-semibold text-sm shadow-lg transition active:scale-[0.98] ${
                      isRunning
                        ? 'bg-moss-800 hover:bg-moss-700 text-linen-50 dark:bg-moss-700 dark:hover:bg-moss-600'
                        : 'bg-amberwarm-400 hover:bg-amberwarm-300 text-moss-950 shadow-amberwarm-500/20'
                    }`}
                  >
                    {isRunning ? (
                      <>
                        <Pause className="w-4 h-4" /> Pause
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 fill-current" />
                        {elapsedSeconds > 0
                          ? 'Resume'
                          : phase === 'break'
                            ? 'Start Break'
                            : mode === 'ignite'
                              ? 'Just Start (5m)'
                              : mode === 'flowmodoro'
                                ? 'Start Flowing'
                                : 'Start Focus'}
                      </>
                    )}
                  </button>

                  {/* Pomodoro +5m Hyperfocus Snooze */}
                  {phase === 'focus' &&
                    mode === 'pomodoro' &&
                    elapsedSeconds > 0 && (
                      <button
                        type="button"
                        onClick={extendPomodoroFiveMin}
                        className="inline-flex items-center gap-1 px-4 py-3.5 rounded-2xl text-xs font-semibold bg-linen-100 dark:bg-moss-900 border border-moss-900/10 dark:border-moss-300/15 hover:border-amberwarm-400/50 transition"
                      >
                        <Plus className="w-3.5 h-3.5" />5 min
                      </button>
                    )}

                  {/* Flowmodoro Finish & Earned Break */}
                  {phase === 'focus' &&
                    mode === 'flowmodoro' &&
                    elapsedSeconds >= 45 && (
                      <button
                        type="button"
                        onClick={finishFlowmodoro}
                        className="inline-flex items-center gap-1.5 px-4 py-3.5 rounded-2xl text-xs font-semibold bg-moss-600 hover:bg-moss-500 text-linen-50 transition"
                      >
                        <Sprout className="w-4 h-4" />
                        Harvest &amp; {Math.max(2, earnedBreakMinutes)}m Break
                      </button>
                    )}

                  {/* Zero-guilt Early Harvest (Ignite / Pomodoro) */}
                  {phase === 'focus' &&
                    mode !== 'flowmodoro' &&
                    elapsedSeconds >= 45 && (
                      <button
                        type="button"
                        onClick={harvestEarly}
                        title="Keep your sprout with zero guilt"
                        className="inline-flex items-center gap-1.5 px-4 py-3.5 rounded-2xl text-xs font-medium bg-linen-100 dark:bg-moss-900 border border-moss-900/10 dark:border-moss-300/15 hover:border-moss-400 transition"
                      >
                        <Sprout className="w-3.5 h-3.5 text-moss-500" />
                        Harvest Early
                      </button>
                    )}

                  {/* Skip Break */}
                  {phase === 'break' && (
                    <button
                      type="button"
                      onClick={() => resetToMode(mode)}
                      className="inline-flex items-center gap-1.5 px-4 py-3.5 rounded-2xl text-xs font-medium bg-linen-100 dark:bg-moss-900 border border-moss-900/10 dark:border-moss-300/15 hover:border-amberwarm-400/50 transition"
                    >
                      <SkipForward className="w-3.5 h-3.5" />
                      Back to Focus
                    </button>
                  )}

                  {/* Clean Reset when <45s */}
                  {phase === 'focus' && elapsedSeconds > 0 && elapsedSeconds < 45 && (
                    <button
                      type="button"
                      onClick={() => resetToMode(mode)}
                      className="p-3.5 rounded-2xl bg-linen-100 dark:bg-moss-900 border border-moss-900/10 dark:border-moss-300/15 hover:border-terracotta-400/50 transition"
                      aria-label="Reset timer"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}

              {/* Subtle Seed Switcher */}
              {phase === 'focus' && elapsedSeconds === 0 && (
                <button
                  type="button"
                  onClick={() => setCurrentSpecies(pickSpecies('random'))}
                  className="text-xs text-moss-600 dark:text-moss-400 hover:text-amberwarm-500 dark:hover:text-amberwarm-300 transition"
                >
                  Seed: <span className="font-medium">{SPECIES_MAP[currentSpecies].name}</span> · Shuffle seed
                </button>
              )}
            </div>

            {/* Right Column: Active Focus + Micro-Steps + Brain Dump + Soundscapes */}
            <div className="lg:col-span-6 space-y-4">
              <FocusCard
                focus={activeFocus}
                onChange={setActiveFocus}
                onReturnToBrainDump={handleReturnFocusToBrainDump}
                onCelebrateComplete={handleCompleteActiveFocus}
              />

              <BrainDumpBox
                items={parkingLot}
                onChange={setParkingLot}
                isBreak={phase === 'break'}
                onPromoteToFocus={handlePromoteToFocus}
              />

              <SoundscapeMixer
                levels={settings.soundscapes}
                muted={audioMuted}
                isTimerRunning={isRunning}
                onChange={(next) =>
                  setSettings((prev) => ({ ...prev, soundscapes: next }))
                }
                onToggleMute={() => setAudioMuted((m) => !m)}
              />
            </div>
          </div>
        )}
      </main>

      {/* Settings Modal */}
      <SettingsModal
        open={settingsOpen}
        settings={settings}
        onChange={setSettings}
        onClose={() => setSettingsOpen(false)}
      />

      {/* Gentle Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 max-w-md w-[calc(100%-2rem)] px-4 py-3 rounded-2xl bg-moss-900 dark:bg-moss-800 text-linen-50 border border-amberwarm-400/40 shadow-2xl text-xs sm:text-sm text-center animate-popIn"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
