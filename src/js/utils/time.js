const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "long",
});

const relativeFormatter = new Intl.RelativeTimeFormat("en", {
  numeric: "always",
});

function formatRemaining(milliseconds) {
  if (milliseconds <= 0) return "Auction ended";

  const totalSeconds = Math.ceil(milliseconds / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (days > 0) return `${days}d ${hours}h ${minutes}m left`;
  if (hours > 0) return `${hours}h ${minutes}m left`;
  if (minutes > 0) return `${minutes}m ${seconds}s left`;

  return `${seconds}s left`;
}

function formatElapsed(milliseconds) {
  const seconds = Math.max(0, Math.floor(milliseconds / 1000));

  if (seconds < 60) return "Just now";

  if (seconds < 3600) {
    return relativeFormatter.format(
      -Math.floor(seconds / 60),
      "minute",
    );
  }

  if (seconds < 86400) {
    return relativeFormatter.format(
      -Math.floor(seconds / 3600),
      "hour",
    );
  }

  return relativeFormatter.format(
    -Math.floor(seconds / 86400),
    "day",
  );
}

function updateTime(element, now) {
  const timestamp = Number(element.dataset.timestamp);
  const isCountdown = element.dataset.auctionTime === "countdown";

  const text = isCountdown
    ? formatRemaining(timestamp - now)
    : formatElapsed(now - timestamp);

  if (element.textContent !== text) {
    element.textContent = text;
    element.setAttribute("aria-label", `${text}. ${element.title}`);
  }

  if (isCountdown) {
    element.classList.toggle("is-ended", timestamp <= now);
  }
}

function createTime(container, value, mode) {
  const date = new Date(value);
  const timestamp = date.getTime();

  if (!value || !Number.isFinite(timestamp)) {
    container.textContent =
      mode === "countdown"
        ? "Deadline unavailable"
        : "Date unavailable";
    return;
  }

  const time = document.createElement("time");
  const label = mode === "countdown" ? "Auction deadline" : "Bid placed";

  time.dateTime = date.toISOString();
  time.title = `${label}: ${dateFormatter.format(date)}`;
  time.dataset.auctionTime = mode;
  time.dataset.timestamp = String(timestamp);

  if (mode === "countdown") {
    time.className = "auction-countdown";
  }

  updateTime(time, Date.now());
  container.replaceChildren(time);
}

export function setCountdown(container, value) {
  createTime(container, value, "countdown");
}

export function setRelativeTime(container, value) {
  createTime(container, value, "relative");
}

function updateAllTimes() {
  if (document.hidden) return;

  const now = Date.now();

  document.querySelectorAll("time[data-auction-time]").forEach((time) => {
    updateTime(time, now);
  });
}

// One shared timer for all cards and the listing page.
window.setInterval(updateAllTimes, 1000);

document.addEventListener("visibilitychange", updateAllTimes);
window.addEventListener("pageshow", updateAllTimes);