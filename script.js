/* ================= ELEMENTS ================= */
const video = document.getElementById("video");
const statusText = document.getElementById("status");
const destinationInput = document.getElementById("destinationInput");

/* ================= STATE ================= */
let modelLoaded = false;
let welcomeSpoken = false;
let isSpeaking = false;

/* ================= SPEAK FUNCTION ================= */
function speak(text) {
  statusText.innerText = text;

  if (!window.speechSynthesis) return;

  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "en-US";
  isSpeaking = true;
  utter.onend = () => (isSpeaking = false);
  window.speechSynthesis.speak(utter);
}

/* ================= START CAMERA (BACK CAMERA FIX) ================= */
async function startCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: "environment" // FORCE BACK CAMERA
      },
      audio: false
    });

    video.srcObject = stream;
    video.setAttribute("playsinline", true);
    await video.play();

    speak("Back camera started");
  } catch (error) {
    console.error(error);
    speak("Camera access failed. Please allow camera permission.");
  }
}

/* ================= TAP REQUIRED FOR iOS ================= */
document.body.addEventListener(
  "click",
  () => {
    if (welcomeSpoken) return;

    welcomeSpoken = true;
    speak(
      "Welcome to Guidia. Say hospital, school, auto stand, or bus stop."
    );

    startCamera();
    startSpeechRecognition();
  },
  { once: true }
);

/* ================= SPEECH RECOGNITION ================= */
function startSpeechRecognition() {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    speak("Speech recognition not supported on this device");
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = "en-US";
  recognition.continuous = true;

  recognition.onresult = (event) => {
    if (isSpeaking) return;

    const transcript =
      event.results[event.results.length - 1][0].transcript.toLowerCase();

    statusText.innerText = "Heard: " + transcript;

    if (transcript.includes("hospital")) navigate("hospital");
    else if (transcript.includes("school")) navigate("school");
    else if (transcript.includes("auto")) navigate("auto stand");
    else if (transcript.includes("bus")) navigate("bus stop");
  };

  recognition.onend = () => recognition.start();
  recognition.start();
}

/* ================= TEXT INPUT NAVIGATION ================= */
destinationInput.addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;

  const text = destinationInput.value.toLowerCase();

  if (text.includes("hospital")) navigate("hospital");
  else if (text.includes("school")) navigate("school");
  else if (text.includes("auto")) navigate("auto stand");
  else if (text.includes("bus")) navigate("bus stop");
  else speak("Please enter hospital, school, auto stand, or bus stop");
});

/* ================= NAVIGATION HANDLER ================= */
function navigate(place) {
  speak("Opening navigation to " + place);

  window.location.href =
    "map.html?destination=" + encodeURIComponent(place);
}
