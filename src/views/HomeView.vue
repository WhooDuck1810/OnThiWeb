<script setup>
import { computed } from 'vue'
import { allIds, db, getSet, isExtra, resolve } from '../lib/store.js'
import { answered, ten } from '../lib/quiz.js'

const sets = computed(() => allIds().map(getSet).filter(Boolean))
const quizzes = computed(() => sets.value.filter(s => s.type === 'quiz').map(s => {
  const h = db.history.filter(x => x.src === 'set:' + s.id && x.total), ex = h.filter(x => x.mode === 'exam')
  const best = ex.length ? Math.max(...ex.map(x => x.ok / x.total)) : null
  return { ...s, state: best != null ? 'Thi cao nhất ' + ten(best, 1) : h.length ? `Đã luyện ${h.length} lần` : 'Chưa làm' }
}))
const groups = computed(() => ({ main: quizzes.value.filter(s => !isExtra(s.id)), extra: quizzes.value.filter(s => isExtra(s.id)) }))
const decks = computed(() => sets.value.filter(s => s.type === 'cards').map(s => ({ id: s.id, title: s.title, n: s.cards.length, y: s.cards.filter(c => db.cards[s.id]?.[c.key] === 'y').length })))
const resume = computed(() => Object.values(db.sessions).sort((a, b) => b.at - a.at))
const wrong = computed(() => Object.values(db.wrong).filter(resolve).length)
</script>

<template>
  <div>
    <h1 class="vh">Trang chủ</h1>
    <RouterLink v-for="s in resume" :key="s.src" class="resume" :to="{ name: 'do', params: { src: s.src } }">
      <span><b>Làm tiếp</b> {{ s.title }}</span><span class="num">{{ answered(s) }}/{{ s.items.length }} câu</span>
    </RouterLink>
    <h2>Đề</h2>
    <div class="tiles">
      <RouterLink v-for="s in groups.main" :key="s.id" class="tile" :to="'/quiz/' + s.id">
        <b>{{ s.title }}</b><span>{{ s.questions.length }} câu · {{ s.minutes }} phút</span><span>{{ s.state }}</span>
      </RouterLink>
    </div>
    <h2>Card</h2>
    <div class="tiles">
      <RouterLink v-for="s in decks" :key="s.id" class="tile" :to="'/cards/' + s.id">
        <b>{{ s.title }}</b><span>{{ s.n }} card · đã nhớ {{ s.y }}</span><span class="bar"><i :style="{ width: (s.n ? s.y / s.n * 100 : 0) + '%' }"></i></span>
      </RouterLink>
    </div>
    <template v-if="groups.extra.length">
      <h2>Mở rộng</h2>
      <div class="tiles">
        <RouterLink v-for="s in groups.extra" :key="s.id" class="tile" :to="'/quiz/' + s.id">
          <b>{{ s.title }}</b><span>{{ s.questions.length }} câu · {{ s.minutes }} phút</span><span>{{ s.state }}</span>
        </RouterLink>
      </div>
    </template>
    <div class="more"><RouterLink class="btn" to="/wrong">Sổ câu sai ({{ wrong }})</RouterLink><RouterLink class="btn" to="/import">Nhập đề hoặc card</RouterLink></div>
  </div>
</template>
