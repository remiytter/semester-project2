import { createListing } from "../api/listings.js";
import { getSession } from "../storage/session.js";
import { initAuthNavigation } from "../components/authNavigation.js";

export function initCreateListing() {
  const form = document.querySelector("#create-form");
  const message = document.querySelector("#create-message");
  const loginLink = document.querySelector("#create-login");
  const titleInput = document.querySelector("#create-title");
  const deadlineInput = document.querySelector("#create-deadline");
  const imageFields = document.querySelector("#image-fields");
  const addImageButton = document.querySelector("#add-image");
  const submitButton = form.querySelector('button[type="submit"]');

  if (!getSession()) {
    message.textContent = "You must be logged in to create an auction.";
    loginLink.hidden = false;
    return;
  }

  form.hidden = false;

  let submitting = false;
  let imageNumber = 0;

  function addImageField(moveFocus = true) {
    imageNumber += 1;

    const group = document.createElement("div");
    group.className = "image-field border rounded p-3 mb-3";

    group.innerHTML = `
      <div class="mb-3">
        <label for="image-url-${imageNumber}" class="form-label">
          Image URL
        </label>
        <input
          type="url"
          class="form-control"
          id="image-url-${imageNumber}"
          name="imageUrl"
          placeholder="https://example.com/image.jpg"
          pattern="https?://.*"
          title="Use a complete http:// or https:// image URL."
          required
        />
      </div>

      <div class="mb-3">
        <label for="image-alt-${imageNumber}" class="form-label">
          Image description
        </label>
        <input
          type="text"
          class="form-control"
          id="image-alt-${imageNumber}"
          name="imageAlt"
          placeholder="Describe what the image shows"
        />
      </div>

      <button type="button" class="btn btn-outline-secondary">
        Remove image
      </button>
    `;

    group.querySelector("button").addEventListener("click", () => {
      group.remove();
      addImageButton.focus();
    });

    imageFields.append(group);

    if (moveFocus) {
      group.querySelector("input").focus();
    }
  }

  addImageButton.addEventListener("click", () => {
    addImageField();
  });

  titleInput.addEventListener("input", () => {
    titleInput.setCustomValidity("");
  });

  deadlineInput.addEventListener("input", () => {
    deadlineInput.setCustomValidity("");
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (submitting) {
      return;
    }

    const title = titleInput.value.trim();
    const deadline = new Date(deadlineInput.value);

    if (!title) {
      titleInput.setCustomValidity("Please enter a title.");
      titleInput.reportValidity();
      return;
    }

    if (
      Number.isNaN(deadline.getTime()) ||
      deadline.getTime() <= Date.now()
    ) {
      deadlineInput.setCustomValidity(
        "Please choose a deadline in the future.",
      );
      deadlineInput.reportValidity();
      return;
    }

    const media = [...imageFields.querySelectorAll(".image-field")].map(
      (group) => ({
        url: group.querySelector('[name="imageUrl"]').value.trim(),
        alt: group.querySelector('[name="imageAlt"]').value.trim(),
      }),
    );

    const listing = {
      title,
      description: form.elements.description.value.trim(),
      endsAt: deadline.toISOString(),
      media,
    };

    submitting = true;
    submitButton.disabled = true;
    submitButton.textContent = "Creating auction...";
    form.setAttribute("aria-busy", "true");

    message.className = "";
    message.textContent = "Creating your auction...";

    try {
      const createdListing = await createListing(listing);

      window.location.assign(
        `${import.meta.env.BASE_URL}listing.html?id=${encodeURIComponent(
          createdListing.id,
        )}`,
      );
    } catch (error) {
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
    } finally {
      submitting = false;
      submitButton.disabled = false;
      submitButton.textContent = "Create auction";
      form.setAttribute("aria-busy", "false");
    }
  });
}