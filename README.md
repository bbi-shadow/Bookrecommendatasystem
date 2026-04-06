# 📚 BookMind — Knowledge-Based Book Recommendation

> Hệ thống gợi ý sách thông minh sử dụng thuật toán Knowledge-Based với Node.js + Express

---

## 🚀 Cài Đặt & Chạy

### Yêu cầu
- Node.js >= 16

### Bước 1 — Cài dependencies
```bash
npm install
```

### Bước 2 — Chạy server
```bash
npm start
```

### Bước 3 — Mở trình duyệt
```
http://localhost:3000
```

> **Dev mode** (auto-reload): `npm run dev`

---

## 📁 Cấu Trúc Project

```
bookmind/
├── src/
│   ├── server.js          # Express server + API routes
│   └── recommender.js     # Knowledge-Based engine
├── data/
│   └── knowledge.js       # Book database + domain rules
├── public/
│   ├── index.html         # Frontend SPA
│   ├── style.css          # Stylesheet
│   └── app.js             # Frontend JS (calls API)
├── package.json
└── README.md
```

---

## 🌐 API Endpoints

| Method | Path | Mô tả |
|--------|------|-------|
| GET | `/api/books` | Lấy toàn bộ danh sách sách |
| GET | `/api/books/:id` | Lấy chi tiết một cuốn sách |
| POST | `/api/recommend` | Gợi ý sách theo sở thích |

### POST `/api/recommend` — Request body

```json
{
  "genres":    ["fiction", "sci-fi"],
  "author":    "Nguyễn Nhật Ánh",
  "keywords":  ["tình yêu", "tuổi thơ"],
  "minRating": 4.5,
  "language":  "Tiếng Việt",
  "sortBy":    "score"
}
```

### Response

```json
{
  "results": [
    {
      "id": 1,
      "title": "Tôi Thấy Hoa Vàng Trên Cỏ Xanh",
      "score": 82,
      "reasons": [
        "✅ Đúng thể loại Văn học bạn yêu thích",
        "👤 Tác giả Nguyễn Nhật Ánh bạn yêu thích",
        "🔑 Từ khóa khớp: tình yêu, tuổi thơ"
      ],
      ...
    }
  ],
  "stats": {
    "total": 5,
    "avgScore": 67,
    "topGenre": "Văn học",
    "hasPrefs": true
  }
}
```

---

## 🧠 Thuật Toán Knowledge-Based

### Tại sao Knowledge-Based?

Khác với **Collaborative Filtering** (phân tích hành vi của nhiều user), hệ thống
Knowledge-Based sử dụng **quy tắc tri thức được định nghĩa trước** về mối liên hệ
giữa các đặc trưng sách. Phù hợp khi:
- Ít dữ liệu người dùng (cold start problem)
- Cần giải thích lý do gợi ý (explainability)
- Domain knowledge rõ ràng

### Công thức tính điểm (max 100)

| Quy tắc | Điểm | Mô tả |
|---------|------|-------|
| Genre Exact Match | +35 | Sách đúng thể loại user chọn |
| Cross-Theme Inference | +7×n (max 15) | Dựa vào GENRE_KNOWLEDGE map: nếu thích "sci-fi" → sách có theme "politics/dystopia" cũng được điểm |
| Author Exact Match | +25 | Tên tác giả khớp chính xác |
| Author→Genre Inference | +10 | Biết user thích tác giả X → suy ra thể loại họ ưa → gợi ý sách cùng thể loại |
| Keyword Match | +8×n (max 24) | Từ khóa tìm thấy trong mô tả/themes/keywords của sách |
| Rating Bonus | +(rating-minRating)×5 | Thưởng cho sách được đánh giá cao hơn ngưỡng |
| Language Match | +10 | Ngôn ngữ trùng với lựa chọn |

### Knowledge Rules

```js
// Thể loại → Các theme liên quan
const GENRE_KNOWLEDGE = {
  "fiction":    ["love", "nostalgia", "youth", "family"],
  "sci-fi":     ["politics", "dystopia", "epic", "ecology"],
  "self-help":  ["habits", "success", "leadership", "psychology"],
  ...
};

// Tác giả → Thể loại chuyên về
const AUTHOR_GENRE_MAP = {
  "haruki murakami": ["fiction"],
  "yuval noah harari": ["history", "non-fiction"],
  "james clear": ["self-help"],
  ...
};
```

---

## 📖 12 Sách Mẫu

| # | Tên sách | Tác giả | Thể loại | Đánh giá |
|---|----------|---------|----------|---------|
| 1 | Tôi Thấy Hoa Vàng Trên Cỏ Xanh | Nguyễn Nhật Ánh | Văn học | ⭐ 4.8 |
| 2 | Nhà Giả Kim | Paulo Coelho | Triết học | ⭐ 4.7 |
| 3 | Sapiens: Lược Sử Loài Người | Yuval Noah Harari | Lịch sử | ⭐ 4.9 |
| 4 | 1984 | George Orwell | Khoa học viễn tưởng | ⭐ 4.8 |
| 5 | Đắc Nhân Tâm | Dale Carnegie | Kỹ năng sống | ⭐ 4.6 |
| 6 | Rừng Na Uy | Haruki Murakami | Văn học | ⭐ 4.5 |
| 7 | Thinking, Fast and Slow | Daniel Kahneman | Tâm lý học | ⭐ 4.7 |
| 8 | Mắt Biếc | Nguyễn Nhật Ánh | Lãng mạn | ⭐ 4.7 |
| 9 | Steve Jobs | Walter Isaacson | Tiểu sử | ⭐ 4.6 |
| 10 | Bắt Trẻ Đồng Xanh | J.D. Salinger | Văn học | ⭐ 4.4 |
| 11 | Atomic Habits | James Clear | Kỹ năng sống | ⭐ 4.8 |
| 12 | Dune | Frank Herbert | Khoa học viễn tưởng | ⭐ 4.9 |
