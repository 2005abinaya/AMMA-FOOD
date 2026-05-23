// ─── Global user data store ───────────────────────────────────────
const authStorageKey = 'ammaFoodAuth';
let userData = {
  name:'', age:'', gender:'', mobile:'', email:'',
  height:'', weight:'', diet:'', conditions:[], goal:'', bmi:'', password:''
};

// ─── Page navigation ──────────────────────────────────────────────
function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const el = document.getElementById('page-' + id);
  if(el) { el.classList.add('active'); window.scrollTo(0,0); }
  document.querySelectorAll('.nav-links a').forEach(a => {
    a.classList.toggle('active', a.dataset.page === id);
  });
  const voiceMsgs = {
    'home': 'Welcome to Amma Food! Your personal health food guide.',
    'login': 'Sign in here with email, password or voice. Amma understands Tamil and English.',
    'register': 'Create your Amma Food profile in simple steps. Speak Tamil or English as you go.',
    'recommendations': 'Showing personalized food recommendations based on your health profile.',
    'symptoms': 'Select your symptoms and I will help predict your health condition.',
    'daily-routine': 'Here is your meal schedule for today.',
    'history': 'Here is your complete health and meal history.',
    'recipes': 'Tap any recipe card to see the full cooking method.',
    'health-profile': 'Please fill in your health details to get personalized recommendations.',
  };
  if(voiceMsgs[id]) setVoiceText(voiceMsgs[id]);
}

// ─── Notifications ────────────────────────────────────────────────
function toggleNotif() {
  document.getElementById('notifPanel').classList.toggle('open');
}

// ─── Voice assistant ──────────────────────────────────────────────
let voiceOpen = false;
function toggleVoice() {
  voiceOpen = !voiceOpen;
  document.getElementById('voiceBubble').classList.toggle('show', voiceOpen);
  if(voiceOpen && window.speechSynthesis) {
    const text = document.getElementById('voiceText').textContent;
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.9; u.pitch = 1.1;
    window.speechSynthesis.speak(u);
  }
}
function setVoiceText(t) { document.getElementById('voiceText').textContent = t; }

function askNotificationPermission() {
  if (!('Notification' in window)) {
    showToast('⚠️','Unsupported','Your browser does not support notifications.');
    return;
  }
  if (Notification.permission === 'granted') {
    showToast('✅','Notifications Enabled','Amma can already send you reminders.');
    return;
  }
  Notification.requestPermission().then(permission => {
    if (permission === 'granted') {
      showToast('✅','Notifications Enabled','Amma will remind you about meals and health tips.');
      new Notification('Amma Food is ready!', { body: 'Notifications are enabled. Amma will remind you gently.', icon: 'https://i.imgur.com/8QhbpuK.png' });
      updateNotificationBanner();
    } else if (permission === 'denied') {
      showToast('⚠️','Permission Denied','Please allow browser notifications from your settings to get reminders.');
    } else {
      showToast('ℹ️','Maybe Later','Notifications remain turned off for now.');
    }
  });
}

function updateNotificationBanner() {
  const banner = document.getElementById('loginNotifBanner');
  if (!banner) return;
  if (!('Notification' in window) || Notification.permission === 'granted') {
    banner.style.display = 'none';
  } else {
    banner.style.display = 'block';
  }
}

function startVoiceRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    showToast('⚠️','Voice Unsupported','Your browser does not support speech recognition.');
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = 'en-IN';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  setVoiceText('Listening to Tamil or English now...');

  recognition.onresult = function(event) {
    const transcript = event.results[0][0].transcript.trim();
    processVoiceCommand(transcript);
  };

  recognition.onerror = function() {
    showToast('⚠️','Voice Error','Please try again using clear Tamil or English.');
    setVoiceText('Voice assistant ready.');
  };

  recognition.onend = function() {
    setVoiceText('Voice assistant is ready.');
  };

  recognition.start();
}

