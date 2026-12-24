<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import QuestionView from '../components/QuestionView.vue'
import { db, markWrong, resolve, save } from '../lib/store.js'
import { answered, clock } from '../lib/quiz.js'
import { ask, closeAsk, onControl, toast, useKeys } from '../lib/ui.js'

const props = defineProps({ src: String }), router = useRouter()
const ses = computed(() => db.sessions[props.src])
// đề đã bị sửa: bỏ các câu không còn
if (ses.value && ses.value.items.some(i => !resolve(i))) {
  ses.value.items = ses.value.items.filter(resolve); ses.value.cur = 0
  if (!ses.value.items.length) delete db.sessions[props.src]
  save()
}
const exam = computed(() => ses.value?.mode === 'exam')
const item = computed(() => ses.value.items[ses.value.cur])
const q = computed(() => resolve(item.value))
const total = computed(() => ses.value.items.length)
const left = computed(() => ses.value.limit - ses.value.secs)
const grid = ref(false), nextBtn = ref(null), dock = ref(null), root = ref(null)
let finished = false

// bài đã được nộp hoặc bỏ ở tab khác
watch(ses, s => { if (!s && !finished) router.replace('/') }, { immediate: true })

const cls = it => (it.a == null ? '' : exam.value ? 'done' : it.a === resolve(it)?.answer ? 'ok' : 'bad')
function go(i) { if (i < 0 || i >= total.value) return; ses.value.cur = i; save(); window.scrollTo(0, 0) }
function next() { if (ses.value.cur < total.value - 1) go(ses.value.cur + 1); else finish() }
function flag() { item.value.flag = !item.value.flag; save() }
async function choose(pos) {
  const it = item.value
  if (pos >= it.perm.length || (!exam.value && it.a != null)) return
  it.a = it.perm[pos]
  if (!exam.value) markWrong(it, it.a === q.value.answer)
  save()
  if (exam.value) return
  await nextTick()
  nextBtn.value?.focus({ preventScroll: true })
  const r = root.value?.querySelector('.explain')?.getBoundingClientRect(), top = dock.value?.getBoundingClientRect().top
  if (r && r.bottom > top) window.scrollBy({ top: Math.min(r.bottom - top + 12, r.top - 90), behavior: 'smooth' })
}
async function finish(force = false) {
  const s = ses.value, n = answered(s), all = s.items.length
  if (!force) {
    if (!exam.value && !n) { finished = true; delete db.sessions[props.src]; save(); router.push('/'); return }
    const msg = n < all ? `Còn ${all - n} câu chưa trả lời, ${exam.value ? 'sẽ tính là sai' : 'sẽ không tính điểm'}.` : `Đã trả lời đủ ${all} câu.`
    if (!await ask(exam.value ? 'Nộp bài?' : 'Kết thúc bài luyện?', msg, exam.value ? 'Nộp bài' : 'Kết thúc')) return
  }
  if (finished || !ses.value) return // hết giờ trong lúc đang hỏi
  finished = true; clearInterval(timer)
  const done = exam.value ? s.items : s.items.filter(i => i.a != null)
  let ok = 0
  for (const i of done) { const good = i.a === resolve(i)?.answer; if (good) ok++; if (exam.value) markWrong(i, good) }
  const id = Date.now().toString(36)
  db.history = [{ id, src: props.src, title: s.title, mode: s.mode, at: Date.now(), secs: Math.round(s.secs), ok, total: done.length, items: done }, ...db.history].slice(0, 100)
  delete db.sessions[props.src]; save()
  router.replace('/result/' + id)
}

let timer, last, ticks = 0
onMounted(() => {
  last = Date.now()
  timer = setInterval(() => {
    const now = Date.now(), d = (now - last) / 1000; last = now
    if (!ses.value) return
    ses.value.secs += Math.min(d, 90) // máy ngủ thì đồng hồ dừng
    if (exam.value && ses.value.secs >= ses.value.limit) {
      ses.value.secs = ses.value.limit
      closeAsk(); toast('Hết giờ, bài đã được nộp.', 5000); finish(true)
    } else if (++ticks % 5 === 0) save()
  }, 1000)
})
onUnmounted(() => { clearInterval(timer); save() })

useKeys(e => {
  if (!ses.value) return
  const k = e.key.toLowerCase(), n = /^[1-4]$/.test(k) ? +k - 1 : /^[a-d]$/.test(k) ? k.charCodeAt(0) - 97 : -1
  if (n >= 0) choose(n)
  else if (k === 'arrowright') go(ses.value.cur + 1)
  else if (k === 'arrowleft') go(ses.value.cur - 1)
  else if (k === 'f') flag()
  else if (k === 'enter' && !onControl()) next()
  else return false
  return true
})
</script>

<template>
  <div v-if="ses && q" ref="root">
    <h1 class="vh">{{ ses.title }}</h1>
    <div class="qbar">
      <button type="button" class="btn" id="pal" :aria-expanded="grid" @click="grid = !grid">Câu {{ ses.cur + 1 }}/{{ total }} ▾</button>
      <span class="qtitle">{{ ses.title }}</span>
      <span class="clock" :class="{ low: exam && left < 300 }">{{ clock(exam ? left : ses.secs) }}</span>
      <button type="button" class="btn" id="end" @click="finish()">{{ exam ? 'Nộp bài' : 'Kết thúc' }}</button>
    </div>
    <div class="bar"><i :style="{ width: answered(ses) / total * 100 + '%' }"></i></div>
    <div v-if="grid" class="grid">
      <button v-for="(it, i) in ses.items" :key="i" type="button" :class="[cls(it), { cur: i === ses.cur }]"
        :aria-label="`Câu ${i + 1}${it.a == null ? ', chưa làm' : ''}${it.flag ? ', đã đánh dấu' : ''}`" @click="grid = false; go(i)">{{ i + 1 }}<span v-if="it.flag" class="fl">⚑</span></button>
    </div>
    <QuestionView :key="ses.cur" :item="item" :q="q" :n="ses.cur + 1" :shown="!exam && item.a != null" live @choose="choose" />
    <div ref="dock" class="dock">
      <button type="button" class="btn" id="prev" :disabled="!ses.cur" @click="go(ses.cur - 1)">← Trước</button>
      <button type="button" class="btn" id="flag" :aria-pressed="item.flag" @click="flag">{{ item.flag ? '⚑ Bỏ dấu' : '⚐ Đánh dấu' }}</button>
      <button ref="nextBtn" type="button" class="btn primary" id="next" @click="next">{{ ses.cur < total - 1 ? 'Tiếp →' : exam ? 'Nộp bài' : 'Kết thúc' }}</button>
    </div>
  </div>
</template>
