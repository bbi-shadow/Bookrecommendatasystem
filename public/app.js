// ════════════════════════════════════════════════════════════════
// BookMind — Frontend App (calls Node.js API)
// ════════════════════════════════════════════════════════════════

const API = "";  // same origin

// ── State ───────────────────────────────────────────────────────
const state = {
  selectedGenres: new Set(),
  minRating: 0,
};

// ── Genre definitions ────────────────────────────────────────────
const GENRES = [
  { key: "fiction",     label: "📖 Văn học" },
  { key: "history",     label: "📜 Lịch sử" },
  { key: "sci-fi",      label: "🚀 Viễn tưởng" },
  { key: "philosophy",  label: "🧭 Triết học" },
  { key: "self-help",   label: "💪 Kỹ năng" },
  { key: "biography",   label: "🧑 Tiểu sử" },
  { key: "non-fiction", label: "🔬 Khoa học" },
  { key: "mystery",     label: "🔍 Bí ẩn" },
];

// ════════════════════════════════════════════════════════════════
// 🎨 UI INIT
// ════════════════════════════════════════════════════════════════

function initGenreChips() {
  const grid = document.getElementById("genreGrid");
  GENRES.forEach(({ key, label }) => {
    const chip = document.createElement("div");
    chip.className = "genre-chip";
    chip.textContent = label;
    chip.dataset.key = key;
    chip.addEventListener("click", () => {
      if (state.selectedGenres.has(key)) {
        state.selectedGenres.delete(key);
        chip.classList.remove("active");
      } else {
        state.selectedGenres.add(key);
        chip.classList.add("active");
      }
    });
    grid.appendChild(chip);
  });
}

function initStars() {
  const hints = ["", "Từ 1 sao", "Từ 2 sao", "Từ 3 sao", "Từ 4 sao", "Từ 5 sao"];
  document.querySelectorAll(".star-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = parseInt(btn.dataset.val);
      state.minRating = state.minRating === val ? 0 : val;
      renderStars();
      document.getElementById("starHint").textContent =
        state.minRating ? hints[state.minRating] : "Chưa chọn";
    });
  });
}

function renderStars() {
  document.querySelectorAll(".star-btn").forEach((btn) => {
    btn.classList.toggle("lit", parseInt(btn.dataset.val) <= state.minRating);
  });
}

// ════════════════════════════════════════════════════════════════
// 🚀 RECOMMENDATION — calls /api/recommend
// ════════════════════════════════════════════════════════════════

