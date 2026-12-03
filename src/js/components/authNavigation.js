import { getSession, clearSession } from "../storage/session.js";

export function initAuthNavigation() {
  const session = getSession();

  document.querySelectorAll("[data-guest]").forEach((element) => {
    element.hidden = Boolean(session);
  });

  document.querySelectorAll("[data-member]").forEach((element) => {
    element.hidden = !session;
  });

  const username = document.querySelector("#nav-username");

  if (username && session) {
    username.textContent = `Signed in as ${session.name}`;
  }

  const logoutButton = document.querySelector("#logout-button");

  logoutButton?.addEventListener("click", () => {
    clearSession();
    window.location.assign(import.meta.env.BASE_URL);
  });
}