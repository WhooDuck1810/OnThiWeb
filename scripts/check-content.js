// Kiểm tra mọi file trong content/ trước khi build. Chạy: npm run check
import fs from 'node:fs'
import { readText, blocking } from '../src/lib/core.js'
const dir = new URL('../content/', import.meta.url), ids = new Set()
let bad = 0
for (const f of fs.readdirSync(dir, { recursive: true }).filter(f => /\.(json|md)$/i.test(f)).sort()) {
  try {
    const { kind, data } = readText(fs.readFileSync(new URL(f.replaceAll('\\', '/'), dir), 'utf8'), f)
    if (ids.has(data.id)) throw new Error(`trùng id "${data.id}"`)
    ids.add(data.id)
    const q = kind === 'quiz' ? data.questions.filter(blocking) : []
    if (q.length) throw new Error(`câu ${q.map(x => x.id).join(', ')} thiếu nội dung, lựa chọn hoặc đáp án`)
    console.log(`${f}: ${kind === 'quiz' ? data.questions.length + ' câu' : data.cards.length + ' card'} (id ${data.id})`)
  } catch (e) { console.error(`LỖI ${f}: ${e.message}`); bad++ }
}
process.exitCode = bad ? 1 : 0
