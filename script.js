let cart = [];
let currentCondition = "normal";
let currentFoods = [];

const authStorageKey = "ammaFoodUser";
const profileStorageKey = "ammaFoodProfile";
const cartStorageKey = "ammaFoodCart";

const foods = {
  diabetes: [
    { name: "Idli", time: "Morning", img: "https://i.imgur.com/9Yj8YQm.jpg", price: 40, calories: 120 },
    { name: "Vegetable Rice", time: "Afternoon", img: "https://i.imgur.com/Mn0ZpYj.jpg", price: 75, calories: 220 },
    { name: "Sprouted Salad", time: "Evening", img: "https://i.imgur.com/6jkJz8D.jpg", price: 55, calories: 90 },
    { name: "Moong Dal", time: "Night", img: "https://i.imgur.com/71uZ1Qr.jpg", price: 65, calories: 140 }
  ],
  acidity: [
    { name: "Fruit Bowl", time: "Evening", img: "https://i.imgur.com/Vz9qM8n.jpg", price: 60, calories: 130 },
    { name: "Oats", time: "Night", img: "https://i.imgur.com/yhW6Y9g.jpg", price: 45, calories: 150 },
    { name: "Coconut Water", time: "Afternoon", img: "https://i.imgur.com/z16iP0X.jpg", price: 30, calories: 50 },
    { name: "Ragi Kanji", time: "Morning", img: "https://i.imgur.com/LR32zWG.jpg", price: 50, calories: 120 }
  ],
  normal: [
    { name: "Dosa", time: "Morning", img: "https://i.imgur.com/k3K6QpO.jpg", price: 55, calories: 180 },
    { name: "Curd Rice", time: "Night", img: "https://i.imgur.com/3e7Z6kG.jpg", price: 60, calories: 200 },
    { name: "Masala Vada", time: "Afternoon", img: "https://i.imgur.com/oC2EfMF.jpg", price: 35, calories: 160 },
    { name: "Sambar", time: "Evening", img: "https://i.imgur.com/j3GXW5K.jpg", price: 70, calories: 170 }
  ]
};

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\"", "&quot;")
    .replaceAll("'", "&#39;");
}

