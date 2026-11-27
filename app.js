
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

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

console.log("Latif Hospital Firebase Connected Successfully!");

window.hospitalAuth = auth;
window.hospitalDB = db;
