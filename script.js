// 1. Data: landmarks with approximate coordinates (lat, lng)
//    plus a tolerance radius in kilometers based on real-world size.
const questions = [
  {
    prompt: "Click on (or near) the Pacific Ocean (east of Asia).",
    name: "Pacific Ocean",
    lat: 20,
    lng: 160,
    toleranceKm: 2000   // huge ocean
  },
  {
    prompt: "Click on the Indian Ocean (south of India).",
    name: "Indian Ocean",
    lat: -10,
    lng: 80,
    toleranceKm: 1800   // large ocean area
  },
  {
    prompt: "Click on the Arabian Sea.",
    name: "Arabian Sea",
    lat: 15,
    lng: 65,
    toleranceKm: 1200   // big but smaller than full ocean
  },
  {
    prompt: "Click on the Black Sea.",
    name: "Black Sea",
    lat: 44,
    lng: 36,
    toleranceKm: 900    // sized for ~400k km² sea
  },
  {
    prompt: "Click on the Caspian Sea.",
    name: "Caspian Sea",
    lat: 42,
    lng: 50,
    toleranceKm: 900    // similar area to Black Sea
  },
  {
    prompt: "Click on the Bay of Bengal.",
    name: "Bay of Bengal",
    lat: 15,
    lng: 90,
    toleranceKm: 1600   // very large bay (~2.2–2.6M km²)
  },
  {
    prompt: "Click on the Persian Gulf.",
    name: "Persian Gulf",
    lat: 27,
    lng: 52,
    toleranceKm: 400    // smaller, more specific body of water
  },
  {
    prompt: "Click on the Yangtze River (central China).",
    name: "Yangtze River",
    lat: 31,
    lng: 112,
    toleranceKm: 350    // specific river stretch in central China
  },
  {
    prompt: "Click on Mount Everest.",
    name: "Mount Everest",
    lat: 27.9881,
    lng: 86.925,
    toleranceKm: 250    // relatively tight around exact peak
  },
  {
    prompt: "Click on the Himalayan Mountains.",
    name: "Himalayan Mountains",
    lat: 28,
    lng: 86,
    toleranceKm: 800    // long mountain chain
  },
  {
    prompt: "Click on the Hindu Kush Mountains.",
    name: "Hindu Kush Mountains",
    lat: 36,
    lng: 71,
    toleranceKm: 700
  },
  {
    prompt: "Click on the Ural Mountains.",
    name: "Ural Mountains",
    lat: 60,
    lng: 60,
    toleranceKm: 900
  },
  {
    prompt: "Click on the Caucasus Mountains.",
    name: "Caucasus Mountains",
    lat: 42,
    lng: 45,
    toleranceKm: 500
  },
  {
    prompt: "Click on the Taklamakan Desert.",
    name: "Taklamakan Desert",
    lat: 40,
    lng: 83,
    toleranceKm: 700
  },
  {
    prompt: "Click on the Gobi Desert.",
    name: "Gobi Desert",
    lat: 42,
    lng: 105,
    toleranceKm: 800
  }
];

// 2. Get references to HTML elements
const questionEl = document.getElementById("question");
const feedbackEl = document.getElementById("feedback");
const nextBtn = document.getElementById("next-btn");
const scoreEl = document.getElementById("score");

// 3. Game state
let currentQuestionIndex = 0;
let score = 0;
let acceptingClicks = true;

// 4. Set up the Leaflet map showing all of Asia, no movement
const map = L.map("map", {
  zoomControl: false,
  dragging: false,
  scrollWheelZoom: false,
  doubleClickZoom: false,
  boxZoom: false,
  keyboard: false
});

// Rectangle that roughly covers Asia
const asiaBounds = L.latLngBounds(
  [0, 20],   // southwest: near Arabian Sea / Indian Ocean
  [70, 160]  // northeast: far east Russia / Pacific
);

// Fit map to that rectangle
map.fitBounds(asiaBounds);

// OpenStreetMap tiles (free)
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 7,
  attribution: "© OpenStreetMap contributors"
}).addTo(map);

// Marker to show the correct location after you click
let correctMarker = null;

// 5. Show a question
function showQuestion() {
  const q = questions[currentQuestionIndex];
  questionEl.textContent = q.prompt;
  feedbackEl.textContent = "";
  feedbackEl.style.color = "black";
  scoreEl.textContent = `Score: ${score} / ${questions.length}`;
  acceptingClicks = true;

  // Remove previous marker if any
  if (correctMarker) {
    map.removeLayer(correctMarker);
    correctMarker = null;
  }
}

// 6. Handle map clicks
map.on("click", (e) => {
  if (!acceptingClicks) return;
  acceptingClicks = false;

  const q = questions[currentQuestionIndex];

  // Distance between click and correct point (km)
  const distance = map.distance(e.latlng, L.latLng(q.lat, q.lng)) / 1000;

  // Show correct location with a marker
  correctMarker = L.marker([q.lat, q.lng])
    .addTo(map)
    .bindPopup(q.name)
    .openPopup();

  const tolerance = q.toleranceKm;

  if (distance < tolerance) {
    feedbackEl.textContent = `Correct (within ${distance.toFixed(0)} km)!`;
    feedbackEl.style.color = "green";
    score++;
  } else {
    feedbackEl.textContent =
      `Not quite (about ${distance.toFixed(0)} km away). Correct location shown.`;
    feedbackEl.style.color = "red";
  }

  scoreEl.textContent = `Score: ${score} / ${questions.length}`;
});

// 7. Next button
nextBtn.addEventListener("click", () => {
  currentQuestionIndex++;

  if (currentQuestionIndex >= questions.length) {
    questionEl.textContent = "Quiz finished!";
    feedbackEl.textContent = "";
    nextBtn.disabled = true;
    scoreEl.textContent = `Final score: ${score} / ${questions.length}`;
    if (correctMarker) {
      map.removeLayer(correctMarker);
      correctMarker = null;
    }
  } else {
    showQuestion();
  }
});

// 8. Start the quiz
showQuestion();