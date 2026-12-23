/* Dữ liệu và tiến độ, lưu trong localStorage. */
import { reactive, shallowRef } from 'vue'
import * as C from './core.js'
import { toast } from './ui.js'

const KEY = 'onthiweb.v1'
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k)
const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {})

// Mọi file trong content/ được đóng gói lúc build. Đề trong content/mo-rong/ hiện ở mục "Mở rộng".
const seeds = {}, extra = new Set()
for (const [path, d] of Object.entries(import.meta.glob('../../content/**/*.json', { eager: true, import: 'default' }))) {
  const q = C.normQuiz(d, path.split('/').pop().replace('.json', '')); seeds[q.id] = q
  if (path.includes('/mo-rong/')) extra.add(q.id)
}
for (const text of Object.values(import.meta.glob('../../content/*.md', { eager: true, query: '?raw', import: 'default' }))) {
  seeds[C.parseCards(text).id] = { type: 'cards', text }
}

function cleanItems(a) {
  return a.filter(x => x && typeof x === 'object').map(x => ({
    set: String(x.set), key: String(x.key), perm: (Array.isArray(x.perm) ? x.perm : []).filter(Number.isInteger),
    a: Number.isInteger(x.a) ? x.a : null, flag: !!x.flag,
  }))
}
// Kiểm tra lại mọi thứ, vì file sao lưu cũng là dữ liệu không tin cậy.
function clean(d) {
  d = obj(d)
  const r = { v: 1, sets: {}, history: [], wrong: {}, cards: {}, pos: {}, sessions: {} }
  for (const [id, v] of Object.entries(obj(d.sets))) {
    const s = obj(v)
    if (C.slug(id) !== id) continue
    if (s.type === 'cards' && typeof s.text === 'string') r.sets[id] = { type: 'cards', text: s.text }
    else if (s.type === 'quiz') r.sets[id] = { ...C.normQuiz(s, id), id }
  }
  r.history = (Array.isArray(d.history) ? d.history : []).filter(h => h && Array.isArray(h.items) && typeof h.total === 'number').slice(0, 100).map(h => ({
    id: C.slug(h.id), src: String(h.src || ''), title: String(h.title || ''), mode: h.mode === 'exam' ? 'exam' : 'practice',
    at: +h.at || 0, secs: +h.secs || 0, ok: +h.ok || 0, total: +h.total || 0, items: cleanItems(h.items),
  }))
  for (const [k, v] of Object.entries(obj(d.wrong))) { const w = obj(v); r.wrong[k] = { set: String(w.set), key: String(w.key), n: +w.n || 1, at: +w.at || 0 } }
  for (const [id, m] of Object.entries(obj(d.cards))) {
    r.cards[id] = {}
    for (const [k, v] of Object.entries(obj(m))) if (v === 'y' || v === 'n') r.cards[id][k] = v
  }
  for (const [id, v] of Object.entries(obj(d.pos))) { const p = obj(v); r.pos[id] = { ch: String(p.ch || ''), left: !!p.left, hide: !!p.hide, key: String(p.key || '') } }
  for (const [k, v] of Object.entries(obj(d.sessions))) {
    const s = obj(v)
    if (!Array.isArray(s.items) || !s.items.length) continue
    r.sessions[k] = { src: k, title: String(s.title || ''), mode: s.mode === 'exam' ? 'exam' : 'practice', at: +s.at || 0, secs: +s.secs || 0,
      limit: +s.limit || 0, cur: Math.min(s.items.length - 1, Math.max(0, s.cur | 0)), items: cleanItems(s.items) }
  }
  return r
}

function read() {
  let raw = null
  try { raw = localStorage.getItem(KEY); return clean(raw ? JSON.parse(raw) : {}) }
  catch { // dữ liệu hỏng: giữ lại một bản thay vì ghi đè mất
    try { if (raw) localStorage.setItem(KEY + '.hong', raw) } catch { /* hết chỗ */ }
    return clean({})
  }
}

export const db = reactive(read())
const rev = shallowRef(0) // tăng khi nội dung đề/card đổi
let cache = new Map(), warned = false

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); return true }
  catch {
    if (!warned) { warned = true; toast('Browser không cho lưu (hết chỗ hoặc đang ở chế độ ẩn danh). Tiến độ sẽ mất khi đóng trang.', 9000) }
    return false
  }
}
function changed() { cache = new Map(); rev.value++ }

export function getSet(id) {
  rev.value // để component tự cập nhật
  if (cache.has(id)) return cache.get(id)
  const s = has(db.sets, id) ? db.sets[id] : has(seeds, id) ? seeds[id] : null
  if (!s) return null
  let r
  if (s.type === 'cards') r = { ...C.parseCards(s.text), id, text: s.text }
  else { r = { ...JSON.parse(JSON.stringify(s)), id }; r.byKey = new Map(r.questions.map(q => [C.qkey(q), q])) }
  cache.set(id, r)
  return r
}
export function resolve(it) { const s = getSet(it.set); return (s && s.type === 'quiz' && s.byKey.get(it.key)) || null }

export const allIds = () => [...Object.keys(seeds), ...Object.keys(db.sets).filter(k => !has(seeds, k))]
export const isExtra = id => extra.has(id)
export const hasSeed = id => has(seeds, id)
export const isSeed = id => has(seeds, id) && !has(db.sets, id)
export const exists = id => has(seeds, id) || has(db.sets, id)
export function freeId(id) { let n = id, i = 2; while (exists(n)) n = id + '-' + i++; return n }

// Bỏ câu sai trỏ tới câu hỏi không còn.
function prune() { for (const k of Object.keys(db.wrong)) if (!resolve(db.wrong[k])) delete db.wrong[k]; save() }

export function putSet(id, set) {
  const old = db.sets[id]
  db.sets[id] = set.type === 'cards' ? { type: 'cards', text: set.text } : { ...C.normQuiz(set), id }
  changed()
  if (!save()) {
    if (old) db.sets[id] = old; else delete db.sets[id]
    changed(); return false
  }
  delete db.sessions['set:' + id]
  prune(); return true
}
export function removeSet(id) { delete db.sets[id]; changed(); delete db.sessions['set:' + id]; prune() }

export function markWrong(it, ok) {
  const k = it.set + '#' + it.key
  if (ok) delete db.wrong[k]
  else db.wrong[k] = { set: it.set, key: it.key, n: (db.wrong[k]?.n || 0) + 1, at: Date.now() }
}

export const backup = () => JSON.stringify({ type: 'onthiweb-backup', at: new Date().toISOString(), db })
export function restore(d) { Object.assign(db, clean(d.db)); changed(); return save() }

// Tab khác vừa lưu thì tab này cập nhật theo.
window.addEventListener('storage', e => { if (e.key === KEY) { Object.assign(db, read()); changed() } })
