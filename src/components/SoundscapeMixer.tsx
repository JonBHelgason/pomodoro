import React from 'react';
import { CloudRain, Flame, Music, Volume2, VolumeX, Wind } from 'lucide-react';
import { SoundscapeLevels } from '../types';

interface SoundscapeMixerProps {
  levels: SoundscapeLevels;
  muted: boolean;
  isTimerRunning: boolean;
  onChange: (next: SoundscapeLevels) => void;
  onToggleMute: () => void;
}

const CHANNELS: Array<{
  key: keyof SoundscapeLevels;
  label: string;
  hint: string;
  Icon: React.FC<{ className?: string }>;
}> = [
  {
    key: 'brownNoise',
    label: 'Warm Brown Noise',
    hint: 'Quiets racing thoughts',
    Icon: Wind,
  },
  {
    key: 'rain',
    label: 'Greenhouse Rain',
    hint: 'Soft rain on glass',
    Icon: CloudRain,
  },
  {
    key: 'lofiHum',
    label: 'Cozy Lo-Fi Hum',
    hint: 'Warm Dmaj9 ambient drone',
    Icon: Music,
  },
  {
    key: 'fireplace',
    label: 'Hearth Crackle',
    hint: 'Gentle cabin warmth',
    Icon: Flame,
  },
];

export const SoundscapeMixer: React.FC<SoundscapeMixerProps> = ({
  levels,
  muted,
  isTimerRunning,
  onChange,
  onToggleMute,
}) => {
  const anyActive = Object.values(levels).some((v) => v > 0.01);
  const isPlayingNow = anyActive && !muted && isTimerRunning;

  return (
    <section className="rounded-3xl p-5 bg-linen-100/80 dark:bg-moss-900/65 border border-moss-900/10 dark:border-moss-300/15 backdrop-blur-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-moss-600 dark:text-moss-300 flex items-center gap-1.5">
            {!isPlayingNow ? (
              <VolumeX className="w-3.5 h-3.5 text-moss-500" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-amberwarm-400" />
            )}
            Offline Soundscapes
          </span>
          {anyActive && !muted && !isTimerRunning && (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-moss-500/15 text-moss-700 dark:text-moss-300">
              Plays while timer runs
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() =>
              onChange({
                brownNoise: 0.55,
                rain: 0.3,
                lofiHum: 0,
                fireplace: 0,
              })
            }
            className="text-[11px] px-2.5 py-1 rounded-lg bg-moss-900/10 dark:bg-moss-100/10 hover:bg-amberwarm-400/20 transition"
          >
            Focus Mix
          </button>
          <button
            type="button"
            onClick={() =>
              onChange({
                brownNoise: 0,
                rain: 0.5,
                lofiHum: 0.35,
                fireplace: 0.25,
              })
            }
            className="text-[11px] px-2.5 py-1 rounded-lg bg-moss-900/10 dark:bg-moss-100/10 hover:bg-amberwarm-400/20 transition"
          >
            Cozy Cabin
          </button>
          {anyActive && (
            <button
              type="button"
              onClick={onToggleMute}
              className="text-[11px] px-2.5 py-1 rounded-lg bg-amberwarm-400/20 text-amber-800 dark:text-amberwarm-300 hover:bg-amberwarm-400/30 transition"
            >
              {muted ? 'Unmute' : 'Mute'}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {CHANNELS.map(({ key, label, hint, Icon }) => {
          const val = levels[key];
          return (
            <div
              key={key}
              className="p-3 rounded-2xl bg-linen-50/70 dark:bg-moss-950/50 border border-moss-900/5 dark:border-moss-300/10"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Icon
                    className={`w-4 h-4 ${
                      val > 0.01 && isPlayingNow
                        ? 'text-amberwarm-500 dark:text-amberwarm-400'
                        : 'text-moss-500'
                    }`}
                  />
                  <div>
                    <div className="text-xs font-medium text-moss-950 dark:text-linen-100">
                      {label}
                    </div>
                    <div className="text-[10px] text-moss-600 dark:text-moss-400">
                      {hint}
                    </div>
                  </div>
                </div>
                <span className="font-mono text-[11px] text-moss-600 dark:text-moss-300">
                  {Math.round(val * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={val}
                onChange={(e) =>
                  onChange({
                    ...levels,
                    [key]: parseFloat(e.target.value),
                  })
                }
                aria-label={`${label} volume`}
                className="w-full cozy-slider"
              />
            </div>
          );
        })}
      </div>
    </section>
  );
};
