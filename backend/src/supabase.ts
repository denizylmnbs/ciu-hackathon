import { createClient } from "@supabase/supabase-js";
import { config } from "./config.js";

const opts = { auth: { persistSession: false, autoRefreshToken: false } };

/** Service role: RLS'i atlar. Tum DB islemleri ve token dogrulama bununla. */
export const admin = createClient(config.supabaseUrl, config.secretKey, opts);

/** Anon: sadece signInWithPassword icin (admin client'in session'i kirlenmesin). */
export const anon = createClient(config.supabaseUrl, config.publishableKey, opts);
