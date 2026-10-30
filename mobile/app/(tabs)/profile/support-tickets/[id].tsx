import { useCallback } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";

import { SupportTicketDetailScreen } from "../../../../components/profile/helpSupport/SupportTicketsScreen";
import { fetchMySupportTicket } from "../../../../lib/support";

export default function SupportTicketDetailRoute() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const loadTicket = useCallback(() => fetchMySupportTicket(String(id)), [id]);

  return <SupportTicketDetailScreen loadTicket={loadTicket} onBack={() => router.back()} />;
}
