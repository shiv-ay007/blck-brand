import "dotenv/config";
import app from "./app.js";
import connectDB from "./config/db.config.js";
import seedAdmin from "./seeders/admin.seeder.js";
import { startAbandonedCartScheduler } from "./services/abandonedCart.scheduler.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    await seedAdmin();
    startAbandonedCartScheduler();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();