function processVoiceCommand(transcript) {
  const text = transcript.toLowerCase();
  setVoiceText(`Heard: ${transcript}`);
  if (text.includes('login') || text.includes('log in') || text.includes('உள்நுழை') || text.includes('login ப')) {
    showPage('home');
    showToast('ℹ️','Login Disabled','Login page is removed. Returning to home.');
    return;
  }
  if (text.includes('signup') || text.includes('sign up') || text.includes('register') || text.includes('பதிவு')) {
    showPage('register');
    showToast('🎙️','Voice Command','Opening signup page.');
    return;
  }
  if (text.includes('home') || text.includes('வீடு') || text.includes('முகப்பு')) {
    showPage('home');
    return;
  }
  if (text.includes('notifications') || text.includes('அறிவிப்பு')) {
    askNotificationPermission();
    return;
  }
  if (text.includes('profile') || text.includes('profile')) {
    showPage('health-profile');
    return;
  }
  showToast('ℹ️','Voice Input','I heard: ' + transcript + '. Say login, signup, home, or notifications.');
}

// ─── Login ────────────────────────────────────────────────────────
function voiceLogin() {
  setVoiceText('Listening now. Speak in Tamil or English: say login, signup, home, or notifications.');
  startVoiceRecognition();
}
function doLogin() {
  const email = document.getElementById('login-email')?.value.trim();
  const pass  = document.getElementById('login-password')?.value;
  if(!email || !pass) {
    showToast('⚠️','Missing Info','Please enter your email and password.');
    return;
  }
  const saved = window.localStorage ? window.localStorage.getItem(authStorageKey) : null;
  const authUser = saved ? JSON.parse(saved) : null;
  if(authUser && authUser.email === email && authUser.password === pass) {
    showToast('✅','Welcome Back!','Logged in successfully. Amma is ready for your health journey.');
    showPage('health-profile');
  } else {
    showToast('⚠️','Login Failed','Check your email/password or sign up first.');
  }
}

// ─── Validation helper ────────────────────────────────────────────
function showErr(id, msg) {
  const el = document.getElementById(id);
  if(el) { el.textContent = msg; el.style.color = '#C62828'; el.style.fontSize = '0.8rem'; el.style.display = 'block'; }
}
function clearErr(id) {
  const el = document.getElementById(id);
  if(el) el.textContent = '';
}

// ─── Register: step navigation with validation ────────────────────
function nextStep(n) {
  if(n === 2) {
    let ok = true;
    ['name','age','gender','mobile','email'].forEach(f => clearErr('err-'+f));
    const name = document.getElementById('reg-name').value.trim();
    const age  = document.getElementById('reg-age').value.trim();
    const gen  = document.getElementById('reg-gender').value;
    const mob  = document.getElementById('reg-mobile').value.trim();
    const eml  = document.getElementById('reg-email').value.trim();
    if(!name)               { showErr('err-name','⚠ Name is required'); ok=false; }
    if(!age || age<1)       { showErr('err-age','⚠ Please enter valid age'); ok=false; }
    if(!gen)                { showErr('err-gender','⚠ Select gender'); ok=false; }
    if(!mob || mob.length<6){ showErr('err-mobile','⚠ Enter valid mobile number'); ok=false; }
    if(!eml || !eml.includes('@')){ showErr('err-email','⚠ Enter valid email'); ok=false; }
    if(!ok) return;
    userData.name=name; userData.age=age; userData.gender=gen; userData.mobile=mob; userData.email=eml;
  }
  if(n === 3) {
    let ok = true;
    ['height','weight','password','confirm'].forEach(f => clearErr('err-'+f));
    const h = document.getElementById('reg-height').value.trim();
    const w = document.getElementById('reg-weight').value.trim();
    const p = document.getElementById('reg-password').value;
    const c = document.getElementById('reg-confirm').value;
    if(!h || h<50)  { showErr('err-height','⚠ Enter valid height'); ok=false; }
    if(!w || w<10)  { showErr('err-weight','⚠ Enter valid weight'); ok=false; }
    if(!p || p.length<6) { showErr('err-password','⚠ Password must be at least 6 characters'); ok=false; }
    if(p !== c)     { showErr('err-confirm','⚠ Passwords do not match'); ok=false; }
    if(!ok) return;
    userData.height=h; userData.weight=w;
    const bmi = (w / ((h/100)*(h/100))).toFixed(1);
    userData.bmi = bmi;
  }
  [1,2,3].forEach(i => {
    const stepEl = document.getElementById('reg-step'+i);
    if(stepEl) stepEl.style.display = i===n ? 'block' : 'none';
    const dot = document.getElementById('sd'+i);
    if(dot) { dot.className='step-dot'; if(i<n) dot.className+=' done'; if(i===n) dot.className+=' active'; }
    const line = document.getElementById('sl'+i);
    if(line) line.className='step-line'+(i<n?' done':'');
  });
}

