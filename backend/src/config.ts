function required(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Eksik env: ${name} (backend/.env dosyasini kontrol et)`);
  return v;
}

export const config = {
  host: process.env.HOST ?? "0.0.0.0",
  port: Number(process.env.PORT ?? 3000),
  supabaseUrl: required("SUPABASE_URL"),
  publishableKey: required("SUPABASE_PUBLISHABLE_KEY"),
  secretKey: required("SUPABASE_SECRET_KEY"),
};
