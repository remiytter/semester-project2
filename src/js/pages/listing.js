import { getListing } from "../api/listings.js";
import { getSession } from "../storage/session.js";
import { initOwnerActions } from "../components/ownerActions.js";

function formatDate(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function renderGallery(media, title) {
  const gallery = document.querySelector("#listing-gallery");
  const controls = document.querySelector("#gallery-controls");

  gallery.replaceChildren();
  controls.replaceChildren();

  const images = (media || []).filter((item) => item.url);

  if (images.length === 0) {
    gallery.textContent = "No image available";
    return;
  }

  function showImage(index) {
    const image = document.createElement("img");

    image.alt = images[index].alt || `${title} – image ${index + 1}`;

    image.addEventListener(
      "error",
      () => {
        // Ignore errors from an image that is no longer selected.
        if (gallery.contains(image)) {
          gallery.textContent = "Image unavailable";
        }
      },
      { once: true },
    );

    gallery.replaceChildren(image);
    image.src = images[index].url;

    [...controls.children].forEach((button, buttonIndex) => {
      button.setAttribute(
        "aria-pressed",
        String(buttonIndex === index),
      );
    });
  }

  if (images.length > 1) {
    images.forEach((_, index) => {
      const button = document.createElement("button");

      button.type = "button";
      button.className = "btn btn-outline-primary gallery-button";
      button.textContent = String(index + 1);
      button.setAttribute("aria-label", `Show image ${index + 1}`);
      button.setAttribute("aria-pressed", "false");

      button.addEventListener("click", () => {
        showImage(index);
      });

      controls.append(button);
    });
  }

  showImage(0);
}

function renderBidHistory(bids) {
  const tableBody = document.querySelector("#bid-history");
  const tableWrapper = document.querySelector("#bid-table-wrapper");
  const message = document.querySelector("#bid-history-message");

  tableBody.replaceChildren();
  tableWrapper.hidden = bids.length === 0;

  if (bids.length === 0) {
    message.textContent = "No bids have been placed yet.";
    return;
  }

  message.textContent = `${bids.length} bid${bids.length === 1 ? "" : "s"}`;

  const sortedBids = [...bids].sort(
    (a, b) => new Date(b.created) - new Date(a.created),
  );

  sortedBids.forEach((bid) => {
    const row = document.createElement("tr");

    const values = [
      bid.bidder?.name || "Unknown bidder",
      `${bid.amount.toLocaleString("en-GB")} credits`,
      formatDate(bid.created),
    ];

    values.forEach((value) => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.append(cell);
    });

    tableBody.append(row);
  });
}

export async function loadListing() {
  const message = document.querySelector("#listing-message");
  const details = document.querySelector("#listing-details");
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");

  if (!id) {
    message.textContent =
      "No auction selected. Go back and choose an auction.";
    return;
  }

  message.textContent = "Loading auction...";
  details.setAttribute("aria-busy", "true");

  try {
    const listing = await getListing(id);
    const title = listing.title || "Untitled auction";
    const bids = listing.bids || [];

    document.title = `${title} | StudentAuction`;

    document.querySelector("#listing-title").textContent = title;

    document.querySelector("#listing-seller").textContent =
      listing.seller?.name || "Unknown seller";

    document.querySelector("#listing-description").textContent =
      listing.description || "No description provided.";

    const endTime = new Date(listing.endsAt).getTime();
    const hasDeadline = Number.isFinite(endTime);
    const hasEnded = hasDeadline && endTime <= Date.now();

    document.querySelector("#listing-deadline").textContent =
      hasDeadline
        ? `${hasEnded ? "Ended" : "Ends"}: ${formatDate(listing.endsAt)}`
        : "Deadline unavailable";

    const highestBid = bids.reduce(
      (highest, bid) => Math.max(highest, bid.amount),
      0,
    );

    document.querySelector("#listing-price").textContent =
      bids.length > 0
        ? `${highestBid.toLocaleString("en-GB")} credits`
        : "No bids yet";

    const biddingMessage = document.querySelector("#bidding-message");

    if (!hasDeadline) {
      biddingMessage.textContent = "Bidding is unavailable.";
    } else if (hasEnded) {
      biddingMessage.textContent = "This auction has ended.";
    } else if (!getSession()) {
      biddingMessage.textContent = "You must be logged in to place a bid.";
    } else {
      biddingMessage.textContent = "";
    }

    renderGallery(listing.media, title);
    renderBidHistory(bids);
    initOwnerActions(listing);

    details.hidden = false;
    message.textContent = "";
  } catch (error) {
    message.textContent = error.message;
    console.error(error);
  } finally {
    details.setAttribute("aria-busy", "false");
  }
}