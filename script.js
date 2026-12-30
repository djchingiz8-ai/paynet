
import {
  initializeApp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";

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

// FIREBASE
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// ELEMENTLAR
const form = document.getElementById("reportForm");
const sendBtn = document.getElementById("sendBtn");
const message = document.getElementById("message");

// LOGIN HOLATI
let currentUser = null;
let loginStarted = false;

// INPUTLAR
const fields = {
  employeeName: document.getElementById("employeeName"),

  paynet: document.getElementById("paynet"),
  leviy: document.getElementById("leviy"),
  terminal: document.getElementById("terminal"),

  expense: document.getElementById("expense"),
  expenseReason: document.getElementById("expenseReason"),

  ucellNumbers: document.getElementById("ucellNumbers"),
  uzmobileNumbers: document.getElementById("uzmobileNumbers"),
  beelineNumbers: document.getElementById("beelineNumbers"),
  mobiuzNumbers: document.getElementById("mobiuzNumbers")
};

// SONLARNI O'QISH
function getNumber(element) {
  return Number(element.value || 0);
}

// TELEFON RAQAMLARINI AJRATISH
function getPhoneNumbers(text) {
  return text
    .split(/[\n,;]+/)
    .map(number => number.trim())
    .filter(number => number !== "");
}

// RAQAMLARNI TEKSHIRISH
function validatePhoneNumbers(numbers, operator) {

  for (const number of numbers) {

    if (!/^\d{9}$/.test(number)) {
      return {
        valid: false,
        error: `${operator}: ${number} noto'g'ri. 9 xonali raqam kiriting.`
      };
    }
  }

  if (new Set(numbers).size !== numbers.length) {
    return {
      valid: false,
      error: `${operator}: bir xil raqam takrorlangan.`
    };
  }

  return {
    valid: true,
    error: ""
  };
}

// BARCHA RAQAMLAR
function getAllSimNumbers() {

  return {
    Ucell: getPhoneNumbers(fields.ucellNumbers.value),
    Uzmobile: getPhoneNumbers(fields.uzmobileNumbers.value),
    Beeline: getPhoneNumbers(fields.beelineNumbers.value),
    Mobiuz: getPhoneNumbers(fields.mobiuzNumbers.value)
  };

}

// JAMI HISOBLASH
function updateSimTotal() {

  const numbers = getAllSimNumbers();

  const counts = {
    Ucell: numbers.Ucell.length,
    Uzmobile: numbers.Uzmobile.length,
    Beeline: numbers.Beeline.length,
    Mobiuz: numbers.Mobiuz.length
  };

  document.getElementById("ucellCount").textContent =
    counts.Ucell + " ta";

  document.getElementById("uzmobileCount").textContent =
    counts.Uzmobile + " ta";

  document.getElementById("beelineCount").textContent =
    counts.Beeline + " ta";

  document.getElementById("mobiuzCount").textContent =
    counts.Mobiuz + " ta";

  const total = Object.values(counts)
    .reduce((sum, count) => sum + count, 0);

  document.getElementById("simTotal").textContent =
    total + " ta";
}

// INPUT KUZATISH
[
  fields.ucellNumbers,
  fields.uzmobileNumbers,
  fields.beelineNumbers,
  fields.mobiuzNumbers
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

  if (!email) {
    throw new Error("Email kiritilmadi.");
  }

  const password = prompt("Firebase parolingiz:");

  if (!password) {
    throw new Error("Parol kiritilmadi.");
  }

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

  currentUser = null;

  if (loginStarted) return;

  loginStarted = true;

  try {

    currentUser = await login();

    showMessage(
      "Firebase hisobiga ulandi.",
      "success"
    );

  } catch (error) {

    showMessage(
      "Kirish xatosi: " + error.message,
      "error"
    );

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

  // SUMMALAR
  const paynet = getNumber(fields.paynet);
  const leviy = getNumber(fields.leviy);
  const terminal = getNumber(fields.terminal);
  const expense = getNumber(fields.expense);

  const amounts = [
    paynet,
    leviy,
    terminal,
    expense
  ];

  if (!amounts.every(validAmount)) {
    showMessage("Manfiy yoki noto'g'ri summa kiritildi.", "error");
    return;
  }

  // 4 TA OPERATOR RAQAMLARI
  const simNumbers = getAllSimNumbers();

  // HAR BIR OPERATORNI TEKSHIRISH
  const operators = [
    ["Ucell", simNumbers.Ucell],
    ["Uzmobile", simNumbers.Uzmobile],
    ["Beeline", simNumbers.Beeline],
    ["Mobiuz", simNumbers.Mobiuz]
  ];

  for (const [operator, numbers] of operators) {

    const result = validatePhoneNumbers(numbers, operator);

    if (!result.valid) {
      showMessage(result.error, "error");
      return;
    }
  }

  // OPERATORLAR ORASIDA HAM TAKRORLANISHNI TEKSHIRISH
  const allNumbers = operators.flatMap(
    ([operator, numbers]) => numbers
  );

  if (new Set(allNumbers).size !== allNumbers.length) {
    showMessage(
      "Bir xil telefon raqami bir nechta operatorga kiritilgan.",
      "error"
    );
    return;
  }

  // SIM SONLARI
  const simCounts = {
    Ucell: simNumbers.Ucell.length,
    Uzmobile: simNumbers.Uzmobile.length,
    Beeline: simNumbers.Beeline.length,
    Mobiuz: simNumbers.Mobiuz.length
  };

  const simTotal = Object.values(simCounts)
    .reduce((sum, count) => sum + count, 0);

  const expenseReason = fields.expenseReason.value.trim();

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

  // FIREBASE MA'LUMOTLARI
  const reportData = {

    employeeName,

    paynet,
    leviy,
    terminal,

    expense,

    expenseReason: expense > 0
      ? expenseReason
      : "",

    // OPERATORLAR SONI
    simCounts,

    // JAMI SIM
    simTotal,

    // HAR BIR OPERATOR RAQAMLARI
    simNumbers: {
      Ucell: simNumbers.Ucell,
      Uzmobile: simNumbers.Uzmobile,
      Beeline: simNumbers.Beeline,
      Mobiuz: simNumbers.Mobiuz
    },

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

    console.error("Firebase xatosi:", error);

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

// BOSHLANG'ICH HISOB
updateSimTotal();
