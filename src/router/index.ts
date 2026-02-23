import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'editor',
      redirect: '/editor',
    },
    {
      path: '/editor',
      name: 'editor-view',
      component: () => import('../views/EditorView.vue'),
    },
  ],
})

export default router
