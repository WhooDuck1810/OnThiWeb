/* Lõi: làm sạch HTML, đọc card MD, đọc đề (JSON / chữ / dòng chữ từ PDF).
 Không đụng tới DOM, nên chạy được cả trong browser lẫn Node (scripts/). */
var TAGS = 'b|i|code|sub|sup';

function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// HTML nhẹ -> HTML an toàn: chỉ giữ các thẻ trong TAGS, không thuộc tính, luôn đóng đủ thẻ.
function rich(s) {
  var open = [], out = '';
  String(s == null ? '' : s).split(new RegExp('(</?(?:' + TAGS + ')>)', 'i')).forEach(function (part, k) {
    if (k % 2 === 0) {
      out += part.replace(/&(?!(?:lt|gt|amp|quot|nbsp|#\d{1,6});)/g, '&amp;')
        .replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
      return;
    }
    var t = part.replace(/[<>/]/g, '').toLowerCase();
    if (part[1] !== '/') { open.push(t); out += '<' + t + '>'; return; }
    if (open.indexOf(t) < 0) return;
    while (open.length) { var c = open.pop(); out += '</' + c + '>'; if (c === t) break; }
  });
  while (open.length) out += '</' + open.pop() + '>';
  return out;
}

function plain(s) {
  return String(s == null ? '' : s).replace(new RegExp('</?(?:' + TAGS + ')>', 'gi'), '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ')
    .replace(/&#39;/g, "'").replace(/&amp;/g, '&');
}

function hash(s) {
  var h = 5381, g = 52711;
  for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); h = (h * 33) ^ c; g = (g * 31) ^ c; h |= 0; g |= 0; }
  return (h >>> 0).toString(36) + (g >>> 0).toString(36);
}

function slug(s) {
  var r = String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
  return !r || r === 'constructor' ? 'bo-' + (r || 'moi') : r;
}

/* ---------- Chuẩn hoá đề ---------- */
function str(v) { return typeof v === 'string' ? v : (typeof v === 'number' || typeof v === 'boolean' ? String(v) : ''); }

function normQuiz(d, fallbackTitle) {
  var qs = (Array.isArray(d.questions) ? d.questions : []).filter(function (q) { return q && typeof q === 'object'; });
  return {
    type: 'quiz',
    id: slug(str(d.id) || str(d.title) || fallbackTitle),
    title: str(d.title) || fallbackTitle || 'Đề không tên',
    course: str(d.course),
    minutes: Math.min(600, Math.max(1, Math.round(+d.minutes) || 90)),
    questions: qs.map(function (q, i) {
      var opts = (Array.isArray(q.options) ? q.options : []).map(str).slice(0, 8), a = q.answer;
      if (typeof a === 'string') a = /^[A-Ha-h]$/.test(a.trim()) ? a.trim().toUpperCase().charCodeAt(0) - 65 : (/^\d+$/.test(a.trim()) ? +a : null);
      if (!Number.isInteger(a) || a < 0 || a >= opts.length) a = null;
      var r = { id: i + 1, topic: str(q.topic) || 'Chung', q: str(q.q || q.question), options: opts, answer: a, explain: str(q.explain) };
      if (q.code) r.code = str(q.code);
      return r;
    })
  };
}

function issues(q) {
  var r = [];
  if (!plain(q.q).trim()) r.push('thiếu nội dung câu hỏi');
  if (q.options.length < 2) r.push('chỉ có ' + q.options.length + ' lựa chọn');
  else if (q.options.length !== 4) r.push('có ' + q.options.length + ' lựa chọn, không phải 4');
  if (q.options.some(function (o) { return !plain(o).trim(); })) r.push('có lựa chọn trống');
  if (q.answer == null) r.push('chưa có đáp án');
  return r;
}
// Câu không thể chấm được thì không cho lưu.
function blocking(q) {
  return !plain(q.q).trim() || q.options.length < 2 || q.answer == null || q.options.some(function (o) { return !plain(o).trim(); });
}
function qkey(q) { return hash(plain(q.q) + '|' + (q.code || '') + '|' + q.options.map(plain).join('|')); }

/* ---------- Card MD ---------- */
function frontmatter(text) {
  text = String(text).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  var m = /^\s*---\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(text), meta = {};
  if (m) m[1].split('\n').forEach(function (l) {
    var k = /^([a-z_]+)\s*:\s*(.*)$/i.exec(l);
    if (k) meta[k[1].toLowerCase()] = k[2].trim().replace(/^(["'])(.*)\1$/, '$2');
  });
  return { meta: meta, body: m ? text.slice(m[0].length) : text };
}

function parseCards(text, fallbackTitle) {
  var f = frontmatter(text), chapter = 'Chung', cards = [], cur = null, fence = false, title = '', used = Object.create(null);
  f.body.split('\n').forEach(function (raw) {
    var l = raw.replace(/\s+$/, ''), m;
    if (/^\s*```/.test(l)) { fence = !fence; if (cur) cur.lines.push(l); return; }
    if (!fence) {
      if ((m = /^###\s+(.+)/.exec(l))) { cur = { chapter: chapter, front: m[1].trim(), lines: [], trap: '', keywords: [] }; cards.push(cur); return; }
      if ((m = /^##\s+(.+)/.exec(l))) { chapter = m[1].trim(); cur = null; return; }
      if ((m = /^#\s+(.+)/.exec(l))) { title = m[1].trim(); cur = null; return; }
      if (cur && (m = /^\s*(?:Bẫy|Bay|Trap)\s*:\s*(.+)/i.exec(l.normalize('NFC')))) { cur.trap += (cur.trap ? '\n' : '') + m[1]; return; }
      if (cur && (m = /^\s*(?:keywords?|từ khoá|từ khóa)\s*:\s*(.*)/i.exec(l.normalize('NFC')))) {
        cur.keywords = cur.keywords.concat(m[1].split(/[,;]/).map(function (k) { return k.trim(); }).filter(Boolean)); return;
      }
    }
    if (cur) cur.lines.push(l);
  });
  cards.forEach(function (c) {
    var k = hash(c.chapter + '|' + c.front), n = k, i = 2;
    while (used[n]) n = k + '-' + i++;
    used[n] = 1; c.key = n;
    c.body = c.lines.join('\n').replace(/^\n+|\n+$/g, ''); delete c.lines;
  });
  var t = f.meta.title || title || fallbackTitle || 'Bộ card không tên';
  return { type: 'cards', id: slug(f.meta.id || t), title: t, course: f.meta.course || '', cards: cards };
}

// Nội dung card là chữ thuần: escape hết, giữ nguyên * và _ trong công thức.
function cardBody(body) {
  var out = '', list = false, para = [], fence = null;
  function flush() { if (para.length) { out += '<p>' + para.map(esc).join('<br>') + '</p>'; para = []; } }
  function endList() { if (list) { out += '</ul>'; list = false; } }
  body.split('\n').forEach(function (l) {
    if (/^\s*```/.test(l)) {
      if (fence) { out += '<pre>' + esc(fence.join('\n')) + '</pre>'; fence = null; } else { flush(); endList(); fence = []; }
      return;
    }
    if (fence) { fence.push(l); return; }
    var m = /^\s*[-•]\s+(.+)/.exec(l);
    if (m) { flush(); if (!list) { out += '<ul>'; list = true; } out += '<li>' + esc(m[1]) + '</li>'; }
    else if (!l.trim()) { flush(); endList(); }
    else { endList(); para.push(l.trim()); }
  });
  flush(); endList();
  if (fence) out += '<pre>' + esc(fence.join('\n')) + '</pre>';
  return out;
}

/* ---------- Đọc đề từ các dòng ----------
   Dòng: {runs:[{t,b,i,code,sub,sup,label}], x, size, page}. Từ file chữ thì mỗi dòng chỉ có một run. */
function lineText(l) { return l.runs.map(function (r) { return r.t; }).join(''); }

function cut(runs, n) { // bỏ n ký tự đầu
  var out = [];
  runs.forEach(function (r) {
    if (n >= r.t.length) { n -= r.t.length; return; }
    out.push(n ? Object.assign({}, r, { t: r.t.slice(n) }) : r); n = 0;
  });
  return out;
}

function toHtml(runs) {
  var merged = [], F = ['b', 'i', 'code', 'sub', 'sup'];
  function sig(r) { return F.map(function (k) { return r[k] ? 1 : 0; }).join(''); }
  runs.forEach(function (r) {
    var p = merged[merged.length - 1];
    if (p && (!r.t.trim() || sig(p) === sig(r))) p.t += r.t;
    else if (r.t) merged.push(Object.assign({}, r));
  });
  // khoảng trắng nằm ngoài thẻ
  var html = merged.map(function (r) {
    var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(r.t), s = m[2].replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    if (s) F.forEach(function (k) { if (r[k]) s = '<' + k + '>' + s + '</' + k + '>'; });
    return (m[1] ? ' ' : '') + s + (m[3] ? ' ' : '');
  }).join('');
  // lề của ô <code> trong PDF bị đọc thành khoảng trắng
  return html.replace(/\s+/g, ' ').replace(/<\/code> (?=[.,;:?!)])/g, '</code>').replace(/\( (?=(?:<b>)?<code>)/g, '(').trim();
}

var RE = {
  ansHead: /^(?:[IVX\d]+[.)]\s*)?(?:Đáp án|Bảng đáp án|Lời giải|Answers?|Answer key|Solutions?)(?:\s*(?:&|và|and|\+)\s*(?:lời\s*)?(?:giải thích|giải|explanations?|answers?|solutions?))?(?:\s+chi tiết)?\s*:?$/i,
  qWord: /^(?:Câu(?: hỏi)?|Question|Bài|Q)\s*(\d{1,3})\b\s*[.:)]?\s*/i,
  qNum: /^(\d{1,3})\s*[.)]\s+/,
  opt: /^\s*(?:\*\s*)?\(?([A-Ha-h])[.)]\s*/,
  ans: /^[^\p{L}\d]*(?:Đáp án(?: đúng)?|Correct answer|Answer|Ans|ĐA)\s*(?:là|is)?\s*[:：]?\s*\(?([A-H])\b/iu,
  exp: /^\s*(?:💡\s*(?:Giải thích\s*[:：]\s*)?|(?:Giải thích|Lời giải|Explanation|Explain)\s*[:：]\s*)/iu,
  sol: /^(?:Câu\s*)?(\d{1,3})\s*[.:)\-]?\s*\(?([A-H])\)?(?=$|\s|[.:—–-])\s*[.:—–-]?\s*/i,
  table: /^(?:\d{1,3}\s*[.:)\-]?\s*[A-H]\b[\s,;|]*)+$/i
};

function parseLines(lines, title) {
  var qs = [], cur = null, target = null, mode = 'q', section = '', table = Object.create(null), sol = null, lastSol = 0, key = Object.create(null);
  var sizes = {}, body = 0, best = 0;
  lines.forEach(function (l) { if (l.size) { var s = l.size.toFixed(1); sizes[s] = (sizes[s] || 0) + lineText(l).length; if (sizes[s] > best) { best = sizes[s]; body = +s; } } });
  var hasOne = lines.some(function (l) { var m = RE.qNum.exec(lineText(l).trim()); return m && +m[1] === 1; });

  function add(runs) { // nối dòng: thêm khoảng trắng, trừ khi ngắt ngay sau dấu - hoặc / nằm trong từ
    if (!target) return;
    var p = target.length && target[target.length - 1].t;
    if (p && !/\s$/.test(p) && !/[^\s\-–\/][\-–\/]$/.test(p)) target.push({ t: ' ' });
    runs.forEach(function (r) { target.push(r); });
  }
  function takeLabels(l) { // nhãn chủ đề: chữ nhỏ nằm trên đường gốc
    var lab = l.runs.filter(function (r) { return r.label; }).map(function (r) { return r.t; }).join('').trim();
    return Object.assign({}, l, { lab: lab, runs: l.runs.filter(function (r) { return !r.label; }) });
  }
  function setLabel(lab) { if (lab && cur && mode === 'q') cur.label = (cur.label ? cur.label + ' ' : '') + lab; }
  function isStart(t, l) {
    var m = RE.qWord.exec(t), last = cur ? cur.n : 0;
    if (m && (+m[1] === last + 1 || !cur || +m[1] === 1)) return { n: +m[1], len: m[0].length };
    m = RE.qNum.exec(t);
    if (!m || (l.size && cur && cur.bold && !l.runs[0].b)) return null;
    if (cur ? +m[1] === last + 1 : (+m[1] === 1 || !hasOne)) return { n: +m[1], len: m[0].length };
    return null;
  }

  lines.forEach(function (l0) {
    var raw0 = lineText(l0);
    if (!raw0.trim()) return;
    var l = takeLabels(l0), raw = lineText(l), t = raw.trim(), lead = raw.length - raw.replace(/^\s+/, '').length, m;
    if (!t) { setLabel(l.lab); return; }
    var big = l.size && l.size > body * 1.15, md = !l.size && /^#{1,6}\s+/.exec(t);
    if (md) { t = t.slice(md[0].length); lead += md[0].length; }
    if (RE.ansHead.test(t) && cur && !(mode === 'a')) { mode = 'a'; target = null; return; }

    if (mode === 'a') {
      if (big) { target = null; return; }
      if (RE.table.test(t) && (t.match(/\d{1,3}\s*[.:)\-]?\s*[A-H]\b/gi).length > 1)) {
        t.replace(/(\d{1,3})\s*[.:)\-]?\s*([A-H])\b/gi, function (_, n, a) { table[n] = a.toUpperCase().charCodeAt(0) - 65; return ''; });
        target = null; return;
      }
      m = RE.sol.exec(t);
      if (m && +m[1] === lastSol + 1 && (!l.size || !sol || !sol.bold || l.runs[0].b)) {
        lastSol++; key[m[1]] = m[2].toUpperCase().charCodeAt(0) - 65;
        sol = { bold: !!l.runs[0].b, runs: [] };
        qs.forEach(function (q) { if (q.n === lastSol && !q.sol) q.sol = sol.runs; });
        target = sol.runs; add(cut(l.runs, lead + m[0].length)); return;
      }
      add(l.runs); return;
    }

    if ((m = isStart(t, l))) {
      cur = { n: m.n, x: l.x, bold: !!l.runs[0].b, label: '', section: section, q: [], opts: [], code: [], exp: [], ans: null };
      setLabel(l.lab); qs.push(cur); target = cur.q; add(cut(l.runs, lead + m.len)); return;
    }
    setLabel(l.lab);
    if (big || md) { section = t.replace(/\s*[—–-]\s*\d+\s*(?:câu|questions?).*$/i, ''); target = null; return; }
    if (!cur) return;
    if ((m = RE.ans.exec(t))) { cur.ans = m[1].toUpperCase().charCodeAt(0) - 65; target = null; return; }
    if ((m = RE.exp.exec(t))) { target = cur.exp; add(cut(l.runs, lead + m[0].length)); return; }
    if (target !== cur.exp && (m = RE.opt.exec(t)) && m[1].toUpperCase().charCodeAt(0) - 65 === cur.opts.length) {
      if (/^\s*\*/.test(m[0])) cur.ans = cur.opts.length; // "*B. ..." = đáp án đúng
      target = []; cur.opts.push(target); add(cut(l.runs, lead + m[0].length)); return;
    }
    if (target === cur.q && !cur.opts.length) {
      if (/^```/.test(t)) { cur.fence = !cur.fence; return; }
      if (cur.fence) { cur.code.push({ x: 0, t: raw }); return; }
      if (l.size && l.x > cur.x + 3 && l.runs.every(function (r) { return r.code || !r.t.trim(); })) { cur.code.push(l); return; }
    }
    add(l.runs);
  });

  return {
    type: 'quiz', title: title, questions: qs.map(function (q) {
      var a = q.ans != null ? q.ans : key[q.n] != null ? key[q.n] : table[q.n], opts = q.opts.map(toHtml), exp = q.exp;
      if (!exp.length && q.sol) exp = a != null && q.opts[a] ? dropEcho(q.sol, q.opts[a]) : q.sol;
      // cả câu hỏi in đậm thì đậm không còn ý nghĩa nhấn mạnh
      if (q.q.length && q.q.every(function (r) { return r.b || !r.t.trim() || r.code; })) q.q.forEach(function (r) { r.b = false; });
      var warn = /⚠\s*(.*)/.exec(q.label); // nhãn cảnh báo cạnh số câu
      if (warn) { exp = [{ t: '⚠ ' + (warn[1] || 'chưa chắc') + '.', b: true }, { t: ' ' }].concat(exp); q.label = q.label.slice(0, warn.index).trim(); }
      var r = { topic: q.section && !q.label ? q.section : q.label && q.section && !/^(questions?|câu hỏi|phần.*)$/i.test(q.section) ? q.section : q.label || 'Chung',
        q: toHtml(q.q), options: opts, answer: a == null ? null : a, explain: toHtml(exp) };
      if (q.code.length) r.code = codeText(q.code);
      return r;
    })
  };
}

// Lời giải mở đầu bằng nguyên văn đáp án đúng: so bỏ qua khoảng trắng rồi cắt đi.
function dropEcho(sol, opt) {
  var want = lineText({ runs: opt }).replace(/\s+/g, ''), have = lineText({ runs: sol }), i = 0, j = 0;
  while (i < have.length && j < want.length) {
    if (/\s/.test(have[i])) { i++; continue; }
    if (have[i] !== want[j]) return sol;
    i++; j++;
  }
  return j === want.length && want ? cut(sol, i) : sol;
}

function codeText(ls) {
  var min = Math.min.apply(null, ls.map(function (l) { return l.x || 0; }));
  return ls.map(function (l) {
    if (l.t != null) return l.t;
    return new Array(Math.max(0, Math.round((l.x - min) / (l.cw || 5))) + 1).join(' ') + lineText(l).replace(/\s+$/, '');
  }).join('\n');
}

function parseText(text, title) {
  var f = frontmatter(text), lines = [];
  f.body.normalize('NFC').split('\n').forEach(function (l) {
    // "A. ...    B. ..." trên cùng một dòng
    l.split(/(?:\t+| {3,})(?=\(?[B-Hb-h][.)]\s)/).forEach(function (p) { lines.push({ runs: [{ t: p }], x: 0, size: 0 }); });
  });
  var r = parseLines(lines, f.meta.title || title);
  return normQuiz(Object.assign({ id: f.meta.id, course: f.meta.course, minutes: f.meta.minutes }, r), title);
}

/* ---------- Nhận dạng file chữ ---------- */
function readText(text, name) {
  var title = String(name || 'Nội dung dán').replace(/\.[^.]+$/, ''), s = String(text).replace(/^\uFEFF/, '').trim();
  if (!s) throw new Error('File trống.');
  if (/^[\[{]/.test(s)) {
    var d = null;
    try { d = JSON.parse(s); } catch (e) { if (/\.json$/i.test(name || '')) throw new Error('JSON sai cú pháp: ' + e.message); }
    if (d) {
      if (d.type === 'onthiweb-backup') return { kind: 'backup', data: d };
      if (Array.isArray(d)) d = { questions: d };
      var q = normQuiz(d, title);
      if (!q.questions.length) throw new Error('JSON không có mảng "questions" nào dùng được.');
      return { kind: 'quiz', data: q };
    }
  }
  var type = frontmatter(s).meta.type;
  if (type !== 'cards') {
    var z = parseText(s, title);
    if (z.questions.length && (type === 'quiz' || z.questions.some(function (q) { return q.options.length > 1; }))) return { kind: 'quiz', data: z };
  }
  var c = parseCards(s, title);
  if (c.cards.length) return { kind: 'cards', data: c, text: s };
  throw new Error('Không thấy câu hỏi (dạng "1." kèm "A." "B.") hay card (dòng bắt đầu bằng "### ").');
}

export { esc, rich, plain, hash, slug, normQuiz, issues, blocking, qkey, parseCards, cardBody, parseLines, parseText, readText }
