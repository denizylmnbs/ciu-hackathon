function required(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Eksik env: ${name} (backend/.env dosyasini kontrol et)`);
  return v;
}

export const config = {
  host: process.env.HOST ?? "0.0.0.0",
  port: Number(process.env.PORT ?? 3000),
  supabaseUrl: required("SUPABASE_URL"),
  anonKey: required("SUPABASE_ANON_KEY"),
  serviceRoleKey: required("SUPABASE_SERVICE_ROLE_KEY"),
};
