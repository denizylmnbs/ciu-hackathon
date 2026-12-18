// npm run migrate: supabase/migrations/*.sql dosyalarından eksik olanları sırayla uygular.
// Gerekli: backend/.env içinde SUPABASE_DB_URL (Supabase Dashboard > Connect > Session pooler URI, şifre dahil).
// Daha önce SQL Editor'da elle çalıştırılanlar şemadan tanınır ve tekrar çalıştırılmaz.
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const url = process.env.SUPABASE_DB_URL;
if (!url) {
  console.error(
    "Eksik env: SUPABASE_DB_URL. Supabase Dashboard > Connect > Session pooler bağlantı adresini (şifreyle) backend/.env dosyasına ekle.\n" +
      "Alternatif: SQL Editor'da supabase/migrations/ altındaki eksik dosyaları sırayla çalıştır.",
  );
  process.exit(1);
}

const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "supabase", "migrations");
const files = readdirSync(dir).filter((f) => /^\d{4}_.+\.sql$/.test(f)).sort();

// Kayıt tablosu yokken (elle kurulmuş veritabanı) hangi dosyaların zaten uygulandığını şemadan çıkar.
const probes: Record<string, string> = {
  "0001": "select to_regclass('public.profiles') is not null",
  "0002": "select has_table_privilege('service_role','public.vouchers','update')",
  "0003": "select to_regclass('public.dorms') is not null",
  "0004": "select exists (select 1 from pg_proc where proname='campus_day' and proconfig is not null)",
  "0005": "select has_column_privilege('service_role','public.lotteries','closes_at','update')",
  "0006": "select exists (select 1 from information_schema.columns where table_schema='public' and table_name='profiles' and column_name='role')",
  "0008": "select to_regprocedure('public.room_energy(uuid)') is not null",
  "0007": "select position('row_number' in pg_get_functiondef('public.weekly_board(text,timestamptz)'::regprocedure)) > 0",
};

// Supabase requires TLS; a local test database usually has none.
const local = /@(localhost|127\.0\.0\.1)[:/]|sslmode=disable/.test(url);
const client = new pg.Client({ connectionString: url, ssl: local ? false : { rejectUnauthorized: false } });

async function probe(prefix: string) {
  const sql = probes[prefix];
  if (!sql) return false;
  try {
    const { rows } = await client.query(sql);
    return Object.values(rows[0] ?? {})[0] === true;
  } catch {
    return false;
  }
}

async function main() {
  await client.connect();
  await client.query(`create table if not exists public.schema_migrations (
    name text primary key, applied_at timestamptz not null default now())`);
  await client.query("alter table public.schema_migrations enable row level security");
  const { rows } = await client.query<{ name: string }>("select name from public.schema_migrations");
  const done = new Set(rows.map((r) => r.name));

  for (const file of files) {
    if (done.has(file)) continue;
    if (await probe(file.slice(0, 4))) {
      await client.query("insert into public.schema_migrations(name) values ($1) on conflict do nothing", [file]);
      console.log(`✓ ${file} (zaten uygulanmış)`);
      continue;
    }
    const sql = readFileSync(join(dir, file), "utf8");
    try {
      await client.query("begin");
      await client.query(sql);
      await client.query("insert into public.schema_migrations(name) values ($1)", [file]);
      await client.query("commit");
      console.log(`✓ ${file} uygulandı`);
    } catch (e) {
      await client.query("rollback");
      throw new Error(`${file} uygulanamadı, hiçbir değişiklik yapılmadı: ${(e as Error).message}`);
    }
  }
  console.log("Veritabanı güncel. Sonraki adım: npm run seed");
}

main()
  .catch((e: Error) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(() => client.end());