function getUser() {
  if (!globalThis.localStorage) return null;
  try {
    const stored = globalThis.localStorage.getItem(authStorageKey);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

function login() {
  const email = document.getElementById("email")?.value.trim();
  const password = document.getElementById("password")?.value;

  if (!email || !password) {
    alert("Please enter both email and password to login.");
    return;
  }

  const user = {
    email,
    name: email.split("@")[0] || "Amma Friend"
  };

  if (globalThis.localStorage) {
    globalThis.localStorage.setItem(authStorageKey, JSON.stringify(user));
  }

  globalThis.location.href = "healthprofile.html";
}

function setVoiceText(text) {
  const el = document.getElementById('voiceText');
  if (el) el.textContent = text;
}

function voiceLogin() {
  setVoiceText('Listening... Speak Tamil or English: login, home, or notifications.');
  startVoiceRecognition();
}

function askNotificationPermission() {
  if (!('Notification' in window)) {
    alert('Your browser does not support notifications.');
    return;
  }
  if (Notification.permission === 'granted') {
    alert('Notifications are already enabled.');
    return;
  }
  Notification.requestPermission().then(permission => {
    if (permission === 'granted') {
      alert('Notifications enabled! Amma will remind you about meals and health tips.');
      new Notification('Amma Food is ready!', { body: 'Notifications are enabled. Amma will send helpful reminders.', icon: 'https://i.imgur.com/8QhbpuK.png' });
      const banner = document.getElementById('loginNotifBanner');
      if (banner) banner.style.display = 'none';
    } else if (permission === 'denied') {
      alert('Notifications denied. You can enable them from browser settings.');
    }
  });
}

function startVoiceRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition || window.mozSpeechRecognition || window.msSpeechRecognition || window.oSpeechRecognition;
  if (!SpeechRecognition) {
    alert('Voice recognition is not supported in this browser.');
    setVoiceText('Voice recognition not supported.');
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = 'en-IN';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onstart = function() {
    setVoiceText('Listening now... speak clearly in Tamil or English.');
  };

  recognition.onresult = function(event) {
    const transcript = event.results[0][0].transcript.trim();
    processVoiceCommand(transcript);
  };

  recognition.onerror = function(event) {
    console.warn('Speech recognition error', event.error);
    setVoiceText('Voice recognition error, please try again.');
  };

  recognition.onend = function() {
    setVoiceText('Voice assistant ready. Tap again to speak.');
  };

  recognition.start();
}

function processVoiceCommand(transcript) {
  const text = transcript.toLowerCase();
  setVoiceText(`Heard: ${transcript}`);
  const page = window.location.pathname.toLowerCase();

  if (text.includes('notifications') || text.includes('அறிவிப்பு')) {
    askNotificationPermission();
    return;
  }

  if (text.includes('signup') || text.includes('sign up') || text.includes('பதிவு')) {
    window.location.href = 'index.html';
    return;
  }

  if (text.includes('home') || text.includes('வீடு') || text.includes('முகப்பு')) {
    window.location.href = 'index.html';
    return;
  }

  if (text.includes('login') || text.includes('log in') || text.includes('உள்நுழை') || text.includes('login ப')) {
    if (page.endsWith('login.html')) {
      login();
    } else {
      alert('Login page is disabled. Redirecting to Amma Food home.');
      window.location.href = 'index.html';
    }
    return;
  }

  alert(`Voice command heard: ${transcript}. Say login, signup, home, or notifications.`);
}

function logout() {
  if (globalThis.localStorage) {
    globalThis.localStorage.removeItem(authStorageKey);
  }
  globalThis.location.href = "index.html";
}

function updateUserNav() {
  const userNav = document.getElementById("userNav");
  if (!userNav) return;

  const user = getUser();
  if (user) {
    userNav.innerHTML = `
      <span class="welcome-user">Welcome, ${escapeHtml(user.name)}</span>
      <a class="nav-link" href="healthprofile.html">Profile</a>
      <button class="nav-button" onclick="logout()">Logout</button>
    `;
  } else {
    userNav.innerHTML = `
      <a class="nav-link" href="index.html">Home</a>
    `;
  }
}

function isLoginPage() {
  return globalThis.location.pathname.endsWith("login.html");
}

function isProfilePage() {
  return globalThis.location.pathname.endsWith("healthprofile.html");
}

function ensureAuthentication() {
  const user = getUser();
  if (isProfilePage() && !user) {
    globalThis.location.href = "index.html";
  }
}

function getStoredProfile() {
  if (!globalThis.localStorage) return null;
  try {
    const stored = globalThis.localStorage.getItem(profileStorageKey);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

function loadProfile() {
  const user = getUser();
  const profile = getStoredProfile();
  const welcomeText = document.getElementById("welcomeText");

  if (welcomeText && user) {
    welcomeText.innerText = `Hello ${escapeHtml(user.name)}, Amma is ready to help.`;
  }

  if (!profile) {
    showProfileSummary(null);
    return;
  }

  document.getElementById("name").value = profile.name || "";
  document.getElementById("age").value = profile.age || "";
  document.getElementById("diet").value = profile.diet || "";
  document.getElementById("symptoms").value = profile.symptoms || "";

  updateProfileTip();
  showProfileSummary(profile);
}

function saveProfile() {
  const name = document.getElementById("name")?.value.trim();
  const age = Number.parseInt(document.getElementById("age")?.value, 10);
  const diet = document.getElementById("diet")?.value;
  const symptoms = document.getElementById("symptoms")?.value.trim();

  if (!name || Number.isNaN(age) || !diet) {
    alert("Please fill in your name, age, and diet type to save your profile.");
    return;
  }

  const profile = { name, age, diet, symptoms };
  if (globalThis.localStorage) {
    globalThis.localStorage.setItem(profileStorageKey, JSON.stringify(profile));
  }

  updateProfileTip();
  showProfileSummary(profile);
  alert("Profile saved successfully.");
}

function showProfileSummary(profile) {
  const profileSummary = document.getElementById("profileSummary");
  if (!profileSummary) return;

  if (!profile) {
    profileSummary.innerHTML = `<p class="empty-cart">No profile saved yet. Save your health details above.</p>`;
    return;
  }

  profileSummary.innerHTML = `
    <div class="profile-summary-card">
      <h3>Saved Profile</h3>
      <p><strong>Name:</strong> ${escapeHtml(profile.name)}</p>
      <p><strong>Age:</strong> ${escapeHtml(profile.age)}</p>
      <p><strong>Diet:</strong> ${escapeHtml(profile.diet)}</p>
      <p><strong>Symptoms:</strong> ${escapeHtml(profile.symptoms || "None")}</p>
    </div>
  `;
}

function predictCondition() {
  const symptoms = document.getElementById("symptoms")?.value.toLowerCase() || "";
  let condition = "normal";

  if (symptoms.includes("thirst") || symptoms.includes("tired")) {
    condition = "diabetes";
  } else if (symptoms.includes("burn") || symptoms.includes("acid")) {
    condition = "acidity";
  }

  currentCondition = condition;
  const conditionResult = document.getElementById("conditionResult");
  if (conditionResult) {
    conditionResult.innerText = "🩺 Amma thinks you may have: " + condition;
  }

  showFoods(condition);
  updateProfileTip();
  speak("Amma suggests food for " + condition);
}

function showFoods(condition) {
  const foodList = document.getElementById("foodList");
  if (!foodList) return;

  foodList.innerHTML = "";
  currentCondition = condition;
  currentFoods = foods[condition] || [];

  const searchInput = document.getElementById("foodSearch");
  const searchTerm = searchInput ? searchInput.value.toLowerCase().trim() : "";

  currentFoods
    .filter(food => food.name.toLowerCase().includes(searchTerm))
    .forEach(food => {
      const div = document.createElement("div");
      div.className = "food-card";
      div.innerHTML = `
        <img src="${food.img}" alt="${escapeHtml(food.name)}">
        <h3>${escapeHtml(food.name)}</h3>
        <p>Best time: ${escapeHtml(food.time)}</p>
        <p>₹${food.price} · ${food.calories} kcal</p>
        <button onclick="addToCart('${condition}', '${escapeHtml(food.name)}')">Add to Cart</button>
      `;
      foodList.appendChild(div);
    });
}

function addToCart(condition, foodName) {
  const food = foods[condition].find(item => item.name === foodName);
  if (!food) return;

  const existing = cart.find(item => item.name === food.name);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...food, qty: 1 });
  }

  saveCart();
  showCart();
}

function showCart() {
  const cartList = document.getElementById("cartList");
  if (!cartList) return;

  const cartTotal = document.getElementById("cartTotal");
  const cartCost = document.getElementById("cartCost");
  cartList.innerHTML = "";

  if (cart.length === 0) {
    cartList.innerHTML = `<p class="empty-cart">Your Amma cart is empty. Add tasty food items!</p>`;
  } else {
    cart.forEach(item => {
      const div = document.createElement("div");
      div.className = "cart-item";
      div.innerHTML = `
        <img src="${item.img}" alt="${escapeHtml(item.name)}">
        <div>
          <h4>${escapeHtml(item.name)}</h4>
          <p>Qty: ${item.qty}</p>
          <p>₹${item.price} each</p>
          <button class="remove-button" onclick="removeFromCart('${escapeHtml(item.name)}')">Remove</button>
        </div>
      `;
      cartList.appendChild(div);
    });
  }

  if (cartTotal) {
    const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
    cartTotal.innerText = `Total items: ${totalCount}`;
  }

  if (cartCost) {
    const totalPrice = cart.reduce((sum, item) => sum + item.qty * item.price, 0);
    cartCost.innerText = `Total cost: ₹${totalPrice}`;
  }
}

function removeFromCart(foodName) {
  cart = cart.filter(item => item.name !== foodName);
  saveCart();
  showCart();
}

function clearCart() {
  cart = [];
  saveCart();
  showCart();
}

function filterFoods() {
  showFoods(currentCondition);
}

function updateProfileTip() {
  const tip = document.getElementById("profileTip");
  if (!tip) return;

  const ageInput = document.getElementById("age");
  const dietInput = document.getElementById("diet");
  const age = ageInput ? Number.parseInt(ageInput.value, 10) : Number.NaN;
  const diet = dietInput ? dietInput.value : "";

  let message = "Amma says: Keep your meals balanced and hydrated.";

  if (!diet) {
    message = "Amma says: Choose your diet type for better food advice.";
  } else if (diet === "veg") {
    message = "Amma says: Greens and pulses are your friends today.";
  } else if (diet === "nonveg") {
    message = "Amma says: Add protein-rich dishes and keep spices mild.";
  }

  if (!Number.isNaN(age)) {
    if (age >= 60) {
      message += " Lighter meals suit you best at your age.";
    } else if (age < 18) {
      message += " Eat fresh and keep your energy up with small meals.";
    }
  }

  tip.innerText = message;
}

function saveCart() {
  if (globalThis.localStorage) {
    globalThis.localStorage.setItem(cartStorageKey, JSON.stringify(cart));
  }
}

function loadCart() {
  if (!globalThis.localStorage) return;
  const stored = globalThis.localStorage.getItem(cartStorageKey);
  if (!stored) return;
  try {
    cart = JSON.parse(stored) || [];
  } catch (e) {
    console.warn("Failed to parse stored cart", e);
    cart = [];
  }
}

function startVoice() {
  const SpeechRecognition = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    alert("Voice recognition is not supported in this browser.");
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = "en-IN";
  recognition.onresult = function(event) {
    const symptomsInput = document.getElementById("symptoms");
    if (symptomsInput) {
      symptomsInput.value = event.results[0][0].transcript;
    }
  };
  recognition.start();
}

function speak(text) {
  if (globalThis.speechSynthesis) {
    const msg = new SpeechSynthesisUtterance(text);
    globalThis.speechSynthesis.speak(msg);
  }
}

function initPage() {
  updateUserNav();

  if (isLoginPage()) {
    if (getUser()) {
      globalThis.location.href = "healthprofile.html";
      return;
    }
  }

  if (isProfilePage()) {
    ensureAuthentication();
    loadProfile();
  }

  loadCart();
  showCart();
  showFoods(currentCondition);
}

globalThis.addEventListener("DOMContentLoaded", initPage);

setInterval(() => {
  const hour = new Date().getHours();
  let text = "💛 Amma: Take care";

  if (hour === 9) text = "🍳 Amma: Breakfast saaptiya?";
  if (hour === 13) text = "🍛 Amma: Lunch time!";
  if (hour === 17) text = "☕ Amma: Snack eduthukko";
  if (hour === 20) text = "🍽 Amma: Dinner marakkaatha";

  const reminderText = document.getElementById("reminderText");
  if (reminderText) {
    reminderText.innerText = text;
  }
}, 60000);
