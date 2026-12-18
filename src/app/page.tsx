import { getAllStaff } from "@/lib/hq-store";
import IntranetDashboard from "@/components/IntranetDashboard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const initialStaff = await getAllStaff();
  return (
    <IntranetDashboard
      initialStaff={initialStaff}
      hqPath={process.cwd()}
    />
  );
}
