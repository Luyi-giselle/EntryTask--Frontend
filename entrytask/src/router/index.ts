import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'HomePage',
      component: () => import('../views/HomePage.vue'),
    },
    {
      path: '/loginAndRegister',
      name: 'LoginAndRegister',
      component: () => import('../views/LoginAndRegister.vue'),
    },
    {
      path: '/showUser',
      name: 'showUser',
      component: () => import('../views/showUser.vue'),
    },
    {
      path: '/createArticle',
      name: 'CreateArticle',
      component: () => import('../views/CreateArticle.vue'),
    },
    {
      path: '/poemDetail',
      name: 'PoemDetail',
      component: () => import('../views/PoemDetail.vue'),
    },
    {
      path: '/articleDetail/:id',
      name: 'ArticleDetail',
      component: () => import('../views/ArticleDetail.vue'),
    },
    {
      path: '/poetDetail/:name',
      name: 'poetDetail',
      component: () => import('../views/poetDetail.vue'),
    },
  ],
})

export default router
