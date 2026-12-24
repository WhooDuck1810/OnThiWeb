<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { readText } from '../lib/core.js'
import { readFile, restoreBackup, setPending } from '../lib/importer.js'
import { backup } from '../lib/store.js'
import { download } from '../lib/ui.js'

const router = useRouter()
const status = ref(''), errors = ref([]), ready = ref(0), over = ref(false), text = ref(''), busy = ref(false)
async function take(files) {
  files = [...files]
  if (busy.value || !files.length) return
  busy.value = true; errors.value = []; ready.value = 0
  const list = []; let restored = false
  for (const f of files) {
    try {
      const r = await readFile(f, t => { status.value = t })
      if (r.kind === 'backup') restored = await restoreBackup(r.data) || restored; else list.push(r)
    } catch (e) { errors.value.push({ name: f.name, msg: e.message || String(e) }) }
  }
  busy.value = false; status.value = ''
  if (router.currentRoute.value.name !== 'import') return
  if (list.length) setPending(list)
  if (errors.value.length) ready.value = list.length
  else if (list.length) router.push('/preview')
  else if (restored) router.push('/')
}
function pick(e) { take(e.target.files); e.target.value = '' }
async function paste() {
  errors.value = []
  try {
    const r = readText(text.value, '')
    if (r.kind === 'backup') { if (await restoreBackup(r.data)) router.push('/'); return }
    setPending([r]); router.push('/preview')
  } catch (e) { errors.value = [{ name: 'Nội dung dán', msg: e.message }] }
}
const saveBackup = () => download(`onthi-sao-luu-${new Date().toISOString().slice(0, 10)}.json`, backup())
</script>

<template>
  <div>
    <h1>Nhập file</h1>
    <p class="sub">Đề: PDF, JSON, TXT. Card: MD, TXT. File chỉ nằm trong browser này, không gửi đi đâu.</p>
    <label class="drop" :class="{ over }" @dragover.prevent="over = true" @dragleave="over = false" @drop.prevent="over = false; take($event.dataTransfer.files)">
      <input type="file" multiple accept=".pdf,.json,.md,.markdown,.txt" :disabled="busy" @change="pick"><b>Chọn file</b><span>hoặc kéo thả vào đây</span>
    </label>
    <p role="status">{{ status }}</p>
    <div role="alert"><p v-for="e in errors" :key="e.name" class="error"><b>{{ e.name }}</b>: {{ e.msg }}</p></div>
    <RouterLink v-if="ready" class="btn primary" to="/preview">Xem trước {{ ready }} file còn lại</RouterLink>
    <form class="panel" @submit.prevent="paste">
      <label for="txt">Hoặc dán chữ</label>
      <textarea id="txt" v-model="text" rows="8" placeholder="1. Câu hỏi&#10;A. …&#10;B. …&#10;C. …&#10;D. …&#10;Đáp án: B&#10;Giải thích: …"></textarea>
      <button class="btn primary" type="submit">Đọc nội dung</button>
    </form>
    <h2>Sao lưu</h2>
    <p class="sub">Gồm đề và card đã nhập, điểm, câu sai, đánh dấu card. Muốn khôi phục thì chọn file sao lưu ở ô phía trên.</p>
    <button type="button" class="btn" id="bk" @click="saveBackup">Tải bản sao lưu</button>
  </div>
</template>
