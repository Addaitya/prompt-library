const params = new URLSearchParams(location.search);
const promptId = params.get("id");
const form = document.getElementById("edit-form");
const titleInput = document.getElementById("title");
const bodyInput = document.getElementById("body");
const errorEl = document.getElementById("edit-error");
const missingEl = document.getElementById("missing");

titleInput.maxLength = PROMPT_LIBRARY_CONFIG.maxTitleChars;
bodyInput.maxLength = PROMPT_LIBRARY_CONFIG.maxBodyChars;

async function init() {
  const prompts = await getPrompts();
  const prompt = prompts.find((item) => item.promptId === promptId);
  if (!prompt) {
    form.hidden = true;
    missingEl.hidden = false;
    return;
  }

  titleInput.value = prompt.title;
  bodyInput.value = prompt.body;
  await touchLastAccessed(promptId);
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const result = await updatePrompt(promptId, titleInput.value, bodyInput.value);
  if (!result.ok) {
    errorEl.textContent = result.error;
    return;
  }
  window.close();
});

document.getElementById("cancel").addEventListener("click", () => {
  window.close();
});

init();
