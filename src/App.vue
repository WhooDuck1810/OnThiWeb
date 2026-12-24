<script setup>
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { ui } from './lib/ui.js'
import { save } from './lib/store.js'

const dlg = ref(null)
watch(() => ui.dialog, async d => {
  if (!d) { if (dlg.value.open) dlg.value.close(); return }
  await nextTick()
  if (!dlg.value.open) dlg.value.showModal()
})
function theme() {
  const r = document.documentElement
  const dark = r.dataset.theme ? r.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches
  r.dataset.theme = dark ? 'light' : 'dark'
  try { localStorage.setItem('onthiweb.theme', r.dataset.theme) } catch { /* không lưu được */ }
}
const noDrop = e => e.preventDefault() // thả file trượt ra ngoài ô thì browser không rời trang
onMounted(() => { window.addEventListener('dragover', noDrop); window.addEventListener('drop', noDrop); window.addEventListener('pagehide', save) })
onUnmounted(() => { window.removeEventListener('dragover', noDrop); window.removeEventListener('drop', noDrop); window.removeEventListener('pagehide', save) })
</script>

<template>
  <header class="top">
    <RouterLink class="brand" to="/">Ôn thi</RouterLink>
    <nav aria-label="Chính">
      <RouterLink to="/wrong">Câu sai</RouterLink>
      <RouterLink to="/history">Lịch sử</RouterLink>
      <RouterLink to="/import">Nhập file</RouterLink>
    </nav>
    <button class="icon" type="button" aria-label="Đổi nền sáng/tối" title="Đổi nền sáng/tối" @click="theme">◐</button>
  </header>
  <RouterView v-slot="{ Component, route }">
    <main :class="'v-' + String(route.name)"><component :is="Component" :key="route.fullPath" /></main>
  </RouterView>
  <div id="toast" role="status" aria-live="polite" :class="{ on: ui.toast }">{{ ui.toast }}</div>
  <dialog ref="dlg" @cancel.prevent="ui.dialog?.done(false)">
    <template v-if="ui.dialog">
      <h2>{{ ui.dialog.title }}</h2>
      <p>{{ ui.dialog.body }}</p>
      <div class="acts">
        <button type="button" class="btn" @click="ui.dialog.done(false)">Quay lại</button>
        <button type="button" class="btn" :class="ui.dialog.danger ? 'red' : 'primary'" autofocus @click="ui.dialog.done(true)">{{ ui.dialog.yes }}</button>
      </div>
    </template>
  </dialog>
</template>
