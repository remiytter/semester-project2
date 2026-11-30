import "../scss/main.scss";
import "bootstrap";
import { loadListings } from "./pages/home.js";

if (document.querySelector("#listings")) {
  loadListings();
}