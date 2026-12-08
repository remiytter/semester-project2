import { getListing, updateListing } from "../api/listings.js";
import { getSession } from "../storage/session.js";
import { initAuthNavigation } from "../components/authNavigation.js";

export async function initEditListing() {
  const form = document.querySelector("#edit-form");
  const message = document.querySelector("#edit-message");
  const loginLink = document.querySelector("#edit-login");
  const titleInput = document.querySelector("#edit-title");
  const descriptionInput = document.querySelector("#edit-description");
  const imageFields = document.querySelector("#edit-image-fields");
  const addImageButton = document.querySelector("#edit-add-image");
  const cancelLink = document.querySelector("#edit-cancel");
  const submitButton = form.querySelector('button[type="submit"]');

  const id = new URLSearchParams(window.location.search).get("id");

  if (!id) {
    message.textContent = "No auction selected.";
    return;
  }

  if (!getSession()) {
    message.textContent = "You must be logged in to edit an auction.";
    loginLink.hidden = false;
    return;
  }

  const listingUrl =
    `${import.meta.env.BASE_URL}listing.html?id=` +
    encodeURIComponent(id);

  cancelLink.href = listingUrl;

  let imageNumber = 0;
  let saving = false;
  let ownerName = "";

  function showError(error) {
    message.className = "alert alert-danger";

    message.textContent =
      error instanceof TypeError
        ? "Could not connect. Check your connection and try again."
        : error.message;

    if (error.status === 401) {
      form.hidden = true;
      loginLink.hidden = false;
      initAuthNavigation();
    }

    message.focus();
  }

  function addImageField(media = {}, moveFocus = false) {
    imageNumber += 1;

    const group = document.createElement("div");
    group.className = "image-field border rounded p-3 mb-3";

    group.innerHTML = `
      <div class="mb-3">
        <label for="edit-image-url-${imageNumber}" class="form-label">
          Image URL
        </label>
        <input
          type="url"
          class="form-control"
          id="edit-image-url-${imageNumber}"
          name="imageUrl"
          pattern="https?://.*"
          title="Use a complete http:// or https:// image URL."
          required
        />
      </div>

      <div class="mb-3">
        <label for="edit-image-alt-${imageNumber}" class="form-label">
          Image description
        </label>
        <input
          type="text"
          class="form-control"
          id="edit-image-alt-${imageNumber}"
          name="imageAlt"
        />
      </div>

      <button type="button" class="btn btn-outline-secondary">
        Remove image
      </button>
    `;

    const urlInput = group.querySelector('[name="imageUrl"]');
    const altInput = group.querySelector('[name="imageAlt"]');

    urlInput.value = media.url || "";
    altInput.value = media.alt || "";

    group.querySelector("button").addEventListener("click", () => {
      group.remove();
      addImageButton.focus();
    });

    imageFields.append(group);

    if (moveFocus) {
      urlInput.focus();
    }
  }

  message.textContent = "Loading auction...";

  try {
    const listing = await getListing(id);
    const session = getSession();

    if (!session || session.name !== listing.seller?.name) {
      message.textContent = "You can only edit your own auctions.";
      return;
    }

    ownerName = listing.seller.name;

    titleInput.value = listing.title || "";
    descriptionInput.value = listing.description || "";

    (listing.media || []).forEach((media) => {
      addImageField(media);
    });

    form.hidden = false;
    message.textContent = "";
  } catch (error) {
    showError(error);
    return;
  }

  addImageButton.addEventListener("click", () => {
    addImageField({}, true);
  });

  titleInput.addEventListener("input", () => {
    titleInput.setCustomValidity("");
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (saving) {
      return;
    }

    const session = getSession();

    if (!session || session.name !== ownerName) {
      form.hidden = true;
      loginLink.hidden = false;
      message.textContent = "Please log in as the owner to continue.";
      return;
    }

    const title = titleInput.value.trim();

    if (!title) {
      titleInput.setCustomValidity("Please enter a title.");
      titleInput.reportValidity();
      return;
    }

    const media = [...imageFields.querySelectorAll(".image-field")].map(
      (group) => ({
        url: group.querySelector('[name="imageUrl"]').value.trim(),
        alt: group.querySelector('[name="imageAlt"]').value.trim(),
      }),
    );

    saving = true;
    submitButton.disabled = true;
    submitButton.textContent = "Saving...";
    form.setAttribute("aria-busy", "true");

    message.className = "";
    message.textContent = "Saving your changes...";

    try {
      await updateListing(id, {
        title,
        description: descriptionInput.value.trim(),
        media,
      });

      window.location.assign(listingUrl);
    } catch (error) {
      showError(error);
    } finally {
      saving = false;
      submitButton.disabled = false;
      submitButton.textContent = "Save changes";
      form.setAttribute("aria-busy", "false");
    }
  });
}