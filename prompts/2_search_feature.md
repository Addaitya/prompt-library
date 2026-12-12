# search features

Search must be real-time. Results update as the user types. Search the prompts already loaded in the popup. Do not read `chrome.storage` on each keystroke.

Wait 300 ms after the last `input` event, then run the search. Clearing the field restores the normal list immediately, with no wait. A trimmed empty query, including spaces only, is not a search.

## Search algorithm

Match each word as a case-insensitive substring. `sum` matches `Summarize`. A prompt with no match in the title or the body is left out.

Split the trimmed query on spaces. Every word must match somewhere in that prompt, in the title or the body. `abc` matches a field that contains `abc`. It does not match `ab bc`. One word in the title is enough to count the prompt as a title match.

Scan each field left to right. Record each hit as `{ start, end }` on the original title or body. `end` is the character just after the match. Skip a hit that overlaps one already kept.

Each search returns:
1. `id` (the prompt id, so a click on a search result can copy that prompt)
2. Offset
    1. title match
    2. prompt body match

Example prompts:

- `p_12` title `Summarize notes`, body `Please summarize the meeting and then summarize the risks in the rest of the writeup.`
- `p_40` title `Weekly status`, body `Please update the doc and then summarize the queue.`

`p_12` is a title match, so it is listed first even when `p_40` was accessed more recently.

Example search result for `summarize`:

```
{
  query: "summarize",
  hits: [
    {
      id: "p_12",
      titleMatches: [{ start: 0, end: 9 }],
      bodyMatches: [
        { start: 7, end: 16 },
        { start: 38, end: 47 }
      ]
    },
    {
      id: "p_40",
      titleMatches: [],
      bodyMatches: [{ start: 31, end: 40 }]
    }
  ]
}
```

`0`–`9` is `Summarize` in the title. `7`–`16` and `38`–`47` are the two `summarize` words in the `p_12` body. `31`–`40` is `summarize` in the `p_40` body.

## Ordering of search results

Keep ordering in one reusable comparison function so more rules can be added later. While a search is active, the sort button stays visible and does nothing. The sort menu closes if it was open.

- One card per prompt
- Any title match comes before a body-only match
- Match count does not change order
- If two prompts are in the same group, the newer `lastAccessedAt` comes first
- If `lastAccessedAt` is also equal, the newer `createdAt` comes first

## Search result UI

- Reuse the normal prompt card: title, edit, and delete.
- Highlight each title match in the title.
- When the body has a match, replace the first-10-words preview with a snippet. A snippet is the matched word plus 5 words before it and 5 words after it, stopping at the start or end of the body. Highlight only the matched characters.
- If two snippets overlap or sit on neighboring words, show them as one snippet. Separate the remaining snippets with ` … `. Use the same ellipsis before a snippet that does not start at the first word, and after a snippet that does not reach the last word.
- A search card with no body match keeps the normal first 10 words and does not highlight that preview.
- The normal list, shown when the query is empty, stays the first 10 words with no highlight.

For `summarize`, the `p_12` card shows:

**Summarize** notes

Please **summarize** the meeting and then **summarize** the risks in the rest …

The `p_40` card shows:

Weekly status

… update the doc and then **summarize** the queue.

A search for `notes` on `p_12` highlights `notes` in the title and keeps the usual preview, because `notes` is not in the body: `Please summarize the meeting and then summarize the risks in…`

- A non-empty query with no hits shows "No matching prompts." Keep "No prompts yet." for an empty library.
- Show a cross icon on the right of the search field when the field has any text. Clearing it restores the prompt list immediately.
- Clicking a search card copies the full prompt body and shows "copied". Edit and delete work as they do on a normal card. Copying updates `lastAccessedAt`.
