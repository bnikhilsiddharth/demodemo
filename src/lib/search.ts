/**
 * Fuzzy search across the collection and the site's own pages.
 *
 * Subsequence matching rather than Levenshtein: with five garments and a dozen
 * pages the useful failure mode is "peacck" and "wide leg", not a
 * one-character typo score. A subsequence match handles dropped letters and
 * partial words, and scoring by how tightly the match clusters keeps
 * "Peacock Dream" ahead of a page that merely contains those letters scattered
 * across a paragraph.
 */

export interface SearchTarget {
  href: string;
  title: string;
  /** Shown under the title in the results list. */
  detail: string;
  /** Everything searchable, lowercased at build time by the caller. */
  haystack: string;
}

export interface SearchHit extends SearchTarget {
  score: number;
}

/**
 * Score one candidate. Returns null when the query is not a subsequence at all.
 *
 * Higher is better. A run of consecutive characters scores far above the same
 * characters spread out, a match at a word boundary scores above one mid-word,
 * and an exact substring short-circuits to the top.
 */
function scoreOne(haystack: string, query: string): number | null {
  if (!query) return 0;

  const direct = haystack.indexOf(query);
  if (direct !== -1) {
    // Exact substring. Earlier and at a word start is better.
    const boundary = direct === 0 || haystack[direct - 1] === " ";
    return 1000 - direct + (boundary ? 200 : 0);
  }

  let score = 0;
  let at = 0;
  let run = 0;

  for (const char of query) {
    const found = haystack.indexOf(char, at);
    if (found === -1) return null;

    if (found === at && at > 0) {
      run += 1;
      score += 12 + run * 6;
    } else {
      run = 0;
      score += 4;
      // Landing on a word start is worth something on its own.
      if (found === 0 || haystack[found - 1] === " ") score += 10;
    }
    at = found + 1;
  }

  // Shorter haystacks matching the same query are the better answer.
  return score - haystack.length * 0.05;
}

export function search(targets: SearchTarget[], raw: string, limit = 8): SearchHit[] {
  const query = raw.trim().toLowerCase();
  if (!query) return [];

  const hits: SearchHit[] = [];
  for (const target of targets) {
    const score = scoreOne(target.haystack, query);
    if (score !== null) hits.push({ ...target, score });
  }

  return hits.sort((a, b) => b.score - a.score).slice(0, limit);
}
