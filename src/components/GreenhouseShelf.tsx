import React, { useState } from 'react';
import { Clock, Download, Sprout, Trash2, Upload, X } from 'lucide-react';
import { GrownPlant } from '../types';
import { SPECIES_MAP, TIER_META } from '../utils/plants';
import { PlantArtwork } from './PlantArtwork';

interface GreenhouseShelfProps {
  plants: GrownPlant[];
  onDeletePlant: (id: string) => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
}

function formatTotalTime(totalMinutes: number): string {
  const hrs = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hrs === 0) return `${mins}m`;
  return `${hrs}h ${mins}m`;
}

function isSameLocalDay(iso: string, now: Date): boolean {
  const d = new Date(iso);
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

export const GreenhouseShelf: React.FC<GreenhouseShelfProps> = ({
  plants,
  onDeletePlant,
  onExportBackup,
  onImportBackup,
}) => {
  const [selected, setSelected] = useState<GrownPlant | null>(null);

  const now = new Date();
  const totalMinutes = plants.reduce((sum, p) => sum + p.minutesFocused, 0);
  const todayMinutes = plants
    .filter((p) => isSameLocalDay(p.completedAt, now))
    .reduce((sum, p) => sum + p.minutesFocused, 0);

  return (
    <div className="space-y-6 animate-popIn">
      {/* Guilt-free Stats Bar (zero streaks, zero penalties) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-2xl p-4 bg-linen-100/80 dark:bg-moss-900/70 border border-moss-900/10 dark:border-moss-300/15">
          <div className="text-xs uppercase tracking-wider text-moss-600 dark:text-moss-300">
            Total Time Banked
          </div>
          <div className="mt-1 font-serif text-2xl font-semibold text-moss-950 dark:text-linen-50">
            {formatTotalTime(totalMinutes)}
          </div>
          <div className="text-xs text-moss-600 dark:text-moss-400 mt-0.5">
            Never resets, never expires
          </div>
        </div>

        <div className="rounded-2xl p-4 bg-linen-100/80 dark:bg-moss-900/70 border border-moss-900/10 dark:border-moss-300/15">
          <div className="text-xs uppercase tracking-wider text-moss-600 dark:text-moss-300">
            Today&apos;s Calm Progress
          </div>
          <div className="mt-1 font-serif text-2xl font-semibold text-amber-700 dark:text-amberwarm-300">
            {formatTotalTime(todayMinutes)}
          </div>
          <div className="text-xs text-moss-600 dark:text-moss-400 mt-0.5">
            Even 5 minutes counts
          </div>
        </div>

        <div className="rounded-2xl p-4 bg-linen-100/80 dark:bg-moss-900/70 border border-moss-900/10 dark:border-moss-300/15">
          <div className="text-xs uppercase tracking-wider text-moss-600 dark:text-moss-300">
            Specimens Grown
          </div>
          <div className="mt-1 font-serif text-2xl font-semibold text-moss-800 dark:text-moss-200">
            {plants.length}
          </div>
          <div className="text-xs text-moss-600 dark:text-moss-400 mt-0.5">
            Zero withered plants, ever
          </div>
        </div>
      </div>

      {/* Backup Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-serif text-xl font-semibold text-moss-950 dark:text-linen-50 flex items-center gap-2">
          <Sprout className="w-5 h-5 text-moss-500 dark:text-amberwarm-400" />
          Your Terrarium Shelf
        </h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onExportBackup}
            className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-xl bg-linen-100 dark:bg-moss-900 border border-moss-900/10 dark:border-moss-300/15 hover:border-amberwarm-400/50 transition"
          >
            <Download className="w-3.5 h-3.5" />
            Export JSON
          </button>
          <label className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-xl bg-linen-100 dark:bg-moss-900 border border-moss-900/10 dark:border-moss-300/15 hover:border-amberwarm-400/50 transition cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            Import JSON
            <input
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onImportBackup(file);
                e.target.value = '';
              }}
            />
          </label>
        </div>
      </div>

      {/* Shelf Grid */}
      {plants.length === 0 ? (
        <div className="rounded-3xl p-10 text-center bg-linen-100/70 dark:bg-moss-900/50 border border-dashed border-moss-900/15 dark:border-moss-300/20">
          <div className="mx-auto w-24 h-24 opacity-80">
            <PlantArtwork species="fern" growth={0.2} size={96} animate />
          </div>
          <p className="mt-3 font-serif text-lg text-moss-900 dark:text-linen-100">
            Your greenhouse is warm and ready.
          </p>
          <p className="mt-1 text-sm text-moss-600 dark:text-moss-300 max-w-md mx-auto">
            Try a 5-minute &ldquo;Just Start&rdquo; session—even if you stop
            early, your first baby sprout will take root right here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
          {plants.map((plant) => {
            const meta = SPECIES_MAP[plant.species];
            const tier = TIER_META[plant.tier];
            return (
              <button
                key={plant.id}
                type="button"
                onClick={() => setSelected(plant)}
                className="group relative flex flex-col items-center p-3.5 rounded-2xl bg-linen-100/80 dark:bg-moss-900/65 border border-moss-900/10 dark:border-moss-300/15 hover:border-amberwarm-400/50 hover:-translate-y-0.5 transition text-left"
              >
                <div className="w-full flex justify-between items-center text-[10px] mb-1">
                  <span
                    className={`px-2 py-0.5 rounded-full border font-medium ${tier.badgeClass}`}
                  >
                    {tier.label}
                  </span>
                  <span className="font-mono text-moss-600 dark:text-moss-300">
                    {plant.minutesFocused}m
                  </span>
                </div>
                <PlantArtwork
                  species={plant.species}
                  tier={plant.tier}
                  size={104}
                  animate={false}
                />
                <div className="w-full mt-1 border-t border-moss-900/10 dark:border-moss-300/10 pt-2">
                  <div className="text-xs font-semibold text-moss-950 dark:text-linen-100 truncate">
                    {meta?.name ?? plant.species}
                  </div>
                  <div className="text-[11px] text-moss-600 dark:text-moss-400 truncate">
                    {plant.taskLabel || 'Quiet focus'}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Specimen Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-sm rounded-3xl p-6 bg-linen-50 dark:bg-moss-900 border border-moss-900/15 dark:border-moss-300/20 shadow-2xl animate-popIn"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <span
                  className={`inline-block text-[11px] px-2.5 py-0.5 rounded-full border font-medium ${TIER_META[selected.tier].badgeClass}`}
                >
                  {TIER_META[selected.tier].label}
                </span>
                <h3 className="mt-2 font-serif text-xl font-semibold text-moss-950 dark:text-linen-50">
                  {SPECIES_MAP[selected.species]?.name}
                </h3>
                <p className="text-xs text-moss-600 dark:text-moss-300">
                  {SPECIES_MAP[selected.species]?.tagline}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-xl hover:bg-moss-900/10 dark:hover:bg-moss-100/10"
                aria-label="Close details"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="my-4 flex justify-center">
              <PlantArtwork
                species={selected.species}
                tier={selected.tier}
                size={156}
                animate
              />
            </div>

            <div className="space-y-2 text-sm bg-linen-100/80 dark:bg-moss-950/60 rounded-2xl p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-moss-600 dark:text-moss-400 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" /> Focus time
                </span>
                <span className="font-mono font-medium">
                  {selected.minutesFocused} min ({selected.mode})
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-moss-600 dark:text-moss-400">Task</span>
                <span className="truncate font-medium">
                  {selected.taskLabel || 'Unlabeled focus'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-moss-600 dark:text-moss-400">Grown</span>
                <span className="text-xs">
                  {new Date(selected.completedAt).toLocaleString()}
                </span>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  onDeletePlant(selected.id);
                  setSelected(null);
                }}
                className="inline-flex items-center gap-1.5 text-xs text-terracotta-500 hover:text-terracotta-400 px-3 py-1.5 rounded-xl hover:bg-terracotta-500/10 transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove specimen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
