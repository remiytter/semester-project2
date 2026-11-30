import { getListings } from "../api/listings.js";
import { createListingCard } from "../components/listingCard.js";

export async function loadListings() {
  const container = document.querySelector("#listings");
  const message = document.querySelector("#listings-message");

  container.replaceChildren();
  container.setAttribute("aria-busy", "true");
  message.textContent = "Loading auctions...";

  try {
    const result = await getListings();

    if (result.data.length === 0) {
      message.textContent = "No active auctions found.";
      return;
    }

    const cards = result.data.map(createListingCard);
    container.replaceChildren(...cards);

    message.textContent = "";
  } catch (error) {
    message.textContent =
      "Could not load auctions. Please refresh the page to try again.";
    console.error(error);
  } finally {
    container.setAttribute("aria-busy", "false");
  }
}