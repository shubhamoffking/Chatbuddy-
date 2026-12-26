/* CHATBUDDY - COMPLETE APP.JS
   Keep this file beside firebase.js and index.html.
*/

let auth, db, googleProvider;
let signInWithPopup, signInWithRedirect, getRedirectResult;
let onAuthStateChanged, signOut;
let doc, getDoc, setDoc, collection, query, where, getDocs, addDoc;
let orderBy, onSnapshot, serverTimestamp, limit, writeBatch;
let firebaseReady = false, firebaseLoadError = null;

try {
  const fb = await import("./firebase.js");
  ({
    auth, db, googleProvider, signInWithPopup, signInWithRedirect,
    getRedirectResult, onAuthStateChanged, signOut, doc, getDoc, setDoc,
    collection, query, where, getDocs, addDoc, orderBy, onSnapshot,
    serverTimestamp, limit, writeBatch
  } = fb);

  const required = [
    signInWithPopup, signInWithRedirect, getRedirectResult,
    onAuthStateChanged, signOut, doc, getDoc, setDoc, collection,
    query, where, getDocs, addDoc, orderBy, onSnapshot,
    serverTimestamp, limit, writeBatch
  ];
  if (!auth || !db || !googleProvider ||
      required.some(fn => typeof fn !== "function")) {
    throw new Error("firebase.js exports are incomplete.");
  }
  firebaseReady = true;
  console.log("ChatBuddy Firebase ready.");
} catch (error) {
  firebaseLoadError = error;
  console.error("ChatBuddy Firebase could not load:", error);
}

const $ = id => document.getElementById(id);
const STORAGE = {
  pin: "chatbuddy_secret_pin_v1",
  settings: "chatbuddy_secret_settings_v1",
  front: "chatbuddy_front_app",
  notes: "chatbuddy_notes",
  theme: "chatbuddy_theme",
  sound: "chatbuddy_sound",
  vibration: "chatbuddy_vibration",
  language: "chatbuddy_language",
  setup: "chatbuddy_first_setup_done"
};

let currentUser = null, currentProfile = null;
let expression = "", timerInterval = null, remainingSeconds = 0;
let clockInterval = null, longPressTimer = null, longPressTriggered = false;
let pinStage = "unlock", sequenceBuffer = "", notes = [], audioContext = null;
let currentLanguage = "en", currentTheme = "dark";
let activeConversationId = null, activeOtherUser = null;
let chatUnsubscribe = null, conversationUnsubscribe = null;
let roomMessagesUnsubscribe = null, activeRoomCode = null, currentRoom = null;

const translations = {
  en: {
    "Settings":"Settings","General Settings":"General Settings",
    "Button Sounds":"Button Sounds","Vibration":"Vibration","Theme":"Theme",
    "Choose App Theme":"Choose App Theme","Language":"Language",
    "Choose Language":"Choose Language","Save All Settings":"Save All Settings",
    "Close Settings":"Close Settings","ChatBuddy Account":"ChatBuddy Account",
    "Continue with Google":"Continue with Google","Logout":"Logout",
    "Not logged in":"Not logged in","Clock & Timer":"Clock & Timer",
    "My Notes":"My Notes","Save Note":"Save Note","delete":"Delete",
    "Private Space":"Private Space","Private Chat":"Private Chat",
    "Private Rooms":"Private Rooms","Lock":"Lock","Back":"Back",
    "Search":"Search","Send":"Send","Welcome to ChatBuddy":"Welcome to ChatBuddy",
    "Set up your private space before getting started.":"Set up your private space before getting started.",
    "Create your security PIN":"Create your security PIN",
    "Secret access method":"Secret access method",
    "Choose your secret gesture":"Choose your secret gesture",
    "Secret Number Sequence":"Secret Number Sequence",
    "Long Press Calculator Key":"Long Press Calculator Key",
    "Long Press Duration":"Long Press Duration","Save & Continue":"Save & Continue",
    "Enter Access PIN":"Enter Access PIN",
    "Enter your 6-digit PIN to continue.":"Enter your 6-digit PIN to continue.",
    "Unlock":"Unlock","Cancel":"Cancel","Find People":"Find People",
    "Search by ChatBuddy username only. Email is private.":"Search by ChatBuddy username only. Email is private.",
    "Your Conversations":"Your Conversations",
    "Your conversations will appear here.":"Your conversations will appear here.",
    "Create Room":"Create Room","Have a room code?":"Have a room code?",
    "Join Room":"Join Room","Your Private Room":"Your Private Room",
    "Create a room or join one using a room code.":"Create a room or join one using a room code.",
    "Start Timer":"Start Timer","Stop":"Stop","Calculator":"Calculator",
    "Message":"Message","Open":"Open","Save Username":"Save Username",
    "Create your ChatBuddy username":"Create your ChatBuddy username",
    "Choose a unique username. It cannot be changed later. Your email stays private.":"Choose a unique username. It cannot be changed later. Your email stays private."
  },
  hi: {
    "Settings":"सेटिंग्स","General Settings":"सामान्य सेटिंग्स",
    "Button Sounds":"बटन की आवाज़","Vibration":"वाइब्रेशन","Theme":"थीम",
    "Choose App Theme":"ऐप थीम चुनें","Language":"भाषा",
    "Choose Language":"भाषा चुनें","Save All Settings":"सभी सेटिंग्स सेव करें",
    "Close Settings":"सेटिंग्स बंद करें","ChatBuddy Account":"ChatBuddy अकाउंट",
    "Continue with Google":"Google से जारी रखें","Logout":"लॉगआउट",
    "Not logged in":"लॉग इन नहीं है","Clock & Timer":"घड़ी और टाइमर",
    "My Notes":"मेरे नोट्स","Save Note":"नोट सेव करें","delete":"डिलीट",
    "Private Space":"प्राइवेट स्पेस","Private Chat":"प्राइवेट चैट",
    "Private Rooms":"प्राइवेट रूम","Lock":"लॉक","Back":"वापस",
    "Search":"खोजें","Send":"भेजें","Welcome to ChatBuddy":"ChatBuddy में आपका स्वागत है",
    "Set up your private space before getting started.":"शुरू करने से पहले अपना प्राइवेट स्पेस सेट करें।",
    "Create your security PIN":"अपना सिक्योरिटी PIN बनाएँ",
    "Secret access method":"सीक्रेट एक्सेस तरीका",
    "Choose your secret gesture":"अपना सीक्रेट जेस्चर चुनें",
    "Secret Number Sequence":"सीक्रेट नंबर सीक्वेंस",
    "Long Press Calculator Key":"कैलकुलेटर की को देर तक दबाएँ",
    "Long Press Duration":"दबाने की अवधि","Save & Continue":"सेव करें और आगे बढ़ें",
    "Enter Access PIN":"एक्सेस PIN डालें",
    "Enter your 6-digit PIN to continue.":"आगे बढ़ने के लिए 6 अंकों का PIN डालें।",
    "Unlock":"अनलॉक","Cancel":"रद्द करें","Find People":"लोग खोजें",
    "Search by ChatBuddy username only. Email is private.":"केवल ChatBuddy username से खोजें। ईमेल निजी रहेगा।",
    "Your Conversations":"आपकी बातचीत",
    "Your conversations will appear here.":"आपकी बातचीत यहाँ दिखेगी।",
    "Create Room":"रूम बनाएँ","Have a room code?":"क्या आपके पास रूम कोड है?",
    "Join Room":"रूम जॉइन करें","Your Private Room":"आपका प्राइवेट रूम",
    "Create a room or join one using a room code.":"रूम बनाएँ या कोड से जॉइन करें।",
    "Start Timer":"टाइमर शुरू करें","Stop":"रोकें","Calculator":"कैलकुलेटर",
    "Message":"मैसेज","Open":"खोलें","Save Username":"यूज़रनेम सेव करें",
    "Create your ChatBuddy username":"अपना ChatBuddy यूज़रनेम बनाएँ",
    "Choose a unique username. It cannot be changed later. Your email stays private.":"एक यूनिक यूज़रनेम चुनें। बाद में इसे बदला नहीं जा सकेगा। आपका ईमेल निजी रहेगा।"
  }
};

