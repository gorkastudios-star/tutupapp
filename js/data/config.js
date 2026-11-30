// Qué almacén de datos usa la app.
//  - 'local': todo se guarda en este navegador (v0, sin servidor).
//  - 'supabase': base de datos compartida en Supabase (ver supabase/README.md).
// Para activar Supabase: crea el proyecto, ejecuta supabase/schema.sql, pon aquí la URL y la clave
// pública (anon key) y cambia BACKEND a 'supabase'. La clave anon es pública por diseño: la seguridad
// la ponen las políticas RLS y las funciones del esquema.
export const BACKEND = 'supabase';
export const SUPABASE_URL = 'https://mboxkiksvcmzgwigtczz.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_FV_yO3nuchdtnFRBVHbR5Q_9k1avhmf';

// ¿Se enseñan las cuentas (entrar como alumno o profe)? Con Supabase, sí. En local solo en tu ordenador: publicada sin servidor,
// una cuenta creada en un móvil no existiría en otro, así que ahí solo se juega sin cuenta.
export const CUENTAS = BACKEND === 'supabase' || (typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1)$/.test(location.hostname));
