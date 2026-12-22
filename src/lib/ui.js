import { reactive, onMounted, onUnmounted } from 'vue'

export const ui = reactive({ toast: '', dialog: null })
let timer
export function toast(text, ms = 3500) {
  ui.toast = text
  clearTimeout(timer)
  timer = setTimeout(() => { ui.toast = '' }, ms)
}
// Hộp thoại xác nhận; trả về true khi người dùng đồng ý.
export function ask(title, body, yes, danger = false) {
  if (ui.dialog) ui.dialog.done(false)
  return new Promise(ok => { ui.dialog = { title, body, yes, danger, done: v => { ui.dialog = null; ok(v) } } })
}
export function closeAsk() { if (ui.dialog) ui.dialog.done(false) }

export function download(name, text) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
  a.download = name
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}
// Phím tắt: handler trả về true nếu đã xử lý.
export function useKeys(handler) {
  const on = e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing || ui.dialog) return
    if (e.target.matches?.('textarea,select,input:not([type=checkbox])')) return
    if (handler(e)) e.preventDefault()
  }
  onMounted(() => document.addEventListener('keydown', on))
  onUnmounted(() => document.removeEventListener('keydown', on))
}
export const onControl = () => /^(BUTTON|A|SUMMARY)$/.test(document.activeElement?.tagName || '')
