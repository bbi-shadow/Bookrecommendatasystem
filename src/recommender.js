// ════════════════════════════════════════════════════════════════
// 🧠 KNOWLEDGE-BASED RECOMMENDATION ENGINE
// ════════════════════════════════════════════════════════════════
// Thuật toán: Rule-based scoring với domain knowledge
//
// Score = genre_score + cross_theme_score + author_score
//       + keyword_score + rating_bonus + language_score
//
// Tối đa ~100 điểm
// ════════════════════════════════════════════════════════════════

const { BOOKS, GENRE_KNOWLEDGE, AUTHOR_GENRE_MAP } = require("../data/knowledge");

/**
 * Score a single book against user preferences.
 * @param {Object} book
 * @param {Object} prefs - { genres, author, keywords, minRating, language }
 * @returns {{ score: number, reasons: string[] }}
 */
function scoreBook(book, prefs) {
  let score = 0;
  const reasons = [];

  const { genres = [], author = "", keywords = [], minRating = 0, language = "" } = prefs;

  // ── RULE 1: GENRE EXACT MATCH (+35) ──────────────────────────
  if (genres.length > 0) {
    if (genres.includes(book.genreKey)) {
      score += 35;
      reasons.push(`✅ Đúng thể loại <b>${book.genre}</b> bạn yêu thích`);
    } else {
      // ── RULE 1b: CROSS-THEME INFERENCE ─────────────────────
      // Nếu user thích "sci-fi" → sách có theme "politics/dystopia" cũng liên quan
      const prefThemes = new Set(genres.flatMap((g) => GENRE_KNOWLEDGE[g] ?? []));
      const bookThemes = new Set(book.themes ?? []);
      const overlap = [...bookThemes].filter((t) => prefThemes.has(t));
      if (overlap.length > 0) {
        const pts = Math.min(overlap.length * 7, 15);
        score += pts;
        reasons.push(`🔗 Chủ đề liên quan: <b>${overlap.slice(0, 2).join(", ")}</b>`);
      }
    }
  }

  // ── RULE 2: AUTHOR MATCH (+25) ───────────────────────────────
  if (author.trim()) {
    const bookAuthorLower = book.author.toLowerCase();
    const prefAuthors = author
      .toLowerCase()
      .split(/[,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const exactMatch = prefAuthors.some(
      (pa) => bookAuthorLower.includes(pa) || bookAuthorLower.split(" ").at(-1) === pa.split(" ").at(-1)
    );

    if (exactMatch) {
      score += 25;
      reasons.push(`👤 Tác giả <b>${book.author}</b> bạn yêu thích`);
    } else {
      // ── RULE 2b: AUTHOR → GENRE INFERENCE ─────────────────
      // Biết user thích tác giả X → suy ra thể loại → gợi ý sách cùng thể loại
      const relatedGenres = new Set(
        prefAuthors.flatMap((pa) => AUTHOR_GENRE_MAP[pa] ?? [])
      );
      if (relatedGenres.has(book.genreKey)) {
        score += 10;
        reasons.push(`📚 Cùng thể loại với tác giả bạn yêu thích`);
      }
    }
  }

  // ── RULE 3: KEYWORD MATCHING (+8 per hit, max 24) ────────────
  if (keywords.length > 0) {
    const allText = [
      ...( book.keywords ?? []),
      ...( book.themes ?? []),
      book.description.toLowerCase(),
      book.genre.toLowerCase(),
    ].join(" ");

    const hits = keywords.filter((kw) => allText.includes(kw.toLowerCase()));
    if (hits.length > 0) {
      const pts = Math.min(hits.length * 8, 24);
      score += pts;
      reasons.push(`🔑 Từ khóa khớp: <b>${hits.slice(0, 3).join(", ")}</b>`);
    }
  }

  // ── RULE 4: RATING FILTER + BONUS ────────────────────────────
  if (minRating > 0) {
    if (book.rating < minRating) {
      return { score: -1, reasons: [] }; // Filtered out
    }
    const bonus = (book.rating - minRating) * 5;
    score += bonus;
    if (bonus > 2) {
      reasons.push(`⭐ Đánh giá cao <b>${book.rating}/5</b>`);
    }
  }

  // ── RULE 5: LANGUAGE PREFERENCE (+10) ────────────────────────
  if (language && book.language === language) {
    score += 10;
    reasons.push(`🌐 Ngôn ngữ <b>${book.language}</b> phù hợp`);
  }

  return { score: Math.min(Math.round(score * 10) / 10, 100), reasons };
}

/**
 * Run recommendation for all books given preferences.
 * @param {Object} prefs
 * @returns {{ results: Array, total: number, stats: Object }}
 */
function recommend(prefs) {
  const hasPrefs =
    (prefs.genres?.length > 0) ||
    prefs.author?.trim() ||
    (prefs.keywords?.length > 0) ||
    prefs.minRating > 0 ||
    prefs.language;

  let results = BOOKS.map((book) => {
    const { score, reasons } = scoreBook(book, prefs);
    return { ...book, score, reasons };
  }).filter((b) => b.score >= 0);

  // If user set preferences, only show matched books
  if (hasPrefs) {
    results = results.filter((b) => b.score > 0);
  } else {
    // Default: sort by rating
    results = results.map((b) => ({ ...b, score: Math.round(b.rating * 10) }));
  }

  results.sort((a, b) => b.score - a.score);

  const stats = {
    total: results.length,
    avgScore: results.length
      ? Math.round(results.reduce((s, b) => s + b.score, 0) / results.length)
      : 0,
    topGenre: results[0]?.genre ?? "—",
    hasPrefs,
  };

  return { results, stats };
}

module.exports = { recommend, scoreBook, BOOKS };
