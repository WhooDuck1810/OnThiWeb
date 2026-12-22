<script setup>
import { computed, ref } from 'vue'
import NotFound from '../components/NotFound.vue'
import QuestionView from '../components/QuestionView.vue'
import { db, resolve } from '../lib/store.js'
import { clock, redo, ten, when } from '../lib/quiz.js'

const props = defineProps({ id: String })
const h = computed(() => db.history.find(x => x.id === props.id))
const rows = computed(() => h.value.items.map((it, i) => { const q = resolve(it); return { it, q, n: i + 1, ok: q && it.a === q.answer } }).filter(r => r.q))
const wrong = computed(() => rows.value.filter(r => !r.ok))
const topics = computed(() => {
  const m = new Map()
  for (const r of rows.value) { const t = m.get(r.q.topic) || { name: r.q.topic, ok: 0, n: 0 }; t.n++; if (r.ok) t.ok++; m.set(r.q.topic, t) }
  return [...m.values()].map(t => ({ ...t, p: Math.round(t.ok / t.n * 100) })).sort((a, b) => a.p - b.p)
})
const filters = computed(() => [
  { k: 'wrong', t: 'Sai', list: wrong.value }, { k: 'flag', t: 'Đánh dấu', list: rows.value.filter(r => r.it.flag) }, { k: 'all', t: 'Tất cả', list: rows.value }])
const cur = ref(h.value && wrong.value.length ? 'wrong' : 'all')
const list = computed(() => filters.value.find(f => f.k === cur.value).list)
const again = () => redo('Làm lại câu sai: ' + h.value.title.replace(/^Làm lại câu sai: /, ''), wrong.value.map(r => ({ set: r.it.set, q: r.q })))
</script>

<template>
  <NotFound v-if="!h" />
  <div v-else>
    <h1>{{ h.title }}</h1>
    <p class="sub">{{ h.mode === 'exam' ? 'Thi' : 'Luyện' }} · {{ when(h.at) }} · {{ clock(h.secs) }}</p>
    <div class="score"><strong>{{ ten(h.ok, h.total) }}</strong><span>/10</span><p>Đúng {{ h.ok }}/{{ h.total }} câu</p></div>
    <div class="acts">
      <button v-if="wrong.length" type="button" class="btn primary" id="again" @click="again">Làm lại {{ wrong.length }} câu sai</button>
      <RouterLink class="btn" to="/">Về trang chủ</RouterLink>
    </div>
    <h2>Theo chủ đề</h2>
    <table class="tt"><tbody>
      <tr v-for="t in topics" :key="t.name"><th scope="row">{{ t.name }}</th><td><div class="bar" :class="{ weak: t.p < 60 }"><i :style="{ width: t.p + '%' }"></i></div></td><td class="num">{{ t.ok }}/{{ t.n }}</td></tr>
    </tbody></table>
    <p v-if="rows.length < h.items.length" class="sub">{{ h.items.length - rows.length }} câu không xem lại được vì đề đã bị sửa hoặc xoá.</p>
    <h2>Xem lại</h2>
    <div class="seg" role="group" aria-label="Lọc câu"><button v-for="f in filters" :key="f.k" type="button" :aria-pressed="cur === f.k" @click="cur = f.k">{{ f.t }} ({{ f.list.length }})</button></div>
    <div class="list">
      <QuestionView v-for="r in list" :key="r.n" :item="r.it" :q="r.q" :n="r.n" shown />
      <p v-if="!list.length" class="sub">Không có câu nào.</p>
    </div>
  </div>
</template>
