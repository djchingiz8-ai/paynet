
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";

import {
  getAuth,
  signInWithEmailAndPassword,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

// FIREBASE SOZLAMALARI
const firebaseConfig = {
  apiKey: "AIzaSyCe2tAPry59lWArTp0rFxPx5J70I18FTSM",
  authDomain: "paynet-66ddb.firebaseapp.com",
  projectId: "paynet-66ddb",
  storageBucket: "paynet-66ddb.firebasestorage.app",
  messagingSenderId: "159594946429",
  appId: "1:159594946429:web:fd5148433115e2114db614",
  measurementId: "G-XWY1LT37N0"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const form = document.getElementById("reportForm");
const sendBtn = document.getElementById("sendBtn");
const message = document.getElementById("message");

let currentUser = null;
let loginStarted = false;

// INPUT ELEMENTLAR
const fields = {
  employeeName: document.getElementById("employeeName"),
  paynet: document.getElementById("paynet"),
  leviy: document.getElementById("leviy"),
  terminal: document.getElementById("terminal"),
  expense: document.getElementById("expense"),
  expenseReason: document.getElementById("expenseReason"),
  ucell: document.getElementById("ucell"),
  beeline: document.getElementById("beeline"),
  mobiuz: document.getElementById("mobiuz"),
  uzmobile: document.getElementById("uzmobile")
};

// SONLARNI O'QISH
function getNumber(element) {
  return Number(element.value || 0);
}

// SIM JAMI
function updateSimTotal() {
  const total =
    getNumber(fields.ucell) +
    getNumber(fields.beeline) +
    getNumber(fields.mobiuz) +
    getNumber(fields.uzmobile);

  document.getElementById("simTotal").textContent = total + " ta";
}

[
  fields.ucell,
  fields.beeline,
  fields.mobiuz,
  fields.uzmobile
].forEach(input => {
  input.addEventListener("input", updateSimTotal);
});

// XABAR
function showMessage(text, type) {
  message.textContent = text;
  message.className = type;
}

// LOGIN
async function login() {
  const email = prompt("Firebase email manzilingiz:");
  if (!email) throw new Error("Email kiritilmadi.");

  const password = prompt("Firebase parolingiz:");
  if (!password) throw new Error("Parol kiritilmadi.");

  const result = await signInWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );

  return result.user;
}

// AUTH TEKSHIRISH

onAuthStateChanged(auth, async user => {
  if (user) {
    currentUser = user;
    return;
  }

  if (loginStarted) return;

  loginStarted = true;

  try {
    currentUser = await login();
    showMessage("Firebase hisobiga ulandi.", "success");
  } catch (error) {
    showMessage("Kirish xatosi: " + error.message, "error");
  } finally {
    loginStarted = false;
  }
});

// SUMMALARNI TEKSHIRISH
function validAmount(value) {
  return Number.isFinite(value) && value >= 0;
}

// HISOBOT YUBORISH
form.addEventListener("submit", async event => {
  event.preventDefault();

  if (!currentUser) {
    showMessage("Avval Firebase hisobiga kiring.", "error");
    return;
  }
const employeeName = fields.employeeName.value.trim();

if (!employeeName) {
  showMessage("Xodim ismini kiriting.", "error");
  fields.employeeName.focus();
  return;
}
  const paynet = getNumber(fields.paynet);
  const leviy = getNumber(fields.leviy);
  const terminal = getNumber(fields.terminal);
  const expense = getNumber(fields.expense);

  const simCounts = {
    Ucell: getNumber(fields.ucell),
    Beeline: getNumber(fields.beeline),
    Mobiuz: getNumber(fields.mobiuz),
    Uzmobile: getNumber(fields.uzmobile)
  };

  const simTotal = Object.values(simCounts)
    .reduce((sum, count) => sum + count, 0);

  const expenseReason = fields.expenseReason.value.trim();

  // MANFIY SUMMALAR
  const amounts = [paynet, leviy, terminal, expense];

  if (!amounts.every(validAmount)) {
    showMessage("Manfiy yoki noto'g'ri summa kiritildi.", "error");
    return;
  }

  // SIM SONI
  if (!Object.values(simCounts).every(
    count => Number.isInteger(count) && count >= 0
  )) {
    showMessage("SIM sonlarini butun va musbat kiriting.", "error");
    return;
  }

  // XARAJAT SABABI
  if (expense > 0 && !expenseReason) {
    showMessage("Xarajat sababini yozing.", "error");
    fields.expenseReason.focus();
    return;
  }

  // BO'SH HISOBOT
  if (
    paynet === 0 &&
    leviy === 0 &&
    terminal === 0 &&
    expense === 0 &&
    simTotal === 0
  ) {
    showMessage("Kamida bitta ma'lumot kiriting.", "error");
    return;
  }

const reportData = {
  employeeName,

  paynet,
  leviy,
  terminal,
  expense,

  expenseReason: expense > 0 ? expenseReason : "",

  simCounts,
  simTotal,

  createdAt: serverTimestamp(),
  createdAtClient: new Date().toISOString()
};
  sendBtn.disabled = true;
  sendBtn.innerHTML = "YUBORILMOQDA...";
  showMessage("", "");

  try {
    await addDoc(
      collection(db, "users", currentUser.uid, "entries"),
      reportData
    );

    form.reset();
    updateSimTotal();

    showMessage(
      "Hisobot muvaffaqiyatli yuborildi!",
      "success"
    );

  } catch (error) {
    console.error(error);

    showMessage(
      "Yuborishda xatolik: " + error.message,
      "error"
    );

  } finally {
    sendBtn.disabled = false;
    sendBtn.innerHTML =
      '<span>Hisobotni yuborish</span><span class="arrow">→</span>';
  }
});
