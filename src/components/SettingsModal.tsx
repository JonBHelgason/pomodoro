import React from 'react';
import { Bell, SlidersHorizontal, Volume2, X } from 'lucide-react';
import { PlantSpeciesId, UserSettings } from '../types';
import { PLANT_SPECIES } from '../utils/plants';
import { canNotify, requestNotificationPermission } from '../utils/notifications';

interface SettingsModalProps {
  open: boolean;
  settings: UserSettings;
  onChange: (next: UserSettings) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  settings,
  onChange,
  onClose,
}) => {
  if (!open) return null;

  const toggleNotifications = async () => {
    if (settings.notificationsEnabled) {
      onChange({ ...settings, notificationsEnabled: false });
      return;
    }
    const granted = await requestNotificationPermission();
    onChange({ ...settings, notificationsEnabled: granted });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl p-6 bg-linen-50 dark:bg-moss-900 border border-moss-900/15 dark:border-moss-300/20 shadow-2xl max-h-[88dvh] overflow-y-auto animate-popIn"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-serif text-xl font-semibold flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-amberwarm-400" />
            Greenhouse Settings
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-moss-900/10 dark:hover:bg-moss-100/10"
            aria-label="Close settings"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-5 text-sm">
          {/* Pomodoro Preset */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-moss-600 dark:text-moss-300 mb-2">
              Pomodoro Focus Length (minutes)
            </label>
            <div className="flex items-center gap-2">
              {[15, 25, 35, 45].map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() =>
                    onChange({ ...settings, pomodoroMinutes: mins })
                  }
                  className={`flex-1 py-2 rounded-xl font-mono text-xs font-medium border transition ${
                    settings.pomodoroMinutes === mins
                      ? 'bg-amberwarm-400/20 border-amberwarm-400 text-amber-900 dark:text-amberwarm-300'
                      : 'border-moss-900/10 dark:border-moss-300/15 hover:border-amberwarm-400/40'
                  }`}
                >
                  {mins}m
                </button>
              ))}
              <input
                type="number"
                min={5}
                max={120}
                value={settings.pomodoroMinutes}
                onChange={(e) =>
                  onChange({
                    ...settings,
                    pomodoroMinutes: Math.max(
                      5,
                      Math.min(120, Number(e.target.value) || 25)
                    ),
                  })
                }
                className="w-16 py-2 px-2 rounded-xl font-mono text-xs text-center bg-linen-100 dark:bg-moss-950 border border-moss-900/15 dark:border-moss-300/20"
              />
            </div>
          </div>

          {/* Short Break */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-moss-600 dark:text-moss-300 mb-2">
              Default Break Length
            </label>
            <div className="flex items-center gap-2">
              {[3, 5, 10, 15].map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() =>
                    onChange({ ...settings, shortBreakMinutes: mins })
                  }
                  className={`flex-1 py-2 rounded-xl font-mono text-xs font-medium border transition ${
                    settings.shortBreakMinutes === mins
                      ? 'bg-moss-500/25 border-moss-400 text-moss-950 dark:text-moss-100'
                      : 'border-moss-900/10 dark:border-moss-300/15 hover:border-moss-400/40'
                  }`}
                >
                  {mins}m
                </button>
              ))}
            </div>
          </div>

          {/* Flowmodoro Divisor */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-moss-600 dark:text-moss-300 mb-1">
              Flowmodoro Earned Break Ratio
            </label>
            <p className="text-xs text-moss-600 dark:text-moss-400 mb-2">
              Break earned = focused minutes ÷ divisor (min 2m)
            </p>
            <div className="flex items-center gap-2">
              {[4, 5, 6].map((div) => (
                <button
                  key={div}
                  type="button"
                  onClick={() => onChange({ ...settings, flowDivisor: div })}
                  className={`flex-1 py-2 rounded-xl font-mono text-xs font-medium border transition ${
                    settings.flowDivisor === div
                      ? 'bg-amberwarm-400/20 border-amberwarm-400 text-amber-900 dark:text-amberwarm-300'
                      : 'border-moss-900/10 dark:border-moss-300/15 hover:border-amberwarm-400/40'
                  }`}
                >
                  Work ÷ {div}
                </button>
              ))}
            </div>
          </div>

          {/* Preferred Seed */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-moss-600 dark:text-moss-300 mb-2">
              Next Terrarium Seed
            </label>
            <select
              value={settings.preferredSpecies}
              onChange={(e) =>
                onChange({
                  ...settings,
                  preferredSpecies: e.target.value as PlantSpeciesId | 'random',
                })
              }
              className="w-full rounded-xl px-3 py-2.5 bg-linen-100 dark:bg-moss-950 border border-moss-900/15 dark:border-moss-300/20 text-sm"
            >
              <option value="random">Surprise me (random botanical seed)</option>
              {PLANT_SPECIES.map((sp) => (
                <option key={sp.id} value={sp.id}>
                  {sp.name} — {sp.tagline}
                </option>
              ))}
            </select>
          </div>

          {/* Sensory Toggles */}
          <div className="space-y-2.5 pt-2 border-t border-moss-900/10 dark:border-moss-300/15">
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <span className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-amberwarm-400" />
                <span>Gentle singing-bowl chimes</span>
              </span>
              <input
                type="checkbox"
                checked={settings.chimesEnabled}
                onChange={(e) =>
                  onChange({ ...settings, chimesEnabled: e.target.checked })
                }
                className="w-4 h-4 accent-amberwarm-500"
              />
            </label>

            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <span className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-moss-400" />
                <span>Soft halfway time-blindness nudge</span>
              </span>
              <input
                type="checkbox"
                checked={settings.halfwayNudgeEnabled}
                onChange={(e) =>
                  onChange({
                    ...settings,
                    halfwayNudgeEnabled: e.target.checked,
                  })
                }
                className="w-4 h-4 accent-amberwarm-500"
              />
            </label>

            {canNotify() && (
              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <span className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-terracotta-400" />
                  <span>Browser completion notifications</span>
                </span>
                <input
                  type="checkbox"
                  checked={settings.notificationsEnabled}
                  onChange={toggleNotifications}
                  className="w-4 h-4 accent-amberwarm-500"
                />
              </label>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
