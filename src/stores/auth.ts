import { defineStore } from 'pinia'
import { ref } from 'vue'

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
      const response = await fetch('http://127.0.0.1:3000/api/refresh', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token: token.value
        })
      })
      const data = await response.json()
      if (data.status === 0) {
        setToken(data.token)
      } else {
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
    localStorage.removeItem('token')
  }

  function initToken() {
    const savedToken = localStorage.getItem('token')
    if (savedToken) {
      token.value = savedToken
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
