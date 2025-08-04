import { useAuthStore } from '@/stores/auth'

const apiHost = 'http://127.0.0.1:3000'

interface IResponse<T> {
  /** 业务状态码 */
  status: number
  message: string
  data: T
}

export interface IUser {
  /** 用户ID */
  id: number
  /** 昵称 */
  nickname: string
  /** 个性签名 */
  signature: string
  /** 职业 */
  profession: string
  /** 个人介绍 */
  userIntro: string
  /** 头像 */
  avatar: string
}

export async function getUser() {
  const authStore = useAuthStore()
  
  // 检查登录状态
  if (!authStore.isLogin || !authStore.token) {
    throw new Error('用户未登录，无法获取用户信息')
  }

  const res = await fetch(`${apiHost}/my/userinfo`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${authStore.token.trim()}`
    },
    credentials: 'include'
  });

  if (!res.ok) {
    throw new Error(`HTTP错误! 状态码: ${res.status}`)
  }

  const data: IResponse<IUser> = await res.json()
  if (data.status !== 0) {
    throw new Error(data.message || '获取用户信息失败')
  }
  return data
}
