import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from './views/HomeView.vue'
import QuizSetup from './views/QuizSetup.vue'
import QuizRun from './views/QuizRun.vue'
import ResultView from './views/ResultView.vue'
import WrongView from './views/WrongView.vue'
import HistoryView from './views/HistoryView.vue'
import DeckView from './views/DeckView.vue'
import ImportView from './views/ImportView.vue'
import PreviewView from './views/PreviewView.vue'
import EditView from './views/EditView.vue'

const router = createRouter({
  history: createWebHashHistory(),
  scrollBehavior: (to, from, saved) => saved || { top: 0 },
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/quiz/:id', name: 'quiz', component: QuizSetup, props: true },
    { path: '/do/:src', name: 'do', component: QuizRun, props: true },
    { path: '/result/:id', name: 'result', component: ResultView, props: true },
    { path: '/wrong', name: 'wrong', component: WrongView, meta: { title: 'Câu sai' } },
    { path: '/history', name: 'history', component: HistoryView, meta: { title: 'Lịch sử' } },
    { path: '/cards/:id', name: 'cards', component: DeckView, props: true },
    { path: '/import', name: 'import', component: ImportView, meta: { title: 'Nhập file' } },
    { path: '/preview', name: 'preview', component: PreviewView, meta: { title: 'Xem trước' } },
    { path: '/edit/:id', name: 'edit', component: EditView, props: true, meta: { title: 'Sửa đề' } },
    { path: '/:rest(.*)', redirect: '/' },
  ],
})
router.afterEach(to => { document.title = (to.meta.title ? to.meta.title + ' – ' : '') + 'Ôn thi' })
export default router