const t = key => translations[currentLanguage]?.[key] || key;
const setText = (id, value) => { if ($(id)) $(id).textContent = value; };
const setValue = (id, value) => { if ($(id)) $(id).value = value; };
const setHidden = (id, hidden) => { if ($(id)) $(id).classList.toggle("hidden", !!hidden); };

function getSettings() {
  const defaults = {trigger:"both", sequence:"2580", longPressKey:"0", longPressSeconds:5};
  try { return {...defaults, ...JSON.parse(localStorage.getItem(STORAGE.settings) || "{}")}; }
  catch { return defaults; }
}

function playButtonSound() {
  if (localStorage.getItem(STORAGE.sound) === "false") return;
  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === "suspended") audioContext.resume();
    const osc = audioContext.createOscillator(), gain = audioContext.createGain();
    osc.type = "sine";
    osc.frequency.value = 680;
    gain.gain.setValueAtTime(.035, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, audioContext.currentTime + .055);
    osc.connect(gain); gain.connect(audioContext.destination);
    osc.start(); osc.stop(audioContext.currentTime + .06);
  } catch {}
}
function vibrate() {
  if (localStorage.getItem(STORAGE.vibration) === "true" && navigator.vibrate) navigator.vibrate(18);
}
document.addEventListener("click", e => {
  if (e.target.closest("button")) { playButtonSound(); vibrate(); }
});

