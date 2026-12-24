<script setup>
import { computed, ref } from 'vue'
import CardContent from './CardContent.vue'
import ClashChoice from './ClashChoice.vue'
import { parseCards } from '../lib/core.js'
const props = defineProps({ src: Object, clash: Boolean }), emit = defineEmits(['save', 'cancel'])
const md = ref(props.src.text), replace = ref(false)
const d = computed(() => parseCards(md.value, props.src.data.title))
const chapters = computed(() => new Set(d.value.cards.map(c => c.chapter)).size)
const blank = c => !c.body && !c.trap
const empty = computed(() => d.value.cards.filter(blank).length)
function save() {
  // file không có tiêu đề thì ghi tên file vào làm tiêu đề
  const named = parseCards(md.value, '\0').title !== '\0'
  emit('save', { type: 'cards', text: named ? md.value : `---\ntype: cards\ntitle: ${d.value.title}\n---\n${md.value}` }, replace.value)
}
</script>

<template>
  <div>
    <h1>Xem trước card</h1>
    <p id="sum"><b>{{ d.title }}</b>: {{ d.cards.length }} card, {{ chapters }} chương. <span v-if="empty" class="warn">{{ empty }} card chưa có nội dung.</span></p>
    <ClashChoice v-if="clash" :id="src.data.id" v-model="replace" />
    <div class="acts"><button type="button" class="btn primary" id="save" :disabled="!d.cards.length" @click="save">Lưu bộ card</button><button type="button" class="btn" @click="$emit('cancel')">Bỏ qua</button></div>
    <details class="panel"><summary>Sửa nội dung MD</summary><textarea v-model.lazy="md" rows="16" spellcheck="false" aria-label="Nội dung MD"></textarea></details>
    <details v-for="c in d.cards" :key="c.key" class="wr" :class="{ flagged: blank(c) }">
      <summary><span class="topic">{{ c.chapter }}</span><span>{{ c.front }}</span></summary><CardContent :card="c" />
    </details>
  </div>
</template>
