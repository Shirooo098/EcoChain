import { useRouter } from "expo-router";

import { SupportTicketsScreen } from "../../../../components/profile/helpSupport/SupportTicketsScreen";
import { fetchMySupportTickets } from "../../../../lib/support";

export default function SupportTicketsRoute() {
  const router = useRouter();

  return (
    <SupportTicketsScreen
      loadTickets={fetchMySupportTickets}
      onBack={() => router.back()}
      onOpenTicket={(id) => router.push(`/profile/support-tickets/${id}`)}
    />
  );
}
