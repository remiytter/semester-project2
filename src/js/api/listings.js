const listingsUrl = "https://v2.api.noroff.dev/auction/listings";

export async function getListings() {
  const params = new URLSearchParams({
    limit: "12",
    page: "1",
    sort: "created",
    sortOrder: "desc",
    _active: "true",
    _bids: "true",
  });

  const response = await fetch(`${listingsUrl}?${params}`);

  if (!response.ok) {
    throw new Error("Could not load auctions. Please try again later.");
  }

  return await response.json();
}