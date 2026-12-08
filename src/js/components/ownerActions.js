import { deleteListing } from "../api/listings.js";
import { getSession } from "../storage/session.js";
import { initAuthNavigation } from "./authNavigation.js";

export function initOwnerActions(listing) {
  const container = document.querySelector("#owner-actions");
  const editLink = document.querySelector("#edit-listing-link");
  const deleteButton = document.querySelector("#delete-listing-button");
  const message = document.querySelector("#owner-message");

  const session = getSession();
  const isOwner =
    Boolean(session) && session.name === listing.seller?.name;

  container.hidden = !isOwner;

  if (!isOwner) {
    return;
  }

  editLink.href =
    `${import.meta.env.BASE_URL}edit.html?id=` +
    encodeURIComponent(listing.id);

  let deleting = false;

  deleteButton.onclick = async () => {
    if (deleting) {
      return;
    }

    const currentSession = getSession();

    if (
      !currentSession ||
      currentSession.name !== listing.seller?.name
    ) {
      message.textContent = "Please log in as the owner to continue.";
      message.focus();
      return;
    }

    const confirmed = window.confirm(
      `Delete "${listing.title}"? This cannot be undone.`,
    );

    if (!confirmed) {
      return;
    }

    deleting = true;
    deleteButton.disabled = true;
    deleteButton.textContent = "Deleting...";
    message.textContent = "Deleting auction...";

    try {
      await deleteListing(listing.id);
      window.location.assign(import.meta.env.BASE_URL);
    } catch (error) {
      message.textContent =
        error instanceof TypeError
          ? "Could not connect. Check your connection and try again."
          : error.message;

      if (error.status === 401) {
        initAuthNavigation();
      }

      message.focus();
    } finally {
      deleting = false;
      deleteButton.disabled = false;
      deleteButton.textContent = "Delete auction";
    }
  };
}