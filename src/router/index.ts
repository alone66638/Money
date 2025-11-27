import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '../store/user'
import { ElMessage } from 'element-plus'

const routes = [
  { path: '/login', component: () => import('../views/LoginView.vue') },
  { path: '/register', component: () => import('../views/RegisterView.vue') },
  { path: '/forgot', component: () => import('../views/ForgotView.vue') },
  { path: '/', component: () => import('../views/HomeView.vue'), meta: { auth: true } },
  { path: '/records', component: () => import('../views/RecordsView.vue'), meta: { auth: true } },
  { path: '/categories', component: () => import('../views/CategoriesView.vue'), meta: { auth: true } },
  { path: '/budgets', component: () => import('../views/BudgetsView.vue'), meta: { auth: true } },
  { path: '/advice', component: () => import('../views/AdviceView.vue'), meta: { auth: true } },
  { path: '/export', component: () => import('../views/ExportView.vue'), meta: { auth: true } },
  { path: '/profile', component: () => import('../views/ProfileView.vue'), meta: { auth: true } }
]

const router = createRouter({ history: createWebHistory(), routes })

router.beforeEach((to) => {
  const user = useUserStore()
  if (to.meta.auth && !user.currentUserId) { ElMessage.info('请先登录后使用该功能'); return '/login' }
  if ((to.path === '/login' || to.path === '/register') && user.currentUserId) return '/'
})

export default router
