const express = require("express");
const cors = require("cors");
require("./eureka");

const app = express();

const PORT = 3003;

// Middleware
app.use(cors());
app.use(express.json());

// Temporary in-memory storage
let trackingRecords = [];

// ==========================================
// HOME / HEALTH CHECK
// ==========================================

app.get("/", (req, res) => {
    res.json({
        service: "Tracking Service",
        status: "Running",
        port: PORT
    });
});

// ==========================================
// GET ALL TRACKING RECORDS
// ==========================================

app.get("/api/tracking", (req, res) => {
    res.json(trackingRecords);
});

// ==========================================
// GET TRACKING BY ID
// ==========================================

app.get("/api/tracking/:id", (req, res) => {

    const tracking = trackingRecords.find(function (tracking) {
        return tracking.id === req.params.id;
    });

    if (!tracking) {
        return res.status(404).json({
            message: "Tracking record not found"
        });
    }

    res.json(tracking);
});

// ==========================================
// CREATE TRACKING RECORD
// ==========================================

app.post("/api/tracking", (req, res) => {

    const orderId = req.body.orderId;
    const deliveryId = req.body.deliveryId;
    const location = req.body.location;

    // Validate required fields
    if (!orderId || !deliveryId || !location) {
        return res.status(400).json({
            message: "Order ID, delivery ID and location are required"
        });
    }

    // Create tracking record
    const newTracking = {
        id: "TRK-" + Date.now(),
        orderId: orderId,
        deliveryId: deliveryId,
        location: location,
        status: "IN_TRANSIT",
        updatedAt: new Date().toISOString()
    };

    // Store tracking record
    trackingRecords.push(newTracking);

    // Send response
    res.status(201).json({
        message: "Tracking record created successfully",
        tracking: newTracking
    });
});

// ==========================================
// UPDATE TRACKING INFORMATION
// ==========================================

app.put("/api/tracking/:id", (req, res) => {

    const tracking = trackingRecords.find(function (tracking) {
        return tracking.id === req.params.id;
    });

    if (!tracking) {
        return res.status(404).json({
            message: "Tracking record not found"
        });
    }

    const location = req.body.location;
    const status = req.body.status;

    if (location) {
        tracking.location = location;
    }

    if (status) {
        tracking.status = status;
    }

    tracking.updatedAt = new Date().toISOString();

    res.json({
        message: "Tracking information updated successfully",
        tracking: tracking
    });
});

// ==========================================
// START SERVER
// ==========================================

app.listen(PORT, () => {
    console.log("=================================");
    console.log("Courier Tracking Service");
    console.log("=================================");
    console.log("Tracking Service running on:");
    console.log("http://localhost:" + PORT);
    console.log("=================================");
});