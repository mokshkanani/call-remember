import type { CrmState } from '../types';
import { DEFAULT_SETTINGS, SEED_LEADS } from '../data/seedLeads';
import { validateCrmJson } from './validation';

const STORAGE_KEY = 'call_remember_crm_v1';

export function getSeedState(): CrmState {
  return {
    version: 1,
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

export function clearCrmState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage removal failure in restricted environments
  }
}
