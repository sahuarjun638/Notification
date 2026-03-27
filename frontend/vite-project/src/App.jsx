import React from "react";
import axios from "axios";

// Load notification sound script
const script = document.createElement("script");
script.src = "/notification-sound.js";
document.head.appendChild(script);

const publicKey =
  "BD_W35y8TGcRA91ryh_JkGwKBBrQHcPEIZ4IrIll-Ze0wggowCZNkN9NO5i9P-F7s6xijuL7gylIbyNCp0QyEv8";

const subscriberUser = async () => {
  try {
    if (Notification.permission === "denied") {
      alert(
        "Notification permission is blocked. Please reset it in browser settings:\n1. Click the lock/info icon next to the URL\n2. Find Notifications permission\n3. Change it to 'Allow'",
      );
      return;
    }

    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      alert("Notification permission denied");
      return;
    }
    console.log("Permission", Notification.permission);

    console.log("Registering Service Worker...");
    await navigator.serviceWorker.register("/sw.js");
    console.log("Getting registration...");
    const registration = await navigator.serviceWorker.ready;

    console.log("Creating push subscription...");
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey),
    });

    console.log("Subscription object:", subscription);
    console.log("Sending subscription to server...");
    const response = await axios.post("https://backend-app-rk04.onrender.com/subscribe", {
      subscription,
    });
    console.log("Subscribe response:", response.data);
    alert(
      `Subscription successful!\nTotal subscriptions on server: ${response.data.count}`,
    );
  } catch (error) {
    console.error("Subscription error:", error);
    alert("Failed to subscribe: " + error.message);
  }
};

const sendNotification = async () => {
  try {
    // Check status first
    const statusResponse = await axios.get("https://backend-app-rk04.onrender.com/status");
    console.log("Server status:", statusResponse.data);

    if (statusResponse.data.subscriptions === 0) {
      alert("No subscriptions available. Please click Subscribe button first.");
      return;
    }

    const response = await axios.post("https://backend-app-rk04.onrender.com/send");
    console.log("Send response:", response.data);
    alert(`✅ ${response.data.message}`);

    // Extra local sound trigger while app tab is open
    if (window.playNotificationSound) {
      window.playNotificationSound();
    } else {
      console.warn("playNotificationSound is not available yet");
    }
  } catch (error) {
    console.error("Send notification error:", error);
    alert(
      `Failed to send notification: ${error.response?.data?.error || error.message}`,
    );
  }
};

const checkStatus = async () => {
  try {
    const response = await axios.get("https://backend-app-rk04.onrender.com/status");
    console.log("Status:", response.data);
    alert(
      `Server Status:\n- Subscriptions: ${response.data.subscriptions}\n- Status: ${response.data.message}`,
    );
  } catch (error) {
    console.error("Status check error:", error);
    alert("Failed to check status: " + error.message);
  }
};

function urlBase64ToUint8Array(base64String) {
  var padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  var base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");

  var rawData = window.atob(base64);
  var outputArray = new Uint8Array(rawData.length);

  for (var i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

const App = () => {
  React.useEffect(() => {
    // Listen for messages from Service Worker
    if ("serviceWorker" in navigator) {
      // Add listener to controller immediately
      if (navigator.serviceWorker.controller) {
        console.log("Service Worker controller found, adding listener...");
        navigator.serviceWorker.controller.postMessage({
          type: "NOTIFICATION_LISTENER_READY",
        });
      }

      // Listen for messages from Service Worker
      navigator.serviceWorker.addEventListener("message", (event) => {
        console.log("Message from Service Worker:", event.data);
        if (event.data.type === "PLAY_NOTIFICATION_SOUND") {
          console.log("🔊 Playing notification sound...");
          // Delay slightly to ensure audio context is ready
          setTimeout(() => {
            if (window.playNotificationSound) {
              try {
                window.playNotificationSound();
              } catch (error) {
                console.error("Error calling playNotificationSound:", error);
              }
            } else {
              console.error("playNotificationSound function not found");
            }
          }, 100);
        }
      });

      // Also add listener to ready promise
      navigator.serviceWorker.ready.then((registration) => {
        console.log("Service Worker ready, adding message listener...");
        navigator.serviceWorker.addEventListener("message", (event) => {
          console.log("Message from Service Worker (ready):", event.data);
          if (event.data.type === "PLAY_NOTIFICATION_SOUND") {
            console.log("🔊 Playing notification sound (from ready)...");
            setTimeout(() => {
              if (window.playNotificationSound) {
                try {
                  window.playNotificationSound();
                } catch (error) {
                  console.error("Error calling playNotificationSound:", error);
                }
              }
            }, 100);
          }
        });
      });
    }
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <h2>Web Push Notifications</h2>
      <button
        onClick={subscriberUser}
        style={{ padding: "10px 20px", marginRight: "10px" }}
      >
        1. Subscribe
      </button>
      <button
        onClick={sendNotification}
        style={{ padding: "10px 20px", marginRight: "10px" }}
      >
        2. Send Notification
      </button>
      <button onClick={checkStatus} style={{ padding: "10px 20px" }}>
        📊 Check Status
      </button>
      <p style={{ marginTop: "20px", fontSize: "12px", color: "#666" }}>
        Follow the steps: 1. Subscribe → Allow notifications → 2. Send
        Notification
      </p>
    </div>
  );
};

export default App;
