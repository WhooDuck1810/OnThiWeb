<script setup>
import { computed, ref } from 'vue'
import { rich } from '../lib/core.js'
import { db, resolve, save } from '../lib/store.js'
import { answered, redo, shuffle } from '../lib/quiz.js'

const topic = ref('')
const all = computed(() => Object.entries(db.wrong).map(([k, w]) => ({ k, w, q: resolve(w) })).filter(x => x.q).sort((a, b) => b.w.n - a.w.n || b.w.at - a.w.at))
const topics = computed(() => { const m = new Map(); all.value.forEach(x => m.set(x.q.topic, (m.get(x.q.topic) || 0) + 1)); return [...m] })
const list = computed(() => { const t = topics.value.some(x => x[0] === topic.value) ? topic.value : ''; return all.value.filter(x => !t || x.q.topic === t) })
const ses = computed(() => db.sessions.wrong)
const go = () => redo('Sổ câu sai' + (topic.value ? ': ' + topic.value : ''), shuffle([...list.value]).map(x => ({ set: x.w.set, q: x.q })))
function remove(k) { delete db.wrong[k]; save() }
</script>

<template>
  <div>
    <h1>Sổ câu sai</h1>
    <p class="sub">Gộp từ mọi đề. Làm đúng lại một lần thì câu tự ra khỏi sổ.</p>
    <div v-if="ses" class="note"><p>Đang làm lại dở: {{ answered(ses) }}/{{ ses.items.length }} câu.</p><RouterLink class="btn primary" to="/do/wrong">Làm tiếp</RouterLink></div>
    <div v-if="!all.length" class="empty"><p>Chưa có câu sai nào.</p><RouterLink class="btn" to="/">Chọn đề để làm</RouterLink></div>
    <template v-else>
      <div class="acts">
        <label>Chủ đề <select v-model="topic"><option value="">Tất cả ({{ all.length }})</option><option v-for="[t, n] in topics" :key="t" :value="t">{{ t }} ({{ n }})</option></select></label>
        <button type="button" class="btn primary" id="go" @click="go">Làm lại {{ list.length }} câu</button>
      </div>
      <details v-for="x in list" :key="x.k" class="wr">
        <summary><span class="topic">{{ x.q.topic }} · sai {{ x.w.n }} lần</span><span v-html="rich(x.q.q)"></span></summary>
        <pre v-if="x.q.code">{{ x.q.code }}</pre>
        <p><b>Đáp án:</b> <span v-html="rich(x.q.options[x.q.answer])"></span></p>
        <p v-html="rich(x.q.explain)"></p>
        <button type="button" class="link" @click="remove(x.k)">Bỏ khỏi sổ</button>
      </details>
    </template>
  </div>
</template>
