# Notification System Design
# Stage 1 — Notification System Design

## Approach

We use a Min Heap of size N to maintain top priority notifications.

Each notification is assigned a score:
score = (type_weight * 10) + recency_score

## Why Min Heap?

- Efficient for streaming data
- Keeps only top N elements
- Insert complexity: O(log N)
- Avoids sorting full dataset O(N log N)

## Real-Time Handling

When a new notification arrives:
- If heap not full → insert
- Else compare with root
- Replace if higher priority

## Complexity

- Time: O(N log N)
- Space: O(N)

## Scalability

Future:
- Kafka for streaming
- Redis for caching
- Microservice architecture