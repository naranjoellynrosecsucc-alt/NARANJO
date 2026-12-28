
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";

import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  setPersistence,
  browserLocalPersistence
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";


// ======================================
// FIREBASE CONFIGURATION
// ======================================

const firebaseConfig = {
  apiKey: "AIzaSyA_cmPWdFigqCbPvGcnQVmJu-_BJdWiE9I",
  authDomain: "naranjo-d724e.firebaseapp.com",
  projectId: "naranjo-d724e",
  storageBucket: "naranjo-d724e.firebasestorage.app",
  messagingSenderId: "641131707293",
  appId: "1:641131707293:web:392f31dbc52eccb53ecd74",
  measurementId: "G-N52ECJDPNZ"
};


// ======================================
// INITIALIZE FIREBASE
// ======================================

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account"
});


// ======================================
// REDIRECT DESTINATION
// ======================================

const LANDING_PAGE_URL =
  "https://sites.google.com/view/rowelynsnaranjo/home";


// ======================================
// GET HTML ELEMENTS
// ======================================

const authForm = document.getElementById("authForm");

const nameField = document.getElementById("nameField");
const nameInput = document.getElementById("name");

const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

const signupTab = document.getElementById("signupTab");
const loginTab = document.getElementById("loginTab");

const submitBtn = document.getElementById("submitBtn");
const googleBtn = document.getElementById("googleBtn");

const formTitle = document.getElementById("formTitle");
const formSubtitle = document.getElementById("formSubtitle");

const message = document.getElementById("message");


// ======================================
// APPLICATION STATE
// ======================================

let isSignup = true;
let isProcessing = false;


// ======================================
// MESSAGE SYSTEM
// ======================================

function showMessage(text, type = "error") {
  message.textContent = text;
  message.className = "message " + type;
}


// ======================================
// REDIRECT FUNCTION
// ======================================

function redirectUser() {
  window.location.assign(LANDING_PAGE_URL);
}


// ======================================
// BUTTON LOADING STATE
// ======================================

function setLoading(loading, text = "") {

  isProcessing = loading;

  submitBtn.disabled = loading;
  googleBtn.disabled = loading;

  submitBtn.textContent = loading
    ? text
    : isSignup
      ? "CREATE ACCOUNT →"
      : "LOGIN →";
}


// ======================================
// SWITCH SIGNUP / LOGIN
// ======================================

function setMode(signup) {

  if (isProcessing) return;

  isSignup = signup;

  signupTab.classList.toggle("active", signup);
  loginTab.classList.toggle("active", !signup);

  nameField.hidden = !signup;
  nameInput.required = signup;

  formTitle.textContent = signup
    ? "Create Account"
    : "Welcome Back";

  formSubtitle.textContent = signup
    ? "Begin your signature story with us."
    : "Sign in to continue your NARANJO experience.";

  passwordInput.autocomplete = signup
    ? "new-password"
    : "current-password";

  submitBtn.textContent = signup
    ? "CREATE ACCOUNT →"
    : "LOGIN →";

  showMessage("");
}


// ======================================
// TAB EVENTS
// ======================================

signupTab.addEventListener("click", () => {
  setMode(true);
});

loginTab.addEventListener("click", () => {
  setMode(false);
});


// ======================================
// FIREBASE ERROR HANDLING
// ======================================

function handleAuthError(error) {

  console.error("Firebase authentication error:", error);

  const errors = {

    "auth/email-already-in-use":
      "Email already registered. Please log in.",

    "auth/invalid-email":
      "Please enter a valid email address.",

    "auth/weak-password":
      "Password must contain at least 6 characters.",

    "auth/user-not-found":
      "No account found. Please sign up first.",

    "auth/wrong-password":
      "Incorrect email or password.",

    "auth/invalid-credential":
      "Incorrect email or password.",

    "auth/too-many-requests":
      "Too many attempts. Please try again later.",

    "auth/network-request-failed":
      "Connection problem. Check your internet.",

    "auth/operation-not-allowed":
      "This sign-in method is not enabled in Firebase.",

    "auth/popup-closed-by-user":
      "Google sign-in was cancelled.",

    "auth/popup-blocked":
      "Google popup blocked. Allow popups and try again.",

    "auth/unauthorized-domain":
      "This domain is not authorized in Firebase.",

    "auth/account-exists-with-different-credential":
      "This email uses another sign-in method.",

    "auth/user-disabled":
      "This account has been disabled."

  };

  showMessage(
    errors[error.code] ||
    "Authentication failed. Please try again."
  );
}


// ======================================
// EMAIL SIGNUP / LOGIN
// ======================================

authForm.addEventListener("submit", async (event) => {

  event.preventDefault();

  if (isProcessing) return;

  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const name = nameInput.value.trim();

  if (!email || !password) {
    showMessage("Please complete all required fields.");
    return;
  }

  if (isSignup && !name) {
    showMessage("Please enter your full name.");
    return;
  }

  setLoading(true, "PLEASE WAIT...");

  showMessage("Authenticating securely...", "success");

  try {

    await setPersistence(auth, browserLocalPersistence);

    if (isSignup) {

      const result = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      await updateProfile(result.user, {
        displayName: name
      });

    } else {

      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

    }

    showMessage(
      "Welcome to NARANJO! Redirecting...",
      "success"
    );

    setTimeout(redirectUser, 1000);

  } catch (error) {

    handleAuthError(error);

    setLoading(false);

  }

});


// ======================================
// GOOGLE SIGN IN
// ======================================

googleBtn.addEventListener("click", async () => {

  if (isProcessing) return;

  setLoading(true, "CONNECTING TO GOOGLE...");

  showMessage(
    "Please wait while Google verifies your account...",
    "success"
  );

  try {

    await setPersistence(auth, browserLocalPersistence);

    const result = await signInWithPopup(
      auth,
      googleProvider
    );

    console.log(
      "Google sign-in successful:",
      result.user.email
    );

    showMessage(
      "Google authentication successful! Redirecting...",
      "success"
    );

    setTimeout(redirectUser, 1000);

  } catch (error) {

    handleAuthError(error);

    setLoading(false);

  }

});


// ======================================
// INITIALIZE PAGE
// ======================================

setMode(true);

console.log("NARANJO Authentication Initialized.");
