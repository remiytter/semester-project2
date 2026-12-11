import { authenticatedRequest } from "./request.js";

const profilesPath = "/auction/profiles";

export function getProfile(name) {
  return authenticatedRequest(
    `${profilesPath}/${encodeURIComponent(name)}`,
  );
}

export function getProfileListings(name, page = 1) {
  const params = new URLSearchParams({
    page: String(page),
    limit: "12",
    sort: "created",
    sortOrder: "desc",
    _bids: "true",
  });

  return authenticatedRequest(
    `${profilesPath}/${encodeURIComponent(name)}/listings?${params}`,
    { includeMeta: true },
  );
}

export function getProfileBids(name, page = 1) {
  const params = new URLSearchParams({
    page: String(page),
    limit: "12",
    sort: "created",
    sortOrder: "desc",
    _listings: "true",
  });

  return authenticatedRequest(
    `${profilesPath}/${encodeURIComponent(name)}/bids?${params}`,
    { includeMeta: true },
  );
}

export function updateProfile(name, profile) {
  return authenticatedRequest(
    `${profilesPath}/${encodeURIComponent(name)}`,
    {
      method: "PUT",
      body: profile,
    },
  );
}