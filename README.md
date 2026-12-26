# Courier and Package Tracking Management System

**Distributed order fulfillment** · Node.js / Express / React / Spring Cloud Netflix Eureka

A courier booking spans an order, a delivery and a tracking record. This project demonstrates how a Saga orchestrator coordinates those writes and compensates for earlier steps if a later service fails.

## Services

| Component | Local port | Responsibility |
| --- | ---: | --- |
| [Service discovery](service-discovery) | 8761 | Hosts the Eureka registry |
| [Order](order-service/server.js) | 3001 | Creates and retrieves courier bookings |
| [Delivery](delivery-service/server.js) | 3002 | Manages delivery records |
| [Tracking](tracking-service/server.js) | 3003 | Records parcel tracking information |
| [Saga orchestrator](saga-orchestrator/server.js) | 3004 | Coordinates requests and compensating calls |
| [React interface](frontend) | Vite development port | Provides the browser interface |

The Node services store records in memory. Restarting them clears the demo data. The order, delivery and tracking services register with Eureka. The orchestrator calls their configured localhost addresses directly.

## Run locally

Install JDK 21 and Node.js with npm. From `service-discovery/`, run `./mvnw spring-boot:run` (Windows: `.\mvnw.cmd spring-boot:run`). Open `http://localhost:8761` to view the registry.

In four separate terminals, enter `order-service/`, `delivery-service/`, `tracking-service/` and `saga-orchestrator/`. In each directory run `npm ci`, then `node server.js`. In a fifth terminal, enter `frontend/`, run `npm ci` and `npm run dev`, and open the URL printed by Vite.

## Try a booking

Send the following JSON to `POST http://localhost:3004/api/saga/orders` with `Content-Type: application/json`.

```json
{
  "customerName": "Demo Customer",
  "phone": "0000000000",
  "pickupAddress": "Demo pickup desk",
  "deliveryAddress": "Demo delivery desk",
  "packageDescription": "Books"
}
```

Inspect `GET /api/orders` on port 3001, `GET /api/deliveries` on 3002, and `GET /api/tracking` on 3003. To study failure handling, read the compensation sequence in the orchestrator. A next step is durable storage and idempotent compensation so a service restart can recover an unfinished booking.
