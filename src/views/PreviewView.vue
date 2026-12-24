<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import CardPreview from '../components/CardPreview.vue'
import QuizEditor from '../components/QuizEditor.vue'
import { pending, shiftPending } from '../lib/importer.js'
import { exists, freeId, putSet } from '../lib/store.js'
import { toast } from '../lib/ui.js'

const router = useRouter(), cur = computed(() => pending.list[0])
if (!cur.value) router.replace('/import')
const clash = computed(() => cur.value && exists(cur.value.data.id))
function save(set, replace) {
  const id = clash.value && !replace ? freeId(cur.value.data.id) : cur.value.data.id
  if (!putSet(id, set)) return
  toast('Đã lưu.'); shiftPending()
  if (!cur.value) router.push(`/${set.type === 'cards' ? 'cards' : 'quiz'}/${id}`)
}
function skip() { shiftPending(); if (!cur.value) router.push('/import') }
</script>

<template>
  <div v-if="cur">
    <p v-if="pending.list.length > 1" class="sub">Còn {{ pending.list.length }} file cần xem.</p>
    <CardPreview v-if="cur.kind === 'cards'" :key="'c' + pending.n" :src="cur" :clash="clash" @save="save" @cancel="skip" />
    <QuizEditor v-else :key="'q' + pending.n" :src="cur.data" :pdf="cur.pdf" :clash="clash" @save="save" @cancel="skip" />
  </div>
</template>
