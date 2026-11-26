
import express from "express";
import { pool } from "./db.js";

const app = express();

app.use(express.json());

// Our first test endpoint
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    message: "Property API is running",
  });
});

app.get("/api/properties", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM properties"
        );

        return res.status(200).json(result.rows);

    } catch (error) {
        console.error("DATABASE ERROR:", error);

        return res.status(500).json({
            error: "Internal server error"
        });
    }
});

app.get("/api/properties/:id", async (req, res) => {
    const id = Number(req.params.id);

    if(!Number.isInteger(id)) {
        return res.status(400).json({
            error: "Invalid property ID"
        });
    }

    try {
        const result = await pool.query (
            "SELECT * FROM properties WHERE id = $1",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "This property cant be found"
            });
        }

        return res.status(200).json(result.rows[0])
    } catch (error) {
        console.error("Database error: ", error);

        return res.status(500).json({
            error: "Internal server error"
        });
    }
})

app.post("/api/properties", async (req,res) => {
    const {city, price, size, bedrooms, status, balcony} = req.body ?? {};

    const propertyStatus = ["sold", "available", "reserved"];

    if (!city || !propertyStatus.includes(status) || !Number.isFinite(price) || price <= 0 || !Number.isFinite(size) || size <= 0 || !Number.isInteger(bedrooms) || bedrooms <= 0 || typeof balcony !== "boolean") {
        return res.status(400).json({error: "Invalid input"});
    }

    try {
        const values = [
            city,
            price,
            size,
            bedrooms,
            status,
            balcony
        ];

        const sql = "INSERT INTO properties (city, price, size, bedrooms, status, balcony) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *";

        const result = await pool.query(sql, values)

        return res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error("Database error: ", error);

        return res.status(500).json({
            error: "Internal server error"
        });
    }
})

app.patch("/api/properties/:id", async (req, res) => {
    const id = Number(req.params.id);
    const { price } = req.body ?? {};

    if (
        !Number.isInteger(id) ||
        id <= 0 ||
        !Number.isFinite(price) ||
        price <= 0
    ) {
        return res.status(400).json({
            error: "Invalid input"
        });
    }

    try {
        const sql = `
            UPDATE properties
            SET price = $1
            WHERE id = $2
            RETURNING *;
        `;

        const result = await pool.query(sql, [price, id]);

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "Property not found"
            });
        }

        return res.status(200).json(result.rows[0]);

    } catch (error) {
        console.error("Database error:", error);

        return res.status(500).json({
            error: "Internal server error"
        });
    }
});

app.delete("/api/properties/:id", async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            error: "Invalid property ID"
        });
    }

    try {
        const sql = `
            DELETE FROM properties
            WHERE id = $1
            RETURNING id;
        `;

        const result = await pool.query(sql, [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "Property not found"
            });
        }

        return res.status(204).send();

    } catch (error) {
        console.error("Database error:", error);

        return res.status(500).json({
            error: "Internal server error"
        });
    }
});

export default app;
