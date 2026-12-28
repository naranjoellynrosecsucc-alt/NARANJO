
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


// ==========================================
// 1. FIREBASE CONFIGURATION
// ==========================================

const firebaseConfig = {
  apiKey: "AIzaSyA_cmPWdFigqCbPvGcnQVmJu-_BJdWiE9I",
  authDomain: "naranjo-d724e.firebaseapp.com",
  projectId: "naranjo-d724e",
  storageBucket: "naranjo-d724e.firebasestorage.app",
  messagingSenderId: "641131707293",
  appId: "1:641131707293:web:392f31dbc52eccb53ecd74",
  measurementId: "G-N52ECJDPNZ"
};


// ==========================================
// 2. INITIALIZE FIREBASE
// ==========================================

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();

provider.setCustomParameters({
  prompt: "select_account"
});


// ==========================================
// 3. LANDING PAGE REDIRECT
// ==========================================

const LANDING_PAGE_URL =
  "https://sites.google.com/view/rowelynsnaranjo/home";

function redirectUser() {
  window.location.replace(LANDING_PAGE_URL);
}


// ==========================================
// 4. HTML ELEMENTS
// ==========================================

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


// ==========================================
// 5. APPLICATION STATE
// ==========================================

let isSignup = true;
let isProcessing = false;


// ==========================================
// 6. MESSAGE DISPLAY
// ==========================================

function showMessage(text, type = "error") {

  if (!message) return;

  message.textContent = text;
  message.className = "message " + type;

}


// ==========================================
// 7. LOADING STATE
// ==========================================

function setLoading(loading) {

  isProcessing = loading;

  submitBtn.disabled = loading;
  googleBtn.disabled = loading;

  submitBtn.textContent = loading
    ? "PLEASE WAIT..."
    : isSignup
      ? "CREATE ACCOUNT →"
      : "LOGIN →";

}


// ==========================================
// 8. SWITCH SIGNUP / LOGIN MODE
// ==========================================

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


// ==========================================
// 9. TAB EVENT LISTENERS
// ==========================================

signupTab.addEventListener("click", () => {
  setMode(true);
});

loginTab.addEventListener("click", () => {
  setMode(false);
});


// ==========================================
// 10. FIREBASE ERROR HANDLING
// ==========================================

function handleAuthError(error) {

  console.error("Firebase Error:", error);

  const errors = {

    "auth/email-already-in-use":
      "This email is already registered. Please log in.",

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
      "Network error. Check your internet connection.",

    "auth/operation-not-allowed":
      "This authentication method is not enabled in Firebase.",

    "auth/popup-closed-by-user":
      "Google sign-in was cancelled.",

    "auth/popup-blocked":
      "Your browser blocked the Google popup.",

    "auth/unauthorized-domain":
      "Your website domain is not authorized in Firebase.",

    "auth/account-exists-with-different-credential":
      "This email is registered using another sign-in method.",

    "auth/user-disabled":
      "This account has been disabled."

  };

  showMessage(
    errors[error.code] ||
    "Something went wrong. Please try again."
  );

}


// ==========================================
// 11. EMAIL SIGN UP / LOGIN
// ==========================================

authForm.addEventListener("submit", async (event) => {

  event.preventDefault();

  if (isProcessing) return;

  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const name = nameInput.value.trim();

  // VALIDATION

  if (!email || !password) {
    showMessage("Please complete all required fields.");
    return;
  }

  if (isSignup && !name) {
    showMessage("Please enter your full name.");
    return;
  }

  if (isSignup && password.length < 6) {
    showMessage("Password must contain at least 6 characters.");
    return;
  }

  setLoading(true);

  showMessage("Authenticating securely...", "success");

  try {

    // LOCAL PERSISTENCE

    await setPersistence(
      auth,
      browserLocalPersistence
    );

    if (isSignup) {

      // CREATE ACCOUNT

      const result = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      // SAVE USER DISPLAY NAME

      await updateProfile(result.user, {
        displayName: name
      });

      console.log("Account created:", result.user.email);

    } else {

      // LOGIN

      const result = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      console.log("User logged in:", result.user.email);

    }

    // SUCCESSFUL AUTHENTICATION

    showMessage(
      "Welcome to NARANJO! Redirecting...",
      "success"
    );

    // REDIRECT TO GOOGLE SITES

    redirectUser();

  } catch (error) {

    handleAuthError(error);

    setLoading(false);

  }

});


// ==========================================
// 12. GOOGLE SIGN IN
// ==========================================

googleBtn.addEventListener("click", async () => {

  if (isProcessing) return;

  setLoading(true);

  showMessage(
    "Connecting to Google...",
    "success"
  );

  try {

    await setPersistence(
      auth,
      browserLocalPersistence
    );

    // GOOGLE AUTHENTICATION

    const result = await signInWithPopup(
      auth,
      provider
    );

    console.log(
      "Google authentication successful:",
      result.user.email
    );

    showMessage(
      "Google Sign-In successful! Redirecting...",
      "success"
    );

    // REDIRECT AFTER SUCCESS

    redirectUser();

  } catch (error) {

    handleAuthError(error);

    setLoading(false);

  }

});


// ==========================================
// 13. INITIALIZE APPLICATION
// ==========================================

async function initializeAuthPage() {

  try {

    await setPersistence(
      auth,
      browserLocalPersistence
    );

    setMode(true);

    console.log("NARANJO Authentication Ready.");

  } catch (error) {

    console.error("Firebase initialization error:", error);

    showMessage(
      "Unable to initialize authentication. Please refresh."
    );

    submitBtn.disabled = true;
    googleBtn.disabled = true;

  }

}

initializeAuthPage();

