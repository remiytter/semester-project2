import { placeBid } from "../api/listings.js";
import { getSession } from "../storage/session.js";
import { initAuthNavigation } from "./authNavigation.js";

export function initBidding(listing) {
  const form = document.querySelector("#bid-form");
  const message = document.querySelector("#bidding-message");
  const loginLink = document.querySelector("#bid-login");
  const amountInput = document.querySelector("#bid-amount");
  const help = document.querySelector("#bid-help");
  const refresh = document.querySelector("#bid-refresh");
  const refreshLink = document.querySelector("#bid-refresh-link");
  const submitButton = form.querySelector('button[type="submit"]');

  form.hidden = true;
  loginLink.hidden = true;
  refresh.hidden = true;
  message.textContent = "";
  message.className = "mt-4";

  refreshLink.href = window.location.href;

  const session = getSession();
  const endTime = new Date(listing.endsAt).getTime();

  if (!Number.isFinite(endTime)) {
    message.textContent = "Bidding is unavailable.";
    return;
  }

  if (endTime <= Date.now()) {
    message.textContent = "This auction has ended.";
    return;
  }

  if (!session) {
    message.textContent = "You must be logged in to place a bid.";
    loginLink.hidden = false;
    return;
  }

  if (session.name === listing.seller?.name) {
    message.textContent = "You cannot bid on your own auction.";
    return;
  }

  const highestBid = (listing.bids || []).reduce(
    (highest, bid) => Math.max(highest, bid.amount),
    0,
  );

  const minimumBid = highestBid + 1;

  amountInput.min = String(minimumBid);
  help.textContent =
    `Enter at least ${minimumBid.toLocaleString("en-GB")} credits.`;

  form.hidden = false;

  let submitting = false;

  amountInput.oninput = () => {
    amountInput.setCustomValidity("");
  };

  form.onsubmit = async (event) => {
    event.preventDefault();

    if (submitting) {
      return;
    }

    const currentSession = getSession();

    if (!currentSession) {
      form.hidden = true;
      loginLink.hidden = false;
      message.textContent = "Please log in to place a bid.";
      initAuthNavigation();
      return;
    }

    if (currentSession.name === listing.seller?.name) {
      form.hidden = true;
      message.textContent = "You cannot bid on your own auction.";
      return;
    }

    // Check again in case the deadline passed while the page was open.
    if (Date.now() >= endTime) {
      form.hidden = true;
      message.textContent = "This auction has ended.";
      return;
    }

    const amount = amountInput.valueAsNumber;

    if (!Number.isSafeInteger(amount) || amount < minimumBid) {
      amountInput.setCustomValidity(
        `Enter a whole number of at least ${minimumBid} credits.`,
      );
      amountInput.reportValidity();
      return;
    }

    submitting = true;
    submitButton.disabled = true;
    submitButton.textContent = "Placing bid...";
    form.setAttribute("aria-busy", "true");

    message.className = "mt-4";
    message.textContent = "Placing your bid...";

    let keepDisabled = false;

    try {
      await placeBid(listing.id, amount);

      keepDisabled = true;
      message.className = "alert alert-success mt-4";
      message.textContent = "Your bid was placed successfully.";

      window.location.reload();
    } catch (error) {
      message.className = "alert alert-danger mt-4";

      if (error instanceof TypeError) {
        // A lost connection can occur after the server received the bid.
        keepDisabled = true;
        refresh.hidden = false;
        message.textContent =
          "Could not confirm whether your bid was placed. " +
          "Refresh the auction and check the bid history before trying again.";
      } else {
        message.textContent = error.message;
        refresh.hidden = false;
      }

      if (error.status === 401) {
        form.hidden = true;
        loginLink.hidden = false;
        initAuthNavigation();
      }

      message.focus();
    } finally {
      form.setAttribute("aria-busy", "false");

      if (!keepDisabled) {
        submitting = false;
        submitButton.disabled = false;
        submitButton.textContent = "Place bid";
      } else {
        submitButton.textContent = "Place bid";
      }
    }
  };
}