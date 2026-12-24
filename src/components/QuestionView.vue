<script setup>
import { rich } from '../lib/core.js'
import { LETTERS } from '../lib/quiz.js'
// shown: hiện đáp án; live: bấm chọn được
const props = defineProps({ item: Object, q: Object, n: Number, shown: Boolean, live: Boolean })
defineEmits(['choose'])
const good = o => props.shown && o === props.q.answer
const bad = o => props.shown && o === props.item.a && o !== props.q.answer
</script>

<!-- v-html ở đây chỉ nhận chuỗi đã qua rich() -->
<template>
  <article class="q">
    <p class="topic"><template v-if="n">Câu {{ n }} · </template>{{ q.topic }}</p>
    <div class="stem" v-html="rich(q.q)"></div>
    <pre v-if="q.code">{{ q.code }}</pre>
    <div class="opts">
      <component :is="live && !shown ? 'button' : 'div'" v-for="(o, pos) in item.perm" :key="o" class="opt"
        :type="live && !shown ? 'button' : null" :aria-pressed="live && !shown ? item.a === o : null"
        :class="{ sel: item.a === o, ok: good(o), bad: bad(o) }" @click="live && !shown && $emit('choose', pos)">
        <span class="let">{{ LETTERS[pos] }}</span><span class="ot" v-html="rich(q.options[o])"></span>
        <span v-if="good(o)" class="mark">Đúng</span><span v-else-if="bad(o)" class="mark">Bạn chọn</span>
      </component>
    </div>
    <div v-if="shown" class="explain" :class="item.a === q.answer ? 'ok' : 'bad'">
      <b v-if="item.a === q.answer">Đúng. </b>
      <b v-else>{{ item.a == null ? 'Bỏ trống' : 'Sai' }}. Đáp án: {{ LETTERS[item.perm.indexOf(q.answer)] }}. </b>
      <span v-html="rich(q.explain) || 'Câu này chưa có giải thích.'"></span>
    </div>
  </article>
</template>