// ─── Complete Registration → populate health profile ──────────────
function completeRegister() {
  const dietSel = document.querySelector('#reg-diet-opts .diet-opt.selected');
  const condSel = document.querySelectorAll('#reg-condition-opts .htag.selected');
  const goal    = document.getElementById('reg-goal').value;

  if(!dietSel) { showErr('err-diet','⚠ Please select a diet type'); return; }

  userData.diet = dietSel.textContent.trim();
  userData.conditions = Array.from(condSel).map(c => c.textContent.trim()).filter(c => c !== 'None');
  userData.goal = goal || 'Stay Healthy';
  userData.password = document.getElementById('reg-password')?.value || userData.password;

  if (window.localStorage) {
    window.localStorage.setItem(authStorageKey, JSON.stringify({
      email: userData.email,
      password: userData.password,
      name: userData.name
    }));
  }

  document.getElementById('prof-avatar').textContent = userData.gender==='Male' ? '👨' : userData.gender==='Female' ? '👩' : '👤';
  document.getElementById('prof-name').textContent = userData.name || 'Your Profile';
  const conds = userData.conditions.length ? userData.conditions.join(', ') : 'No condition selected';
  document.getElementById('prof-summary').textContent =
    `${userData.age} years · ${userData.diet} · ${conds}`;

  document.getElementById('stat-height').textContent = userData.height || '—';
  document.getElementById('stat-weight').textContent = userData.weight || '—';
  document.getElementById('stat-bmi').textContent    = userData.bmi || '—';
  document.getElementById('stat-age').textContent    = userData.age || '—';
  document.getElementById('stat-condition').textContent =
    userData.conditions.length ? userData.conditions[0].substring(0,6) : '✅ OK';

  document.getElementById('prof-name-inp').value   = userData.name;
  document.getElementById('prof-age-inp').value    = userData.age;
  document.getElementById('prof-mobile-inp').value = userData.mobile;
  document.getElementById('prof-height-inp').value = userData.height;
  document.getElementById('prof-weight-inp').value = userData.weight;

  const genderSel = document.getElementById('prof-gender-inp');
  Array.from(genderSel.options).forEach(o => { o.selected = o.value === userData.gender; });

  const goalSel = document.getElementById('prof-goal-inp');
  Array.from(goalSel.options).forEach(o => { o.selected = o.value === userData.goal || o.textContent === userData.goal; });

  updateBMI();

  document.querySelectorAll('#prof-diet-opts .diet-opt').forEach(d => {
    d.classList.toggle('selected', d.textContent.trim() === userData.diet);
  });

  document.querySelectorAll('#prof-condition-opts .htag').forEach(h => {
    h.classList.toggle('selected', userData.conditions.includes(h.textContent.trim()));
  });

  document.getElementById('profileWelcomeBanner').style.display = 'block';

  const recSub = document.querySelector('#page-recommendations .rec-hero p');
  if(recSub) recSub.textContent =
    `Curated for ${userData.name} · ${conds} · ${userData.diet} · Age ${userData.age}`;

  showPage('health-profile');

  setTimeout(() => {
    const b = document.getElementById('profileWelcomeBanner');
    if(b) b.style.display = 'none';
  }, 6000);
}

