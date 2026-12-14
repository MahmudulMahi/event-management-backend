// import "dotenv/config";

// import app from "./app.js";
// import { connectDB } from "./config/db.js";

// const PORT = process.env.PORT || 5000;

// const startServer = async (): Promise<void> => {
//   try {
//     // Database connection
//     await connectDB();

//     // Start Express server
//     app.listen(PORT, () => {
//       console.log(`EventHive Server running on port ${PORT}`);
//     });
//   } catch (error) {
//     console.error("Server Startup Failed:", error);
//     process.exit(1);
//   }
// };

// startServer();
import "dotenv/config";

import app from "./app.js";
import { connectDB } from "./config/db.js";

const PORT = process.env.PORT || 5000;

// Database connection cache
let dbConnection: Promise<void> | null = null;

const ensureDB = (): Promise<void> => {
  if (!dbConnection) {
    dbConnection = connectDB().catch((error) => {
      dbConnection = null;
      throw error;
    });
  }

  return dbConnection;
};

// Vercel Serverless handler
export default async function handler(req: any, res: any) {
  try {
    await ensureDB();
    return app(req, res);
  } catch (error) {
    console.error("Server Error:", error);

    return res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
}

// Local development server
if (process.env.VERCEL !== "1") {
  const startServer = async (): Promise<void> => {
    try {
      await ensureDB();

      app.listen(PORT, () => {
        console.log(`EventHive Server running on port ${PORT}`);
      });
    } catch (error) {
      console.error("Server Startup Failed:", error);
      process.exit(1);
    }
  };

  startServer();
}
