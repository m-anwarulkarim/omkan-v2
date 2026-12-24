import { RiderDeliveryList } from "@/modules/rider/components/RiderDeliveryList";

export default function RiderPendingPage() {
  return <RiderDeliveryList title="Pending Delivery" statusFilter="unassigned" emptyText="No pending deliveries." />;
}
