// Data layer for the app, backed by Supabase.
// The app was first built on Base44; this module keeps the same
// `base44.entities.X.list/create/update/delete` shape so the pages
// did not need to change, but every call now goes to Supabase.
import { supabase } from './supabaseClient';

const TABLES = {
  AuthorityContact: 'authority_contacts',
  CitizenReport: 'citizen_reports',
  RainfallData: 'rainfall_data',
  WardPreparedness: 'ward_preparedness',
  WaterLoggingHotspot: 'water_logging_hotspots',
};

const unwrap = ({ data, error }) => {
  if (error) throw error;
  return data;
};

// "-created_date" -> order by created_date desc
const applySort = (query, sort) => {
  if (!sort) return query.order('created_date', { ascending: false });
  const desc = sort.startsWith('-');
  return query.order(desc ? sort.slice(1) : sort, { ascending: !desc });
};

const makeEntity = (table) => ({
  async list(sort, limit) {
    let q = applySort(supabase.from(table).select('*'), sort);
    if (limit) q = q.limit(limit);
    return unwrap(await q);
  },
  async filter(where = {}, sort, limit) {
    let q = supabase.from(table).select('*').match(where);
    q = applySort(q, sort);
    if (limit) q = q.limit(limit);
    return unwrap(await q);
  },
  async get(id) {
    return unwrap(await supabase.from(table).select('*').eq('id', id).single());
  },
  async create(values) {
    // Reports from the public form are insert-only (no read access for anon),
    // so do not ask for the inserted row back.
    unwrap(await supabase.from(table).insert(values));
    return values;
  },
  async update(id, values) {
    const clean = Object.fromEntries(Object.entries(values).filter(([, v]) => v !== undefined));
    clean.updated_date = new Date().toISOString();
    return unwrap(await supabase.from(table).update(clean).eq('id', id).select().single());
  },
  async delete(id) {
    unwrap(await supabase.from(table).delete().eq('id', id));
    return { id };
  },
});

const entities = Object.fromEntries(
  Object.entries(TABLES).map(([name, table]) => [name, makeEntity(table)])
);

const auth = {
  async me() {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data?.user) {
      const err = new Error('Not signed in');
      err.status = 401;
      throw err;
    }
    return { ...data.user, role: 'admin', full_name: data.user.email };
  },
  async isAuthenticated() {
    const { data } = await supabase.auth.getSession();
    return !!data?.session;
  },
  async logout(redirectUrl) {
    await supabase.auth.signOut();
    if (redirectUrl) window.location.href = redirectUrl;
  },
  redirectToLogin() {
    window.location.href = '/Login';
  },
};

const integrations = {
  Core: {
    async UploadFile({ file }) {
      const ext = file.name.split('.').pop();
      const path = `reports/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const { error } = await supabase.storage.from('report-photos').upload(path, file, {
        contentType: file.type,
      });
      if (error) throw error;
      const { data } = supabase.storage.from('report-photos').getPublicUrl(path);
      return { file_url: data.publicUrl };
    },
  },
};

export const base44 = {
  entities,
  auth,
  integrations,
  appLogs: { logUserInApp: async () => {} },
};

export default base44;
