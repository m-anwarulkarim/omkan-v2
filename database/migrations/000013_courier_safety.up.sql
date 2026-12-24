-- A card/config row exists, but live calls stay disabled until credentials are
-- supplied as deployment secrets and an admin explicitly enables the adapter.
INSERT INTO couriers.integrations(provider,is_enabled,secret_reference)
VALUES('steadfast',false,'env:STEADFAST')
ON CONFLICT (provider) DO NOTHING;

-- One order cannot have two simultaneously active courier bookings, even when
-- different providers are selected. An uncertain Steadfast response remains
-- active until it is reconciled.
CREATE UNIQUE INDEX couriers_one_active_provider_per_order ON couriers.shipments(order_id)
WHERE status NOT IN ('cancelled','failed','returned');
