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
  const ref = SUPABASE_URL.replace(/^https?:\/\//, "").split(".")[0];
  return ref;
}

async function queryDatabase() {
  if (!SUPABASE_URL || !API_KEY) return false;
  try {
    const url = `${SUPABASE_URL}/rest/v1/bands?select=id&limit=1`;
    const res = await fetch(url, {
      headers: { apikey: API_KEY, Authorization: `Bearer ${API_KEY}` },
    });
    return res.status === 200 || res.status === 206;
  } catch {
    return false;
  }
}

async function pingHealth() {
  try {
    const res = await fetch(HEALTHCHECK_URL);
    if (!res.ok) return false;
    const body = await res.json();
    return body.status === "healthy" && body.database === "connected";
  } catch {
    return false;
  }
}

async function restoreProject() {
  const ref = projectRef();
  if (!ref || !ACCESS_TOKEN) return false;
  const res = await fetch(`https://api.supabase.com/v1/projects/${ref}/restore`, {
    method: "POST",
    headers: { Authorization: `Bearer ${ACCESS_TOKEN}` },
  });
  return res.ok;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export const handler = async () => {
  const steps = {};

  steps.databaseQuery = await queryDatabase();
  if (!steps.databaseQuery) {
    steps.healthEndpoint = await pingHealth();
  }

  if (!steps.databaseQuery && !steps.healthEndpoint) {
    steps.restore = await restoreProject();
    if (steps.restore) {
      // Restore is asynchronous — give PostgREST a few minutes to come back.
      for (let i = 0; i < 15 && !steps.databaseQuery; i++) {
        await sleep(20000);
        steps.databaseQuery = await queryDatabase();
      }
    }
  }

  const ok = Boolean(steps.databaseQuery || steps.healthEndpoint);
  console.log("keep-supabase-alive", JSON.stringify({ ...steps, ok }));

  return {
    statusCode: ok ? 200 : 500,
    body: JSON.stringify(steps),
  };
};

export const config = {
  schedule: "17 17 * * *", // daily at 17:17 UTC
};
