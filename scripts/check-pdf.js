// So kết quả đọc PDF với JSON gốc. Chạy: node scripts/check-pdf.js <de.pdf> [de.json]
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import * as Core from '../src/lib/core.js'
import { readPdf } from '../src/lib/pdf-import.js'
// package.json đặt "type": "module" nên chép pdf.js sang .cjs tạm để require được
import os from 'node:os'
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pdfjs-'))
for (const f of ['pdf', 'pdf.worker']) fs.copyFileSync(new URL(`../public/vendor/${f}.min.js`, import.meta.url), path.join(tmp, f + '.cjs'))
const log = console.log; console.log = () => {} // pdf.js cảnh báo thiếu canvas, không ảnh hưởng
const pdfjs = createRequire(import.meta.url)(path.join(tmp, 'pdf.cjs')); console.log = log
pdfjs.GlobalWorkerOptions.workerSrc = path.join(tmp, 'pdf.worker.cjs')
process.on('exit', () => fs.rmSync(tmp, { recursive: true, force: true }));
(async () => {
  const [pdf, json] = process.argv.slice(2);
  const got = await readPdf(pdfjs, new Uint8Array(fs.readFileSync(pdf)), path.basename(pdf));
  const n = got.questions.length;
  log(`${path.basename(pdf)}: "${got.title}", ${n} câu, ${got.questions.filter(q => q.answer != null).length} đáp án, ${got.questions.filter(q => Core.issues(q).length).length} câu có vấn đề`);
  got.questions.forEach(q => { const i = Core.issues(q); if (i.length) log(`  câu ${q.id}: ${i.join('; ')}`); });
  if (!json) { const t = {}; got.questions.forEach(q => t[q.topic] = (t[q.topic] || 0) + 1); log(t); if (process.env.DUMP) log(JSON.stringify(got, null, 1)); return; }
  const want = JSON.parse(fs.readFileSync(json, 'utf8')).questions, bad = {};
  let same = n === want.length;
  const norm = s => typeof s === 'string' ? Core.rich(s) : s; // '>' và '&gt;' là một
  const cmp = (f, i, a, b) => { a = norm(a); b = norm(b); if (a === b) return; (bad[f] = bad[f] || []).push(i); same = false; if (bad[f].length <= 6) log(`  ${f} câu ${i}\n    PDF : ${a}\n    JSON: ${b}`); };
  want.forEach((w, k) => {
    const g = got.questions[k]; if (!g) return;
    cmp('answer', w.id, g.answer, w.answer); cmp('topic', w.id, g.topic, w.topic); cmp('code', w.id, g.code, w.code);
    cmp('q', w.id, g.q, w.q); cmp('options', w.id, g.options.join(' | '), w.options.join(' | ')); cmp('explain', w.id, g.explain, w.explain);
  });
  log(same ? '  KHỚP HOÀN TOÀN với JSON (kể cả định dạng)' : '  Lệch: ' + JSON.stringify(bad));
  process.exitCode = same ? 0 : 1;
})();
