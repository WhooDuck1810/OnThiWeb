/* PDF -> các dòng có định dạng -> Core.parseLines. */
import * as Core from './core.js'

export async function readPdf(pdfjs, bytes, name, onPage) {
  var title = String(name || 'Đề PDF').replace(/\.pdf$/i, '');
  // CVE-2024-4367: bản 3.11.174 bắt buộc isEvalSupported:false
  var doc = await pdfjs.getDocument({ data: bytes, isEvalSupported: false, disableFontFace: true, verbosity: 0 }).promise;
  var lines = [], chars = 0, first = null, heads = [];
  try {
    for (var p = 1; p <= doc.numPages; p++) {
      if (onPage) onPage(p, doc.numPages);
      var page = await doc.getPage(p);
      await page.getOperatorList(); // nạp font để biết tên thật
      var items = (await page.getTextContent()).items, line = null, prevEnd = 0;
      items.forEach(function (it) {
        if (typeof it.str !== 'string' || !it.str) return;
        var x = it.transform[4], y = it.transform[5], h = it.height, blank = !it.str.trim(), font = '';
        if (blank) { if (line) line.runs.push({ t: it.str }); return; } // width của khoảng trắng không tin được
        try { font = page.commonObjs.get(it.fontName).name || ''; } catch (e) { /* font chưa nạp */ }
        chars += it.str.length;
        var lineBreak = !line || Math.abs(y - line.y) > Math.max(4.5, line.size * 0.5);
        // lựa chọn thứ hai trên cùng một dòng (đề 2 cột)
        var column = !lineBreak && /^[B-Hb-h][.)](\s|$)/.test(it.str) && x - prevEnd > h * 0.8;
        if (lineBreak || column) { line = { runs: [], x: x, y: y, size: h, page: p, max: 0 }; lines.push(line); }
        if (h > line.max) line.max = h;
        line.runs.push({ t: it.str, x: x, y: y, h: h, w: it.width, b: /bold|black|heavy/i.test(font), i: /italic|oblique/i.test(font),
          code: /consol|mono|courier|menlo|cascadia/i.test(font) });
        prevEnd = x + it.width;
      });
      page.cleanup();
    }
    if (chars < 20 * doc.numPages) throw new Error('PDF này gần như không có chữ (có thể là bản scan hoặc ảnh chụp), nên web không đọc được. Hãy dùng PDF có chữ chọn được, hoặc dán chữ vào ô bên dưới.');
    lines = dropRunning(lines, doc.numPages);
    lines.forEach(function (l) {
      // đường gốc = y của run lớn nhất
      var main = l.runs.reduce(function (a, r) { return r.h && (!a || r.h > a.h + 0.05) ? r : a; }, null);
      l.size = main.h; l.y = main.y;
      l.runs.forEach(function (r) {
        if (!r.h) return;
        var dy = r.y - main.y;
        if (r.h < main.h * 0.95 && Math.abs(dy) > 1.2) r[dy > 0 ? 'sup' : 'sub'] = true;
      });
      l.cw = l.runs[0].w / l.runs[0].t.length;
      // code: khôi phục số khoảng trắng từ khoảng cách giữa hai mẩu chữ
      if (l.runs.every(function (r) { return r.code || !r.h; })) for (var j = 1; j < l.runs.length - 1; j++) {
        var a = l.runs[j - 1], b = l.runs[j + 1];
        if (!l.runs[j].h && a.h && b.h) l.runs[j].t = ' '.repeat(Math.max(1, Math.round((b.x - a.x - a.w) / l.cw)));
      }
      if (l.page === 1 && (!first || l.size > first.size + 0.5)) { first = l; heads = [l]; }
      else if (heads.length && l.page === 1 && lines[lines.indexOf(l) - 1] === heads[heads.length - 1] && Math.abs(l.size - first.size) < 0.1) heads.push(l);
    });
    var body = bodySize(lines);
    lines.forEach(function (l) {
      l.runs.forEach(function (r, i) {
        if (r.h && !r.sub && !r.sup && !r.code && r.h < body * 0.88 && (r.h < body * 0.8 || i > 0)) r.label = true;
      });
      for (var i = 1; i < l.runs.length; i++) if (!l.runs[i].h && l.runs[i - 1].label) l.runs[i].label = true;
    });
    var heading = first && first.size > body * 1.15 ? heads.map(function (l) { return l.runs.map(function (r) { return r.t; }).join('').trim(); }).join(' ') : '';
    var data = Core.normQuiz(Object.assign({ id: title }, Core.parseLines(lines, heading || title)), title);
    var c = /\b[A-Z]{2}\d{4}\b/.exec(heading + ' ' + title.toUpperCase()); if (c) data.course = c[0];
    if (!data.questions.length) throw new Error('Đọc được chữ trong PDF nhưng không nhận ra câu hỏi nào (cần dạng "1." hoặc "Câu 1", kèm "A." "B." "C." "D.").');
    return data;
  } finally { doc.destroy(); }
}

function bodySize(lines) {
  var n = {}, best = 0, r = 10;
  lines.forEach(function (l) { l.runs.forEach(function (x) { if (!x.h) return; var k = x.h.toFixed(1); n[k] = (n[k] || 0) + x.t.length; if (n[k] > best) { best = n[k]; r = +k; } }); });
  return r;
}

// Bỏ header/footer lặp lại cùng vị trí ở hầu hết các trang.
function dropRunning(lines, pages) {
  if (pages < 3) return lines;
  var seen = Object.create(null);
  function k(l) { return Math.round(l.y / 3) + '|' + l.runs.map(function (r) { return r.t; }).join('').replace(/\d+/g, '#').trim(); }
  lines.forEach(function (l) { var s = k(l); (seen[s] = seen[s] || new Set()).add(l.page); });
  return lines.filter(function (l) { return seen[k(l)].size < Math.max(3, pages * 0.6); });
}
