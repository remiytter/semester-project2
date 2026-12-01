import { getListings } from "../api/listings.js";
import { createListingCard } from "../components/listingCard.js";

export function loadListings() {
  const container = document.querySelector("#listings");
  const message = document.querySelector("#listings-message");
  const searchForm = document.querySelector("#search-form");
  const searchInput = document.querySelector("#search");
  const statusFilter = document.querySelector("#status-filter");
  const loadMoreButton = document.querySelector("#load-more");

  let nextPage = 1;
  let search = "";
  let status = statusFilter.value;
  let loading = false;
  let latestRequest = 0;

  async function fetchListings(reset = false) {
    if (!reset && (loading || nextPage === null)) {
      return;
    }

    // Ignore older responses if a new search starts.
    const requestId = ++latestRequest;

    if (reset) {
      nextPage = 1;
      container.replaceChildren();
      loadMoreButton.hidden = true;
    }

    loading = true;
    container.setAttribute("aria-busy", "true");
    loadMoreButton.disabled = true;
    loadMoreButton.textContent = "Loading...";
    message.textContent = "Loading auctions...";

    try {
      const result = await getListings({
        page: nextPage,
        search,
        status,
      });

      if (requestId !== latestRequest) {
        return;
      }

      const cards = result.data.map(createListingCard);
      container.append(...cards);

      nextPage = result.meta.isLastPage
        ? null
        : result.meta.nextPage;

      loadMoreButton.hidden = nextPage === null;

      const count = container.childElementCount;

      message.textContent =
        count === 0
          ? "No auctions found. Try another search or filter."
          : `Showing ${count} auctions.`;
    } catch (error) {
      if (requestId !== latestRequest) {
        return;
      }

      message.textContent =
        "Could not load auctions. Please try again.";

      // Allow retrying the same page without skipping results.
      loadMoreButton.hidden = false;
      console.error(error);
    } finally {
      if (requestId === latestRequest) {
        loading = false;
        container.setAttribute("aria-busy", "false");
        loadMoreButton.disabled = false;
        loadMoreButton.textContent = "Load more";
      }
    }
  }

  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();

    search = searchInput.value.trim();
    status = statusFilter.value;
    fetchListings(true);
  });

  statusFilter.addEventListener("change", () => {
    search = searchInput.value.trim();
    status = statusFilter.value;
    fetchListings(true);
  });

  loadMoreButton.addEventListener("click", () => {
    fetchListings();
  });

  fetchListings(true);
}