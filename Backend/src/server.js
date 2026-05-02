import express from "express";
import cors from "cors";
import { getTopNNotifications } from "./services/priorityService.js";
import { logger } from "./middleware/logger.js";

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

/**
 * GET /notifications - Get all notifications
 * Query params: limit (default 20), page (default 1), type (optional)
 */
app.get("/notifications", async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    const page = parseInt(req.query.page) || 1;
    const type = req.query.type;

    logger.info("Fetching all notifications", "api", {
      limit,
      page,
      type: type || "All",
    });

    // Get all notifications (we can fetch a larger set and paginate)
    const allNotifications = await getTopNNotifications(100);

    // Filter by type if specified
    let filtered = allNotifications;
    if (type && type !== "All") {
      filtered = allNotifications.filter(
        (n) => n.type.toLowerCase() === type.toLowerCase(),
      );
    }

    // Apply pagination
    const startIdx = (page - 1) * limit;
    const endIdx = startIdx + limit;
    const paginatedNotifications = filtered.slice(startIdx, endIdx);

    logger.info("Notifications fetched successfully", "api", {
      total: filtered.length,
      returned: paginatedNotifications.length,
    });

    res.json({
      success: true,
      notifications: paginatedNotifications.map((n) => ({
        id: n.id,
        message: n.message,
        type: n.type,
        timestamp: n.timestamp,
        score: n.score,
        isRead: n.isRead,
        viewed: n.viewed,
      })),
      pagination: {
        page,
        limit,
        total: filtered.length,
        totalPages: Math.ceil(filtered.length / limit),
      },
    });
  } catch (error) {
    logger.error("Error fetching notifications", "api", {
      error: error.message,
    });
    res.status(500).json({
      success: false,
      error: "Failed to fetch notifications",
      message: error.message,
    });
  }
});

/**
 * GET /notifications/priority - Get priority inbox (top N)
 * Query params: topN (default 10)
 */
app.get("/notifications/priority", async (req, res) => {
  try {
    const topN = parseInt(req.query.topN) || 10;

    logger.info("Fetching priority notifications", "api", { topN });

    const priorityNotifications = await getTopNNotifications(topN);

    logger.info("Priority notifications fetched successfully", "api", {
      count: priorityNotifications.length,
    });

    res.json({
      success: true,
      notifications: priorityNotifications.map((n) => ({
        id: n.id,
        message: n.message,
        type: n.type,
        timestamp: n.timestamp,
        score: n.score,
        isRead: n.isRead,
        viewed: n.viewed,
      })),
    });
  } catch (error) {
    logger.error("Error fetching priority notifications", "api", {
      error: error.message,
    });
    res.status(500).json({
      success: false,
      error: "Failed to fetch priority notifications",
      message: error.message,
    });
  }
});

// Error handling middleware
app.use((err, req, res) => {
  logger.error("Unhandled API error", "api", { error: err.message });
  res.status(500).json({
    success: false,
    error: "Internal server error",
  });
});

// Start server
app.listen(PORT, () => {
  logger.info(`Notification API Server Started`, "app", {
    port: PORT,
    url: `http://localhost:${PORT}`,
  });
  console.log(`\n✅ API Server running on http://localhost:${PORT}\n`);
});

export default app;