async function runRecommendation() {
  const btn = document.getElementById("btnRecommend");
  btn.classList.add("loading");
  btn.innerHTML = `<span class="btn-icon">⏳</span> Đang xử lý...`;

  showLoading(true);

  try {
    const payload = {
      genres:    [...state.selectedGenres],
      author:    document.getElementById("authorInput").value.trim(),
      keywords:  document.getElementById("keywordInput").value.trim(),
      minRating: state.minRating,
      language:  document.getElementById("langSelect").value,
      sortBy:    document.getElementById("sortSelect").value,
    };

    const res = await fetch(`${API}/api/recommend`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    renderBooks(data.results, data.stats, true);
    renderStats(data.stats);
  } catch (err) {
    showToast("Lỗi kết nối server: " + err.message);
  } finally {
    btn.classList.remove("loading");
    btn.innerHTML = `<span class="btn-icon">✨</span> Gợi Ý Ngay`;
    showLoading(false);
  }
}

// ── Load all books on start ──────────────────────────────────────
async function loadAllBooks() {
  showLoading(true);
  try {
    const res = await fetch(`${API}/api/books`);
    const data = await res.json();
    // Show all books sorted by rating (no score bars)
    const books = data.books.map((b) => ({ ...b, score: Math.round(b.rating * 10), reasons: [] }));
    books.sort((a, b) => b.rating - a.rating);
    renderBooks(books, null, false);
  } catch (err) {
    showToast("Không thể kết nối server. Hãy chạy: npm start");
  } finally {
    showLoading(false);
  }
}

// ════════════════════════════════════════════════════════════════
// 🖼️ RENDER
// ════════════════════════════════════════════════════════════════

function renderBooks(books, stats, showReasons) {
  const grid = document.getElementById("booksGrid");
  const title = document.getElementById("sectionTitle");
  const badge = document.getElementById("countBadge");

  title.textContent = showReasons && stats?.hasPrefs ? "Sách Được Gợi Ý Cho Bạn" : "Tất Cả Sách";
  badge.textContent = `${books.length} cuốn`;

  if (books.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📭</div>
        <h3>Không tìm thấy sách phù hợp</h3>
        <p>Thử điều chỉnh sở thích hoặc giảm đánh giá tối thiểu.</p>
      </div>`;
    return;
  }

  grid.innerHTML = books
    .map(
      (book, i) => `
    <article class="book-card" style="animation-delay:${Math.min(i * 0.045, 0.4)}s">
      <div class="card-spine ${book.genreKey}"></div>
      <div class="card-body">
        <div class="card-genre">${book.genre} · ${book.year}</div>
        <div class="card-title">${book.title}</div>
        <div class="card-author">${book.author}</div>
        <div class="card-desc">${book.description}</div>
        <div class="card-tags">
          ${book.tags.map((t) => `<span class="tag">${t}</span>`).join("")}
        </div>
        <div class="card-footer">
          <div class="card-stars">
            ${"★".repeat(Math.round(book.rating))}${"☆".repeat(5 - Math.round(book.rating))}
            <span>${book.rating}</span>
          </div>
          <div>${book.language} · ${book.pages}tr</div>
        </div>

        ${
          showReasons && stats?.hasPrefs && book.score > 0
            ? `
        <div class="score-bar-wrap">
          <div class="score-bar-label">
            <span>Độ phù hợp</span>
            <strong>${Math.round(book.score)}%</strong>
          </div>
          <div class="score-bar">
            <div class="score-fill" style="width:${book.score}%"></div>
          </div>
        </div>
        ${
          book.reasons?.length
            ? `<div class="reason-box">${book.reasons.map((r) => `<div>${r}</div>`).join("")}</div>`
            : ""
        }`
            : ""
        }
      </div>
    </article>`
    )
    .join("");
}

function renderStats(stats) {
  const row = document.getElementById("statsRow");
  if (!stats?.hasPrefs) { row.style.display = "none"; return; }

  row.style.display = "flex";
  row.innerHTML = `
    <div class="stat-pill">
      <strong>${stats.total}</strong>
      <span>Sách phù hợp</span>
    </div>
    <div class="stat-divider"></div>
    <div class="stat-pill">
      <strong>${stats.avgScore}%</strong>
      <span>Điểm TB</span>
    </div>
    <div class="stat-divider"></div>
    <div class="stat-pill">
      <strong>${stats.topGenre}</strong>
      <span>Thể loại hàng đầu</span>
    </div>`;
}

// ════════════════════════════════════════════════════════════════
// 🛠️ HELPERS
// ════════════════════════════════════════════════════════════════

function resetAll() {
  state.selectedGenres.clear();
  state.minRating = 0;
  document.querySelectorAll(".genre-chip").forEach((c) => c.classList.remove("active"));
  renderStars();
  document.getElementById("starHint").textContent = "Chưa chọn";
  document.getElementById("authorInput").value = "";
  document.getElementById("keywordInput").value = "";
  document.getElementById("langSelect").value = "";
  document.getElementById("sortSelect").value = "score";
  document.getElementById("statsRow").style.display = "none";
  loadAllBooks();
}

function showLoading(on) {
  document.getElementById("loadingState").style.display = on ? "block" : "none";
  document.getElementById("booksGrid").style.display = on ? "none" : "grid";
}

function showToast(msg) {
  const t = document.createElement("div");
  t.className = "toast";
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 4000);
}

// ── Enter key shortcut ───────────────────────────────────────────
function bindEnter(id) {
  document.getElementById(id)?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") runRecommendation();
  });
}

// ════════════════════════════════════════════════════════════════
// 🎬 BOOT
// ════════════════════════════════════════════════════════════════
document.addEventListener("DOMContentLoaded", () => {
  initGenreChips();
  initStars();
  bindEnter("authorInput");
  bindEnter("keywordInput");
  loadAllBooks();
});
