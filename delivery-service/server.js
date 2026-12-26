const express = require("express");
const cors = require("cors");
const axios = require("axios");

require("./eureka");

const app = express();

const PORT = 3002;

app.use(cors());
app.use(express.json());

let deliveries = [];

// =================================
// HOME
// =================================

app.get("/", (req, res) => {
    res.json({
        service: "Delivery Service",
        status: "Running",
        port: PORT
    });
});


// =================================
// GET ALL DELIVERIES
// =================================

app.get("/api/deliveries", (req, res) => {
    res.json(deliveries);
});


// =================================
// GET DELIVERY BY ID
// =================================

app.get("/api/deliveries/:id", (req, res) => {

    const delivery = deliveries.find(function (delivery) {
        return delivery.id === req.params.id;
    });

    if (!delivery) {
        return res.status(404).json({
            message: "Delivery not found"
        });
    }

    res.json(delivery);
});


// =================================
// CREATE DELIVERY
// =================================

app.post("/api/deliveries", async (req, res) => {

    console.log("=================================");
    console.log("CREATE DELIVERY REQUEST RECEIVED");
    console.log("=================================");

    const orderId = req.body.orderId;
    const deliveryPerson = req.body.deliveryPerson;
    const vehicleNumber = req.body.vehicleNumber;

    // If createTracking is false,
    // Saga Orchestrator will create tracking separately.
    const createTracking = req.body.createTracking !== false;


    // =================================
    // VALIDATION
    // =================================

    if (!orderId || !deliveryPerson || !vehicleNumber) {

        return res.status(400).json({
            message: "Order ID, delivery person and vehicle number are required"
        });

    }


    // =================================
    // CREATE DELIVERY
    // =================================

    const newDelivery = {

        id: "DEL-" + Date.now(),

        orderId: orderId,

        deliveryPerson: deliveryPerson,

        vehicleNumber: vehicleNumber,

        status: "ASSIGNED",

        createdAt: new Date().toISOString()

    };

    deliveries.push(newDelivery);

    console.log("Delivery created:", newDelivery.id);


    // =================================
    // CREATE TRACKING
    // =================================

    if (createTracking) {

        try {

            console.log("Calling Tracking Service...");

            const trackingResponse = await axios.post(
                "http://localhost:3003/api/tracking",
                {
                    orderId: newDelivery.orderId,
                    deliveryId: newDelivery.id,
                    location: "Bengaluru"
                }
            );

            newDelivery.tracking = trackingResponse.data.tracking;

            console.log("Tracking Service communication successful");

            console.log(
                "Tracking ID:",
                newDelivery.tracking.id
            );

        } catch (error) {

            console.log("=================================");
            console.log("Tracking Service communication failed");
            console.log("Error:", error.message);
            console.log("=================================");

            newDelivery.trackingStatus = "FAILED";
        }

    } else {

        console.log("Tracking creation skipped");

        console.log(
            "Saga Orchestrator will handle Tracking Service"
        );

    }


    // =================================
    // RESPONSE
    // =================================

    res.status(201).json({

        message: "Delivery assigned successfully",

        delivery: newDelivery

    });

});


// =================================
// UPDATE DELIVERY STATUS
// =================================

app.put("/api/deliveries/:id/status", (req, res) => {

    const delivery = deliveries.find(function (delivery) {

        return delivery.id === req.params.id;

    });


    if (!delivery) {

        return res.status(404).json({
            message: "Delivery not found"
        });

    }


    const status = req.body.status;


    if (!status) {

        return res.status(400).json({
            message: "Status is required"
        });

    }


    delivery.status = status;


    res.json({

        message: "Delivery status updated successfully",

        delivery: delivery

    });

});


// =================================
// START SERVER
// =================================

app.listen(PORT, () => {

    console.log("=================================");
    console.log("Courier Delivery Service");
    console.log("=================================");

    console.log("Delivery Service running on:");
    console.log("http://localhost:" + PORT);

    console.log("=================================");

});