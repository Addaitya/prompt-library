const addButton = document.getElementById("add-button");
const addForm = document.getElementById("add-form");
const addTitle = document.getElementById("add-title");
const addBody = document.getElementById("add-body");
const addError = document.getElementById("add-error");
const closeAdd = document.getElementById("close-add");
const sortButton = document.getElementById("sort-button");
const sortMenu = document.getElementById("sort-menu");
const sortDirection = document.getElementById("sort-direction");
const sortDirectionIcon = document.getElementById("sort-direction-icon");
const promptList = document.getElementById("prompt-list");
const emptyState = document.getElementById("empty-state");
const copyNotice = document.getElementById("copy-notice");
const searchInput = document.getElementById("search");
const clearSearch = document.getElementById("clear-search");
let copyNoticeTimer = null;
let searchTimer = null;
let loadedPrompts = [];

let currentSort = {
  field: PROMPT_LIBRARY_CONFIG.defaultSortField,
  direction: PROMPT_LIBRARY_CONFIG.defaultSortDirection,
};

addTitle.maxLength = PROMPT_LIBRARY_CONFIG.maxTitleChars;
addBody.maxLength = PROMPT_LIBRARY_CONFIG.maxBodyChars;

function previewText(body) {
  const words = body.trim().split(/\s+/).filter(Boolean);
  const count = PROMPT_LIBRARY_CONFIG.previewWordCount;
  if (words.length <= count) {
    return words.join(" ");
  }
  return `${words.slice(0, count).join(" ")}…`;
}

function renderSort(sort) {
  currentSort = sort;
  const descending = sort.direction === "desc";
  sortDirectionIcon.src = descending ? "icons/arrow-down.svg" : "icons/arrow-up.svg";
  sortDirection.setAttribute("aria-label", descending ? "Sort descending" : "Sort ascending");
  for (const option of sortMenu.querySelectorAll("[data-field]")) {
    option.setAttribute("aria-pressed", option.dataset.field === sort.field ? "true" : "false");
  }
}

function appendHighlighted(parent, text, matches) {
  const sorted = [...matches].sort((a, b) => a.start - b.start || a.end - b.end);
  let cursor = 0;
  for (const hit of sorted) {
    const start = Math.max(hit.start, cursor);
    if (start > cursor) {
      parent.append(document.createTextNode(text.slice(cursor, start)));
    }
    if (hit.end > start) {
      const mark = document.createElement("mark");
      mark.textContent = text.slice(start, hit.end);
      parent.append(mark);
      cursor = hit.end;
    }
  }
  if (cursor < text.length) {
    parent.append(document.createTextNode(text.slice(cursor)));
  }
}

function renderList(prompts, highlight) {
  promptList.replaceChildren();
  emptyState.hidden = prompts.length > 0;

  for (const prompt of prompts) {
    const item = document.createElement("li");
    item.className = "prompt-card";
    item.dataset.id = prompt.promptId;
    item.promptBody = prompt.body;

    const titleRow = document.createElement("div");
    titleRow.className = "card-title-row";

    const title = document.createElement("h2");
    title.className = "card-title";
    if (highlight) {
      appendHighlighted(title, prompt.title, prompt.titleMatches);
    } else {
      title.textContent = prompt.title;
    }

    const actions = document.createElement("div");
    actions.className = "card-actions";

    const editButton = document.createElement("button");
    editButton.className = "icon-button";
    editButton.type = "button";
    editButton.setAttribute("aria-label", `Edit ${prompt.title}`);
    editButton.dataset.action = "edit";
    editButton.dataset.id = prompt.promptId;
    const editIcon = document.createElement("img");
    editIcon.src = "icons/pencil.svg";
    editIcon.alt = "";
    editButton.append(editIcon);

    const deleteButton = document.createElement("button");
    deleteButton.className = "icon-button";
    deleteButton.type = "button";
    deleteButton.setAttribute("aria-label", `Delete ${prompt.title}`);
    deleteButton.dataset.action = "delete";
    deleteButton.dataset.id = prompt.promptId;
    const deleteIcon = document.createElement("img");
    deleteIcon.src = "icons/trash.svg";
    deleteIcon.alt = "";
    deleteButton.append(deleteIcon);

    actions.append(editButton, deleteButton);
    titleRow.append(title, actions);

    const preview = document.createElement("p");
    preview.className = "card-preview";
    const parts = highlight
      ? snippetParts(prompt.body, prompt.bodyMatches, PROMPT_LIBRARY_CONFIG.snippetContextWords)
      : [];
    if (parts.length > 0) {
      for (const part of parts) {
        if (part.kind === "ellipsis") {
          preview.append(document.createTextNode(part.text));
        } else {
          appendHighlighted(preview, part.text, part.matches);
        }
      }
    } else {
      preview.textContent = previewText(prompt.body);
    }

    item.append(titleRow, preview);
    promptList.append(item);
  }
}

function closeSortMenu() {
  sortMenu.hidden = true;
  sortButton.setAttribute("aria-expanded", "false");
}

function setSortEnabled(enabled) {
  sortButton.disabled = !enabled;
  if (!enabled) {
    closeSortMenu();
  }
}

