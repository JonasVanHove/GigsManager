// Scheduled keep-alive for the Supabase Free-plan project.
//
// Supabase pauses Free projects after ~7 days without "user database activity".
// This function runs once a day on Netlify's scheduler — independently of
// GitHub Actions (.github/workflows/keep-alive.yml) — and performs a real
// PostgREST query so the project never goes idle long enough to be paused.
//
// If the project is already paused, it tries to restore it through the
// Supabase Management API when SUPABASE_ACCESS_TOKEN is set.
//
// Schedule is configured below (17:17 UTC daily, offset from the GitHub
// Actions run at 05:17 UTC) via `export const config`.

const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || "";
const API_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const ACCESS_TOKEN = process.env.SUPABASE_ACCESS_TOKEN || "";
const HEALTHCHECK_URL =
  process.env.KEEP_ALIVE_URL || "https://gigsmanager.netlify.app/api/health";

function projectRef() {
  try {
    return new URL(SUPABASE_URL).hostname.split(".")[0];
  } catch {
    return "";
  }
}

async function queryDatabase({ attempts = 3 } = {}) {
  if (!SUPABASE_URL || !API_KEY) {
    console.error("keep-supabase-alive: missing Supabase URL or API key");
    return { ok: false, status: null };
  }

  const url = `${SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/bands?select=id&limit=1`;
  let lastStatus = null;

  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { apikey: API_KEY, Authorization: `Bearer ${API_KEY}` },
        signal: AbortSignal.timeout(15000),
      });
      lastStatus = res.status;
      console.log(`keep-supabase-alive: PostgREST attempt ${attempt}/${attempts} HTTP ${res.status}`);
      if (res.status === 200 || res.status === 206) {
        return { ok: true, status: res.status };
      }
      if (res.status < 500 && res.status !== 429) {
        return { ok: false, status: res.status };
      }
    } catch (error) {
      console.warn("keep-supabase-alive: PostgREST request failed", {
        attempt,
        error: error instanceof Error ? error.name : "UnknownError",
      });
    }

    if (attempt < attempts) await sleep(2000);
  }

  return { ok: false, status: lastStatus };
}

async function pingHealth() {
  try {
    const res = await fetch(HEALTHCHECK_URL, {
      signal: AbortSignal.timeout(15000),
    });
    console.log(`keep-supabase-alive: health endpoint HTTP ${res.status}`);
    if (!res.ok) return { ok: false, status: res.status };
    const body = await res.json();
    return {
      ok: body.status === "healthy" && body.database === "connected",
      status: res.status,
    };
  } catch (error) {
    console.warn("keep-supabase-alive: health endpoint request failed", {
      error: error instanceof Error ? error.name : "UnknownError",
    });
    return { ok: false, status: null };
  }
}

async function restoreProject() {
  const ref = projectRef();
  if (!ref || !ACCESS_TOKEN) {
    console.warn("keep-supabase-alive: restore skipped; project URL or SUPABASE_ACCESS_TOKEN is missing");
    return false;
  }
  try {
    const res = await fetch(`https://api.supabase.com/v1/projects/${ref}/restore`, {
      method: "POST",
      headers: { Authorization: `Bearer ${ACCESS_TOKEN}` },
      signal: AbortSignal.timeout(30000),
    });
    console.log(`keep-supabase-alive: restore request HTTP ${res.status}`);
    return res.ok;
  } catch (error) {
    console.error("keep-supabase-alive: restore request failed", {
      error: error instanceof Error ? error.name : "UnknownError",
    });
    return false;
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export const handler = async () => {
  const steps = {};

  let query = await queryDatabase();
  steps.databaseQuery = query.ok;
  steps.databaseQueryHttpStatus = query.status;
  if (!query.ok) {
    const health = await pingHealth();
    steps.healthEndpoint = health.ok;
    steps.healthEndpointHttpStatus = health.status;
  }

  if (!steps.databaseQuery && !steps.healthEndpoint) {
    steps.restore = await restoreProject();
    if (steps.restore) {
      // Restore is asynchronous — give PostgREST a few minutes to come back.
      for (let i = 0; i < 15 && !steps.databaseQuery; i++) {
        await sleep(20000);
        query = await queryDatabase({ attempts: 1 });
        steps.databaseQuery = query.ok;
        steps.databaseQueryHttpStatus = query.status;
      }
    }
  }

  const ok = Boolean(steps.databaseQuery || steps.healthEndpoint);
  console.log("keep-supabase-alive: completed", JSON.stringify({ ...steps, ok }));

  return {
    statusCode: ok ? 200 : 500,
    body: JSON.stringify(steps),
  };
};

export const config = {
  schedule: "17 17 * * *", // daily at 17:17 UTC
};
