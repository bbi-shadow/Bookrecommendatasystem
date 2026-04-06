// ════════════════════════════════════════════════════════════════
// 🚀 BookMind — Express Server
// ════════════════════════════════════════════════════════════════

const express = require("express");
const cors = require("cors");
const path = require("path");
const { recommend, BOOKS } = require("./recommender");

const app = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ──────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../public")));

// ── API: Lấy tất cả sách ───────────────────────────────────────
app.get("/api/books", (req, res) => {
  res.json({ books: BOOKS, total: BOOKS.length });
});

// ── API: Gợi ý sách ────────────────────────────────────────────
// POST /api/recommend
// Body: { genres, author, keywords, minRating, language, sortBy }
app.post("/api/recommend", (req, res) => {
  try {
    const {
      genres = [],
      author = "",
      keywords = [],
      minRating = 0,
      language = "",
      sortBy = "score",
    } = req.body;

    // Normalise keywords: split string or array
    const normKeywords =
      typeof keywords === "string"
        ? keywords.split(/[\s,]+/).map((k) => k.trim().toLowerCase()).filter(Boolean)
        : keywords.map((k) => k.trim().toLowerCase()).filter(Boolean);

    const prefs = { genres, author, keywords: normKeywords, minRating: Number(minRating), language };
    let { results, stats } = recommend(prefs);

    // Secondary sort
    if (sortBy === "rating") results.sort((a, b) => b.rating - a.rating);
    else if (sortBy === "year") results.sort((a, b) => b.year - a.year);
    // default: score (already sorted)

    res.json({ results, stats });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Lỗi server: " + err.message });
  }
});

// ── API: Thông tin một cuốn sách ────────────────────────────────
app.get("/api/books/:id", (req, res) => {
  const book = BOOKS.find((b) => b.id === parseInt(req.params.id));
  if (!book) return res.status(404).json({ error: "Không tìm thấy sách" });
  res.json(book);
});

// ── Catch-all: serve index.html ─────────────────────────────────
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "../public/index.html"));
});

// ── Start ───────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n📚 BookMind đang chạy tại: http://localhost:${PORT}`);
  console.log(`   API: http://localhost:${PORT}/api/books\n`);
});
