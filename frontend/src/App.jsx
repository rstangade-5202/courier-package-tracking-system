import { useState } from "react";
import axios from "axios";
import "./App.css";

function App() {

    const [formData, setFormData] = useState({
        customerName: "",
        phone: "",
        pickupAddress: "",
        deliveryAddress: "",
        packageDescription: ""
    });

    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (event) => {
        setFormData({
            ...formData,
            [event.target.name]: event.target.value
        });
    };

    const createShipment = async (event) => {

        event.preventDefault();

        setLoading(true);
        setResult(null);
        setError("");

        try {

            const response = await axios.post(
                "http://localhost:3004/api/saga/orders",
                formData
            );

            setResult(response.data);

        } catch (err) {

            if (err.response) {
                setResult(err.response.data);
            } else {
                setError(
                    "Unable to connect to Saga Orchestrator."
                );
            }

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="app">

            <header className="header">

                <div>
                    <h1>Courier Management System</h1>
                    <p>
                        Microservices-Based Courier & Package Tracking
                    </p>
                </div>

                <div className="system-status">
                    <span className="status-dot"></span>
                    System Online
                </div>

            </header>


            <main className="container">

                <section className="card">

                    <h2>Create New Shipment</h2>

                    <p className="description">
                        Create an order using the Saga workflow.
                    </p>

                    <form onSubmit={createShipment}>

                        <div className="form-grid">

                            <div className="form-group">

                                <label>
                                    Customer Name
                                </label>

                                <input
                                    type="text"
                                    name="customerName"
                                    value={formData.customerName}
                                    onChange={handleChange}
                                    placeholder="Enter customer name"
                                    required
                                />

                            </div>


                            <div className="form-group">

                                <label>
                                    Phone Number
                                </label>

                                <input
                                    type="text"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    placeholder="Enter phone number"
                                    required
                                />

                            </div>


                            <div className="form-group">

                                <label>
                                    Pickup Address
                                </label>

                                <input
                                    type="text"
                                    name="pickupAddress"
                                    value={formData.pickupAddress}
                                    onChange={handleChange}
                                    placeholder="Enter pickup location"
                                    required
                                />

                            </div>


                            <div className="form-group">

                                <label>
                                    Delivery Address
                                </label>

                                <input
                                    type="text"
                                    name="deliveryAddress"
                                    value={formData.deliveryAddress}
                                    onChange={handleChange}
                                    placeholder="Enter delivery location"
                                    required
                                />

                            </div>


                            <div className="form-group full-width">

                                <label>
                                    Package Description
                                </label>

                                <input
                                    type="text"
                                    name="packageDescription"
                                    value={formData.packageDescription}
                                    onChange={handleChange}
                                    placeholder="Example: Laptop Accessories"
                                    required
                                />

                            </div>

                        </div>


                        <button
                            type="submit"
                            disabled={loading}
                        >
                            {loading
                                ? "Processing Saga..."
                                : "Create Shipment"
                            }
                        </button>

                    </form>

                </section>


                {error && (

                    <section className="card error-card">

                        <h2>Connection Error</h2>

                        <p>{error}</p>

                    </section>

                )}


                {result && (

                    <section className="card">

                        <h2>Shipment Result</h2>

                        <div className="result-status">

                            <span
                                className={
                                    result.sagaStatus === "COMPLETED"
                                        ? "success"
                                        : "failed"
                                }
                            >
                                {result.sagaStatus}
                            </span>

                        </div>


                        <div className="result-grid">

                            {result.order && (

                                <div className="result-box">

                                    <h3>Order</h3>

                                    <p>
                                        <strong>ID:</strong>{" "}
                                        {result.order.id}
                                    </p>

                                    <p>
                                        <strong>Status:</strong>{" "}
                                        {result.order.status}
                                    </p>

                                </div>

                            )}


                            {result.delivery && (

                                <div className="result-box">

                                    <h3>Delivery</h3>

                                    <p>
                                        <strong>ID:</strong>{" "}
                                        {result.delivery.id}
                                    </p>

                                    <p>
                                        <strong>Status:</strong>{" "}
                                        {result.delivery.status}
                                    </p>

                                </div>

                            )}


                            {result.tracking && (

                                <div className="result-box">

                                    <h3>Tracking</h3>

                                    <p>
                                        <strong>ID:</strong>{" "}
                                        {result.tracking.id}
                                    </p>

                                    <p>
                                        <strong>Location:</strong>{" "}
                                        {result.tracking.location}
                                    </p>

                                    <p>
                                        <strong>Status:</strong>{" "}
                                        {result.tracking.status}
                                    </p>

                                </div>

                            )}

                        </div>


                        {result.compensation && (

                            <div className="compensation">

                                <h3>
                                    Compensation
                                </h3>

                                {result.compensation.map(
                                    (item, index) => (
                                        <p key={index}>
                                            ✓ {item}
                                        </p>
                                    )
                                )}

                            </div>

                        )}

                    </section>

                )}

            </main>


            <footer>
                Courier Microservices Project • MCSA
            </footer>

        </div>
    );
}

export default App;