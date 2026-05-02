export class Notification {
  constructor(id, type, message, timestamp) {
    this.id = id;
    this.type = type;
    this.message = message;
    this.timestamp = new Date(timestamp);
    this.viewed = false;
    this.isRead = false;
    this.score = this.calculateScore();
  }

  getTypeWeight() {
    const typeMap = {
      Placement: 3,
      Result: 2,
      Event: 1,
    };
    return typeMap[this.type] || 1;
  }

  calculateScore() {
    const typeWeight = this.getTypeWeight();
    const now = new Date();
    const ageMinutes = (now - this.timestamp) / (1000 * 60);

    // Recency score: 0-10 scale
    // 0 mins old = 10, 100 mins old = 0
    const recencyScore = Math.max(0, 10 - ageMinutes / 10);

    // Final score = (typeWeight × 10) + recencyScore
    // Range: 10-40 for type, 0-10 for recency
    return typeWeight * 10 + recencyScore;
  }

  getAgeFormatted() {
    const now = new Date();
    const ageMs = now - this.timestamp;
    const ageMinutes = Math.floor(ageMs / (1000 * 60));
    const ageHours = Math.floor(ageMinutes / 60);
    const ageDays = Math.floor(ageHours / 24);

    if (ageDays > 0) return `${ageDays}d ago`;
    if (ageHours > 0) return `${ageHours}h ago`;
    if (ageMinutes > 0) return `${ageMinutes}m ago`;
    return "just now";
  }
}
