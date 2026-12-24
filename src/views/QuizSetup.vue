<script setup>
import { computed, reactive, watch } from 'vue'
import { useRouter } from 'vue-router'
import NotFound from '../components/NotFound.vue'
import { db, getSet, hasSeed, isSeed, removeSet } from '../lib/store.js'
import { answered, makeItem, shuffle, start } from '../lib/quiz.js'
import { ask, download, toast } from '../lib/ui.js'

const props = defineProps({ id: String }), router = useRouter()
const found = getSet(props.id), set = found?.type === 'quiz' ? found : null
const src = 'set:' + props.id, ses = computed(() => db.sessions[src])
const topics = set ? [...new Set(set.questions.map(q => q.topic))] : []
const f = reactive({ mode: 'practice', minutes: set?.minutes, n: set?.questions.length, mixQ: false, mixO: false, topics: [...topics] })
const pool = computed(() => set.questions.filter(q => f.topics.includes(q.topic)))
watch(() => f.topics, () => { f.n = pool.value.length })

async function go() {
  let qs = pool.value
  if (!qs.length) return toast('Chọn ít nhất một chủ đề.')
  if (ses.value && answered(ses.value) && !await ask('Bỏ bài đang làm dở?', `Bài cũ đã trả lời ${answered(ses.value)} câu sẽ không được chấm.`, 'Bắt đầu lại')) return
  const n = Math.min(qs.length, Math.max(1, Math.round(f.n) || qs.length))
  if (n < qs.length) { const pick = new Set(shuffle([...qs]).slice(0, n)); qs = qs.filter(q => pick.has(q)) } // giữ thứ tự gốc
  if (f.mixQ) qs = shuffle([...qs])
  start(src, set.title, f.mode, qs.map(q => makeItem(props.id, q, f.mixO)), f.mode === 'exam' ? Math.min(600, Math.max(1, +f.minutes || set.minutes)) * 60 : 0)
}
function exportJson() {
  const { type, id, title, course, minutes, questions } = set
  download(id + '.json', JSON.stringify({ type, id, title, course, minutes, questions }, null, 1))
}
async function del() {
  if (!await ask(hasSeed(props.id) ? 'Bỏ bản đã sửa, về bản gốc?' : 'Xoá đề này?', 'Bài làm dở và câu sai của đề này cũng mất. Muốn giữ thì tải JSON trước.', 'Xoá', true)) return
  removeSet(props.id); router.push('/')
}
</script>

<template>
  <NotFound v-if="!set" />
  <div v-else>
    <h1>{{ set.title }}</h1>
    <p class="sub">{{ set.questions.length }} câu<template v-if="set.course"> · {{ set.course }}</template></p>
    <div v-if="ses" class="note">
      <p>Đang làm dở: {{ ses.mode === 'exam' ? 'thi' : 'luyện' }}, đã trả lời {{ answered(ses) }}/{{ ses.items.length }} câu.</p>
      <RouterLink class="btn primary" :to="{ name: 'do', params: { src } }">Làm tiếp</RouterLink>
    </div>
    <form class="panel" @submit.prevent="go">
      <fieldset class="modes">
        <legend>Chế độ</legend>
        <label><input v-model="f.mode" type="radio" value="practice"><span><b>Luyện</b>Chọn xong thấy đúng/sai và giải thích ngay</span></label>
        <label><input v-model="f.mode" type="radio" value="exam"><span><b>Thi</b>Đếm giờ, nộp bài rồi mới chấm</span></label>
      </fieldset>
      <div class="row">
        <label v-if="f.mode === 'exam'">Thời gian (phút)<input v-model="f.minutes" type="number" min="1" max="600"></label>
        <label>Số câu<input v-model="f.n" type="number" min="1" :max="pool.length || 1"></label>
      </div>
      <label class="check"><input v-model="f.mixQ" type="checkbox">Xáo câu</label>
      <label class="check"><input v-model="f.mixO" type="checkbox">Xáo đáp án</label>
      <details v-if="topics.length > 1">
        <summary>Chọn chủ đề</summary>
        <button type="button" class="link" @click="f.topics = f.topics.length ? [] : [...topics]">{{ f.topics.length ? 'Bỏ chọn hết' : 'Chọn hết' }}</button>
        <div class="topics"><label v-for="t in topics" :key="t" class="check"><input v-model="f.topics" type="checkbox" :value="t">{{ t }}</label></div>
      </details>
      <button class="btn primary big" type="submit">{{ ses ? 'Bắt đầu lại từ đầu' : 'Bắt đầu' }}</button>
    </form>
    <p class="links">
      <RouterLink :to="'/edit/' + id">Xem và sửa câu hỏi</RouterLink>
      <button type="button" class="link" @click="exportJson">Tải JSON</button>
      <button v-if="!isSeed(id)" type="button" class="link danger" @click="del">{{ hasSeed(id) ? 'Bỏ bản đã sửa, về bản gốc' : 'Xoá đề này' }}</button>
    </p>
  </div>
</template>
