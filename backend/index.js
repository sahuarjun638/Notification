const express = require("express");
const cors = require("cors");
const webpush = require("web-push");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

const subscriptionsFile = path.join(__dirname, "subscriptions.json");

// Load subscriptions from file on startup
let subscriptions = [];
try {
  if (fs.existsSync(subscriptionsFile)) {
    const data = fs.readFileSync(subscriptionsFile, "utf8");
    subscriptions = JSON.parse(data);
    console.log(`Loaded ${subscriptions.length} subscriptions from file`);
  }
} catch (error) {
  console.error("Error loading subscriptions:", error);
  subscriptions = [];
}

// Function to save subscriptions to file
function saveSubscriptions() {
  try {
    fs.writeFileSync(subscriptionsFile, JSON.stringify(subscriptions, null, 2));
  } catch (error) {
    console.error("Error saving subscriptions:", error);
  }
}

const publicKey =
  "BD_W35y8TGcRA91ryh_JkGwKBBrQHcPEIZ4IrIll-Ze0wggowCZNkN9NO5i9P-F7s6xijuL7gylIbyNCp0QyEv8";
const privateKey = "JXe94Zb3AdOsHHa6Bq-VeZjSIKqvtRhEDhvn9hbC2tw";

webpush.setVapidDetails(
  "mailto:arjunsahu63876@gmail.com",
  publicKey,
  privateKey,
);

app.post("/subscribe", (req, res) => {
  const newSubscription = req.body.subscription;

  if (!newSubscription || !newSubscription.endpoint) {
    return res.status(400).json({ error: "Invalid subscription data" });
  }

  // Check if subscription already exists
  const exists = subscriptions.some(
    (sub) => sub.endpoint === newSubscription.endpoint,
  );

  if (!exists) {
    subscriptions.push(newSubscription);
    saveSubscriptions();
    console.log(
      "New subscription added. Total subscriptions:",
      subscriptions.length,
    );
  } else {
    console.log("Subscription already exists");
  }

  res.status(201).json({ message: "subscribed", count: subscriptions.length });
});

app.get("/status", (req, res) => {
  res.json({
    subscriptions: subscriptions.length,
    message:
      subscriptions.length > 0
        ? "Ready to send notifications"
        : "No subscriptions yet. Please subscribe first.",
  });
});

app.post("/send", async (req, res) => {
  console.log(
    `[SEND] Attempting to send to ${subscriptions.length} subscriber(s)`,
  );

  if (subscriptions.length === 0) {
    console.log("[ERROR] No subscriptions available");
    return res.status(400).json({
      error:
        "No subscriptions available. Please click Subscribe button first and allow notifications.",
    });
  }

  const data = JSON.stringify({
    title: "� New Video Alert!",
    body: "check out our latest video on youtube!",
    timestamp: new Date().toLocaleTimeString(),
  });

  try {
    console.log("[SEND] Sending notifications...");
    const notificationPromises = subscriptions.map((subscriber) =>
      webpush.sendNotification(subscriber, data).catch((error) => {
        console.error("Error sending notification:", error.message);
        // Remove invalid subscriptions
        if (error.statusCode === 410) {
          subscriptions = subscriptions.filter(
            (sub) => sub.endpoint !== subscriber.endpoint,
          );
          saveSubscriptions();
        }
      }),
    );

    await Promise.all(notificationPromises);
    const message = `✅ Notification sent to ${subscriptions.length} subscriber(s)`;
    console.log("[SUCCESS]", message);
    res.json({ message: message });
  } catch (error) {
    console.error("Error in /send endpoint:", error);
    res.status(500).json({ error: "Failed to send notifications" });
  }
});

app.listen(9000, () => console.log("server running on port 9000"));
