import { env } from "@/lib/env";
import Dashboard from "@/components/Dashboard";

export const dynamic = "force-dynamic";

export default function Page() {
  return <Dashboard sapHost={env.SAP_HOST} />;
}
