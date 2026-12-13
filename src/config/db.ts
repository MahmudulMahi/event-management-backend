
import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === "production"
    ? { rejectUnauthorized: false }
    : undefined,
});

export const connectDB = async (): Promise<void> => {
  try {
    const client = await pool.connect();

    console.log("PostgreSQL Connected Successfully!");

    client.release();
    await createUsersTable();
  } catch (error) {
    console.error("Database Connection Failed:", error);
    throw error;
  }
};

// Create users table
const createUsersTable = async (): Promise<void> => {
  const query = `
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role VARCHAR(20) NOT NULL DEFAULT 'attendee'
        CHECK (role IN ('attendee', 'organizer')),
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );
  `;

  try {
    await pool.query(query);
    console.log("Users Table Created Successfully!");
  } catch (error) {
    console.error("Users Table Creation Failed:", error);
    throw error;
  }
};

export default pool;
