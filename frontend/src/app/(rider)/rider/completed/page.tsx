import { RiderDeliveryList } from "@/modules/rider/components/RiderDeliveryList";

export default function RiderCompletedPage() {
  return <RiderDeliveryList title="Completed Delivery" statusFilter="delivered" emptyText="No completed deliveries yet." />;
}