function applyTheme(theme) {
  currentTheme = theme || "dark";
  const light = currentTheme === "light" ||
    (currentTheme === "system" && window.matchMedia?.("(prefers-color-scheme: light)").matches);
  document.body.classList.toggle("light", !!light);
  setValue("themeSelect", currentTheme);
}
function applyLanguage(lang) {
  currentLanguage = lang || "en";
  document.documentElement.lang = currentLanguage;
  setValue("languageSelect", currentLanguage);

  document.querySelectorAll("h1,h2,h3,p,button,label").forEach(el => {
    if (el.classList.contains("switch-label") || el.dataset.keepText) return;
    const original = el.dataset.originalText || (el.dataset.originalText = el.textContent.trim());
    if (translations.en[original]) el.textContent = t(original);
  });
  document.querySelectorAll(".switch-label").forEach(el => {
    const node = [...el.childNodes].find(n => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
    if (!node) return;
    const original = node.__chatBuddyOriginal || (node.__chatBuddyOriginal = node.textContent.trim());
    if (translations.en[original]) node.textContent = " " + t(original);
  });

  const placeholders = {
    setupPinInput:["Create 6-digit PIN","6 अंकों का PIN बनाएँ"],
    setupConfirmPinInput:["Confirm 6-digit PIN","6 अंकों का PIN दोबारा डालें"],
    setupSecretSequence:["Create secret sequence","सीक्रेट नंबर सीक्वेंस बनाएँ"],
    accessPinInput:["6-digit PIN","6 अंकों का PIN"],
    userSearchInput:["@username","@यूज़रनेम"],
    chatInput:["Write a message...","मैसेज लिखें..."],
    roomInput:["Message room...","रूम में मैसेज लिखें..."],
    roomCode:["Enter 8-character room code","8 अक्षरों का रूम कोड डालें"],
    noteTitle:["Note title","नोट का शीर्षक"],
    noteContent:["Write your private note...","अपना निजी नोट लिखें..."]
  };
  Object.entries(placeholders).forEach(([id, values]) => {
    if ($(id)) $(id).placeholder = values[currentLanguage === "hi" ? 1 : 0];
  });
}
function loadGeneralSettings() {
  applyTheme(localStorage.getItem(STORAGE.theme) || "dark");
  applyLanguage(localStorage.getItem(STORAGE.language) || "en");
  if ($("soundEnabled")) $("soundEnabled").checked = localStorage.getItem(STORAGE.sound) !== "false";
  if ($("vibrationEnabled")) $("vibrationEnabled").checked = localStorage.getItem(STORAGE.vibration) === "true";
}

$("settingsBtn")?.addEventListener("click", () => showScreen("settingsScreen"));
$("closeSettings")?.addEventListener("click", openHome);
$("saveSettings")?.addEventListener("click", () => {
  localStorage.setItem(STORAGE.theme, $("themeSelect")?.value || "dark");
  localStorage.setItem(STORAGE.language, $("languageSelect")?.value || "en");
  localStorage.setItem(STORAGE.sound, $("soundEnabled")?.checked ? "true" : "false");
  localStorage.setItem(STORAGE.vibration, $("vibrationEnabled")?.checked ? "true" : "false");
  loadGeneralSettings();
  alert(currentLanguage === "hi" ? "सेटिंग्स सेव हो गईं।" : "Settings saved.");
});

const screenIds = [
  "mainScreen","settingsScreen","privateScreen","privateSettingsScreen",
  "chatScreen","roomScreen","pinGate","welcomeScreen","usernameScreen"
];
function hideAllScreens() { screenIds.forEach(id => setHidden(id, true)); }
function showScreen(id) {
  hideAllScreens();
  setHidden(id, false);
  if (id === "mainScreen") {
    setHidden("calculatorApp", false);
    setHidden("clockApp", true);
    setHidden("notesApp", true);
  }
  if (id === "settingsScreen") updateAuthStatus();
}
function showFrontApp(appName) {
  const selected = ["calculator","clock","notes"].includes(appName) ? appName : "calculator";
  setHidden("calculatorApp", selected !== "calculator");
  setHidden("clockApp", selected !== "clock");
  setHidden("notesApp", selected !== "notes");
}
function openHome() {
  showScreen("mainScreen");
  showFrontApp(localStorage.getItem(STORAGE.front) || "calculator");
  setHidden("pinGate", true);
  sequenceBuffer = "";
}
function openPrivate() {
  showScreen("privateScreen");
  if (currentProfile) {
    setText("privateWelcome", "Welcome, " + (currentProfile.displayName || "User"));
    setText("privateUsername", "@" + currentProfile.username);
    if (currentProfile.photoURL && $("privatePhoto")) {
      $("privatePhoto").src = currentProfile.photoURL;
      setHidden("privatePhoto", false);
    } else setHidden("privatePhoto", true);
  } else {
    setText("privateWelcome", "Welcome to your Private Space");
    setText("privateUsername", "Sign in from Settings to use Chat and Rooms.");
    setHidden("privatePhoto", true);
  }
}

$("privateSettingsBtn")?.addEventListener("click", () => {
  const cfg = getSettings();
  setValue("frontAppSelect", localStorage.getItem(STORAGE.front) || "calculator");
  setValue("privateActivationMethod", cfg.trigger || "both");
  setValue("privateSecretSequence", cfg.sequence || "");
  setValue("privateLongPressKey", cfg.longPressKey || "0");
  setValue("privateLongPressDuration", String(cfg.longPressSeconds || 5));
  ["currentPrivatePin","newPrivatePin","confirmPrivatePin"].forEach(id => setValue(id, ""));
  setText("privateSettingsMessage", "");
  showScreen("privateSettingsScreen");
});
$("closePrivateSettings")?.addEventListener("click", () => showScreen("privateScreen"));
$("saveFrontApp")?.addEventListener("click", () => {
  const selected = $("frontAppSelect")?.value || "calculator";
  localStorage.setItem(STORAGE.front, selected);
  setText("frontAppMessage", "Front app saved. It will open next time ChatBuddy returns to the home screen.");
});

async function hashPin(pin) {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(pin));
  return [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, "0")).join("");
}
$("savePrivateSettings")?.addEventListener("click", async () => {
  const current = $("currentPrivatePin")?.value || "";
  const next = $("newPrivatePin")?.value || "";
  const confirm = $("confirmPrivatePin")?.value || "";
  const trigger = $("privateActivationMethod")?.value || "both";
  const sequence = $("privateSecretSequence")?.value.trim() || "";

  if (await hashPin(current) !== localStorage.getItem(STORAGE.pin)) {
    setText("privateSettingsMessage", "Current PIN is incorrect."); return;
  }
  if ((next || confirm) && (!/^\d{6}$/.test(next) || next !== confirm)) {
    setText("privateSettingsMessage", "New PIN must be 6 digits and both entries must match."); return;
  }
  if ((trigger === "both" || trigger === "sequence") && !/^\d{3,12}$/.test(sequence)) {
    setText("privateSettingsMessage", "Secret sequence must contain 3–12 digits."); return;
  }
  const cfg = {
    ...getSettings(), trigger, sequence,
    longPressKey: $("privateLongPressKey")?.value || "0",
    longPressSeconds: Number($("privateLongPressDuration")?.value || 5)
  };
  localStorage.setItem(STORAGE.settings, JSON.stringify(cfg));
  if (next) localStorage.setItem(STORAGE.pin, await hashPin(next));
  setText("privateSettingsMessage", "Private access settings saved.");
  ["currentPrivatePin","newPrivatePin","confirmPrivatePin"].forEach(id => setValue(id, ""));
});
document.querySelectorAll("[data-go-home]").forEach(button => button.addEventListener("click", openHome));

