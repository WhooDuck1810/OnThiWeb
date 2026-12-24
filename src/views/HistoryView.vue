<script setup>
import { db, save } from '../lib/store.js'
import { clock, ten, when } from '../lib/quiz.js'
import { ask } from '../lib/ui.js'
async function clear() { if (await ask('Xoá toàn bộ lịch sử?', 'Sổ câu sai vẫn giữ nguyên.', 'Xoá', true)) { db.history = []; save() } }
</script>

<template>
  <div>
    <h1>Lịch sử điểm</h1>
    <div v-if="!db.history.length" class="empty"><p>Chưa có bài nào được chấm.</p><RouterLink class="btn" to="/">Chọn đề để làm</RouterLink></div>
    <template v-else>
      <table class="hist">
        <thead><tr><th>Đề</th><th>Chế độ</th><th class="num">Đúng</th><th class="num">Điểm</th></tr></thead>
        <tbody><tr v-for="x in db.history" :key="x.id">
          <td><RouterLink :to="'/result/' + x.id">{{ x.title }}</RouterLink><small>{{ when(x.at) }} · {{ clock(x.secs) }}</small></td>
          <td>{{ x.mode === 'exam' ? 'Thi' : 'Luyện' }}</td><td class="num">{{ x.ok }}/{{ x.total }}</td><td class="num"><b>{{ ten(x.ok, x.total) }}</b></td>
        </tr></tbody>
      </table>
      <p class="links"><button type="button" class="link danger" @click="clear">Xoá lịch sử</button></p>
    </template>
  </div>
</template>
