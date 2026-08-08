import { createClient } from '@supabase/supabase-js';

// La clé "anon" de Supabase est CONÇUE pour être publique — elle n'a aucun pouvoir
// tant que les policies RLS (Row Level Security) sont bien configurées côté BD.
// Ce n'est donc pas l'obfuscation du build qui protège les données : c'est la
// configuration SQL (voir README > "Sécurité réelle").
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = (supabaseUrl && supabaseKey)
  ? createClient(supabaseUrl, supabaseKey)
  : null;

// Identifiant anonyme stable par appareil, stocké en local (pas de compte requis).
function getDeviceId() {
  let id = localStorage.getItem('p237_device_id');
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem('p237_device_id', id);
  }
  return id;
}

export async function logCompletion({ scenarioId, theme, zoneCode = 'non-renseigne', lang = 'fr' }) {
  if (!supabase) return { ok: false, reason: 'offline-no-config' };
  const payload = {
    device_id: getDeviceId(),
    scenario_id: scenarioId,
    theme,
    zone_code: zoneCode,
    lang,
    created_at: new Date().toISOString()
  };
  try {
    const { error } = await supabase.from('completions').insert(payload);
    if (error) throw error;
    return { ok: true };
  } catch (e) {
    // Hors-ligne ou erreur réseau : on garde en file locale pour renvoyer plus tard.
    queueOffline(payload);
    return { ok: false, reason: 'queued-offline' };
  }
}

function queueOffline(payload) {
  const key = 'p237_pending_sync';
  const queue = JSON.parse(localStorage.getItem(key) || '[]');
  queue.push(payload);
  localStorage.setItem(key, JSON.stringify(queue));
}

export async function flushOfflineQueue() {
  if (!supabase) return;
  const key = 'p237_pending_sync';
  const queue = JSON.parse(localStorage.getItem(key) || '[]');
  if (!queue.length) return;
  const { error } = await supabase.from('completions').insert(queue);
  if (!error) localStorage.removeItem(key);
}

// Utilisé par le tableau de bord facilitateur : uniquement des compteurs agrégés,
// jamais de device_id ni de donnée nominative.
export async function getAggregatedStats() {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('completions')
    .select('theme, zone_code');
  if (error || !data) return null;

  const byTheme = {};
  const byZone = {};
  for (const row of data) {
    byTheme[row.theme] = (byTheme[row.theme] || 0) + 1;
    byZone[row.zone_code] = (byZone[row.zone_code] || 0) + 1;
  }
  return { total: data.length, byTheme, byZone };
}