function startFirstSetup() { hideAllScreens(); setHidden("welcomeScreen", false); }
$("completeFirstSetup")?.addEventListener("click", async () => {
  const pin = $("setupPinInput")?.value || "";
  const confirm = $("setupConfirmPinInput")?.value || "";
  const cfg = getSettings();
  if (!/^\d{6}$/.test(pin)) { setText("welcomeMessage", "PIN must contain exactly 6 digits."); return; }
  if (pin !== confirm) { setText("welcomeMessage", "PINs do not match."); return; }
  const trigger = $("setupActivationMethod")?.value || "both";
  const sequence = $("setupSecretSequence")?.value.trim() || "2580";
  if ((trigger === "both" || trigger === "sequence") && !/^\d{3,12}$/.test(sequence)) {
    setText("welcomeMessage", "Secret sequence must contain 3–12 digits."); return;
  }
  cfg.trigger = trigger;
  cfg.sequence = sequence;
  cfg.longPressKey = $("setupLongPressKey")?.value || "0";
  cfg.longPressSeconds = Number($("setupLongPressDuration")?.value || 5);
  localStorage.setItem(STORAGE.settings, JSON.stringify(cfg));
  localStorage.setItem(STORAGE.pin, await hashPin(pin));
  localStorage.setItem(STORAGE.setup, "true");
  openHome();
});
function openPinGate() {
  setValue("accessPinInput", "");
  setText("accessPinMessage", "");
  setHidden("confirmPinInput", true);
  setText("pinGateTitle", "Enter Access PIN");
  setText("verifyAccessPin", "Unlock");
  pinStage = "unlock";
  setHidden("pinGate", false);
}
$("verifyAccessPin")?.addEventListener("click", async () => {
  const pin = $("accessPinInput")?.value || "";
  if (pinStage === "unlock") {
    if (await hashPin(pin) === localStorage.getItem(STORAGE.pin)) {
      setHidden("pinGate", true);
      openPrivate();
    } else setText("accessPinMessage", "Incorrect PIN. Try again.");
  }
});
$("cancelPinGate")?.addEventListener("click", () => {
  setHidden("pinGate", true);
  sequenceBuffer = "";
});
function triggerSecretAccess() { openPinGate(); }

/* Calculator */
function updateCalculator() {
  setText("calcExpression", expression);
  if (!expression) { setText("calcResult", "0"); return; }
  try {
    const safe = expression.replace(/×/g, "*").replace(/÷/g, "/");
    if (!/^[0-9+*/().% -]+$/.test(safe)) throw new Error("Invalid expression");
    const result = Function('"use strict";return (' + safe + ')')();
    setText("calcResult", Number.isFinite(result) ? String(Number(result.toFixed(10))) : "Error");
  } catch { setText("calcResult", ""); }
}
function calculateExpression() {
  try {
    const safe = expression.replace(/×/g, "*").replace(/÷/g, "/");
    if (!safe || !/^[0-9+*/().% -]+$/.test(safe)) throw new Error("Invalid expression");
    const result = Function('"use strict";return (' + safe + ')')();
    if (!Number.isFinite(result)) throw new Error("Invalid result");
    setText("calcExpression", expression + " =");
    expression = String(Number(result.toFixed(10)));
    setText("calcResult", expression);
  } catch { setText("calcResult", "Error"); }
}
function handleCalc(value) {
  if (longPressTriggered) { longPressTriggered = false; return; }
  if (value === "AC") { expression = ""; sequenceBuffer = ""; updateCalculator(); return; }
  if (value === "DEL") { expression = expression.slice(0,-1); sequenceBuffer = sequenceBuffer.slice(0,-1); updateCalculator(); return; }
  if (value === "=") { calculateExpression(); sequenceBuffer = ""; return; }

  expression += value;
  if (/^\d$/.test(value)) {
    sequenceBuffer = (sequenceBuffer + value).slice(-12);
    const cfg = getSettings();
    if ((cfg.trigger === "both" || cfg.trigger === "sequence") &&
        cfg.sequence && sequenceBuffer.endsWith(cfg.sequence)) {
      expression = ""; sequenceBuffer = ""; updateCalculator(); triggerSecretAccess(); return;
    }
  }
  updateCalculator();
}
document.querySelectorAll("[data-calc]").forEach(button => {
  const value = button.dataset.calc;
  button.addEventListener("click", () => handleCalc(value));
  if (/^\d$/.test(value)) {
    button.addEventListener("pointerdown", () => {
      const cfg = getSettings();
      if ((cfg.trigger !== "both" && cfg.trigger !== "longpress") || value !== cfg.longPressKey) return;
      longPressTriggered = false;
      longPressTimer = setTimeout(() => {
        longPressTriggered = true;
        expression = ""; sequenceBuffer = "";
        updateCalculator(); triggerSecretAccess();
      }, Math.max(2, Number(cfg.longPressSeconds) || 5) * 1000);
    });
    ["pointerup","pointerleave","pointercancel"].forEach(event =>
      button.addEventListener(event, () => clearTimeout(longPressTimer))
    );
  }
});

