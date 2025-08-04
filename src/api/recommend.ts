const apiHost = 'http://127.0.0.1:3000'

/** 业务状态码 */
interface IResponse<T> {
  status: number
  message: string
  data: T
}

export interface IPoem {
  /** 诗ID */
  id: number
  /** 标题 */
  title: string
  /** 作者 */
  author: string
  /** 朝代 */
  dynasty: string
  /** 内容 */
  content: string
  /** 赏析 */
  appreciation: string
}

export interface ICi {
  /** 词ID */
  id: number
  /** 标题 */
  title: string
  /** 作者 */
  author: string
  /** 朝代 */
  dynasty: string
  /** 内容 */
  content: string
  /** 赏析 */
  appreciation: string
}

export interface IQu {
  /** 曲ID */
  id: number
  /** 标题 */
  title: string
  /** 作者 */
  author: string
  /** 朝代 */
  dynasty: string
  /** 内容 */
  content: string
  /** 赏析 */
  appreciation: string
}

export interface IPoet {
  /** 诗人ID */
  id: number
  /** 姓名 */
  poetName: string
  /** 朝代 */
  dynastyName: string
  /** 诗派 */
  factionName: string
  /** 简介 */
  intro: string
  /** 作品 */
  works: string[]
}

export interface IFaction {
  /** 诗派ID */
  id: number
  /** 诗派 */
  factionName: string
  /** 代表诗人 */
  potes: string
  /** 朝代简介 */
  factionIntro: string
}

export interface IDynasty {
  /** 朝代ID */
  id: number
  /** 朝代 */
  dynastyName: string
  /** 起始年份 */
  startYear: number
  /** 终止年份 */
  endYear: number
  /** 历史简介 */
  historyDesc: number
}

export async function getPoemRecommend() {
  const res = await fetch(`${apiHost}/api/recommend/poem`, {
    method: 'GET',
    headers: {},
  })
  if (!res.ok) {
    throw new Error('获取推荐失败')
  }
  const data: IResponse<IPoem[]> = await res.json()
  return data.data
}

export async function getCiRecommend() {
  const res = await fetch(`${apiHost}/api/recommend/ci`, {
    method: 'GET',
    headers: {},
  })
  if (!res.ok) {
    throw new Error('获取推荐失败')
  }
  const data: IResponse<ICi[]> = await res.json()
  return data.data
}

export async function getQuRecommend() {
  const res = await fetch(`${apiHost}/api/recommend/qu`, {
    method: 'GET',
    headers: {},
  })
  if (!res.ok) {
    throw new Error('获取推荐失败')
  }
  const data: IResponse<IQu[]> = await res.json()
  return data.data
}

export async function getPoetRecommend() {
  const res = await fetch(`${apiHost}/api/recommend/poet`, {
    method: 'GET',
    headers: {},
  })
  if (!res.ok) {
    throw new Error('获取推荐失败')
  }
  const data: IResponse<IPoet[]> = await res.json()
  return data.data
}

export async function getFactionRecommend() {
  const res = await fetch(`${apiHost}/api/recommend/faction`, {
    method: 'GET',
    headers: {},
  })
  if (!res.ok) {
    throw new Error('获取推荐失败')
  }
  const data: IResponse<IFaction[]> = await res.json()
  return data.data
}

export async function getDynastyRecommend() {
  const res = await fetch(`${apiHost}/api/recommend/dynasty`, {
    method: 'GET',
    headers: {},
  })
  if (!res.ok) {
    throw new Error('获取推荐失败')
  }
  const data: IResponse<IDynasty[]> = await res.json()
  return data.data
}
