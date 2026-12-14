import React from 'react';
import { PlantSpeciesId, TimerMode, TimerPhase } from '../types';
import { SPECIES_MAP } from '../utils/plants';
import { PlantArtwork } from './PlantArtwork';

interface TerrariumStageProps {
  mode: TimerMode;
  phase: TimerPhase;
  isRunning: boolean;
  displayTime: string;
  progress: number; // 0..1 ring progress
  visualGrowth: number; // 0..1 plant growth
  species: PlantSpeciesId;
  earnedBreakMinutes?: number;
  subtitle: string;
}

export const TerrariumStage: React.FC<TerrariumStageProps> = ({
  mode,
  phase,
  isRunning,
  displayTime,
  progress,
  visualGrowth,
  species,
  earnedBreakMinutes,
  subtitle,
}) => {
  const radius = 148;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(1, progress));
  const dashOffset =
    mode === 'flowmodoro' && phase === 'focus'
      ? circumference * (1 - Math.min(1, 0.12 + clamped * 0.88))
      : circumference * (1 - clamped);

  // Subtle hue progression for time-blindness awareness
  const ringStroke =
    phase === 'break'
      ? '#729e81'
      : mode === 'ignite'
        ? '#e8b05c'
        : clamped > 0.78
          ? '#e08b74'
          : clamped > 0.45
            ? '#e8b05c'
            : '#85b896';

  const speciesMeta = SPECIES_MAP[species];

  return (
    <div className="relative flex flex-col items-center justify-center">
      <div className="relative w-[320px] h-[320px] sm:w-[344px] sm:h-[344px] flex items-center justify-center">
        {/* Outer Glanceable Time-Blindness Progress Ring */}
        <svg
          className="absolute inset-0 w-full h-full -rotate-90"
          viewBox="0 0 330 330"
          aria-hidden="true"
        >
          {/* Track */}
          <circle
            cx="165"
            cy="165"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            className="text-moss-900/10 dark:text-moss-200/10"
          />
          {/* Progress Arc */}
          <circle
            cx="165"
            cy="165"
            r={radius}
            fill="none"
            stroke={ringStroke}
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{
              transition:
                'stroke-dashoffset 0.6s ease-out, stroke 0.8s ease-out',
              filter: isRunning
                ? `drop-shadow(0 0 8px ${ringStroke}66)`
                : 'none',
            }}
          />
        </svg>

        {/* Glass Terrarium Inner Dome */}
        <div
          className={`relative w-[264px] h-[264px] sm:w-[284px] sm:h-[284px] rounded-full flex flex-col items-center justify-between py-6 px-4 border transition-all duration-700 ${
            isRunning
              ? 'bg-gradient-to-b from-moss-800/40 via-moss-900/65 to-moss-950/90 dark:from-moss-800/45 dark:via-moss-900/75 dark:to-moss-950/95 border-moss-400/35 shadow-[inset_0_1px_24px_rgba(232,176,92,0.12)]'
              : 'bg-gradient-to-b from-linen-100/80 to-linen-200/60 dark:from-moss-900/60 dark:to-moss-950/85 border-moss-900/10 dark:border-moss-300/15'
          }`}
        >
          {/* Subtle glass highlight reflection */}
          <div
            className="pointer-events-none absolute top-4 left-10 w-24 h-8 rounded-full bg-white/15 dark:bg-white/5 blur-md -rotate-12"
            aria-hidden="true"
          />

          {/* Species Pill */}
          <span className="text-[11px] font-medium tracking-wide uppercase px-2.5 py-0.5 rounded-full bg-moss-900/10 dark:bg-moss-100/10 text-moss-800 dark:text-moss-200">
            {phase === 'break' ? 'Greenhouse Rest' : speciesMeta.name}
          </span>

          {/* Live-growing Plant */}
          <div className="-my-4">
            <PlantArtwork
              species={species}
              growth={phase === 'break' ? 1 : visualGrowth}
              size={146}
              animate={isRunning || phase === 'break'}
            />
          </div>

          {/* Glanceable Time Readout */}
          <div className="flex flex-col items-center">
            <div
              className="font-mono text-4xl sm:text-[42px] font-semibold tracking-tight leading-none text-moss-950 dark:text-linen-50"
              aria-live="off"
            >
              {displayTime}
            </div>
            <p className="mt-1.5 text-xs text-moss-700 dark:text-moss-300 text-center max-w-[200px] truncate">
              {mode === 'flowmodoro' &&
              phase === 'focus' &&
              typeof earnedBreakMinutes === 'number' &&
              earnedBreakMinutes > 0
                ? `Earned break: ${earnedBreakMinutes}m`
                : subtitle}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
