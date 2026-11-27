
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
  getAuth,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
  getFirestore,
  collection,
  getDocs,
  doc,
  getDoc,
  setDoc,
  query,
  where,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyD5TkKX68UjpPNLxOi3tttorLDOrYl4UMo",
  authDomain: "latif-hospital-attendance.firebaseapp.com",
  projectId: "latif-hospital-attendance",
  storageBucket: "latif-hospital-attendance.firebasestorage.app",
  messagingSenderId: "197742542724",
  appId: "1:197742542724:web:9f9903c333c7b3981ba7d1",
  measurementId: "G-EZW9BYGNW4"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

let currentManager = null;
let staffMembers = [];

const main = document.querySelector("main");

const loginBox = document.createElement("section");
loginBox.className = "card";
loginBox.style.maxWidth = "450px";
loginBox.style.margin = "30px auto";
loginBox.innerHTML = `
  <h3>Manager Login</h3>
  <input id="managerEmail" type="email"
    placeholder="Manager Email" required>
  <input id="managerPassword" type="password"
    placeholder="Password" required>
  <button onclick="loginManager()">Login</button>
  <p id="loginMessage"></p>
`;

document.body.insertBefore(loginBox, main);
main.style.display = "none";

window.loginManager = async function () {
  const email = document.getElementById("managerEmail").value.trim();
  const password = document.getElementById("managerPassword").value;
  const message = document.getElementById("loginMessage");

  try {
    message.textContent = "Logging in...";

    await signInWithEmailAndPassword(auth, email, password);

  } catch (error) {
    message.textContent = "Login failed: " + error.message;
  }
};

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    currentManager = null;
    main.style.display = "none";
    loginBox.style.display = "block";
    return;
  }

  try {
    const managerDoc = await getDoc(doc(db, "STAFF", user.uid));

    if (!managerDoc.exists() ||
        String(managerDoc.data().role).toLowerCase() !== "admin") {
      alert("Access denied. Manager account required.");
      await signOut(auth);
      return;
    }

    currentManager = user;
    loginBox.style.display = "none";
    main.style.display = "block";

    await loadStaff();
    await window.loadRoster();

  } catch (error) {
    alert("Account verification failed: " + error.message);
    await signOut(auth);
  }
});

// Load employees from existing STAFF collection
async function loadStaff() {
  const select = document.getElementById("staffSelect");
  select.innerHTML = '<option value="">Loading staff...</option>';

  const snapshot = await getDocs(collection(db, "STAFF"));

  staffMembers = [];

  snapshot.forEach((staffDoc) => {
    const staff = staffDoc.data();

    if (staff.name && staff.role?.toLowerCase() !== "admin") {
      staffMembers.push({
        id: staffDoc.id,
        name: staff.name,
        role: staff.role || ""
      });
    }
  });

  select.innerHTML = '<option value="">Select Staff Member</option>';

  staffMembers.sort((a, b) => a.name.localeCompare(b.name));

  staffMembers.forEach((staff) => {
    const option = document.createElement("option");
    option.value = staff.id;
    option.textContent = staff.name + " - " + staff.role;
    select.appendChild(option);
  });
}

// Set today's date
const dateInput = document.getElementById("dutyDate");

function localToday() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60000)
    .toISOString().split("T")[0];
}

dateInput.value = localToday();

dateInput.addEventListener("change", () => {
  window.loadRoster();
});

// Assign and save duty
window.assignDuty = async function () {
  if (!currentManager) {
    alert("Please login as manager.");
    return;
  }

  const date = dateInput.value;
  const staffId = document.getElementById("staffSelect").value;
  const shift = document.getElementById("shiftSelect").value;
  const message = document.getElementById("message");

  if (!date || !staffId || !shift) {
    message.textContent = "Please select date, staff and shift.";
    return;
  }

  const staff = staffMembers.find(item => item.id === staffId);

  try {
    message.textContent = "Saving duty...";

    const dutyId = `${date}_${staffId}`;

    await setDoc(doc(db, "DUTY_ROSTER", dutyId), {
      date: date,
      staffId: staffId,
      staffName: staff.name,
      shift: shift,
      assignedBy: currentManager.uid,
      updatedAt: serverTimestamp()
    });

    message.textContent = "Duty saved successfully!";
    await window.loadRoster();

  } catch (error) {
    message.textContent = "Error saving duty: " + error.message;
  }
};

// Show duties for selected date
window.loadRoster = async function () {
  const date = dateInput.value;
  const roster = document.getElementById("rosterList");

  if (!date || !currentManager) return;

  roster.textContent = "Loading duties...";

  try {
    const dutiesQuery = query(
      collection(db, "DUTY_ROSTER"),
      where("date", "==", date)
    );

    const snapshot = await getDocs(dutiesQuery);

    if (snapshot.empty) {
      roster.textContent = "No duties assigned for this date.";
      return;
    }

    roster.innerHTML = "";

    snapshot.forEach((dutyDoc) => {
      const duty = dutyDoc.data();
      const item = document.createElement("p");

      item.textContent =
        duty.staffName + " — " + duty.shift + " Shift";

      item.style.padding = "10px";
      item.style.borderBottom = "1px solid #ddd";

      roster.appendChild(item);
    });

  } catch (error) {
    roster.textContent = "Error loading roster: " + error.message;
  }
};

console.log("Latif Hospital Staff Management initialized.");
