import type { CrmState } from '../types';
import { DEFAULT_SETTINGS, SEED_LEADS } from '../data/seedLeads';
import { validateCrmJson } from './validation';

// Bumped to v2 so returning visitors automatically receive the fresh Call Remember v2 dataset
export const STORAGE_KEY = 'call_remember_crm_v2';

export function getSeedState(): CrmState {
  return {
    version: 2,
    leads: SEED_LEADS,
    settings: DEFAULT_SETTINGS,
  };
}

export function loadCrmState(): CrmState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getSeedState();
    const validated = validateCrmJson(raw, DEFAULT_SETTINGS);
    if (validated.ok) return validated.state;
    return getSeedState();
  } catch {
    return getSeedState();
  }
}

export function saveCrmState(state: CrmState): { ok: boolean; error?: string } {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'Could not save changes to browser storage (storage may be full or restricted).',
    };
  }
}

export function getStorageUsageBytes(): number {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY) ?? '';
    return new TextEncoder().encode(raw).length;
  } catch {
    return 0;
  }
}

export function clearCrmState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage removal failure in restricted environments
  }
}