// ─── BMI Calculator ───────────────────────────────────────────────
function updateBMI() {
  const h = parseFloat(document.getElementById('prof-height-inp').value);
  const w = parseFloat(document.getElementById('prof-weight-inp').value);
  const disp = document.getElementById('bmi-display');
  const statBmi = document.getElementById('stat-bmi');
  if(h > 50 && w > 10) {
    const bmi = (w / ((h/100)*(h/100))).toFixed(1);
    let cat = bmi < 18.5 ? '🔵 Underweight' : bmi < 25 ? '🟢 Normal' : bmi < 30 ? '🟡 Overweight' : '🔴 Obese';
    disp.textContent = `BMI: ${bmi} — ${cat}`;
    if(statBmi) statBmi.textContent = bmi;
    userData.bmi = bmi;
    userData.height = h; userData.weight = w;
    document.getElementById('stat-height').textContent = h;
    document.getElementById('stat-weight').textContent = w;
  } else {
    disp.textContent = 'BMI: Fill height & weight to calculate';
  }
}

// ─── Save Profile (from profile page edits) ───────────────────────
function saveProfile() {
  const name   = document.getElementById('prof-name-inp').value.trim();
  const age    = document.getElementById('prof-age-inp').value.trim();
  const gender = document.getElementById('prof-gender-inp').value;
  const mobile = document.getElementById('prof-mobile-inp').value.trim();
  const height = document.getElementById('prof-height-inp').value.trim();
  const weight = document.getElementById('prof-weight-inp').value.trim();
  const goal   = document.getElementById('prof-goal-inp').value;

  if(!name) { showToast('⚠️','Missing Name','Please enter your full name.'); return; }

  const dietEl = document.querySelector('#prof-diet-opts .diet-opt.selected');
  const diet = dietEl ? dietEl.textContent.trim() : userData.diet;
  const condEls = document.querySelectorAll('#prof-condition-opts .htag.selected');
  const conditions = Array.from(condEls).map(c => c.textContent.trim()).filter(c => c !== 'None');

  userData = { ...userData, name, age, gender, mobile, height, weight, diet, conditions, goal };
  if(height && weight) {
    userData.bmi = (weight / ((height/100)*(height/100))).toFixed(1);
  }

  document.getElementById('prof-avatar').textContent = gender==='Male' ? '👨' : gender==='Female' ? '👩' : '👤';
  document.getElementById('prof-name').textContent = name || 'Your Profile';
  const conds = conditions.length ? conditions.join(', ') : 'No condition';
  document.getElementById('prof-summary').textContent = `${age} years · ${diet} · ${conds}`;
  if(height) document.getElementById('stat-height').textContent = height;
  if(weight) document.getElementById('stat-weight').textContent = weight;
  if(age)    document.getElementById('stat-age').textContent = age;
  if(userData.bmi) document.getElementById('stat-bmi').textContent = userData.bmi;
  if(conditions.length) document.getElementById('stat-condition').textContent = conditions[0].substring(0,6);

  const recSub = document.querySelector('#page-recommendations .rec-hero p');
  if(recSub) recSub.textContent = `Curated for ${name} · ${conds} · ${diet} · Age ${age}`;

  showToast('✅','Profile Saved!','Your health profile has been updated successfully. Your food recommendations are now personalized!');
}

// ─── Toast utility ────────────────────────────────────────────────
function showToast(icon, title, msg) {
  const t = document.getElementById('reminderToast');
  t.querySelector('.rt-icon').textContent = icon;
  t.querySelector('h5').textContent = title;
  t.querySelector('p').textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 5000);
}

function copyShareLink() {
  const shareUrl = window.location.href;
  const linkText = shareUrl;
  const shareInput = document.getElementById('shareLinkText');
  if (shareInput) shareInput.value = linkText;
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(linkText).then(() => {
      showToast('🔗', 'Link Copied', 'Share this link with your friends.');
    }).catch(() => {
      prompt('Copy this link to share with your friends:', linkText);
    });
  } else {
    prompt('Copy this link to share with your friends:', linkText);
  }
}

function loadSavedAuth() {
  if (!window.localStorage) return;
  const saved = window.localStorage.getItem(authStorageKey);
  if (!saved) return;
  try {
    const auth = JSON.parse(saved);
    const welcome = document.getElementById('loginWelcome');
    if (welcome && auth.name) {
      welcome.textContent = `Welcome back, ${auth.name}!`; 
    }
    const emailField = document.getElementById('login-email');
    if (emailField && auth.email) emailField.value = auth.email;
  } catch {
    // ignore invalid saved data
  }
}

