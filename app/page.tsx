import { getEnvironments } from "@/lib/env";
import Dashboard from "@/components/Dashboard";

export const dynamic = "force-dynamic";

export default function Page() {
  const environments = getEnvironments().map((e) => ({
    id: e.id,
    label: e.label,
    host: e.host,
  }));
  return <Dashboard environments={environments} />;
}
