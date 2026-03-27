// Creates and plays a notification sound using Web Audio API
let audioContext = null;

function initAudioContext() {
  if (!audioContext) {
    try {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
    } catch (error) {
      console.error("Audio Context not supported:", error);
      return false;
    }
  }
  return true;
}

function playNotificationSound() {
  if (!initAudioContext()) {
    console.error("Cannot initialize audio context");
    return;
  }

  try {
    // Resume audio context if suspended
    if (audioContext.state === "suspended") {
      audioContext.resume().then(() => {
        console.log("Audio context resumed");
        playNotificationTone();
      });
    } else {
      playNotificationTone();
    }
  } catch (error) {
    console.error("Error playing notification sound:", error);
  }
}

function playNotificationTone() {
  const now = audioContext.currentTime;

  // First beep - 800Hz
  const osc1 = audioContext.createOscillator();
  const gain1 = audioContext.createGain();

  osc1.connect(gain1);
  gain1.connect(audioContext.destination);

  osc1.frequency.value = 800;
  osc1.type = "sine";

  gain1.gain.setValueAtTime(0.4, now);
  gain1.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

  osc1.start(now);
  osc1.stop(now + 0.3);

  // Second beep - 1200Hz (after 200ms)
  const osc2 = audioContext.createOscillator();
  const gain2 = audioContext.createGain();

  osc2.connect(gain2);
  gain2.connect(audioContext.destination);

  osc2.frequency.value = 1200;
  osc2.type = "sine";

  gain2.gain.setValueAtTime(0.4, now + 0.2);
  gain2.gain.exponentialRampToValueAtTime(0.01, now + 0.5);

  osc2.start(now + 0.2);
  osc2.stop(now + 0.5);

  // Third beep - 1600Hz (after 400ms)
  const osc3 = audioContext.createOscillator();
  const gain3 = audioContext.createGain();

  osc3.connect(gain3);
  gain3.connect(audioContext.destination);

  osc3.frequency.value = 1600;
  osc3.type = "sine";

  gain3.gain.setValueAtTime(0.4, now + 0.4);
  gain3.gain.exponentialRampToValueAtTime(0.01, now + 0.7);

  osc3.start(now + 0.4);
  osc3.stop(now + 0.7);

  console.log("🔊 Notification sound playing...");
}

// Make function available globally
if (typeof window !== "undefined") {
  window.playNotificationSound = playNotificationSound;
}