/* Clock and timer */
function updateClock() {
  const now = new Date();
  setText("clockDisplay", now.toLocaleTimeString());
  setText("dateDisplay", now.toLocaleDateString(undefined, {
    weekday:"long", year:"numeric", month:"long", day:"numeric"
  }));
}
function renderTimer() {
  const m = Math.floor(remainingSeconds / 60), s = remainingSeconds % 60;
  setText("timerDisplay", String(m).padStart(2,"0") + ":" + String(s).padStart(2,"0"));
}
$("startTimer")?.addEventListener("click", () => {
  if (timerInterval) clearInterval(timerInterval);
  const mins = Number($("timerInput")?.value);
  if (!Number.isFinite(mins) || mins < 1 || mins > 999) {
    alert("Enter minutes between 1 and 999."); return;
  }
  remainingSeconds = Math.floor(mins * 60);
  renderTimer();
  timerInterval = setInterval(() => {
    remainingSeconds--;
    renderTimer();
    if (remainingSeconds <= 0) {
      clearInterval(timerInterval); timerInterval = null;
      remainingSeconds = 0; renderTimer(); alert("Timer finished.");
    }
  }, 1000);
});
$("stopTimer")?.addEventListener("click", () => {
  clearInterval(timerInterval); timerInterval = null;
  remainingSeconds = 0; renderTimer();
});

/* Notes */
try {
  notes = JSON.parse(localStorage.getItem(STORAGE.notes) || "[]");
  if (!Array.isArray(notes)) notes = [];
} catch { notes = []; }

function saveNotes() {
  localStorage.setItem(STORAGE.notes, JSON.stringify(notes));
  renderNotes();
}
function renderNotes() {
  const list = $("notesList");
  if (!list) return;
  list.innerHTML = "";
  notes.forEach((note, index) => {
    const item = document.createElement("article");
    item.className = "note-item";
    const title = document.createElement("h3");
    title.textContent = note.title || "Untitled";
    const content = document.createElement("p");
    content.textContent = note.content || "";
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = t("delete");
    remove.addEventListener("click", () => { notes.splice(index,1); saveNotes(); });
    item.append(title,content,remove);
    list.appendChild(item);
  });
}
$("saveNote")?.addEventListener("click", () => {
  const title = $("noteTitle")?.value.trim(), content = $("noteContent")?.value.trim();
  if (!title || !content) { alert("Please enter note title and content."); return; }
  notes.unshift({title,content,createdAt:Date.now()});
  saveNotes();
  setValue("noteTitle","");
  setValue("noteContent","");
});

/* Firebase auth and profile */
function updateAuthStatus() {
  if (!firebaseReady) {
    setText("authStatus", "Firebase unavailable: " + (firebaseLoadError?.message || "Check internet connection."));
    setHidden("googleLogin", false);
    setHidden("logoutBtn", true);
    setHidden("accountProfile", true);
    return;
  }
  if (currentUser) {
    setText("authStatus", currentProfile
      ? "Logged in as " + (currentProfile.displayName || "User") + " (@" + currentProfile.username + ")"
      : "Google account connected. Username setup required.");
    setHidden("googleLogin", true);
    setHidden("logoutBtn", false);
    if (currentProfile) {
      setText("accountName", currentProfile.displayName || "ChatBuddy user");
      setText("accountUsername", "@" + currentProfile.username);
      if (currentProfile.photoURL && $("accountPhoto")) {
        $("accountPhoto").src = currentProfile.photoURL;
        setHidden("accountPhoto", false);
      }
      setHidden("accountProfile", false);
    }
  } else {
    setText("authStatus", t("Not logged in"));
    setHidden("googleLogin", false);
    setHidden("logoutBtn", true);
    setHidden("accountProfile", true);
  }
}
async function loadOrRegisterProfile(user) {
  const snap = await getDoc(doc(db,"users",user.uid));
  if (snap.exists() && snap.data().username) {
    currentProfile = {...snap.data(),uid:user.uid};
    return;
  }
  currentProfile = null;
  setValue("usernameInput","");
  setText("usernameMessage","");
  setHidden("usernameScreen",false);
}
$("usernameInput")?.addEventListener("input", () => {
  const value = $("usernameInput").value.toLowerCase().replace(/[^a-z0-9_]/g,"").slice(0,20);
  if ($("usernameInput").value !== value) $("usernameInput").value = value;
  setText("usernamePreview","@" + (value || "your_username"));
});
$("saveUsernameBtn")?.addEventListener("click", async () => {
  if (!firebaseReady || !currentUser) return;
  const username = $("usernameInput")?.value.trim().toLowerCase() || "";
  if (!/^[a-z0-9_]{3,20}$/.test(username)) {
    setText("usernameMessage","Use 3–20 lowercase letters, numbers or underscores."); return;
  }
  const btn = $("saveUsernameBtn");
  if (btn) btn.disabled = true;
  setText("usernameMessage","Checking username...");
  try {
    const userRef = doc(db,"users",currentUser.uid);
    const usernameRef = doc(db,"usernames",username);
    const existing = await getDoc(usernameRef);
    if (existing.exists()) {
      setText("usernameMessage","This username is already taken. Try another."); return;
    }
    const batch = writeBatch(db);
    const profile = {
      uid:currentUser.uid,
      displayName:currentUser.displayName || "ChatBuddy user",
      username,
      photoURL:currentUser.photoURL || "",
      createdAt:serverTimestamp()
    };
    batch.set(userRef,profile,{merge:true});
    batch.set(usernameRef,{uid:currentUser.uid,createdAt:serverTimestamp()});
    await batch.commit();
    currentProfile = {...profile};
    setHidden("usernameScreen",true);
    updateAuthStatus();
    setText("privateWelcome","Welcome, " + profile.displayName);
    setText("privateUsername","@" + username);
    alert("Username saved. It cannot be changed.");
  } catch (error) {
    console.error("Username registration:",error);
    setText("usernameMessage",error.code === "permission-denied"
      ? "Could not reserve username. Check published Firestore Rules."
      : "Could not save username: " + error.message);
  } finally {
    if (btn) btn.disabled = false;
  }
});
$("usernameLogoutBtn")?.addEventListener("click", async () => {
  setHidden("usernameScreen",true);
  if (firebaseReady) await signOut(auth);
});

