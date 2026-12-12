const SORT_FIELDS = ["createdAt", "lastAccessedAt", "updatedAt"];

function countWords(text) {
  const trimmed = text.trim();
  if (!trimmed) {
    return 0;
  }
  return trimmed.split(/\s+/).length;
}

function validatePromptFields(title, body) {
  const config = PROMPT_LIBRARY_CONFIG;
  const trimmedTitle = title.trim();
  const trimmedBody = body.trim();

  if (!trimmedTitle) {
    return "Title is required.";
  }
  if (trimmedTitle.length > config.maxTitleChars) {
    return `Title must be ${config.maxTitleChars} characters or fewer.`;
  }
  if (!trimmedBody) {
    return "Prompt is required.";
  }
  if (trimmedBody.length > config.maxBodyChars) {
    return `Prompt must be ${config.maxBodyChars} characters or fewer.`;
  }
  if (countWords(trimmedBody) > config.maxBodyWords) {
    return `Prompt must be ${config.maxBodyWords} words or fewer.`;
  }
  return null;
}

function defaultSort() {
  return {
    field: PROMPT_LIBRARY_CONFIG.defaultSortField,
    direction: PROMPT_LIBRARY_CONFIG.defaultSortDirection,
  };
}

async function getPrompts() {
  const key = PROMPT_LIBRARY_CONFIG.storageKeys.prompts;
  const data = await chrome.storage.local.get(key);
  return Array.isArray(data[key]) ? data[key] : [];
}

async function setPrompts(prompts) {
  const key = PROMPT_LIBRARY_CONFIG.storageKeys.prompts;
  await chrome.storage.local.set({ [key]: prompts });
}

async function getSort() {
  const key = PROMPT_LIBRARY_CONFIG.storageKeys.sort;
  const data = await chrome.storage.local.get(key);
  const sort = data[key];
  if (
    !sort ||
    !SORT_FIELDS.includes(sort.field) ||
    (sort.direction !== "asc" && sort.direction !== "desc")
  ) {
    return defaultSort();
  }
  return { field: sort.field, direction: sort.direction };
}

async function setSort(sort) {
  const key = PROMPT_LIBRARY_CONFIG.storageKeys.sort;
  await chrome.storage.local.set({
    [key]: { field: sort.field, direction: sort.direction },
  });
}

function sortPrompts(prompts, sort) {
  const field = SORT_FIELDS.includes(sort.field) ? sort.field : defaultSort().field;
  const direction = sort.direction === "asc" ? 1 : -1;
  return [...prompts].sort((a, b) => {
    const diff = a[field] - b[field];
    if (diff !== 0) {
      return diff * direction;
    }
    return (a.createdAt - b.createdAt) * direction;
  });
}

async function createPrompt(title, body) {
  const prompts = await getPrompts();
  if (prompts.length >= PROMPT_LIBRARY_CONFIG.maxPrompts) {
    return {
      ok: false,
      error: `You have ${PROMPT_LIBRARY_CONFIG.maxPrompts} prompts. Delete one to add more.`,
    };
  }

  const error = validatePromptFields(title, body);
  if (error) {
    return { ok: false, error };
  }

  const now = Date.now();
  const prompt = {
    promptId: crypto.randomUUID(),
    title: title.trim(),
    body: body.trim(),
    createdAt: now,
    lastAccessedAt: now,
    updatedAt: now,
  };
  prompts.push(prompt);
  await setPrompts(prompts);
  return { ok: true, prompt };
}

async function updatePrompt(promptId, title, body) {
  const error = validatePromptFields(title, body);
  if (error) {
    return { ok: false, error };
  }

  const prompts = await getPrompts();
  const index = prompts.findIndex((prompt) => prompt.promptId === promptId);
  if (index === -1) {
    return { ok: false, error: "Prompt not found." };
  }

  prompts[index] = {
    ...prompts[index],
    title: title.trim(),
    body: body.trim(),
    updatedAt: Date.now(),
  };
  await setPrompts(prompts);
  return { ok: true, prompt: prompts[index] };
}

async function deletePrompt(promptId) {
  const prompts = await getPrompts();
  await setPrompts(prompts.filter((prompt) => prompt.promptId !== promptId));
}

async function touchLastAccessed(promptId) {
  const prompts = await getPrompts();
  const index = prompts.findIndex((prompt) => prompt.promptId === promptId);
  if (index === -1) {
    return { ok: false };
  }
  prompts[index] = {
    ...prompts[index],
    lastAccessedAt: Date.now(),
  };
  await setPrompts(prompts);
  return { ok: true, prompt: prompts[index] };
}
