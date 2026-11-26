import pg from "pg";

const { Pool } = pg;

if (
    process.env.VITEST &&
    process.env.PGDATABASE !== "real_estate_test"
) {
    throw new Error("Tests must use real_estate_test!");
}

export const pool = new Pool();


