import { authenticatedRequest } from "./request.js";

const listingsUrl = "https://v2.api.noroff.dev/auction/listings";

export async function getListings({
  page = 1,
  search = "",
  status = "active",
} = {}) {
  const params = new URLSearchParams({
    limit: "12",
    page: String(page),
    sort: "created",
    sortOrder: "desc",
    _bids: "true",
  });

  if (status === "active") {
    params.set("_active", "true");
  }

  let url = listingsUrl;

  if (search.trim()) {
    url += "/search";
    params.set("q", search.trim());
  }

  const response = await fetch(`${url}?${params}`);

  if (!response.ok) {
    throw new Error("Could not load auctions.");
  }

  return await response.json();
}

export async function getListing(id) {
  const params = new URLSearchParams({
    _seller: "true",
    _bids: "true",
  });

  const response = await fetch(
    `${listingsUrl}/${encodeURIComponent(id)}?${params}`,
  );

  if (response.status === 404) {
    throw new Error("This auction could not be found.");
  }

  if (!response.ok) {
    throw new Error("Could not load this auction. Please try again.");
  }

  const result = await response.json();
  return result.data;
}

export function createListing(listing) {
  return authenticatedRequest("/auction/listings", {
    method: "POST",
    body: listing,
  });
}

export function updateListing(id, listing) {
  return authenticatedRequest(
    `/auction/listings/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      body: listing,
    },
  );
}

export function deleteListing(id) {
  return authenticatedRequest(
    `/auction/listings/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
    },
  );
}

export function placeBid(id, amount) {
  return authenticatedRequest(
    `/auction/listings/${encodeURIComponent(id)}/bids`,
    {
      method: "POST",
      body: { amount },
    },
  );
}