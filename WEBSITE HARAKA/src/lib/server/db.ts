import postgres from "postgres"

// Semua query ditulis sebagai tagged template `sql\`...${nilai}\``, sehingga nilai selalu dikirim
// sebagai parameter terpisah dan tidak pernah digabung ke teks SQL. Jangan pakai sql.unsafe untuk
// apa pun yang berasal dari pengguna.
const globalForDb = globalThis as unknown as { harakaSql?: ReturnType<typeof postgres> }

function connect() {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error("DATABASE_URL belum diatur")
  return postgres(url, {
    max: 8,
    idle_timeout: 30,
    connect_timeout: 10,
    onnotice: () => {},
  })
}

export function db() {
  globalForDb.harakaSql ??= connect()
  return globalForDb.harakaSql
}

export const hasDatabase = () => Boolean(process.env.DATABASE_URL)

/** Escape karakter khusus LIKE supaya "%" atau "_" dari pencarian dianggap teks biasa. */
export const likeTerm = (q: string) => `%${q.replace(/[\\%_]/g, "\\$&")}%`
