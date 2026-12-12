const PROMPT_LIBRARY_CONFIG = {
  maxPrompts: 500,
  maxBodyChars: 10240,
  maxBodyWords: 1024,
  maxTitleChars: 200,
  previewWordCount: 10,
  snippetContextWords: 5,
  searchDebounceMs: 300,
  defaultSortField: "lastAccessedAt",
  defaultSortDirection: "desc",
  storageKeys: {
    prompts: "prompts",
    sort: "sort",
  },
  editWindow: {
    width: 480,
    height: 640,
  },
  confirmWindow: {
    width: 360,
    height: 200,
  },
};
