import {
  getProfile,
  getProfileListings,
  getProfileBids,
} from "../api/profiles.js";

import { getSession } from "../storage/session.js";
import { createListingCard } from "../components/listingCard.js";
import { initAuthNavigation } from "../components/authNavigation.js";

function renderProfileImage(container, media, fallback, defaultAlt) {
  container.replaceChildren();

  if (!media?.url) {
    container.textContent = fallback;
    return;
  }

  const image = document.createElement("img");
  image.alt = media.alt || defaultAlt;

  image.addEventListener(
    "error",
    () => {
      container.textContent = fallback;
    },
    { once: true },
  );

  container.append(image);
  image.src = media.url;
}

function setupPagedSection({
  container,
  message,
  button,
  fetchPage,
  createCard,
  emptyMessage,
  onAuthError,
}) {
  let nextPage = 1;
  let loading = false;

  const buttonText = button.textContent.trim();

  async function loadPage() {
    if (loading || nextPage === null) {
      return;
    }

    loading = true;
    button.disabled = true;
    container.setAttribute("aria-busy", "true");
    message.textContent = "Loading...";

    try {
      const result = await fetchPage(nextPage);

      for (const item of result.data) {
        const card = createCard(item);

        if (card) {
          container.append(card);
        }
      }

      nextPage = result.meta.isLastPage
        ? null
        : result.meta.nextPage;

      button.hidden = nextPage === null;

      const count = container.childElementCount;

      message.textContent =
        count === 0
          ? emptyMessage
          : `Showing ${count} auction${count === 1 ? "" : "s"}.`;

      button.textContent = buttonText;
    } catch (error) {
      message.textContent =
        error instanceof TypeError
          ? "Could not connect. Please try again."
          : error.message;

      button.hidden = false;
      button.textContent = "Try again";

      if (error.status === 401) {
        button.hidden = true;
        onAuthError(error);
      }
    } finally {
      loading = false;
      button.disabled = false;
      container.setAttribute("aria-busy", "false");
    }
  }

  button.onclick = loadPage;
  return loadPage();
}

export async function loadProfile() {
  const message = document.querySelector("#profile-message");
  const content = document.querySelector("#profile-content");
  const loginLink = document.querySelector("#profile-login");
  const session = getSession();

  if (!session) {
    message.textContent = "You must be logged in to view your profile.";
    loginLink.hidden = false;
    return;
  }

  function handleAuthError(error) {
    content.hidden = true;
    loginLink.hidden = false;
    message.textContent = error.message;
    initAuthNavigation();
    message.focus();
  }

  message.textContent = "Loading your profile...";

  try {
    const profile = await getProfile(session.name);

    document.querySelector("#profile-name").textContent = profile.name;

    document.querySelector("#profile-bio").textContent =
      profile.bio || "No bio added yet.";

    document.querySelector("#profile-credits").textContent =
      Number.isFinite(profile.credits)
        ? profile.credits.toLocaleString("en-GB")
        : "Unavailable";

    renderProfileImage(
      document.querySelector("#profile-avatar"),
      profile.avatar,
      profile.name.charAt(0).toUpperCase(),
      `Avatar of ${profile.name}`,
    );

    renderProfileImage(
      document.querySelector("#profile-banner"),
      profile.banner,
      "No banner added",
      `Banner of ${profile.name}`,
    );

    content.hidden = false;
    message.textContent = "";

    // Bids arrive newest first. Show each auction only once.
    const shownBidListings = new Set();

    function createBidCard(bid) {
      const listing = bid.listing;

      if (!listing?.id || shownBidListings.has(listing.id)) {
        return null;
      }

      const card = createListingCard(listing);

      card.querySelector(".small.text-secondary").textContent =
        "Your latest bid";

      card.querySelector(".listing-bid").textContent =
        `${bid.amount.toLocaleString("en-GB")} credits`;

      shownBidListings.add(listing.id);

      return card;
    }

    await Promise.all([
      setupPagedSection({
        container: document.querySelector("#my-listings"),
        message: document.querySelector("#my-listings-message"),
        button: document.querySelector("#my-listings-more"),
        fetchPage: (page) => getProfileListings(session.name, page),
        createCard: createListingCard,
        emptyMessage: "You haven't created any auctions yet.",
        onAuthError: handleAuthError,
      }),

      setupPagedSection({
        container: document.querySelector("#my-bids"),
        message: document.querySelector("#my-bids-message"),
        button: document.querySelector("#my-bids-more"),
        fetchPage: (page) => getProfileBids(session.name, page),
        createCard: createBidCard,
        emptyMessage: "No auctions with your bids were found.",
        onAuthError: handleAuthError,
      }),
    ]);
  } catch (error) {
    message.textContent =
      error instanceof TypeError
        ? "Could not connect. Refresh the page to try again."
        : error.message;

    if (error.status === 401) {
      handleAuthError(error);
    }
  }
}