$("googleLogin")?.addEventListener("click", async () => {
  if (!firebaseReady) {
    setText("authStatus","Firebase is not ready. Check internet and firebase.js."); return;
  }
  const button = $("googleLogin");
  if (button) button.disabled = true;
  setText("authStatus","Connecting to Google...");
  try {
    await signInWithPopup(auth,googleProvider);
  } catch (error) {
    console.error("Google popup login:",error);
    const redirectCodes = [
      "auth/popup-blocked",
      "auth/operation-not-supported-in-this-environment",
      "auth/web-storage-unsupported"
    ];
    if (redirectCodes.includes(error.code)) {
      try {
        setText("authStatus","Opening Google sign-in...");
        await signInWithRedirect(auth,googleProvider);
      } catch (redirectError) {
        console.error("Google redirect login:",redirectError);
        setText("authStatus","Login failed: " + redirectError.message);
        if (button) button.disabled = false;
      }
    } else {
      setText("authStatus","Login failed: " + error.message);
      if (button) button.disabled = false;
    }
  }
});

async function logoutUser() {
  if (!firebaseReady) return;
  try {
    closeRealtimeListeners();
    await signOut(auth);
    currentProfile = null; currentUser = null;
    updateAuthStatus(); openHome();
  } catch (error) {
    console.error(error);
    alert("Logout failed: " + error.message);
  }
}
$("logoutBtn")?.addEventListener("click",logoutUser);

if (firebaseReady) {
  onAuthStateChanged(auth,async user => {
    currentUser = user;
    currentProfile = null;
    updateAuthStatus();
    if (user) {
      try {
        await loadOrRegisterProfile(user);
        if (currentProfile) {
          setHidden("usernameScreen",true);
          updateAuthStatus();
        }
      } catch (error) {
        console.error("Profile load:",error);
        setText("authStatus","Profile error: " + error.message);
      }
    } else {
      setHidden("usernameScreen",true);
    }
  });
  getRedirectResult(auth).catch(error => {
    console.error("Google redirect result:",error);
    if (error.code !== "auth/no-auth-event") {
      setText("authStatus","Google sign-in error: " + error.message);
    }
  });
}

/* Private Space */
$("closePrivate")?.addEventListener("click",() => { closeRealtimeListeners(); openHome(); });
function requireLogin(destination) {
  if (!firebaseReady) {
    alert("Firebase is unavailable. Check your internet connection.");
    showScreen("settingsScreen"); return false;
  }
  if (!currentUser) {
    alert("Please login with Google first.");
    showScreen("settingsScreen"); return false;
  }
  if (!currentProfile) {
    setText("usernameMessage","Please create your username first.");
    setHidden("usernameScreen",false); return false;
  }
  showScreen(destination); return true;
}
$("openChat")?.addEventListener("click",() => {
  if (requireLogin("chatScreen")) loadConversations();
});
$("openRoom")?.addEventListener("click",() => requireLogin("roomScreen"));
$("closeChat")?.addEventListener("click",() => { closeChatView(); showScreen("privateScreen"); });
$("closeRoom")?.addEventListener("click",() => { leaveRoomListeners(); showScreen("privateScreen"); });
$("backToChats")?.addEventListener("click",closeChatView);

function closeChatView() {
  if (chatUnsubscribe) { chatUnsubscribe(); chatUnsubscribe = null; }
  activeConversationId = null; activeOtherUser = null;
  setHidden("activeChat",true);
  setHidden("chatHome",false);
}

/* Search by username only */
$("searchUsersBtn")?.addEventListener("click",searchUser);
$("userSearchInput")?.addEventListener("keydown",e => { if (e.key === "Enter") searchUser(); });
async function searchUser() {
  if (!firebaseReady) { setText("searchMessage","Firebase is unavailable."); return; }
  const raw = $("userSearchInput")?.value.trim().replace(/^@/,"").toLowerCase() || "";
  setText("searchMessage","");
  if ($("searchResults")) $("searchResults").innerHTML = "";
  if (!currentUser || !currentProfile) {
    setText("searchMessage","Login and create your username first."); return;
  }
  if (!/^[a-z0-9_]{3,20}$/.test(raw)) {
    setText("searchMessage","Enter a valid username (3–20 characters)."); return;
  }
  if (raw === currentProfile.username) { setText("searchMessage","That is your own username."); return; }
  setText("searchMessage","Searching...");
  try {
    const reservation = await getDoc(doc(db,"usernames",raw));
    if (!reservation.exists()) { setText("searchMessage","No user found with @" + raw); return; }
    const uid = reservation.data().uid;
    const profileSnap = await getDoc(doc(db,"users",uid));
    if (!profileSnap.exists()) { setText("searchMessage","Profile not available."); return; }
    const profile = profileSnap.data();
    const wrap = document.createElement("div"); wrap.className = "search-result";
    if (profile.photoURL) {
      const img = document.createElement("img"); img.className = "avatar"; img.src = profile.photoURL; img.alt = ""; wrap.appendChild(img);
    }
    const info = document.createElement("div"); info.className = "grow";
    const name = document.createElement("strong"); name.textContent = profile.displayName || "ChatBuddy user";
    const uname = document.createElement("small"); uname.textContent = "@" + profile.username;
    info.append(name,uname);
    const button = document.createElement("button"); button.textContent = "Message";
    button.addEventListener("click",() => openConversation(uid,profile));
    wrap.append(info,button); $("searchResults")?.appendChild(wrap);
    setText("searchMessage","");
  } catch (error) {
    console.error(error); setText("searchMessage","Search failed: " + error.message);
  }
}

