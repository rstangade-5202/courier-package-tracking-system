const express = require("express");
const cors = require("cors");
const axios = require("axios");

require("./eureka");

const app = express();

const PORT = 3001;

app.use(cors());
app.use(express.json());

let orders = [];


// =================================
// HOME
// =================================

app.get("/", (req, res) => {

    res.json({
        service: "Order Service",
        status: "Running",
        port: PORT
    });

});


// =================================
// GET ALL ORDERS
// =================================

app.get("/api/orders", (req, res) => {

    res.json(orders);

});


// =================================
// GET ORDER BY ID
// =================================

app.get("/api/orders/:id", (req, res) => {

    const order = orders.find(function (order) {

        return order.id === req.params.id;

    });


    if (!order) {

        return res.status(404).json({
            message: "Order not found"
        });

    }


    res.json(order);

});


// =================================
// CREATE ORDER
// =================================

app.post("/api/orders", async (req, res) => {

    const customerName = req.body.customerName;
    const phone = req.body.phone;
    const pickupAddress = req.body.pickupAddress;
    const deliveryAddress = req.body.deliveryAddress;
    const packageDescription = req.body.packageDescription;

    // Saga sends createDelivery=false.
    // Normal requests create a delivery automatically.
    const createDelivery = req.body.createDelivery !== false;


    // =================================
    // VALIDATION
    // =================================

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


    // =================================
    // CREATE ORDER
    // =================================

    const newOrder = {

        id: "ORD-" + Date.now(),

        customerName: customerName,

        phone: phone,

        pickupAddress: pickupAddress,

        deliveryAddress: deliveryAddress,

        packageDescription: packageDescription,

        status: "CREATED",

        createdAt: new Date().toISOString()

    };


    orders.push(newOrder);


    console.log("Order created:", newOrder.id);


    // =================================
    // CREATE DELIVERY
    // =================================

    if (createDelivery) {

        try {

            console.log("Calling Delivery Service...");


            const deliveryResponse = await axios.post(

                "http://localhost:3002/api/deliveries",

                {

                    orderId: newOrder.id,

                    deliveryPerson: "Auto Assigned",

                    vehicleNumber: "KA01AB1234"

                }

            );


            newOrder.delivery = deliveryResponse.data.delivery;

            newOrder.status = "DELIVERY_ASSIGNED";


            console.log(
                "Delivery created:",
                newOrder.delivery.id
            );


        } catch (error) {

            console.log("=================================");

            console.log(
                "Delivery Service communication failed"
            );

            console.log(
                "Error:",
                error.message
            );

            console.log("=================================");


            newOrder.status =
                "DELIVERY_ASSIGNMENT_FAILED";

        }

    } else {

        console.log(
            "Delivery creation skipped"
        );

        console.log(
            "Saga Orchestrator will handle Delivery Service"
        );

    }


    // =================================
    // RESPONSE
    // =================================

    res.status(201).json({

        message: "Order created successfully",

        order: newOrder

    });

});


// =================================
// UPDATE ORDER STATUS
// =================================

app.put("/api/orders/:id/status", (req, res) => {

    const order = orders.find(function (order) {

        return order.id === req.params.id;

    });


    if (!order) {

        return res.status(404).json({

            message: "Order not found"

        });

    }


    const status = req.body.status;


    if (!status) {

        return res.status(400).json({

            message: "Status is required"

        });

    }


    order.status = status;


    res.json({

        message: "Order status updated successfully",

        order: order

    });

});


// =================================
// START SERVER
// =================================

app.listen(PORT, () => {

    console.log("=================================");

    console.log(
        "Courier Order Service"
    );

    console.log("=================================");

    console.log(
        "Order Service running on:"
    );

    console.log(
        "http://localhost:" + PORT
    );

    console.log("=================================");

});