function renderCurrent() {
  const query = searchInput.value.trim();
  clearSearch.hidden = searchInput.value.length === 0;
  setSortEnabled(query.length === 0);

  if (!query) {
    emptyState.textContent = "No prompts yet.";
    renderList(sortPrompts(loadedPrompts, currentSort), false);
    return;
  }

  if (loadedPrompts.length === 0) {
    emptyState.textContent = "No prompts yet.";
    emptyState.hidden = false;
    promptList.replaceChildren();
    return;
  }

  const result = searchPrompts(loadedPrompts, searchInput.value);
  if (result.hits.length === 0) {
    emptyState.textContent = "No matching prompts.";
    emptyState.hidden = false;
    promptList.replaceChildren();
    return;
  }

  const byId = new Map(loadedPrompts.map((prompt) => [prompt.promptId, prompt]));
  const ordered = result.hits.map((hit) => ({
    ...byId.get(hit.id),
    titleMatches: hit.titleMatches,
    bodyMatches: hit.bodyMatches,
  }));
  renderList(ordered, true);
}

async function refresh() {
  const [prompts, sort] = await Promise.all([getPrompts(), getSort()]);
  loadedPrompts = prompts;
  renderSort(sort);
  renderCurrent();
}

function openAddForm() {
  addForm.hidden = false;
  addError.textContent = "";
  addTitle.focus();
}

function closeAddForm() {
  addForm.hidden = true;
  addForm.reset();
  addError.textContent = "";
}

addButton.addEventListener("click", () => {
  openAddForm();
});

closeAdd.addEventListener("click", () => {
  closeAddForm();
});

addForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const result = await createPrompt(addTitle.value, addBody.value);
  if (!result.ok) {
    addError.textContent = result.error;
    return;
  }
  closeAddForm();
});

sortButton.addEventListener("click", () => {
  if (sortButton.disabled) {
    return;
  }
  sortMenu.hidden = !sortMenu.hidden;
  sortButton.setAttribute("aria-expanded", sortMenu.hidden ? "false" : "true");
});

searchInput.addEventListener("input", () => {
  clearTimeout(searchTimer);
  if (!searchInput.value.trim()) {
    renderCurrent();
    return;
  }
  clearSearch.hidden = searchInput.value.length === 0;
  setSortEnabled(false);
  searchTimer = setTimeout(renderCurrent, PROMPT_LIBRARY_CONFIG.searchDebounceMs);
});

clearSearch.addEventListener("click", () => {
  searchInput.value = "";
  clearTimeout(searchTimer);
  renderCurrent();
  searchInput.focus();
});

sortDirection.addEventListener("click", async () => {
  const direction = currentSort.direction === "desc" ? "asc" : "desc";
  await setSort({ field: currentSort.field, direction });
  closeSortMenu();
});

sortMenu.addEventListener("click", async (event) => {
  const option = event.target.closest("[data-field]");
  if (!option) {
    return;
  }
  await setSort({ field: option.dataset.field, direction: currentSort.direction });
  closeSortMenu();
});

document.addEventListener("click", (event) => {
  if (sortMenu.hidden) {
    return;
  }
  if (sortMenu.contains(event.target) || sortButton.contains(event.target)) {
    return;
  }
  sortMenu.hidden = true;
  sortButton.setAttribute("aria-expanded", "false");
});

function showCopied() {
  copyNotice.hidden = false;
  clearTimeout(copyNoticeTimer);
  copyNoticeTimer = setTimeout(() => {
    copyNotice.hidden = true;
  }, 1500);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.append(area);
    area.select();
    const copied = document.execCommand("copy");
    area.remove();
    return copied;
  }
}

promptList.addEventListener("click", async (event) => {
  const card = event.target.closest(".prompt-card");
  if (!card) {
    return;
  }

  const button = event.target.closest("button");
  if (!button) {
    const copied = await copyText(card.promptBody);
    if (copied) {
      showCopied();
      await touchLastAccessed(card.dataset.id);
    }
    return;
  }

  if (button.dataset.action === "edit") {
    const config = PROMPT_LIBRARY_CONFIG.editWindow;
    chrome.windows.create({
      url: chrome.runtime.getURL(`edit.html?id=${encodeURIComponent(button.dataset.id)}`),
      type: "popup",
      width: config.width,
      height: config.height,
    });
    return;
  }

  if (button.dataset.action === "delete") {
    openDeleteConfirm(button.dataset.id);
  }
});

function openDeleteConfirm(promptId) {
  const { width, height } = PROMPT_LIBRARY_CONFIG.confirmWindow;
  const url = chrome.runtime.getURL(`confirm.html?id=${encodeURIComponent(promptId)}`);
  const options = {
    url,
    type: "popup",
    width,
    height,
    focused: true,
  };

  chrome.windows.getLastFocused({ windowTypes: ["normal"] }, (browser) => {
    const canCenter =
      !chrome.runtime.lastError &&
      browser &&
      Number.isFinite(browser.left) &&
      Number.isFinite(browser.top) &&
      Number.isFinite(browser.width) &&
      Number.isFinite(browser.height);
    if (canCenter) {
      options.left = Math.round(browser.left + (browser.width - width) / 2);
      options.top = Math.round(browser.top + (browser.height - height) / 2);
    }
    chrome.windows.create(options);
  });
}

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "local") {
    return;
  }
  const keys = PROMPT_LIBRARY_CONFIG.storageKeys;
  if (changes[keys.prompts] || changes[keys.sort]) {
    refresh();
  }
});

refresh();
