import "dotenv/config";
// First after the env: a missing or invalid APP_URL stops startup here.
import { APP_URL } from "./config/appUrl.js";
import { connectDB } from "./config/db.js";
import app from "./app.js";
import { logger } from "./config/logger.js";
import { warnIfEvalModelFallback } from "./lib/evaluateWritten.js";

const PORT = process.env.PORT || 3000;

connectDB().then(() => {
  app.listen(PORT, () => {
    logger.info(`Server is running on port ${PORT}`);
    logger.info(`Environment: ${process.env.NODE_ENV || "development"}`);
    logger.info(`App URL (email links): ${APP_URL}`);
    warnIfEvalModelFallback();
    console.log(`Server is running on http://localhost:${PORT}`);
  });
});
