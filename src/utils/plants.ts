import { GrowthTier, PlantSpeciesId } from '../types';

export interface PlantSpeciesMeta {
  id: PlantSpeciesId;
  name: string;
  tagline: string;
  accentColor: string;
}

export const PLANT_SPECIES: PlantSpeciesMeta[] = [
  {
    id: 'fern',
    name: 'Silverleaf Fern',
    tagline: 'Unfurls calmly in steady shade',
    accentColor: '#729e81',
  },
  {
    id: 'glowcap',
    name: 'Amber Glowcap',
    tagline: 'Soft bioluminescent forest mushroom',
    accentColor: '#e8b05c',
  },
  {
    id: 'moonflower',
    name: 'Moonflower Succulent',
    tagline: 'Rosette leaves with a pale lantern bloom',
    accentColor: '#9cbda7',
  },
  {
    id: 'monstera',
    name: 'Greenhouse Monstera',
    tagline: 'Broad split leaves that love deep work',
    accentColor: '#5c946e',
  },
  {
    id: 'lavender',
    name: 'Evening Lavender',
    tagline: 'Calming violet spikes for quiet focus',
    accentColor: '#b39cd0',
  },
  {
    id: 'bonsai',
    name: 'Mossy Bonsai',
    tagline: 'Patient canopy built minute by minute',
    accentColor: '#86b896',
  },
  {
    id: 'cactus',
    name: 'Terracotta Cactus',
    tagline: 'Thrives even on low-energy days',
    accentColor: '#e08b74',
  },
  {
    id: 'pothos',
    name: 'Trailing Pothos',
    tagline: 'Resilient vines that forgive missed days',
    accentColor: '#7eb589',
  },
];

export const SPECIES_MAP: Record<PlantSpeciesId, PlantSpeciesMeta> =
  PLANT_SPECIES.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<PlantSpeciesId, PlantSpeciesMeta>
  );

export function pickSpecies(preferred: PlantSpeciesId | 'random'): PlantSpeciesId {
  if (preferred !== 'random' && SPECIES_MAP[preferred]) {
    return preferred;
  }
  const idx = Math.floor(Math.random() * PLANT_SPECIES.length);
  return PLANT_SPECIES[idx].id;
}

/**
 * Zero-guilt tiering: even 1 minute earns a baby sprout!
 */
export function getTierForMinutes(minutes: number): GrowthTier {
  if (minutes >= 45) return 'radiant';
  if (minutes >= 25) return 'blooming';
  if (minutes >= 10) return 'budding';
  return 'sprout';
}

export const TIER_META: Record<
  GrowthTier,
  { label: string; description: string; badgeClass: string }
> = {
  sprout: {
    label: 'Baby Sprout',
    description: 'Every start counts',
    badgeClass:
      'bg-moss-500/20 text-moss-700 dark:text-moss-200 border-moss-400/30',
  },
  budding: {
    label: 'Budding',
    description: 'Steady momentum',
    badgeClass:
      'bg-emerald-500/20 text-emerald-700 dark:text-emerald-200 border-emerald-400/30',
  },
  blooming: {
    label: 'Full Bloom',
    description: 'Deep focus session',
    badgeClass:
      'bg-amberwarm-400/20 text-amber-800 dark:text-amberwarm-300 border-amberwarm-400/40',
  },
  radiant: {
    label: 'Radiant Rare',
    description: 'Hyperfocus treasure',
    badgeClass:
      'bg-terracotta-400/25 text-rose-900 dark:text-amberwarm-300 border-amberwarm-300/50',
  },
};

/**
 * Returns 0..1 visual growth progress during an active session.
 */
export function getVisualGrowthProgress(
  elapsedSeconds: number,
  targetSeconds: number | null
): number {
  if (targetSeconds && targetSeconds > 0) {
    return Math.min(1, Math.max(0.08, elapsedSeconds / targetSeconds));
  }
  // Flowmodoro: smoothly grows from 0.1 to 1.0 over 45 minutes
  return Math.min(1, 0.1 + (elapsedSeconds / (45 * 60)) * 0.9);
}
