import { getTopNNotifications } from "./services/priorityService.js";
import { logger } from "./middleware/logger.js";

const run = async () => {
  try {
    logger.info("Starting Notification Priority System", "app");

    const top = await getTopNNotifications(10);

    if (!top || top.length === 0) {
      logger.warn("No notifications retrieved", "app");
      console.log("\n⚠️  No notifications available\n");
      return;
    }

    console.log("\n🔥 TOP PRIORITY NOTIFICATIONS:\n");
    console.log("=".repeat(90));
    console.log(
      "Rank | Type        | Message                                    | Score | Age",
    );
    console.log("=".repeat(90));

    top.forEach((n, i) => {
      const rank = String(i + 1).padEnd(4);
      const type = n.type.padEnd(11);
      const message = n.message.substring(0, 40).padEnd(40);
      const score = n.score.toFixed(2).padEnd(5);
      const age = n.getAgeFormatted();

      console.log(`${rank}| ${type} | ${message} | ${score} | ${age}`);
    });

    console.log("=".repeat(90));
    console.log(`\n✅ Successfully processed ${top.length} notifications\n`);
  } catch (err) {
    logger.error("Fatal error in application", "app", { error: err.message });
    console.error(`\n❌ Error: ${err.message}\n`);
    process.exit(1);
  }
};

run();
