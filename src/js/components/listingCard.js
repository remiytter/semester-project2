import { setCountdown } from "../utils/time.js";

export function createListingCard(listing) {
  const column = document.createElement("div");
  column.className = "col";

  column.innerHTML = `
    <article class="card listing-card h-100">
      <div class="listing-media">
        <span class="image-placeholder">
          <svg
            class="image-placeholder__icon"
            xmlns="http://www.w3.org/2000/svg"
            width="36"
            height="36"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            <rect x="3" y="3" width="18" height="18" rx="2"></rect>
            <circle cx="8.5" cy="8.5" r="1.5"></circle>
            <path d="m21 15-5-5L5 21"></path>
          </svg>

          No image available
        </span>
      </div>

      <div class="card-body d-flex flex-column">
        <h2 class="card-title">
          <a class="listing-link stretched-link"></a>
        </h2>

        <p class="listing-description"></p>

        <div class="listing-card__footer mt-auto">
          <p class="small text-secondary mb-1">Current bid</p>
          <p class="listing-bid mb-3"></p>
          <p class="listing-deadline mb-0"></p>
        </div>
      </div>
    </article>
  `;

  const title = listing.title || "Untitled auction";
  const link = column.querySelector(".listing-link");

  link.textContent = title;
  link.href =
    `${import.meta.env.BASE_URL}listing.html?id=` +
    encodeURIComponent(listing.id);

  column.querySelector(".listing-description").textContent =
    listing.description || "No description provided.";

  setCountdown(
    column.querySelector(".listing-deadline"),
    listing.endsAt,
  );

  const bids = listing.bids || [];
  const highestBid = bids.reduce(
    (highest, bid) => Math.max(highest, bid.amount),
    0,
  );

  column.querySelector(".listing-bid").textContent =
    bids.length > 0
      ? `${highestBid.toLocaleString("en-GB")} credits`
      : "No bids yet";

  const media = listing.media?.[0];

  if (media?.url) {
    const image = document.createElement("img");
    image.alt = media.alt || title;
    image.className = "listing-image";
    image.loading = "lazy";

    const imageContainer = column.querySelector(".listing-media");

    image.addEventListener(
      "error",
      () => {
        image.remove();

        const placeholder = document.createElement("span");
        placeholder.className = "image-placeholder";
        placeholder.textContent = "Image unavailable";
        imageContainer.append(placeholder);
      },
      { once: true },
    );

    imageContainer.replaceChildren(image);
    image.src = media.url;
  }

  return column;
}