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