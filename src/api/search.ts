const apiHost = 'http://127.0.0.1:3000';

/** 业务状态码响应接口 */
interface IResponse<T> {
  /** 业务状态码 */
  status: number
  message: string
  data: T
}

interface ISearchItem {
  id: number;
  title: string;
  author?: string;
  dynasty?: string;
  content?: string;
  type: 'poem' | 'ci' | 'qu' | 'poet' | 'faction' | 'dynasty';
}

interface ISearchResult {
  items: ISearchItem[];
  total: number;
}

export async function searchAll(keyword: string, type: string = 'all'): Promise<ISearchResult> {
  const params = new URLSearchParams({
    q: keyword,
    type: type
  });

  const res = await fetch(`${apiHost}/api/search/all?${params}`, {
    method: 'GET',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json'
    }
  });

  if (!res.ok) {
    throw new Error(`HTTP错误! 状态码: ${res.status}`);
  }

  const data: IResponse<ISearchResult> = await res.json();

  if (data.status !== 0) {
    throw new Error(data.message || '搜索失败');
  }

  return data.data;
}