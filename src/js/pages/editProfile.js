import { getProfile, updateProfile } from "../api/profiles.js";
import { getSession } from "../storage/session.js";
import { initAuthNavigation } from "../components/authNavigation.js";

export async function initEditProfile() {
  const form = document.querySelector("#edit-profile-form");
  const message = document.querySelector("#edit-profile-message");
  const loginLink = document.querySelector("#edit-profile-login");
  const submitButton = form.querySelector('button[type="submit"]');

  const session = getSession();

  if (!session) {
    message.textContent = "You must be logged in to edit your profile.";
    loginLink.hidden = false;
    return;
  }

  let originalProfile;
  let saving = false;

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

  message.textContent = "Loading your profile...";

  try {
    originalProfile = await getProfile(session.name);

    form.elements.bio.value = originalProfile.bio || "";
    form.elements.avatarUrl.value = originalProfile.avatar?.url || "";
    form.elements.avatarAlt.value = originalProfile.avatar?.alt || "";
    form.elements.bannerUrl.value = originalProfile.banner?.url || "";
    form.elements.bannerAlt.value = originalProfile.banner?.alt || "";

    form.hidden = false;
    message.textContent = "";
  } catch (error) {
    showError(error);
    return;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (saving) {
      return;
    }

    const currentSession = getSession();

    if (!currentSession || currentSession.name !== session.name) {
      form.hidden = true;
      loginLink.hidden = false;
      message.textContent =
        "Your login has changed. Please log in and reopen this page.";
      return;
    }

    const updates = {
      bio: form.elements.bio.value.trim(),
    };

    const avatar = {
      url: form.elements.avatarUrl.value.trim(),
      alt: form.elements.avatarAlt.value.trim(),
    };

    const banner = {
      url: form.elements.bannerUrl.value.trim(),
      alt: form.elements.bannerAlt.value.trim(),
    };

    // Only send image data when a URL is provided and something changed.
    if (
      avatar.url &&
      (avatar.url !== originalProfile.avatar?.url ||
        avatar.alt !== (originalProfile.avatar?.alt || ""))
    ) {
      updates.avatar = avatar;
    }

    if (
      banner.url &&
      (banner.url !== originalProfile.banner?.url ||
        banner.alt !== (originalProfile.banner?.alt || ""))
    ) {
      updates.banner = banner;
    }

    saving = true;
    submitButton.disabled = true;
    submitButton.textContent = "Saving...";
    form.setAttribute("aria-busy", "true");

    message.className = "";
    message.textContent = "Saving your profile...";

    try {
      await updateProfile(session.name, updates);

      window.location.assign(
        `${import.meta.env.BASE_URL}profile.html`,
      );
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