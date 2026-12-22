<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import CardContent from '../components/CardContent.vue'
import NotFound from '../components/NotFound.vue'
import { db, getSet, hasSeed, isSeed, removeSet, save } from '../lib/store.js'
import { ask, download, onControl, toast, useKeys } from '../lib/ui.js'

const props = defineProps({ id: String }), router = useRouter()
const set = computed(() => { const s = getSet(props.id); return s?.type === 'cards' ? s : null })
if (set.value) { db.cards[props.id] ??= {}; db.pos[props.id] ??= { ch: '', left: false, hide: false, key: '' } }
const marks = computed(() => db.cards[props.id] || {}), p = computed(() => db.pos[props.id] || {})
const chapters = computed(() => {
  const m = new Map()
  for (const c of set.value.cards) { const x = m.get(c.chapter) || { name: c.chapter, n: 0, y: 0 }; x.n++; if (marks.value[c.key] === 'y') x.y++; m.set(c.chapter, x) }
  return [...m.values()]
})
const known = computed(() => chapters.value.reduce((s, c) => s + c.y, 0))
const list = ref([]), i = ref(0), open = ref(false)
const card = computed(() => list.value[i.value]), mark = computed(() => card.value && marks.value[card.value.key])

// Danh sách chỉ dựng lại khi đổi bộ lọc, nên bấm "Nhớ" không làm card nhảy mất.
function build() {
  if (!set.value) return
  if (!chapters.value.some(c => c.name === p.value.ch)) p.value.ch = ''
  list.value = set.value.cards.filter(c => (!p.value.ch || c.chapter === p.value.ch) && (!p.value.left || marks.value[c.key] !== 'y'))
  i.value = Math.max(0, list.value.findIndex(c => c.key === p.value.key)); open.value = false
  if (card.value) p.value.key = card.value.key
  save()
}
build()
watch(() => [p.value.ch, p.value.left, set.value], build)
watch(() => p.value.hide, () => { open.value = false; save() })

function go(d) {
  if (!list.value[i.value + d]) return
  i.value += d; open.value = false; p.value.key = card.value.key
  save(); window.scrollTo(0, 0)
}
function setMark(v) {
  const c = card.value; if (!c) return
  if (marks.value[c.key] === v) { delete db.cards[props.id][c.key]; save(); return }
  db.cards[props.id][c.key] = v; save()
  if (i.value < list.value.length - 1) go(1); else toast('Đã tới card cuối.')
}
async function reset() { if (await ask('Xoá đánh dấu của cả bộ?', 'Mọi card trở về trạng thái chưa đánh dấu.', 'Xoá đánh dấu', true)) { db.cards[props.id] = {}; build() } }
async function del() {
  if (!await ask(hasSeed(props.id) ? 'Bỏ bản đã nhập, về bản gốc?' : 'Xoá bộ card này?', 'Đánh dấu nhớ/chưa nhớ vẫn giữ, phòng khi nhập lại.', 'Đồng ý', true)) return
  removeSet(props.id); router.push('/')
}

useKeys(e => {
  if (e.key === 'ArrowRight') go(1)
  else if (e.key === 'ArrowLeft') go(-1)
  else if (e.key === '1') setMark('n')
  else if (e.key === '2') setMark('y')
  else if ((e.key === ' ' || e.key === 'Enter') && p.value.hide && !onControl()) open.value = !open.value
  else return false
  return true
})
let sx = NaN, sy = 0
function touchStart(e) { sx = e.touches.length === 1 && !e.target.closest('pre') ? e.touches[0].clientX : NaN; sy = e.touches[0].clientY }
function touchEnd(e) {
  const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.8) go(dx < 0 ? 1 : -1)
}
</script>

<template>
  <NotFound v-if="!set" />
  <div v-else>
    <h1 class="small">{{ set.title }}</h1>
    <div class="dbar">
      <label>Chương <select id="ch" v-model="p.ch"><option value="">Tất cả ({{ known }}/{{ set.cards.length }} nhớ)</option><option v-for="c in chapters" :key="c.name" :value="c.name">{{ c.name }} ({{ c.y }}/{{ c.n }})</option></select></label>
      <label class="check"><input id="left" v-model="p.left" type="checkbox">Chỉ card chưa nhớ</label>
      <label class="check"><input id="hide" v-model="p.hide" type="checkbox">Che nội dung</label>
    </div>
    <template v-if="card">
      <div class="bar"><i :style="{ width: (i + 1) / list.length * 100 + '%' }"></i></div>
      <p class="sub" id="cnt">Card {{ i + 1 }}/{{ list.length }} · {{ card.chapter }}</p>
      <article class="card" :class="mark ? 'm' + mark : ''" aria-live="polite" @touchstart.passive="touchStart" @touchend.passive="touchEnd">
        <h2>{{ card.front }}</h2>
        <button v-if="p.hide && !open" type="button" class="reveal" id="show" @click="open = true">Hiện nội dung</button>
        <CardContent v-else :card="card" />
      </article>
    </template>
    <div v-else class="empty"><p>Không còn card nào chưa nhớ ở đây.</p><button type="button" class="btn" @click="p.left = false">Xem lại tất cả</button></div>
    <p class="links">
      <button type="button" class="link" @click="download(id + '.md', set.text)">Tải file MD</button>
      <button type="button" class="link" @click="reset">Xoá đánh dấu</button>
      <button v-if="!isSeed(id)" type="button" class="link danger" @click="del">{{ hasSeed(id) ? 'Bỏ bản đã nhập, về bản gốc' : 'Xoá bộ card này' }}</button>
    </p>
    <div class="dock">
      <button type="button" class="btn" id="prev" aria-label="Card trước" :disabled="!i" @click="go(-1)">←</button>
      <button type="button" class="btn no" id="no" :aria-pressed="mark === 'n'" :disabled="!card" @click="setMark('n')">Chưa nhớ</button>
      <button type="button" class="btn yes" id="yes" :aria-pressed="mark === 'y'" :disabled="!card" @click="setMark('y')">Nhớ</button>
      <button type="button" class="btn" id="next" aria-label="Card sau" :disabled="i >= list.length - 1" @click="go(1)">→</button>
    </div>
  </div>
</template>
