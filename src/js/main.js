import "../scss/main.scss";
import "bootstrap";

import { loadListings } from "./pages/home.js";
import { loadListing } from "./pages/listing.js";

if (document.querySelector("#listings")) {
  loadListings();
}

if (document.querySelector("#listing-details")) {
  loadListing();
}