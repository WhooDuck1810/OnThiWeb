<script setup>
import { useRouter } from 'vue-router'
import NotFound from '../components/NotFound.vue'
import QuizEditor from '../components/QuizEditor.vue'
import { getSet, putSet } from '../lib/store.js'
import { toast } from '../lib/ui.js'
const props = defineProps({ id: String }), router = useRouter()
const found = getSet(props.id), set = found?.type === 'quiz' ? found : null
function save(d) { if (putSet(props.id, d)) { toast('Đã lưu.'); router.push('/quiz/' + props.id) } }
</script>

<template>
  <NotFound v-if="!set" />
  <QuizEditor v-else :src="set" edit @save="save" @cancel="router.push('/quiz/' + id)" />
</template>
