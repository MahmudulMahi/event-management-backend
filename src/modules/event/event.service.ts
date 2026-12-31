
import type { PoolClient } from "pg";
import pool from "../../config/db.js";
import AppError from "../../utils/AppError.js";

import type {
  ICreateEventPayload,
  IUpdateEventPayload,
  IEvent,
} from "./event.interface.js";

// Create Event
const createEvent = async (
  payload: ICreateEventPayload,
  organizerId: number
): Promise<IEvent> => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
  } = payload;

  const result = await pool.query<IEvent>(
    `
      INSERT INTO events (
        title,
        description,
        category,
        date,
        location,
        total_seats,
        available_seats,
        price,
        organizer_id
      )
      VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
      RETURNING *
    `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizerId,
    ]
  );

  return result.rows[0]!;
};

// Get All Events
const getAllEvents = async (search?: string): Promise<IEvent[]> => {
  let query = `
    SELECT *
    FROM events
  `;

  const values: string[] = [];

  if (search) {
    query += `
      WHERE title ILIKE $1
      OR description ILIKE $1
    `;
    values.push(`%${search}%`);
  }

  query += ` ORDER BY created_at DESC`;

  const result = await pool.query<IEvent>(query, values);

  return result.rows;
};

// Get Single Event
const getSingleEvent = async (id: number) => {
  const result = await pool.query(
    `
      SELECT
        e.*,
        json_build_object(
          'id', u.id,
          'name', u.name,
          'email', u.email
        ) AS organizer
      FROM events e
      JOIN users u ON u.id = e.organizer_id
      WHERE e.id = $1
    `,
    [id]
  );

  if (result.rows.length === 0) {
    throw new AppError(404, "Event not found");
  }

  return result.rows[0];
};

// Update Event
const updateEvent = async (
  id: number,
  organizerId: number,
  payload: IUpdateEventPayload
): Promise<IEvent> => {
  const client: PoolClient = await pool.connect();

  try {
    await client.query("BEGIN");

    // Check event existence and lock the row
    const eventResult = await client.query<IEvent>(
      "SELECT * FROM events WHERE id = $1 FOR UPDATE",
      [id]
    );

    if (eventResult.rows.length === 0) {
      throw new AppError(404, "Event not found");
    }

    const event = eventResult.rows[0]!;

    // Check ownership
    if (event.organizer_id !== organizerId) {
      throw new AppError(403, "You are not the owner of this event");
    }

    const allowedFields: Record<keyof IUpdateEventPayload, string> = {
      title: "title",
      description: "description",
      category: "category",
      date: "date",
      location: "location",
      total_seats: "total_seats",
      price: "price",
    };

    const setParts: string[] = [];
    const values: unknown[] = [];

    // Update only the fields sent by the user
    for (const key of Object.keys(payload) as (keyof IUpdateEventPayload)[]) {
      const column = allowedFields[key];

      values.push(payload[key]);
      setParts.push(`${column} = $${values.length}`);
    }

    // Adjust available seats if total_seats changes
    if (payload.total_seats !== undefined) {
      const bookingTableResult = await client.query<{ exists: boolean }>(
        "SELECT to_regclass('public.bookings') IS NOT NULL AS exists"
      );

      let sold = 0;

      if (bookingTableResult.rows[0]?.exists) {
        const soldResult = await client.query<{ sold: number }>(
          `
            SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
            FROM bookings
            WHERE event_id = $1 AND status = 'confirmed'
          `,
          [id]
        );

        sold = soldResult.rows[0]?.sold ?? 0;
      }

      const availableSeats = payload.total_seats - sold;

      if (availableSeats < 0) {
        throw new AppError(
          400,
          "Total seats cannot be less than confirmed tickets sold"
        );
      }

      values.push(availableSeats);
      setParts.push(`available_seats = $${values.length}`);
    }

    values.push(id);

    const updateResult = await client.query<IEvent>(
      `
        UPDATE events
        SET ${setParts.join(", ")},
            updated_at = NOW()
        WHERE id = $${values.length}
        RETURNING *
      `,
      values
    );

    await client.query("COMMIT");

    return updateResult.rows[0]!;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

// Delete Event
const deleteEvent = async (
  id: number,
  organizerId: number
): Promise<void> => {
  const client: PoolClient = await pool.connect();

  try {
    await client.query("BEGIN");

    const eventResult = await client.query<IEvent>(
      "SELECT * FROM events WHERE id = $1 FOR UPDATE",
      [id]
    );

    if (eventResult.rows.length === 0) {
      throw new AppError(404, "Event not found");
    }

    const event = eventResult.rows[0]!;

    if (event.organizer_id !== organizerId) {
      throw new AppError(403, "You are not the owner of this event");
    }

    // Check confirmed bookings if the bookings table exists
    const bookingTableResult = await client.query<{ exists: boolean }>(
      "SELECT to_regclass('public.bookings') IS NOT NULL AS exists"
    );

    if (bookingTableResult.rows[0]?.exists) {
      const bookingResult = await client.query<{ count: number }>(
        `
          SELECT COUNT(*)::int AS count
          FROM bookings
          WHERE event_id = $1 AND status = 'confirmed'
        `,
        [id]
      );

      if ((bookingResult.rows[0]?.count ?? 0) > 0) {
        throw new AppError(
          400,
          "Cannot delete an event with confirmed bookings"
        );
      }
    }

    await client.query("DELETE FROM events WHERE id = $1", [id]);

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const eventService = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
