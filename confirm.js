const params = new URLSearchParams(location.search);
const promptId = params.get("id");
const message = document.getElementById("message");
const cancelButton = document.getElementById("cancel");
const deleteButton = document.getElementById("delete");

function closeWindow() {
  window.close();
}

async function init() {
  const prompts = await getPrompts();
  const prompt = prompts.find((item) => item.promptId === promptId);
  if (!prompt) {
    message.textContent = "This prompt no longer exists.";
    deleteButton.hidden = true;
    cancelButton.textContent = "Close";
    cancelButton.focus();
    return;
  }

  message.textContent = `Delete "${prompt.title}"?`;
  cancelButton.focus();
}

cancelButton.addEventListener("click", () => {
  closeWindow();
});

deleteButton.addEventListener("click", async () => {
  deleteButton.disabled = true;
  cancelButton.disabled = true;
  await deletePrompt(promptId);
  closeWindow();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeWindow();
  }
});

init();