/* Realtime private chat */
function conversationIdFor(a,b) {
  return [a,b].sort().join("_");
}

async function openConversation(otherUid, profile) {
  if (!firebaseReady || !currentUser) return;

  try {
    const q = query(
      collection(db, "conversations"),
      where("participants", "array-contains", currentUser.uid),
      limit(500)
    );

    const existingChats = await getDocs(q);

    const existingChat = existingChats.docs.find(item => {
      const participants = item.data().participants || [];
      return participants.includes(otherUid);
    });

    let id;

    if (existingChat) {
      id = existingChat.id;
    } else {
      id = conversationIdFor(currentUser.uid, otherUid);

      await setDoc(doc(db, "conversations", id), {
        participants: [currentUser.uid, otherUid].sort(),
        lastMessage: "",
        updatedAt: serverTimestamp()
      });
    }

    activeConversationId = id;
    activeOtherUser = {uid: otherUid, ...profile};

    setText("activeChatName", profile.displayName || "ChatBuddy user");
    setText("activeChatStatus", "@" + profile.username);

    if (profile.photoURL && $("activeChatPhoto")) {
      $("activeChatPhoto").src = profile.photoURL;
      setHidden("activeChatPhoto", false);
    } else {
      setHidden("activeChatPhoto", true);
    }

    setHidden("chatHome", true);
    setHidden("activeChat", false);

    listenToMessages(id);

  } catch (error) {
    console.error("Open conversation error:", error);
    setText("searchMessage",
      "Could not open chat: " + error.message
    );
  }
}

function listenToMessages(id) {
  if (chatUnsubscribe) chatUnsubscribe();
  if (!$("chatMessages")) return;
  $("chatMessages").innerHTML = "";
  const q = query(collection(db,"conversations",id,"messages"),orderBy("createdAt","asc"),limit(200));
  chatUnsubscribe = onSnapshot(q,snapshot => {
    const box = $("chatMessages"); if (!box) return;
    box.innerHTML = "";
    snapshot.forEach(item => {
      const data = item.data(), bubble = document.createElement("div");
      bubble.className = "message-bubble " + (data.senderId === currentUser.uid ? "sent" : "received");
      const message = document.createElement("div"); message.textContent = data.text || "";
      bubble.appendChild(message); box.appendChild(bubble);
    });
    box.scrollTop = box.scrollHeight;
  },error => {
    console.error(error); setText("activeChatStatus","Unable to load messages: " + error.message);
  });
}
$("sendMessage")?.addEventListener("click",sendMessage);
$("chatInput")?.addEventListener("keydown",e => {
  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
});
async function sendMessage() {
  const input = $("chatInput"), message = input?.value.trim();
  if (!firebaseReady || !message || !activeConversationId || !currentUser) return;
  if (message.length > 2000) { alert("Message is too long."); return; }
  const id = activeConversationId, conversationRef = doc(db,"conversations",id);
  try {
    await addDoc(collection(db,"conversations",id,"messages"),{
      senderId:currentUser.uid,text:message,createdAt:serverTimestamp()
    });
    await setDoc(conversationRef,{lastMessage:message,updatedAt:serverTimestamp()},{merge:true});
    input.value = "";
  } catch (error) {
    console.error(error); alert("Message not sent: " + error.message);
  }
}
function loadConversations() {
  if (!firebaseReady || !currentUser) return;
  if (conversationUnsubscribe) conversationUnsubscribe();
  const q = query(collection(db,"conversations"),where("participants","array-contains",currentUser.uid),limit(50));
  conversationUnsubscribe = onSnapshot(q,async snap => {
    const list = $("conversationList"); if (!list) return;
    list.innerHTML = "";
    if (snap.empty) {
      list.innerHTML = '<p class="chat-empty">No conversations yet. Search a username to start chatting.</p>';
      return;
    }
    const ordered = [...snap.docs].sort((a,b) =>
      (b.data().updatedAt?.toMillis?.() || 0) - (a.data().updatedAt?.toMillis?.() || 0)
    );
    for (const item of ordered) {
      const data = item.data(), otherUid = (data.participants || []).find(uid => uid !== currentUser.uid);
      if (!otherUid) continue;
      try {
        const ps = await getDoc(doc(db,"users",otherUid));
        if (!ps.exists()) continue;
        const p = ps.data(), row = document.createElement("div"); row.className = "conversation-item";
        if (p.photoURL) {
          const img = document.createElement("img"); img.className = "avatar"; img.src = p.photoURL; img.alt = ""; row.appendChild(img);
        }
        const info = document.createElement("div"); info.className = "grow";
        const name = document.createElement("strong"); name.textContent = p.displayName || "ChatBuddy user";
        const preview = document.createElement("small"); preview.textContent = "@" + p.username + " · " + (data.lastMessage || "Start a conversation");
        info.append(name,preview);
        const open = document.createElement("button"); open.textContent = "Open";
        open.addEventListener("click",() => openConversation(otherUid,p));
        row.append(info,open); list.appendChild(row);
      } catch (error) { console.warn(error); }
    }
  },error => {
    console.error(error); setText("searchMessage","Conversation list error: " + error.message);
  });
}

