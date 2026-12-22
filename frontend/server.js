
const express = require("express");
const path = require("path");

const app = express();

const PORT = process.env.PORT || 3000;
const FLASK_API_URL =
    process.env.FLASK_API_URL || "http://localhost:5000";

app.use(express.json());

app.use(express.static(path.join(__dirname, "public")));

// Health check
app.get("/health", (req, res) => {
    res.json({
        status: "healthy",
        service: "frontend"
    });
});

// Submit ticket to Flask backend
app.post("/api/tickets", async (req, res) => {
    try {
        const response = await fetch(
            `${FLASK_API_URL}/api/tickets`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(req.body)
            }
        );

        const data = await response.json();

        res.status(response.status).json(data);

    } catch (error) {
        console.error("Backend error:", error.message);

        res.status(502).json({
            success: false,
            message: "Unable to connect to backend"
        });
    }
});

// Retrieve all tickets
app.get("/api/tickets", async (req, res) => {
    try {
        const response = await fetch(
            `${FLASK_API_URL}/api/tickets`
        );

        const data = await response.json();

        res.status(response.status).json(data);

    } catch (error) {
        res.status(502).json({
            success: false,
            message: "Unable to connect to backend"
        });
    }
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Frontend running on port ${PORT}`);
});
