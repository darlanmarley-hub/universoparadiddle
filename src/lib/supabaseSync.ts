import { supabase } from './supabase';

export interface CloudPreferences {
  handedness?: 'destro' | 'canhoto';
  activeModuleId?: string;
  activeSectionId?: string;
  activeExerciseId?: string;
  kitId?: string;
  hideInstallCallout?: boolean;
}

export interface CloudProfile {
  display_name: string;
  avatar_url: string | null;
  language?: 'pt' | 'en' | 'es' | 'it';
  preferences?: CloudPreferences;
}

export interface CloudSubscription {
  plano_id: 'anual' | 'vitalicio';
  status: 'ativo' | 'reembolsado' | 'cancelado' | 'expirado';
  data_final: string | null;
}

export interface CloudState {
  profile: CloudProfile | null;
  subscription: CloudSubscription | null;
  doneKeys: string[];
}

export async function fetchCloudState(userId: string): Promise<CloudState | null> {
  try {
    let profileRes = await supabase
      .from('profiles')
      .select('display_name, avatar_url, language, preferences')
      .eq('id', userId)
      .maybeSingle();

    if (profileRes.error && /preferences/i.test(profileRes.error.message || '')) {
      profileRes = (await supabase
        .from('profiles')
        .select('display_name, avatar_url, language')
        .eq('id', userId)
        .maybeSingle()) as typeof profileRes;
    }

    const [progressRes, subRes] = await Promise.all([
      supabase.from('user_progress').select('item_key').eq('user_id', userId),
      supabase
        .from('user_plans')
        .select('plano_id, status, data_final')
        .eq('user_id', userId)
        .maybeSingle(),
    ]);

    if (profileRes.error && progressRes.error && subRes.error) {
      return null;
    }

    return {
      profile: profileRes.data
        ? {
            display_name: (profileRes.data.display_name as string) ?? 'Perfil',
            avatar_url: (profileRes.data.avatar_url as string | null) ?? null,
            language: (profileRes.data.language as 'pt' | 'en' | 'es' | 'it') || 'pt',
            preferences: (profileRes.data.preferences as CloudPreferences | null) ?? undefined,
          }
        : null,
      subscription: subRes.data
        ? {
            plano_id: subRes.data.plano_id as 'anual' | 'vitalicio',
            status: subRes.data.status as 'ativo' | 'reembolsado' | 'cancelado' | 'expirado',
            data_final: (subRes.data.data_final as string | null) ?? null,
          }
        : null,
      doneKeys: (progressRes.data ?? []).map((r) => r.item_key as string),
    };
  } catch {
    return null;
  }
}

const SESSION_TAG_KEY = 'universo-paradiddle:session-tag';

export function getOrCreateLocalSessionTag(forceNew = false): string {
  if (typeof window === 'undefined') return 'server';
  if (!forceNew) {
    const existing = localStorage.getItem(SESSION_TAG_KEY);
    if (existing) return existing;
  }
  const ua = navigator.userAgent || '';
  const device = /Android|iPhone|iPad|Mobile/i.test(ua) ? 'Dispositivo' : 'Computador';
  const rand =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const tag = `${device}:${rand}`;
  localStorage.setItem(SESSION_TAG_KEY, tag);
  return tag;
}

let activeClaimPromise: Promise<string> | null = null;

export async function claimSingleActiveSession(
  userId: string,
  forceNew = false
): Promise<string> {
  const tag = getOrCreateLocalSessionTag(forceNew);
  const run = async (): Promise<string> => {
    try {
      await supabase.from('user_sessions').delete().eq('user_id', userId);
      await supabase.from('user_sessions').insert({
        user_id: userId,
        device_label: tag,
        last_seen_at: new Date().toISOString(),
      });
    } catch {
      // Non-blocking if tables are not created yet
    }
    return tag;
  };
  const promise = run().finally(() => {
    if (activeClaimPromise === promise) {
      activeClaimPromise = null;
    }
  });
  activeClaimPromise = promise;
  return promise;
}

