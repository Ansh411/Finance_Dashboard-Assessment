const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: parseInt(process.env.DB_PORT),
});

const connectDB = async () => {
    try {
        const client = await pool.connect();
        console.log("✅ PostgreSQL connected successfully");
        client.release(); // Important: release client back to pool
    } catch (err) {
        console.error("❌ DB connection error:", err.message);
        console.error("❌ DB config used:", {
            user: process.env.DB_USER,
            host: process.env.DB_HOST,
            database: process.env.DB_NAME,
            port: process.env.DB_PORT,
        });
        process.exit(1);
    }
};

module.exports = { pool, connectDB };