/* Private rooms */
function randomRoomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i=0;i<8;i++) code += chars[Math.floor(Math.random()*chars.length)];
  return code;
}
$("createRoom")?.addEventListener("click",createRoom);
$("joinRoom")?.addEventListener("click",joinRoom);
$("leaveRoom")?.addEventListener("click",leaveRoomListeners);
$("sendRoomMessage")?.addEventListener("click",sendRoomMessage);
$("roomInput")?.addEventListener("keydown",e => {
  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendRoomMessage(); }
});
async function createRoom() {
  if (!firebaseReady || !currentUser || !currentProfile) {
    setText("roomStatus","Login and create your username first."); return;
  }
  const code = randomRoomCode();
  try {
    await setDoc(doc(db,"rooms",code),{
      createdBy:currentUser.uid,members:[currentUser.uid],createdAt:serverTimestamp()
    });
    await enterRoom(code);
  } catch (error) {
    console.error(error); setText("roomStatus","Room creation failed. Check Rooms Firestore Rules: " + error.message);
  }
}
async function joinRoom() {
  if (!firebaseReady || !currentUser || !currentProfile) {
    setText("roomStatus","Login and create your username first."); return;
  }
  const code = $("roomCode")?.value.trim().toUpperCase() || "";
  if (!/^[A-HJ-NP-Z2-9]{8}$/.test(code)) {
    setText("roomStatus","Enter a valid 8-character room code."); return;
  }
  try {
    const ref = doc(db,"rooms",code), snap = await getDoc(ref);
    if (!snap.exists()) { setText("roomStatus","Room not found."); return; }
    const members = snap.data().members || [];
    if (!members.includes(currentUser.uid)) await setDoc(ref,{members:[...members,currentUser.uid]},{merge:true});
    await enterRoom(code);
  } catch (error) {
    console.error(error); setText("roomStatus","Could not join room: " + error.message);
  }
}
async function enterRoom(code) {
  leaveRoomListeners();
  activeRoomCode = code; currentRoom = doc(db,"rooms",code);
  setText("roomStatus",""); setText("roomTitle","Private Room");
  setText("roomCodeDisplay","Room code: " + code);
  setHidden("roomPanel",false);
  if ($("roomMessages")) $("roomMessages").innerHTML = "";
  const q = query(collection(db,"rooms",code,"messages"),orderBy("createdAt","asc"),limit(200));
  roomMessagesUnsubscribe = onSnapshot(q,snap => {
    const box = $("roomMessages"); if (!box) return;
    box.innerHTML = "";
    snap.forEach(item => {
      const d = item.data(), bubble = document.createElement("div");
      bubble.className = "message-bubble " + (d.senderId === currentUser.uid ? "sent" : "received");
      const p = document.createElement("div"); p.textContent = d.text || "";
      bubble.appendChild(p); box.appendChild(bubble);
    });
    box.scrollTop = box.scrollHeight;
  },error => {
    console.error(error); setText("roomStatus","Room messages error: " + error.message);
  });
}
async function sendRoomMessage() {
  const input = $("roomInput"), message = input?.value.trim();
  if (!firebaseReady || !message || !activeRoomCode || !currentUser) return;
  if (message.length > 2000) { alert("Message is too long."); return; }
  try {
    await addDoc(collection(db,"rooms",activeRoomCode,"messages"),{
      senderId:currentUser.uid,text:message,createdAt:serverTimestamp()
    });
    input.value = "";
  } catch (error) {
    console.error(error); setText("roomStatus","Message not sent: " + error.message);
  }
}
function leaveRoomListeners() {
  if (roomMessagesUnsubscribe) { roomMessagesUnsubscribe(); roomMessagesUnsubscribe = null; }
  activeRoomCode = null; currentRoom = null;
  setHidden("roomPanel",true);
}

function closeRealtimeListeners() {
  closeChatView();
  if (conversationUnsubscribe) { conversationUnsubscribe(); conversationUnsubscribe = null; }
  leaveRoomListeners();
}

/* Auto-lock when app goes into background */
document.addEventListener("visibilitychange",() => {
  if (document.hidden) {
    if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
    const privateOpen = [
      "privateScreen","privateSettingsScreen","chatScreen","roomScreen","pinGate"
    ].some(id => $(id) && !$(id).classList.contains("hidden"));
    if (privateOpen) { closeRealtimeListeners(); openHome(); }
  }
});

/* App startup */
function initializeApp() {
  loadGeneralSettings();
  updateClock();
  if (clockInterval) clearInterval(clockInterval);
  clockInterval = setInterval(updateClock,1000);
  renderTimer();
  renderNotes();
  updateCalculator();

  const setupDone = localStorage.getItem(STORAGE.setup) === "true";
  const savedPin = localStorage.getItem(STORAGE.pin);
  if (!setupDone || !savedPin) startFirstSetup();
  else openHome();

  updateAuthStatus();
  console.log("ChatBuddy initialized.");
}
initializeApp();
