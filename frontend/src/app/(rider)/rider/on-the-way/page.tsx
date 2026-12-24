import { RiderDeliveryList } from "@/modules/rider/components/RiderDeliveryList";

export default function RiderOnTheWayPage() {
  return <RiderDeliveryList title="On The Way Delivery" statusFilter="on_the_way" emptyText="No deliveries on the way." />;
}
