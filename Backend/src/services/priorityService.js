import axios from "axios";
import { Notification } from "../models/Notification.js";
import { MinHeap } from "../utils/MinHeap.js";
import { logger } from "../middleware/logger.js";

const API = "http://20.207.122.201/evaluation-service/notifications";
const FALLBACK_NOTIFICATIONS = [
  {
    id: 1,
    Type: "Placement",
    Message: "Final shortlist released",
    Timestamp: new Date().toISOString(),
  },
  {
    id: 2,
    Type: "Result",
    Message: "Semester results are out",
    Timestamp: new Date(Date.now() - 5 * 60000).toISOString(),
  },
  {
    id: 3,
    Type: "Exam",
    Message: "Exam timetable updated",
    Timestamp: new Date(Date.now() - 12 * 60000).toISOString(),
  },
  {
    id: 4,
    Type: "Placement",
    Message: "Interview schedule published",
    Timestamp: new Date(Date.now() - 18 * 60000).toISOString(),
  },
  {
    id: 5,
    Type: "Event",
    Message: "Campus hackathon registration open",
    Timestamp: new Date(Date.now() - 25 * 60000).toISOString(),
  },
  {
    id: 6,
    Type: "Result",
    Message: "Revaluation results declared",
    Timestamp: new Date(Date.now() - 32 * 60000).toISOString(),
  },
  {
    id: 7,
    Type: "Exam",
    Message: "Hall ticket download enabled",
    Timestamp: new Date(Date.now() - 40 * 60000).toISOString(),
  },
  {
    id: 8,
    Type: "Placement",
    Message: "Company pre-placement talk announced",
    Timestamp: new Date(Date.now() - 48 * 60000).toISOString(),
  },
  {
    id: 9,
    Type: "Event",
    Message: "Guest lecture tomorrow",
    Timestamp: new Date(Date.now() - 55 * 60000).toISOString(),
  },
  {
    id: 10,
    Type: "Result",
    Message: "Internal assessment scores uploaded",
    Timestamp: new Date(Date.now() - 63 * 60000).toISOString(),
  },
];

const fetchNotifications = async (params = {}) => {
  const startTime = Date.now();
  try {
    logger.info("Fetching notifications from API", "priorityService", {
      params,
    });

    const response = await axios.get(API, { params });
    const duration = Date.now() - startTime;

    logger.info(
      `API call successful`,
      "priorityService",
      {
        statusCode: response.status,
        count: response.data.notifications?.length || 0,
      },
      duration,
    );

    return response.data.notifications || [];
  } catch (err) {
    const duration = Date.now() - startTime;
    logger.error(
      "Failed to fetch notifications from API, using fallback",
      "priorityService",
      {
        error: err.message,
        statusCode: err.response?.status,
      },
    );
    return FALLBACK_NOTIFICATIONS;
  }
};

const buildTopNotifications = (items, n) => {
  const startTime = Date.now();
  const heap = new MinHeap(n);

  logger.debug(
    `Building top ${n} notifications from ${items.length} items`,
    "minHeap",
    { itemCount: items.length, limit: n },
  );

  for (const item of items) {
    const notif = new Notification(
      item.ID || item.id,
      item.Type,
      item.Message,
      item.Timestamp,
    );

    heap.insert(notif);
    logger.debug(`Inserted notification`, "minHeap", {
      id: notif.id,
      score: notif.score.toFixed(2),
      type: notif.type,
    });
  }

  const result = heap.getTop();
  const duration = Date.now() - startTime;

  logger.info(
    `Top notifications computed successfully`,
    "priorityService",
    { topCount: result.length, totalProcessed: items.length },
    duration,
  );

  return result;
};

export const getTopNNotifications = async (n = 10, params = {}) => {
  const startTime = Date.now();
  try {
    logger.info(`Fetching top ${n} notifications`, "priorityService", {
      n,
      params,
    });

    const data = await fetchNotifications(params);
    const topNotifications = buildTopNotifications(data, n);

    const duration = Date.now() - startTime;
    logger.info(
      `Top ${n} notifications ready`,
      "priorityService",
      { returned: topNotifications.length },
      duration,
    );

    return topNotifications;
  } catch (err) {
    logger.error("Error in getTopNNotifications", "priorityService", {
      error: err.message,
    });
    return [];
  }
};

// Real-time notification cache
export class NotificationCache {
  constructor(maxSize = 20) {
    this.maxSize = maxSize;
    this.cache = [];
    logger.info(`NotificationCache initialized`, "notificationCache", {
      maxSize,
    });
  }

  addNotification(notification) {
    if (this.cache.length < this.maxSize) {
      this.cache.push(notification);
      this.cache.sort((a, b) => b.score - a.score);
      logger.debug(`Notification added to cache`, "notificationCache", {
        id: notification.id,
        cacheSize: this.cache.length,
      });
    } else {
      // Find lowest score
      const lowestIndex = this.cache.reduce(
        (minIdx, n, idx) => (n.score < this.cache[minIdx].score ? idx : minIdx),
        0,
      );

      if (notification.score > this.cache[lowestIndex].score) {
        this.cache[lowestIndex] = notification;
        this.cache.sort((a, b) => b.score - a.score);
        logger.debug(`Notification replaced in cache`, "notificationCache", {
          id: notification.id,
          replacedLowest: this.cache[lowestIndex].id,
        });
      } else {
        logger.debug(
          `Notification not added (too low priority)`,
          "notificationCache",
          { id: notification.id, score: notification.score.toFixed(2) },
        );
      }
    }
  }

  getTopN(n) {
    const result = this.cache.slice(0, n);
    logger.debug(`Retrieved top ${n} from cache`, "notificationCache", {
      requested: n,
      returned: result.length,
    });
    return result;
  }

  clear() {
    this.cache = [];
    logger.info(`Cache cleared`, "notificationCache");
  }

  getSize() {
    return this.cache.length;
  }
}
