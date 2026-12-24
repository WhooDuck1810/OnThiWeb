<script setup>
import { computed, nextTick, reactive, ref } from 'vue'
import ClashChoice from './ClashChoice.vue'
import { blocking, issues, rich } from '../lib/core.js'
import { LETTERS } from '../lib/quiz.js'
import { ask, toast } from '../lib/ui.js'

const props = defineProps({ src: Object, pdf: Boolean, edit: Boolean, clash: Boolean }), emit = defineEmits(['save', 'cancel'])
let uid = 0
const wrap = (q, open) => ({ uid: uid++, open: open || issues(q).length > 0, q: { code: '', ...JSON.parse(JSON.stringify(q)) } })
const d = reactive({ title: props.src.title, course: props.src.course, minutes: props.src.minutes, rows: props.src.questions.map(q => wrap(q)) })
const snap = () => JSON.stringify([d.title, d.course, d.minutes, d.rows.map(r => r.q)]), before = snap()
const only = ref(false), replace = ref(false), list = ref(null)
const bad = computed(() => d.rows.filter(r => blocking(r.q)).length)
const warn = computed(() => d.rows.filter(r => issues(r.q).length).length)
const withAns = computed(() => d.rows.filter(r => r.q.answer != null).length)
const show = r => !only.value || r.open || issues(r.q).length > 0

function rmOption(q, k) { q.options.splice(k, 1); q.answer = q.answer === k ? null : q.answer > k ? q.answer - 1 : q.answer }
async function rm(i) { if (await ask(`Xoá câu ${i + 1}?`, 'Các câu sau sẽ được đánh số lại.', 'Xoá', true)) d.rows.splice(i, 1) }
async function add() {
  d.rows.push(wrap({ topic: 'Chung', q: '', options: ['', '', '', ''], answer: null, explain: '' }, true))
  await nextTick(); list.value.lastElementChild.querySelector('textarea').focus()
}
async function cancel() { if (snap() === before || await ask('Bỏ các thay đổi?', 'Những gì vừa sửa sẽ mất.', 'Bỏ thay đổi', true)) emit('cancel') }
async function save() {
  const n = d.rows.length - bad.value
  if (!n) return toast('Chưa có câu nào đủ nội dung, lựa chọn và đáp án để lưu.')
  if (bad.value && !await ask(`Bỏ ${bad.value} câu chưa hoàn chỉnh?`, 'Các câu thiếu nội dung, lựa chọn hoặc đáp án sẽ không được lưu. Chọn “Quay lại” để điền cho đủ.', `Lưu ${n} câu`)) {
    only.value = true; d.rows.forEach(r => { r.open = blocking(r.q) }); return
  }
  emit('save', { type: 'quiz', id: props.src.id, title: d.title.trim() || props.src.title, course: d.course.trim(), minutes: d.minutes, questions: JSON.parse(JSON.stringify(d.rows.map(r => r.q).filter(q => !blocking(q)))) }, replace.value)
}
</script>

<template>
  <div>
    <h1>{{ edit ? 'Sửa đề' : 'Xem trước đề' }}</h1>
    <p v-if="pdf" class="sub">Đọc tự động từ PDF nên hãy lướt qua một lượt, nhất là công thức và code.</p>
    <div class="panel row">
      <label class="wide">Tên đề<input v-model="d.title"></label><label>Môn<input v-model="d.course"></label><label>Phút<input v-model="d.minutes" type="number" min="1" max="600"></label>
    </div>
    <ClashChoice v-if="clash" :id="src.id" v-model="replace" />
    <p id="sum"><b>{{ d.rows.length }} câu</b>, {{ withAns }} câu có đáp án.
      <span v-if="warn" class="warn">{{ warn }} câu cần xem lại<template v-if="bad">, trong đó {{ bad }} câu chưa chấm được</template>.</span><template v-else> Không thấy vấn đề nào.</template></p>
    <div class="acts stick">
      <button type="button" class="btn primary" id="save" @click="save">Lưu đề</button><button type="button" class="btn" @click="cancel">{{ edit ? 'Huỷ' : 'Bỏ qua' }}</button>
      <label class="check"><input v-model="only" type="checkbox">Chỉ câu cần xem lại</label>
    </div>
    <div ref="list" class="list">
      <template v-for="(r, i) in d.rows" :key="r.uid">
        <article v-if="show(r)" class="q ed" :class="{ open: r.open, flagged: issues(r.q).length }">
          <p class="topic">Câu {{ i + 1 }} · {{ r.q.topic }}</p>
          <p v-if="issues(r.q).length" class="warn">Cần xem: {{ issues(r.q).join('; ') }}</p>
          <template v-if="!r.open">
            <div class="stem" v-html="rich(r.q.q)"></div>
            <pre v-if="r.q.code">{{ r.q.code }}</pre>
            <ol class="mini"><li v-for="(o, k) in r.q.options" :key="k" :class="{ ok: k === r.q.answer }">{{ LETTERS[k] }}. <span v-html="rich(o)"></span><template v-if="k === r.q.answer"> ✓</template></li></ol>
            <p v-if="r.q.explain" class="sub" v-html="rich(r.q.explain)"></p>
            <button type="button" class="link" @click="r.open = true">Sửa</button>
          </template>
          <template v-else>
            <label>Câu hỏi<textarea v-model="r.q.q" rows="3"></textarea></label>
            <label>Code (không bắt buộc)<textarea v-model="r.q.code" rows="2" class="mono" spellcheck="false"></textarea></label>
            <fieldset>
              <legend>Lựa chọn, chấm tròn là đáp án đúng</legend>
              <div v-for="(o, k) in r.q.options" :key="k" class="eo">
                <input v-model="r.q.answer" type="radio" :name="'a' + r.uid" :value="k" :aria-label="LETTERS[k] + ' là đáp án đúng'"><span>{{ LETTERS[k] }}</span>
                <input v-model="r.q.options[k]" type="text" :aria-label="'Lựa chọn ' + LETTERS[k]"><button type="button" class="link" :aria-label="'Xoá lựa chọn ' + LETTERS[k]" @click="rmOption(r.q, k)">✕</button>
              </div>
              <button v-if="r.q.options.length < 8" type="button" class="link" @click="r.q.options.push('')">Thêm lựa chọn</button>
            </fieldset>
            <label>Giải thích<textarea v-model="r.q.explain" rows="3"></textarea></label>
            <label>Chủ đề<input v-model="r.q.topic"></label>
            <p class="sub">Dùng được &lt;b&gt; &lt;i&gt; &lt;code&gt; &lt;sub&gt; &lt;sup&gt;.</p>
            <div class="acts"><button type="button" class="btn" @click="r.open = false">Xong</button><button type="button" class="link danger" @click="rm(i)">Xoá câu này</button></div>
          </template>
        </article>
      </template>
    </div>
    <button type="button" class="btn" @click="add">Thêm câu</button>
  </div>
</template>
