# search features

Search must be real-time. Results update as the user types. Search the prompts already loaded in the popup. Do not read `chrome.storage` on each keystroke.

Wait 300 ms after the last `input` event, then run the search. Clearing the field restores the normal list immediately, with no wait.

## Search algorithm

Match the trimmed query as a case-insensitive substring. `sum` matches `Summarize`. A prompt with no match in the title or the body is left out.

Split the query on spaces. Every word must match somewhere in that prompt, in the title or the body. One word in the title is enough to count the prompt as a title match.

Scan each field left to right. Record each hit as `{ start, end }` on the original title or body, and skip overlapping hits.

Each search returns:
1. promptId (so a click on a search result can copy that prompt)
2. Offset
    1. title match
    2. prompt body match

Example search result
```
{
  query: "summarize",
  hits: [
    {
      id: "p_12",
      titleMatches: [{ start: 0, end: 9 }],
      bodyMatches: [
        { start: 40, end: 49 },
        { start: 180, end: 189 },
        { start: 410, end: 419 }
      ]
    },
    {
      id: "p_40",
      titleMatches: [],
      bodyMatches: [{ start: 12, end: 21 }]
    }
  ]
}
```

## Ordering of search results

Keep ordering in one reusable comparison function so more rules can be added later. While a search is active, ignore the sort menu.

- One card per prompt
- Any title match comes before a body-only match
- Match count does not change order
- If two prompts are in the same group, the newer `lastAccessedAt` comes first
- If `lastAccessedAt` is also equal, the newer `createdAt` comes first

## Search result UI

- Reuse the normal prompt card: title, first 10 words, edit, and delete. Do not highlight matches. The offsets are returned and ignored by the UI for now.
- A trimmed empty query, including spaces only, shows the normal sorted list.
- When the query is non-empty, hide the normal prompt list and show search results.
- A non-empty query with no hits shows "No matching prompts." Keep "No prompts yet." for an empty library.
- Show a cross icon on the right of the search field. Clearing it restores the prompt list immediately.
- Clicking a search card copies the full prompt body and shows "copied". Edit and delete work as they do on a normal card. Copying updates `lastAccessedAt`.
