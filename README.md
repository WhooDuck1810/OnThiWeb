# OnThiWeb

Web ôn thi: làm quiz và lướt card. Vue 3 + Vite, không có server; bài và tiến độ nằm trong `localStorage` của browser.

## Chạy

Cần Node 20.19+ hoặc 22.12+.

```
npm install
npm run dev       # vừa sửa vừa xem
npm run build     # tạo dist/
npm run preview   # xem bản build
```

Build xong có thể bấm đúp `dist/index.html` để mở, không cần server. Mỗi cách mở (`dev`, `preview`, file) có `localStorage` riêng; chuyển tiến độ qua lại bằng **Nhập file → Tải bản sao lưu**.

## Thêm đề, thêm card

- **Trên web:** Nhập file → chọn PDF, JSON, MD, TXT hoặc dán chữ → xem trước, sửa → lưu.
- **Có sẵn cho mọi máy:** bỏ file `.json` (đề) hoặc `.md` (card) vào `content/` (đề thêm thì vào `content/mo-rong/`, hiện ở mục Mở rộng), chạy `npm run check` rồi `npm run build`.

### Đề (JSON)

`answer` đếm từ 0. `q`, `options`, `explain` dùng được `<b> <i> <code> <sub> <sup>`; dấu `<` viết là `&lt;`.

```json
{"type":"quiz","id":"mon-de-1","title":"Đề 1","course":"CO3133","minutes":90,
 "questions":[{"topic":"CNN","q":"Câu hỏi","code":"tuỳ chọn","options":["A","B","C","D"],"answer":2,"explain":"Vì sao"}]}
```

### Đề (chữ hoặc PDF)

```
1. Câu hỏi
A. …
B. …
C. …
D. …
Đáp án: B
Giải thích: …
```

Cũng nhận `Câu 1:`, `a)`, và bảng đáp án ở cuối (`Đáp án` rồi `1 B 2 C …`). PDF scan không có chữ thì không đọc được.

### Card (MD)

Nội dung là chữ thuần, `*` và `_` giữ nguyên.

```markdown
---
type: cards
id: mon-cards
title: Kiến thức cần nhớ
course: CO3133
---
## Tên chương
### Mặt trước
Ý chính.
- gạch đầu dòng
Bẫy: chỗ hay sai
keywords: từ khoá 1, từ khoá 2
```

## Phím tắt

- Quiz: `1`–`4` chọn, `Enter` câu tiếp, `←` `→` chuyển câu, `F` đánh dấu.
- Card: `←` `→` chuyển card, `1` chưa nhớ, `2` nhớ, `Space` hiện nội dung đang che.

## Ghi chú kỹ thuật

- `src/lib/core.js`: sanitize, đọc JSON/MD/chữ. `src/lib/pdf-import.js`: đọc PDF. `src/lib/store.js`: lưu trữ.
- `public/vendor/` là pdf.js 3.11.174 (Apache-2.0), chỉ nạp khi nhập PDF. Bản này dính CVE-2024-4367, nên phải giữ `isEvalSupported: false`. Không dùng bản mới hơn vì chỉ có ES module, không chạy được qua `file://`.
- So kết quả đọc PDF với JSON gốc: `node scripts/check-pdf.js de.pdf content/de.json`.
