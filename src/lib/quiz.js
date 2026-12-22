import router from '../router.js'
import { plain, qkey } from './core.js'
import { db, save } from './store.js'
import { ask } from './ui.js'

export const LETTERS = 'ABCDEFGH'
export function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}
// "All of the above", "Cả B và C"… phụ thuộc thứ tự nên không xáo
const ORDERED = /\b(of the|the) above\b|^(both|neither)\b|^(cả|tất cả|không)\b.*(trên|[A-D]\s*(và|,)\s*[A-D])|\b[A-D]\s*(and|or|và|&)\s*[A-D]\b/i
export function makeItem(set, q, mix) {
  const p = q.options.map((_, i) => i)
  return { set, key: qkey(q), perm: mix && !q.options.some(o => ORDERED.test(plain(o).normalize('NFC'))) ? shuffle(p) : p, a: null, flag: false }
}
export function start(src, title, mode, items, limit = 0) {
  db.sessions[src] = { src, title, mode, at: Date.now(), secs: 0, limit, cur: 0, items }
  save()
  router.push({ name: 'do', params: { src } })
}
export async function redo(title, list) {
  const old = db.sessions.wrong
  if (old && answered(old) && !await ask('Bỏ lượt làm lại đang dở?', `Lượt trước đã trả lời ${answered(old)}/${old.items.length} câu. Câu nào sai vẫn nằm trong sổ câu sai.`, 'Làm lượt mới')) return
  start('wrong', title, 'practice', list.map(x => makeItem(x.set, x.q, true)))
}
export const answered = s => s.items.filter(i => i.a != null).length
export function clock(s) {
  s = Math.max(0, Math.round(s))
  const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, p = n => String(n).padStart(2, '0')
  return (h ? h + ':' + p(m) : m) + ':' + p(s % 60)
}
export const ten = (ok, n) => (n ? (Math.round(ok / n * 100) / 10).toFixed(1) : '0.0')
export const when = t => new Date(t).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
