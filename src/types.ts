export type TimerMode = 'ignite' | 'pomodoro' | 'flowmodoro';

export type TimerPhase = 'focus' | 'break';

export type PlantSpeciesId =
  | 'fern'
  | 'glowcap'
  | 'moonflower'
  | 'monstera'
  | 'lavender'
  | 'bonsai'
  | 'cactus'
  | 'pothos';

export type GrowthTier = 'sprout' | 'budding' | 'blooming' | 'radiant';

export interface GrownPlant {
  id: string;
  species: PlantSpeciesId;
  tier: GrowthTier;
  minutesFocused: number;
  mode: TimerMode;
  taskLabel: string;
  completedAt: string; // ISO timestamp
  earlyStop: boolean;
}

export interface MicroStep {
  id: string;
  text: string;
  done: boolean;
}

export interface ActiveFocus {
  title: string;
  steps: MicroStep[];
}

export interface ParkingLotItem {
  id: string;
  text: string;
  createdAt: string;
  done: boolean;
}

export interface SoundscapeLevels {
  brownNoise: number; // 0..1
  rain: number; // 0..1
  lofiHum: number; // 0..1
  fireplace: number; // 0..1
}

export interface UserSettings {
  theme: 'dark' | 'light';
  pomodoroMinutes: number;
  shortBreakMinutes: number;
  flowDivisor: number; // e.g., 5 => work / 5 break
  chimesEnabled: boolean;
  halfwayNudgeEnabled: boolean;
  notificationsEnabled: boolean;
  preferredSpecies: PlantSpeciesId | 'random';
  soundscapes: SoundscapeLevels;
}

export interface SproutFlowBackup {
  version: 1;
  exportedAt: string;
  plants: GrownPlant[];
  activeFocus: ActiveFocus;
  parkingLot: ParkingLotItem[];
  settings: UserSettings;
}
