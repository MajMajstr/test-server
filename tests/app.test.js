import { describe, test, expect } from "vitest";
import request from "supertest";
import app from "../app.js";
import { pool } from "../db.js";


describe("Property API", () => {
    test("GET /api/health returs status 200", async () => {
        const response = await request(app)
        .get("/api/health");

        expect(response.status).toBe(200);

        expect(response.body).toEqual({
            status: "ok",
            message: "Property API is running",
        });
    });

    test("GET with invalid ID returns 400", async() => {
        const response = await request(app)
        .get("/api/properties/abc");

        expect(response.status).toBe(400);

        expect(response.body).toEqual({
            error: "Invalid property ID",
        });
    });

    test("GET with ID does not exist returns 404", async() => {
        const response = await request(app)
        .get("/api/properties/9999");

        expect(response.status).toBe(404);

        expect(response.body).toEqual({
            error: "This property cant be found",
        });
    });

    test("GET existing property returns 200", async () => {
        const response = await request(app)
            .get("/api/properties/1");

        expect(response.status).toBe(200);
        expect(response.body.id).toBe(1);
        expect(response.body).toHaveProperty("city");
    });


    test("POST creates a new property and cleans up", async () => {
        let createdId;

        try {
            const response = await request(app)
                .post("/api/properties")
                .send({
                    city: "Maribor",
                    price: 180000,
                    size: 55,
                    bedrooms: 2,
                    status: "available",
                    balcony: true
                });

            createdId = response.body.id;

            expect(response.status).toBe(201);
            expect(response.body.city).toBe("Maribor");
            expect(Number(response.body.price)).toBe(180000);

        } finally {
            if (createdId !== undefined) {
                await pool.query(
                    "DELETE FROM properties WHERE id = $1",
                    [createdId]
                );
            }
        }
    });


    test("POST rejects a negative price", async () => {
        const response = await request(app)
            .post("/api/properties")
            .send({
                city: "Ljubljana",
                price: -100000,
                size: 65,
                bedrooms: 2,
                status: "available",
                balcony: true
            });

        expect(response.status).toBe(400);
        expect(response.body).toEqual({
            error: "Invalid input",
        })
    });


    test("PATCH updates a property price", async () => {
        const response = await request(app)
            .patch("/api/properties/1")
            .send({
                price: 275000
            });

        expect(response.status).toBe(200);

        expect(response.body.id).toBe(1);

        expect(Number(response.body.price)).toEqual(275000);

    });

    test("PATCH nonexistent property returns 404", async () => {
        const response = await request(app)
            .patch("/api/properties/9999")
            .send({
                price: 275000
            });

        expect(response.status).toBe(404);
    });

    test("Delete a property and post it back", async() => {
        let newId
        try { 
            const listing = await request(app)
                .post("/api/properties")
                .send({
                    city: "Ljubljana",
                    price: 100000,
                    size: 65,
                    bedrooms: 2,
                    status: "available",
                    balcony: true
                });

            newId = listing.body.id;

            expect(listing.status).toBe(201);
        
            const deletion = await request(app)
            .delete(`/api/properties/${newId}`);


            expect(deletion.status).toBe(204);

            const check = await request(app)
            .get(`/api/properties/${newId}`);

            expect(check.status).toBe(404);

        } finally {
            if (newId !== undefined) {
                await pool.query(
                    "DELETE FROM properties WHERE id = $1",
                    [newId]
                );
            }
        }
    });
});



