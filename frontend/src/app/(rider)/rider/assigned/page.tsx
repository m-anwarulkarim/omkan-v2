import { RiderDeliveryList } from "@/modules/rider/components/RiderDeliveryList";

export default function RiderAssignedPage() {
  return <RiderDeliveryList title="Assigned Delivery" statusFilter="assigned" emptyText="No assigned deliveries." />;
}
