// 添加缺失的apiHost定义
const apiHost = 'http://127.0.0.1:3000'

/** 业务状态码 */
interface IResponse<T> {
  status: number
  message: string
  data: T
}

/** 登录响应数据 */
interface ILoginResponse {
  token: string
  username: string
}

/** 注册响应数据 */
interface IRegisterResponse {
  username: string
}

/** 注册参数 */
interface IRegisterParams {
  username: string
  password: string
}

/** 登录参数 */
interface ILoginParams {
  username: string
  password: string
}

export async function register(params: IRegisterParams) {
  const res = await fetch(`${apiHost}/api/register`, {
    method: 'POST',
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params),
  })
  const data: IResponse<IRegisterResponse> = await res.json()
  return data
}

export async function login(params: ILoginParams) {
  const res = await fetch(`${apiHost}/api/login`, {
    method: 'POST',
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params)
  })
  const data: IResponse<ILoginResponse> = await res.json()
  return data
}

// 添加刷新token的API函数
export async function refreshToken(oldToken: string) {
  const res = await fetch(`${apiHost}/api/refresh`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      oldToken
    })
  })
  
  // 添加错误处理，检查响应状态
  if (!res.ok) {
    throw new Error(`HTTP错误! 状态码: ${res.status}`)
  }
  
  const data: IResponse<{ token: string }> = await res.json()
  return data
}