export async function isCurrentSessionStillActive(userId: string): Promise<boolean> {
  try {
    if (activeClaimPromise) {
      await activeClaimPromise;
      return true;
    }

    const localTag = localStorage.getItem(SESSION_TAG_KEY);
    if (!localTag) return true;

    const { data, error } = await supabase
      .from('user_sessions')
      .select('device_label')
      .eq('user_id', userId)
      .order('last_seen_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error || !data) return true;
    return data.device_label === localTag;
  } catch {
    return true;
  }
}

export async function upsertCloudProfile(
  userId: string,
  patch: Partial<CloudProfile>
): Promise<boolean> {
  try {
    const payload = {
      id: userId,
      ...patch,
      updated_at: new Date().toISOString(),
    };
    const { error } = await supabase
      .from('profiles')
      .upsert(payload, { onConflict: 'id' });

    if (error && patch.preferences !== undefined && /preferences/i.test(error.message || '')) {
      const { preferences: _omit, ...rest } = patch;
      if (Object.keys(rest).length === 0) return true;
      const retry = await supabase
        .from('profiles')
        .upsert({ id: userId, ...rest, updated_at: new Date().toISOString() }, { onConflict: 'id' });
      return !retry.error;
    }
    return !error;
  } catch {
    return false;
  }
}

const PENDING_PROGRESS_KEY = 'universo-paradiddle:pending-progress';

function queuePendingProgress(itemKey: string, completed: boolean) {
  try {
    const raw = localStorage.getItem(PENDING_PROGRESS_KEY);
    const map: Record<string, boolean> = raw ? JSON.parse(raw) : {};
    map[itemKey] = completed;
    localStorage.setItem(PENDING_PROGRESS_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}

export async function flushPendingProgressQueue(userId: string): Promise<void> {
  try {
    const raw = localStorage.getItem(PENDING_PROGRESS_KEY);
    if (!raw) return;
    const map: Record<string, boolean> = JSON.parse(raw);
    const entries = Object.entries(map);
    if (entries.length === 0) return;

    const toAdd = entries.filter(([, v]) => v).map(([k]) => k);
    const toRemove = entries.filter(([, v]) => !v).map(([k]) => k);

    let ok = true;
    if (toAdd.length > 0) {
      const { error } = await supabase.from('user_progress').upsert(
        toAdd.map((item_key) => ({ user_id: userId, item_key })),
        { onConflict: 'user_id,item_key', ignoreDuplicates: true }
      );
      if (error) ok = false;
    }
    if (toRemove.length > 0) {
      const { error } = await supabase
        .from('user_progress')
        .delete()
        .eq('user_id', userId)
        .in('item_key', toRemove);
      if (error) ok = false;
    }
    if (ok) {
      localStorage.removeItem(PENDING_PROGRESS_KEY);
    }
  } catch {
    // Keep queue for next retry
  }
}

export async function setCloudProgressItem(
  userId: string,
  itemKey: string,
  completed: boolean
): Promise<boolean> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    queuePendingProgress(itemKey, completed);
    return false;
  }
  try {
    if (completed) {
      const { error } = await supabase
        .from('user_progress')
        .upsert(
          { user_id: userId, item_key: itemKey },
          { onConflict: 'user_id,item_key', ignoreDuplicates: true }
        );
      if (error) {
        queuePendingProgress(itemKey, completed);
        return false;
      }
      return true;
    } else {
      const { error } = await supabase
        .from('user_progress')
        .delete()
        .eq('user_id', userId)
        .eq('item_key', itemKey);
      if (error) {
        queuePendingProgress(itemKey, completed);
        return false;
      }
      return true;
    }
  } catch {
    queuePendingProgress(itemKey, completed);
    return false;
  }
}

export async function mergeLocalProgressIntoCloud(
  userId: string,
  localDone: string[]
): Promise<boolean> {
  if (localDone.length === 0) return true;
  try {
    const { error } = await supabase.from('user_progress').upsert(
      localDone.map((item_key) => ({ user_id: userId, item_key })),
      { onConflict: 'user_id,item_key', ignoreDuplicates: true }
    );
    return !error;
  } catch {
    return false;
  }
}
