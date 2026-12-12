function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function fieldHasWord(text, word) {
  return new RegExp(escapeRegExp(word), "i").test(text);
}

function findFieldMatches(text, words) {
  const recorded = [];
  for (const word of words) {
    const pattern = new RegExp(escapeRegExp(word), "gi");
    let match = pattern.exec(text);
    while (match) {
      const start = match.index;
      const end = start + match[0].length;
      const overlaps = recorded.some((hit) => start < hit.end && end > hit.start);
      if (!overlaps && end > start) {
        recorded.push({ start, end });
      }
      if (pattern.lastIndex === start) {
        pattern.lastIndex += 1;
      }
      match = pattern.exec(text);
    }
  }
  recorded.sort((a, b) => a.start - b.start || a.end - b.end);
  return recorded;
}

function compareSearchHits(a, b) {
  const aGroup = a.titleMatches.length > 0 ? 0 : 1;
  const bGroup = b.titleMatches.length > 0 ? 0 : 1;
  if (aGroup !== bGroup) {
    return aGroup - bGroup;
  }
  if (a.lastAccessedAt !== b.lastAccessedAt) {
    return b.lastAccessedAt - a.lastAccessedAt;
  }
  if (a.createdAt !== b.createdAt) {
    return b.createdAt - a.createdAt;
  }
  return 0;
}

function searchWords(query) {
  return query.trim().split(/ +/).filter(Boolean);
}

function searchPrompts(prompts, query) {
  const trimmed = query.trim();
  const words = searchWords(trimmed);
  const rows = [];

  for (const prompt of prompts) {
    const everyWordMatches = words.every(
      (word) => fieldHasWord(prompt.title, word) || fieldHasWord(prompt.body, word),
    );
    if (!everyWordMatches) {
      continue;
    }
    rows.push({
      id: prompt.promptId,
      titleMatches: findFieldMatches(prompt.title, words),
      bodyMatches: findFieldMatches(prompt.body, words),
      lastAccessedAt: prompt.lastAccessedAt,
      createdAt: prompt.createdAt,
    });
  }

  rows.sort(compareSearchHits);
  return {
    query: trimmed,
    hits: rows.map(({ id, titleMatches, bodyMatches }) => ({
      id,
      titleMatches,
      bodyMatches,
    })),
  };
}

function wordSpans(text) {
  return [...text.matchAll(/\S+/g)].map((match) => ({
    start: match.index,
    end: match.index + match[0].length,
  }));
}

function snippetParts(text, matches, padding) {
  const words = wordSpans(text);
  if (words.length === 0 || matches.length === 0) {
    return [];
  }

  const windows = [];
  for (const hit of matches) {
    const index = words.findIndex((word) => hit.start < word.end && hit.end > word.start);
    if (index === -1) {
      continue;
    }
    windows.push({
      from: Math.max(0, index - padding),
      to: Math.min(words.length - 1, index + padding),
    });
  }
  windows.sort((a, b) => a.from - b.from || a.to - b.to);

  const merged = [];
  for (const window of windows) {
    const previous = merged[merged.length - 1];
    if (previous && window.from <= previous.to + 1) {
      previous.to = Math.max(previous.to, window.to);
    } else {
      merged.push({ from: window.from, to: window.to });
    }
  }

  const parts = [];
  merged.forEach((window, index) => {
    if (index > 0) {
      parts.push({ kind: "ellipsis", text: " … " });
    } else if (window.from > 0) {
      parts.push({ kind: "ellipsis", text: "… " });
    }

    const start = words[window.from].start;
    const end = words[window.to].end;
    parts.push({
      kind: "text",
      text: text.slice(start, end),
      matches: matches
        .filter((hit) => hit.start >= start && hit.end <= end)
        .map((hit) => ({ start: hit.start - start, end: hit.end - start })),
    });

    if (index === merged.length - 1 && window.to < words.length - 1) {
      parts.push({ kind: "ellipsis", text: " …" });
    }
  });
  return parts;
}
