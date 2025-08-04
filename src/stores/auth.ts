import { defineStore } from 'pinia'
import { ref } from 'vue'
import { refreshToken as apiRefreshToken } from '../api/auth'

export const useAuthStore = defineStore('auth', () => {
  const isLogin = ref(false)
  const showLoginDialog = ref(false)
  const token = ref('')
  const userInfo = ref({
    id: '',
    nickname: '',
    signature: '',
    profession: '',
    userIntro: '',
    avatar: '',
  })

  // 检查token是否过期
  function isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]))
      const expirationTime = payload.exp * 1000
      return Date.now() > expirationTime
    } catch {
      return true
    }
  }
  async function checkTokenBeforeRequest() {
    if (token.value && isTokenExpired(token.value)) {
      try {
        await refreshToken()
      } catch (error) {
        clearToken()
        showLoginDialog.value = true
        throw error
      }
    }
  }
  // 刷新token
  async function refreshToken(): Promise<void> {
  try {
    const data = await apiRefreshToken(token.value)
    if (data.status === 0) {
      setToken(data.data.token)
    } else {
      clearToken()
      showLoginDialog.value = true
      throw new Error(data.message || '刷新token失败')
    }
  } catch (error) {
    clearToken()
    showLoginDialog.value = true
    throw error
  }
}

  function setLogin(val: boolean) {
    isLogin.value = val
  }

  function setShowLoginDialog(val: boolean) {
    showLoginDialog.value = val
  }

  function setToken(val: string) {
    token.value = val
    isLogin.value = true
    localStorage.setItem('token', val)
  }

  function clearToken() {
    token.value = ''
    isLogin.value = false
    userInfo.value = {
      id: '',
      nickname: '',
      signature: '',
      profession: '',
      userIntro: '',
      avatar: '',
    }
    localStorage.removeItem('token')
  }

  function initToken() {
  const savedToken = localStorage.getItem('token')
  if (savedToken) {
    token.value = savedToken
    // 直接设置为登录状态，避免额外的验证请求
    isLogin.value = true
    
    // 检查token是否过期
    if (isTokenExpired(savedToken)) {
      refreshToken().catch(() => {
        clearToken()
        showLoginDialog.value = true
      })
    }
  }
}
  return { isLogin, showLoginDialog, token, setLogin, setShowLoginDialog, setToken, clearToken, initToken, userInfo, isTokenExpired, refreshToken,checkTokenBeforeRequest }
})