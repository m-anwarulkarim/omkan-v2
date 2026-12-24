import { RiderDeliveryList } from "@/modules/rider/components/RiderDeliveryList";

export default function RiderPickedUpPage() {
  return <RiderDeliveryList title="Picked Up Delivery" statusFilter="picked_up" emptyText="No picked up deliveries." />;
}
