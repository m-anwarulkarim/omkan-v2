import { RiderDeliveryList } from "@/modules/rider/components/RiderDeliveryList";

export default function RiderCancelledPage() {
  return <RiderDeliveryList title="Cancelled Delivery" statusFilter="cancelled" emptyText="No cancelled deliveries." />;
}
