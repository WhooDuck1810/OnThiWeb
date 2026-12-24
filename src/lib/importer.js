/* Đọc file người dùng đưa vào -> hàng đợi xem trước. */
import { reactive } from 'vue'
import { readText } from './core.js'
import { readPdf } from './pdf-import.js'
import { restore } from './store.js'
import { ask, toast } from './ui.js'

export const pending = reactive({ list: [], n: 0 })
export function setPending(list) { pending.list = list; pending.n++ }
export function shiftPending() { pending.list.shift(); pending.n++ }

const script = src => new Promise((ok, no) => {
  const s = document.createElement('script')
  s.src = src; s.onload = ok; s.onerror = () => no(new Error('Không nạp được ' + src))
  document.head.appendChild(s)
})
let ready = null
// 1,5 MB nên chỉ nạp khi có PDF. Worker cũng nạp bằng thẻ script để chạy được trên file://.
function pdfjs() {
  ready ??= script('./vendor/pdf.min.js').then(() => script('./vendor/pdf.worker.min.js')).then(() => window.pdfjsLib)
  ready.catch(() => { ready = null })
  return ready
}

export async function readFile(file, status) {
  if (file.size > 40e6) throw new Error('File quá lớn (hơn 40 MB).')
  const bytes = new Uint8Array(await file.arrayBuffer())
  if (String.fromCharCode(...bytes.slice(0, 5)) === '%PDF-') {
    status(`Đang đọc ${file.name}…`)
    try { return { kind: 'quiz', pdf: true, data: await readPdf(await pdfjs(), bytes, file.name, (p, n) => status(`Đang đọc ${file.name}: trang ${p}/${n}`)) } }
    catch (e) {
      if (e.name === 'PasswordException') throw new Error('PDF có mật khẩu, web không mở được.')
      if (e.name === 'InvalidPDFException') throw new Error('File PDF bị hỏng.')
      throw e
    }
  }
  if (/\.(docx?|pptx?|xlsx?|zip|png|jpe?g|webp|gif|heic)$/i.test(file.name) || bytes.slice(0, 2000).includes(0)) throw new Error('Chỉ nhận PDF, JSON, MD hoặc TXT (UTF-8).')
  return readText(new TextDecoder('utf-8').decode(bytes), file.name)
}
export async function restoreBackup(d) {
  if (!d.db || typeof d.db !== 'object') throw new Error('Bản sao lưu bị hỏng.')
  if (!await ask('Khôi phục bản sao lưu?', 'Toàn bộ đề đã nhập và tiến độ hiện có trên máy này sẽ bị thay bằng bản trong file.', 'Khôi phục', true)) return false
  const ok = restore(d)
  if (ok) toast('Đã khôi phục.')
  return ok
}