window.addEventListener('load', () => {
  const shareInput = document.getElementById('shareLinkText');
  if (shareInput) shareInput.value = window.location.href;
  updateNotificationBanner();
  loadSavedAuth();
});

// ─── Diet / tag toggle ────────────────────────────────────────────
function selectDiet(el) {
  el.closest('.diet-options').querySelectorAll('.diet-opt').forEach(d => d.classList.remove('selected'));
  el.classList.add('selected');
}
function toggleTag(el) {
  if(el.textContent.trim() === 'None') {
    const parent = el.closest('.health-tags');
    parent.querySelectorAll('.htag').forEach(h => h.classList.remove('selected'));
    el.classList.add('selected');
  } else {
    const parent = el.closest('.health-tags');
    parent.querySelectorAll('.htag').forEach(h => {
      if(h.textContent.trim() === 'None') h.classList.remove('selected');
    });
    el.classList.toggle('selected');
  }
}

// ─── Symptoms ─────────────────────────────────────────────────────
function toggleSymptom(el) { el.classList.toggle('selected'); }
function predictCondition() {
  const selected = document.querySelectorAll('.symptom-card.selected');
  if(selected.length === 0) { showToast('⚠️','No Symptoms','Please select at least one symptom first.'); return; }
  const symptoms = Array.from(selected).map(s => s.querySelector('p').textContent);
  let conditions = [];
  if(symptoms.some(s => ['Always Tired','Frequent Thirst','Frequent Urination','Blurred Vision','Slow Healing'].some(k => s.includes(k.split(' ')[0]))))
    conditions.push('🩸 Diabetes (High Probability)');
  if(symptoms.some(s => s.includes('High BP') || s.includes('Headache') || s.includes('Dizziness')))
    conditions.push('💓 High Blood Pressure');
  if(symptoms.some(s => s.includes('Irregular') || s.includes('Weight Gain')))
    conditions.push('🌸 PCOS / Hormonal Imbalance');
  if(symptoms.some(s => s.includes('Heartburn') || s.includes('Nausea')))
    conditions.push('🔥 Acidity / GERD');
  if(conditions.length === 0) conditions.push('💧 General Health Issue — consult a doctor');

  const r = document.getElementById('predictResult');
  const cf = r.querySelector('.condition-found');
  cf.innerHTML = conditions.map(c => `<span class="cf-pill">${c}</span>`).join('');
  r.style.display = 'block';
  r.scrollIntoView({behavior:'smooth',block:'start'});
  setVoiceText('Based on your symptoms, I found possible health conditions. Please see a doctor for confirmation. I will now show you food recommendations that can help.');
}

// ─── Food filter ──────────────────────────────────────────────────
function filterFood(el, type) {
  document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
}

// ─── Recipes ──────────────────────────────────────────────────────
function toggleRecipe(id) {
  const r = document.getElementById('recipe-' + id);
  const isOpen = r.classList.contains('open');
  document.querySelectorAll('.recipe-detail').forEach(d => d.classList.remove('open'));
  if(!isOpen) { r.classList.add('open'); r.scrollIntoView({behavior:'smooth',block:'start'}); }
}

// ─── Water tracker ─────────────────────────────────────────────────
function toggleWater(el) { el.classList.toggle('filled'); }

// ─── History tabs ─────────────────────────────────────────────────
function switchHistoryTab(el, tab) {
  document.querySelectorAll('.htab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  ['meals','symptoms','recommendations'].forEach(t => {
    const e = document.getElementById('hist-' + t);
    if(e) e.style.display = t === tab ? 'block' : 'none';
  });
}

// ─── Meal reminder toast on load ──────────────────────────────────
setTimeout(() => {
  showToast('🍱','Amma says: Time to eat!','It\'s lunchtime. Have you had your meal? A healthy meal is waiting for you 💛');
}, 3000);

// ─── Close notif on outside click ────────────────────────────────
document.addEventListener('click', function(e) {
  const panel = document.getElementById('notifPanel');
  if(!panel.contains(e.target) && !e.target.closest('.btn-notif')) {
    panel.classList.remove('open');
  }
});
