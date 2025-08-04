
const apiHost = 'http://localhost:3000';

interface IResponse<T> {
  /** 业务状态码 */
  status: number
  message: string
  data: T
}

export interface Comment {
  id: number
  content: string
  user_id: number
  username: string
  nickname: string
  parent_id: number
  article_id: number
  replies: Comment[]
}

export interface AddCommentParams {
  content: string
  article_id: number
  article_type: string
  parent_id: number
}

// 提取公共请求头设置
const getAuthHeaders = (token: string) => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${token.trim()}`
})

export async function getComments(articleId: number, articleType: string) {
  try {
    const res = await fetch(`${apiHost}/api/comment/list?article_id=${articleId}&article_type=${articleType}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    if (!res.ok) {
      throw new Error(`HTTP错误! 状态码: ${res.status}`)
    }

    const data: IResponse<Comment[]> = await res.json()
    return data
  } catch (error) {
    console.error('获取评论失败:', error)
    throw error
  }
}

export async function addComment(params: AddCommentParams, token: string) {
  try {
    const res = await fetch(`${apiHost}/my/comment/add`, {
      method: 'POST',
      headers: getAuthHeaders(token),
      body: JSON.stringify(params)
    })

    if (!res.ok) {
      throw new Error(`HTTP错误! 状态码: ${res.status}`)
    }

    const data: IResponse<Comment> = await res.json()
    return data
  } catch (error) {
    console.error('添加评论失败:', error)
    throw error
  }
}