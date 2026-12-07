export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || !process.env.DATABASE_URL) return
  try {
    const { migrate } = await import("@/lib/server/schema")
    await migrate()
  } catch (error) {
    // Landing page harus tetap hidup walaupun database sedang bermasalah.
    console.error("Migrasi database gagal:", error instanceof Error ? error.message : error)
  }
}
