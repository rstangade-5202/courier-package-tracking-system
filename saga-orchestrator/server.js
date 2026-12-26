const express = require("express");
const cors = require("cors");
const axios = require("axios");

const app = express();

const PORT = 3004;

app.use(cors());
app.use(express.json());

// HOME
app.get("/", (req, res) => {
    res.json({
        service: "Saga Orchestrator",
        status: "Running",
        port: PORT
    });
});

// SAGA WORKFLOW
app.post("/api/saga/orders", async (req, res) => {

    console.log("=================================");
    console.log("SAGA WORKFLOW STARTED");
    console.log("=================================");

    const customerName = req.body.customerName;
    const phone = req.body.phone;
    const pickupAddress = req.body.pickupAddress;
    const deliveryAddress = req.body.deliveryAddress;
    const packageDescription = req.body.packageDescription;

    if (
        !customerName ||
        !phone ||
        !pickupAddress ||
        !deliveryAddress ||
        !packageDescription
    ) {
        return res.status(400).json({
            message: "All fields are required"
        });
    }

    let order = null;
    let delivery = null;

    try {

        // STEP 1: CREATE ORDER
        console.log("STEP 1: Creating Order...");

        const orderResponse = await axios.post(
            "http://localhost:3001/api/orders",
            {
                customerName: customerName,
                phone: phone,
                pickupAddress: pickupAddress,
                deliveryAddress: deliveryAddress,
                packageDescription: packageDescription,
                createDelivery: false
            }
        );

        order = orderResponse.data.order;

        console.log("Order created:", order.id);


        // STEP 2: CREATE DELIVERY
        console.log("STEP 2: Creating Delivery...");

        const deliveryResponse = await axios.post(
            "http://localhost:3002/api/deliveries",
            {
                orderId: order.id,
                deliveryPerson: "Saga Assigned Driver",
                vehicleNumber: "KA09SAGA",
                createTracking: false
            }
        );

        delivery = deliveryResponse.data.delivery;

        console.log("Delivery created:", delivery.id);


        // STEP 3: CREATE TRACKING
        console.log("STEP 3: Creating Tracking...");

        const trackingResponse = await axios.post(
            "http://localhost:3003/api/tracking",
            {
                orderId: order.id,
                deliveryId: delivery.id,
                location: pickupAddress
            }
        );

        const tracking = trackingResponse.data.tracking;

        console.log("Tracking created:", tracking.id);


        // SAGA SUCCESS
        console.log("=================================");
        console.log("SAGA WORKFLOW COMPLETED");
        console.log("=================================");

        return res.status(201).json({
            message: "Saga workflow completed successfully",
            sagaStatus: "COMPLETED",
            order: order,
            delivery: delivery,
            tracking: tracking
        });

    } catch (error) {

        // SAGA FAILURE
        console.log("=================================");
        console.log("SAGA WORKFLOW FAILED");
        console.log("=================================");

        console.log("Error:", error.message);


        // START COMPENSATION
        console.log("=================================");
        console.log("STARTING COMPENSATION");
        console.log("=================================");

        let compensationResults = [];


        // COMPENSATE DELIVERY
        if (delivery && delivery.id) {

            try {

                console.log(
                    "Compensating Delivery:",
                    delivery.id
                );

                await axios.put(
                    "http://localhost:3002/api/deliveries/" +
                    delivery.id +
                    "/status",
                    {
                        status: "CANCELLED"
                    }
                );

                compensationResults.push(
                    "Delivery cancelled successfully"
                );

                console.log(
                    "Delivery compensation successful"
                );

            } catch (compensationError) {

                console.log(
                    "Delivery compensation failed:",
                    compensationError.message
                );

                compensationResults.push(
                    "Delivery compensation failed"
                );
            }
        }


        // COMPENSATE ORDER
        if (order && order.id) {

            try {

                console.log(
                    "Compensating Order:",
                    order.id
                );

                await axios.put(
                    "http://localhost:3001/api/orders/" +
                    order.id +
                    "/status",
                    {
                        status: "CANCELLED"
                    }
                );

                compensationResults.push(
                    "Order cancelled successfully"
                );

                console.log(
                    "Order compensation successful"
                );

            } catch (compensationError) {

                console.log(
                    "Order compensation failed:",
                    compensationError.message
                );

                compensationResults.push(
                    "Order compensation failed"
                );
            }
        }


        // COMPENSATION COMPLETED
        console.log("=================================");
        console.log("COMPENSATION COMPLETED");
        console.log("=================================");

        return res.status(500).json({

            message:
                "Saga workflow failed and compensation was completed",

            sagaStatus:
                "COMPENSATED",

            error:
                error.message,

            order:
                order
                    ? {
                        id: order.id,
                        status: "CANCELLED"
                    }
                    : null,

            delivery:
                delivery
                    ? {
                        id: delivery.id,
                        status: "CANCELLED"
                    }
                    : null,

            compensation:
                compensationResults
        });
    }
});


// START SERVER
app.listen(PORT, () => {

    console.log("=================================");
    console.log("Courier Saga Orchestrator");
    console.log("=================================");

    console.log(
        "Saga Orchestrator running on:"
    );

    console.log(
        "http://localhost:" + PORT
    );

    console.log("=================================");
});