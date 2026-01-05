const groupsContainer = document.getElementById("groups");
const emptyEl = document.getElementById("empty");
const errorEl = document.getElementById("error");

const FALLBACK_TITLE = "(untitled)";

async function loadTabGroups() {
  hideMessage(emptyEl);
  hideMessage(errorEl);
  groupsContainer.innerHTML = "";

  let groups = [];
  try {
    groups = await chrome.tabGroups.query({});
  } catch (error) {
    showError(`Could not load tab groups: ${error.message || error}`);
    return;
  }

  if (!groups.length) {
    showEmpty();
    return;
  }

  const sorted = groups
    .map((group) => ({
      id: group.id,
      title: (group.title || "").trim() || FALLBACK_TITLE,
      color: group.color,
    }))
    .sort((a, b) => a.title.toLowerCase().localeCompare(b.title.toLowerCase()));

  sorted.forEach(renderGroupItem);
}

function renderGroupItem(group) {
  const button = document.createElement("button");
  button.className = "button-like";
  button.style.setProperty("--group-color", colorToCss(group.color));
  button.setAttribute("data-group-id", group.id);
  button.addEventListener("click", () => activateGroup(group.id));

  const title = document.createElement("p");
  title.className = "group-title";
  title.textContent = group.title;

  button.appendChild(title);
  groupsContainer.appendChild(button);
}

function colorToCss(color) {
  const map = {
    grey: "#9e9e9e",
    blue: "#1a73e8",
    red: "#d93025",
    yellow: "#f9ab00",
    green: "#188038",
    pink: "#d01884",
    purple: "#9334e6",
    cyan: "#12b5cb",
    orange: "#f4511e",
  };
  return map[color] || "#999";
}

async function activateGroup(groupId) {
  try {
    const tabs = await chrome.tabs.query({ groupId });
    if (!tabs.length) {
      showError("That tab group has no tabs.");
      return;
    }

    const tab = tabs[0];
    await chrome.windows.update(tab.windowId, { focused: true });
    await chrome.tabs.update(tab.id, { active: true });
    window.close();
  } catch (error) {
    showError(`Could not activate tab group: ${error.message || error}`);
  }
}

function showEmpty() {
  emptyEl.classList.remove("hidden");
  emptyEl.classList.add("message");
}

function showError(message) {
  errorEl.textContent = message;
  errorEl.classList.remove("hidden");
  errorEl.classList.add("message");
}

function hideMessage(el) {
  el.classList.add("hidden");
}

document.addEventListener("DOMContentLoaded", loadTabGroups);
