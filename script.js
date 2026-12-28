
import { initializeApp } from
  "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";

import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  setPersistence,
  browserLocalPersistence
} from
  "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";


// FIREBASE CONFIGURATION
const firebaseConfig = {
  apiKey: "AIzaSyA_cmPWdFigqCbPvGcnQVmJu-_BJdWiE9I",
  authDomain: "naranjo-d724e.firebaseapp.com",
  projectId: "naranjo-d724e",
  storageBucket: "naranjo-d724e.firebasestorage.app",
  messagingSenderId: "641131707293",
  appId: "1:641131707293:web:392f31dbc52eccb53ecd74",
  measurementId: "G-N52ECJDPNZ"
};


// INITIALIZE FIREBASE
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();


// CHANGE THIS TO YOUR ACTUAL LANDING PAGE URL
const LANDING_PAGE_URL = "YOUR_NARANJO_LANDING_PAGE_URL";


// ELEMENTS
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

let isSignup = true;


// SET PERSISTENCE
await setPersistence(auth, browserLocalPersistence);


// MESSAGE DISPLAY
function showMessage(text, type = "error") {
  message.textContent = text;
  message.className = "message " + type;
}


// REDIRECT AFTER SUCCESS
function redirectUser() {
  window.location.replace(LANDING_PAGE_URL);
}


// SWITCH FORM MODE
function setMode(signup) {
  isSignup = signup;

  signupTab.classList.toggle("active", signup);
  loginTab.classList.toggle("active", !signup);

  nameField.style.display = signup ? "block" : "none";
  nameInput.required = signup;

  formTitle.textContent = signup ? "Create Account" : "Welcome Back";

  formSubtitle.textContent = signup
    ? "Begin your signature story with us."
    : "Sign in to continue your NARANJO experience.";

  submitBtn.textContent = signup
    ? "CREATE ACCOUNT →"
    : "LOGIN →";

  passwordInput.autocomplete = signup
    ? "new-password"
    : "current-password";

  showMessage("");
}


signupTab.addEventListener("click", () => setMode(true));
loginTab.addEventListener("click", () => setMode(false));


// EMAIL SIGN UP / LOGIN
authForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const name = nameInput.value.trim();

  if (isSignup && !name) {
    showMessage("Please enter your full name.");
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "PLEASE WAIT...";
  showMessage("Connecting securely...", "success");

  try {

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

    showMessage("Authentication successful. Redirecting...", "success");

    setTimeout(redirectUser, 800);

  } catch (error) {

    console.error("Authentication error:", error);

    const errors = {
      "auth/email-already-in-use": "This email is already registered. Please log in.",
      "auth/invalid-email": "Please enter a valid email address.",
      "auth/weak-password": "Your password must contain at least 6 characters.",
      "auth/user-not-found": "No account found with this email.",
      "auth/wrong-password": "Incorrect email or password.",
      "auth/invalid-credential": "Incorrect email or password.",
      "auth/too-many-requests": "Too many attempts. Please try again later.",
      "auth/network-request-failed": "Network error. Check your internet connection.",
      "auth/operation-not-allowed": "This sign-in method is not enabled in Firebase."
    };

    showMessage(
      errors[error.code] || "Something went wrong. Please try again."
    );

  } finally {

    submitBtn.disabled = false;

    submitBtn.textContent = isSignup
      ? "CREATE ACCOUNT →"
      : "LOGIN →";

  }
});


// GOOGLE SIGN IN
googleBtn.addEventListener("click", async () => {

  googleBtn.disabled = true;
  showMessage("Connecting to Google...", "success");

  try {

    const result = await signInWithPopup(auth, provider);

    console.log("Google authentication successful:", result.user);

    showMessage("Google sign-in successful. Redirecting...", "success");

    setTimeout(redirectUser, 800);

  } catch (error) {

    console.error("Google sign-in error:", error);

    const errors = {
      "auth/popup-closed-by-user": "Google sign-in was cancelled.",
      "auth/popup-blocked": "Your browser blocked the Google popup. Allow popups and try again.",
      "auth/unauthorized-domain": "This website domain is not authorized in Firebase.",
      "auth/operation-not-allowed": "Enable Google sign-in in Firebase Authentication.",
      "auth/network-request-failed": "Network error. Please check your connection.",
      "auth/account-exists-with-different-credential": "This email is registered using another sign-in method."
    };

    showMessage(
      errors[error.code] || "Google sign-in failed. Please try again."
    );

  } finally {

    googleBtn.disabled = false;

  }

});
