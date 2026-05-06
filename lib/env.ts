const REQUIRED = [
  "SAP_USERNAME",
  "SAP_PASSWORD",
  "WSM_USERNAME",
  "WSM_PASSWORD",
  "DASHBOARD_PASSWORD",
  "DASHBOARD_SESSION_SECRET",
] as const;

type RequiredKey = (typeof REQUIRED)[number];

function read(key: RequiredKey): string {
  const v = process.env[key];
  if (!v || v.trim() === "") {
    throw new Error(
      `Missing required environment variable: ${key}. Copy .env.example to .env.local and fill in the values.`,
    );
  }
  return v;
}

export type Environment = { id: string; label: string; baseUrl: string; host: string };

const ENV_DEFINITIONS: Array<{ id: string; label: string; varName: string }> = [
  { id: "dev", label: "Dev", varName: "SAP_BASE_URL_DEV" },
  { id: "qa", label: "QA", varName: "SAP_BASE_URL_QA" },
  { id: "uat", label: "UAT", varName: "SAP_BASE_URL_UAT" },
  { id: "prod", label: "Prod", varName: "SAP_BASE_URL_PROD" },
];

function hostOf(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}

export function getEnvironments(): Environment[] {
  const list: Environment[] = [];
  for (const def of ENV_DEFINITIONS) {
    const raw = process.env[def.varName];
    if (!raw || raw.trim() === "") continue;
    const baseUrl = raw.replace(/\/$/, "");
    list.push({ id: def.id, label: def.label, baseUrl, host: hostOf(baseUrl) });
  }
  // Backwards compat: if no per-env vars are set, fall back to legacy SAP_BASE_URL.
  if (list.length === 0) {
    const legacy = process.env.SAP_BASE_URL;
    if (legacy && legacy.trim() !== "") {
      const baseUrl = legacy.replace(/\/$/, "");
      list.push({ id: "default", label: "Default", baseUrl, host: hostOf(baseUrl) });
    }
  }
  if (list.length === 0) {
    throw new Error(
      "No SAP environments configured. Set at least SAP_BASE_URL_DEV in .env.local",
    );
  }
  return list;
}

export function getEnvironment(id: string | null | undefined): Environment {
  const envs = getEnvironments();
  if (!id) return envs[0];
  return envs.find((e) => e.id === id) ?? envs[0];
}

export const env = {
  get SAP_USERNAME() {
    return read("SAP_USERNAME");
  },
  get SAP_PASSWORD() {
    return read("SAP_PASSWORD");
  },
  get WSM_USERNAME() {
    return read("WSM_USERNAME");
  },
  get WSM_PASSWORD() {
    return read("WSM_PASSWORD");
  },
  get DASHBOARD_PASSWORD() {
    return read("DASHBOARD_PASSWORD");
  },
  get DASHBOARD_SESSION_SECRET() {
    return read("DASHBOARD_SESSION_SECRET");
  },
};
