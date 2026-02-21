import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { storeToRefs } from 'pinia'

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
      meta: { requiresAuth: true },
    },
    {
      path: '/createArticle',
      name: 'CreateArticle',
      component: () => import('../views/CreateArticle.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/poemRecommend',
      name: 'poemRecommend',
      component: () => import('../views/PoemRecommendl.vue'),
    },
    {
      path: '/poemDetail/:id',
      name: 'poemDetail',
      component: () => import('../views/PoemDetail.vue'),
    },
    {
      path: '/poetDetail/:name',
      name: 'poetDetail',
      component: () => import('../views/poetDetail.vue'),
    },
    {
      path: '/ciRecommend',
      name: 'ciRecommend',
      component: () => import('../views/CiRecommend.vue'),
    },
    {
      path: '/quRecommend',
      name: 'quRecommend',
      component: () => import('../views/QuRecommend.vue'),
    },
    {
      path: '/quDetail:id',
      name: 'quDetail',
      component: () => import('../views/QuDetail.vue'),
    },
    {
      path: '/ciDetail:id',
      name: 'ciDetail',
      component: () => import('../views/CiDetail.vue'),
    },
    {
      path: '/searchResults',
      name: 'searchResults',
      component: () => import('../views/searchResults.vue'),
    }
  ],
})

// 添加路由守卫
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()
  const { isLogin, showLoginDialog } = storeToRefs(authStore)
  const { token } = authStore

  // 初始化token（使用await确保完成）
  if (!isLogin.value && localStorage.getItem('token')) {
    await authStore.initToken()
  }

  // 需要认证的路由
  if (to.meta.requiresAuth) {
    if (isLogin.value) {
      // 检查token是否过期
      if (authStore.isTokenExpired(token)) {
        try {
          // 尝试刷新token
          await authStore.refreshToken()
          next()
        } catch {
          // 刷新失败，跳转到登录
          showLoginDialog.value = true
          next(false)
        }
      } else {
        next()
      }
    } else {
      // 未登录，显示登录对话框
      showLoginDialog.value = true
      next(false)
    }
  } else {
    next()
  }
})

export default router
