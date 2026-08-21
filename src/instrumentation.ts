export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { ensureSchema } = await import("@/db/ensure-schema");
    try {
      await ensureSchema();
      console.log("[instrumentation] database schema is ready");
    } catch (error) {
      console.error(
        "[instrumentation] failed to prepare database schema:",
        error
      );
    }
  }
}
