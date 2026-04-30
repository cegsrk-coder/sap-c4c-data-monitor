const REQUIRED = [
  "SAP_BASE_URL",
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

export const env = {
  get SAP_BASE_URL() {
    return read("SAP_BASE_URL").replace(/\/$/, "");
  },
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
  get SAP_HOST() {
    try {
      return new URL(read("SAP_BASE_URL")).host;
    } catch {
      return read("SAP_BASE_URL");
    }
  },
};
