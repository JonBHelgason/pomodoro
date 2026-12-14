import {
  ActiveFocus,
  GrownPlant,
  ParkingLotItem,
  SproutFlowBackup,
  UserSettings,
} from '../types';

const KEYS = {
  plants: 'sproutflow_plants_v1',
  activeFocus: 'sproutflow_active_focus_v1',
  parkingLot: 'sproutflow_parking_lot_v1',
  settings: 'sproutflow_settings_v1',
} as const;

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'dark',
  pomodoroMinutes: 25,
  shortBreakMinutes: 5,
  flowDivisor: 5,
  chimesEnabled: true,
  halfwayNudgeEnabled: false,
  notificationsEnabled: false,
  preferredSpecies: 'random',
  soundscapes: {
    brownNoise: 0,
    rain: 0,
    lofiHum: 0,
    fireplace: 0,
  },
};

export const DEFAULT_ACTIVE_FOCUS: ActiveFocus = {
  title: '',
  steps: [],
};

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadPlants(): GrownPlant[] {
  return safeParse<GrownPlant[]>(localStorage.getItem(KEYS.plants), []);
}

export function savePlants(plants: GrownPlant[]): void {
  localStorage.setItem(KEYS.plants, JSON.stringify(plants));
}

export function loadActiveFocus(): ActiveFocus {
  const parsed = safeParse<ActiveFocus>(
    localStorage.getItem(KEYS.activeFocus),
    DEFAULT_ACTIVE_FOCUS
  );
  return {
    title: typeof parsed.title === 'string' ? parsed.title : '',
    steps: Array.isArray(parsed.steps) ? parsed.steps : [],
  };
}

export function saveActiveFocus(focus: ActiveFocus): void {
  localStorage.setItem(KEYS.activeFocus, JSON.stringify(focus));
}

export function loadParkingLot(): ParkingLotItem[] {
  return safeParse<ParkingLotItem[]>(localStorage.getItem(KEYS.parkingLot), []);
}

export function saveParkingLot(items: ParkingLotItem[]): void {
  localStorage.setItem(KEYS.parkingLot, JSON.stringify(items));
}

export function loadSettings(): UserSettings {
  const parsed = safeParse<Partial<UserSettings>>(
    localStorage.getItem(KEYS.settings),
    {}
  );
  return {
    ...DEFAULT_SETTINGS,
    ...parsed,
    soundscapes: {
      ...DEFAULT_SETTINGS.soundscapes,
      ...(parsed.soundscapes ?? {}),
    },
  };
}

export function saveSettings(settings: UserSettings): void {
  localStorage.setItem(KEYS.settings, JSON.stringify(settings));
}

export function createBackupPayload(
  plants: GrownPlant[],
  activeFocus: ActiveFocus,
  parkingLot: ParkingLotItem[],
  settings: UserSettings
): SproutFlowBackup {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    plants,
    activeFocus,
    parkingLot,
    settings,
  };
}

export function parseBackupPayload(jsonText: string): SproutFlowBackup | null {
  try {
    const data = JSON.parse(jsonText) as Partial<SproutFlowBackup>;
    if (!data || typeof data !== 'object' || !Array.isArray(data.plants)) {
      return null;
    }
    return {
      version: 1,
      exportedAt: data.exportedAt ?? new Date().toISOString(),
      plants: data.plants,
      activeFocus: data.activeFocus ?? DEFAULT_ACTIVE_FOCUS,
      parkingLot: Array.isArray(data.parkingLot) ? data.parkingLot : [],
      settings: {
        ...DEFAULT_SETTINGS,
        ...(data.settings ?? {}),
        soundscapes: {
          ...DEFAULT_SETTINGS.soundscapes,
          ...(data.settings?.soundscapes ?? {}),
        },
      },
    };
  } catch {
    return null;
  }
}

export function makeId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}
