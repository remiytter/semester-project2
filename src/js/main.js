import "../scss/main.scss";
import "bootstrap";

import { loadListings } from "./pages/home.js";
import { loadListing } from "./pages/listing.js";
import { initRegister } from "./pages/register.js";
import { initLogin } from "./pages/login.js";
import { initAuthNavigation } from "./components/authNavigation.js";
import { getSession } from "./storage/session.js";
import { initCreateListing } from "./pages/create.js";
import { initEditListing } from "./pages/edit.js";
import { loadProfile } from "./pages/profile.js";
import { initEditProfile } from "./pages/editProfile.js";

initAuthNavigation();

if (document.querySelector("#listings")) {
  loadListings();
}

if (document.querySelector("#listing-details")) {
  loadListing();
}

const isRegisterPage = document.querySelector("#register-form");
const isLoginPage = document.querySelector("#login-form");

if (isRegisterPage || isLoginPage) {
  if (getSession()) {
    window.location.replace(import.meta.env.BASE_URL);
  } else if (isRegisterPage) {
    initRegister();
  } else {
    initLogin();
  }
}

if (document.querySelector("#create-form")) {
  initCreateListing();
}

if (document.querySelector("#edit-form")) {
  initEditListing();
}

if (document.querySelector("#profile-content")) {
  loadProfile();
}

if (document.querySelector("#edit-profile-form")) {
  initEditProfile();
}