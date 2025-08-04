import { useAuthStore } from '@/stores/auth'

const apiHost = 'http://127.0.0.1:3000'

/** 业务状态码 */
interface IResponse<T> {
  status: number
  message: string
  data: T
}

/** 发布响应数据 */
interface IPublishResponse {
  id: number
  title: string
  content: string
  pub_date: number
  author_id: number
}

/** 发布参数 */
interface IPublishParams {
  title: string
  content: string
}

export async function publish(params: IPublishParams) {
  const authStore = useAuthStore()
  const res = await fetch(`${apiHost}/my/publish`, {
    method: 'POST',
    cache: 'no-store',
    headers: {
        'Authorization': `Bearer ${authStore.token}`,
        'Content-Type': 'application/json'
    },
    body: JSON.stringify(params),
  })
  const data: IResponse<IPublishResponse> = await res.json()
  return data
}   