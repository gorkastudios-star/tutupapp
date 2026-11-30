// Punto único de acceso a los datos. Las vistas solo hablan con `api`.
import { BACKEND } from './config.js';
import { localStore } from './local-store.js';

let impl = localStore;
if (BACKEND === 'supabase') {
  const { supabaseStore } = await import('./supabase-store.js');
  impl = supabaseStore;
}
export const api = impl;
