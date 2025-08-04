<template>
  <div class="acticle-detail-container" :class="{ 'loaded': !loading }">
    <!-- 背景装饰 -->
    <div class="background-decoration"></div>
    <div class="corner-decoration top-left"></div>
    <div class="corner-decoration top-right"></div>
    <div class="corner-decoration bottom-left"></div>
    <div class="corner-decoration bottom-right"></div>

    <!-- 显示加载状态 -->
    <div v-if="loading" class="loading">
      <div class="loading-spinner"></div>
      <p>加载中...</p>
    </div>
    <!-- 显示错误信息 -->
    <div v-else-if="error" class="error">{{ error }}</div>
    <!-- 显示诗歌详情 -->
    <div v-else-if="ci" class="poem-content">
      <div class="acticle-detail-header">
        <h1>{{ ci.title }}
          <span class="seal"></span>
        </h1>
        <p>作者：{{ ci.author }} - {{ ci.dynasty }}</p>
      </div>
      <div class="acticle-detail-content">
        <!-- 使用div和v-for循环每一句词 -->
        <div v-for="(line, index) in ciLines" :key="index" class="line" :style="{ animationDelay: `${index * 0.2}s` }">
          {{ line }}
        </div>
      </div>
      <div class="acticle-detail-appreciation">
        <h3>赏析</h3>
        <p>{{ ci.appreciation }}</p>
      </div>
      <div class="comment-section">
        <h3>评论区</h3>
        <div v-if="comments.length === 0" class="no-comments">暂无评论</div>
        <ul class="comment-list">
          <CommentItem v-for="comment in comments" :key="comment.id" :comment="comment" @add-reply="handleAddReply" />
        </ul>
        <div class="add-comment">
          <input v-model="newComment" placeholder="写下你的评论..." @keyup.enter="submitComment" />
          <button @click="submitComment">发布评论</button>
        </div>
      </div>
    </div>
    <div v-else>
      诗歌不存在
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'
import { ref, onMounted, computed } from 'vue'
import CommentItem from '../components/CommentItem.vue'
import { useAuthStore } from '@/stores/auth'

interface Ci {
  id: number
  title: string
  author: string
  dynasty: string
  content: string
  appreciation: string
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

const route = useRoute()
const ci = ref<Ci | null>(null)
const loading = ref(false)
const error = ref('')
const comments = ref<Comment[]>([])
const newComment = ref('')
const authStore = useAuthStore()

const ARTICLE_TYPE = {
  POEM: 'poem',
  CI: 'ci',
  QU: 'qu'
};

const currentType = ARTICLE_TYPE.CI;

// 计算属性，将诗歌内容分割成多行
const ciLines = computed(() => {
  if (!ci.value) return []
  // 假设诗歌句子以句号、问号、感叹号等结尾
  // 使用正则表达式分割句子
  const lines = ci.value.content.split(/([。？！；.?!;])/)
  // 过滤空字符串并重组句子和标点
  return lines.filter(line => line.trim()).reduce((acc: string[], curr, index, arr) => {
    if (index % 2 === 0) {
      if (index + 1 < arr.length) {
        acc.push(curr + arr[index + 1])
      } else {
        acc.push(curr)
      }
    }
    return acc
  }, [])
})

const fetchCiDetail = async () => {
  loading.value = true
  error.value = ''

  try {
    const id = Number(route.params.id)
    const res = await fetch(`http://localhost:3000/api/recommend/ci/${id}`, {
      method: 'GET',
      headers: {}
    })
    
    if (!res.ok) {


      throw new Error(`HTTP错误! 状态码: ${res.status}`)
    }

    const data = await res.json()

    if (data.state === 0) {
      ci.value = data.data
      // 获取词详情后，加载评论
      await fetchComments(id)
    } else {
      error.value = `获取词失败: ${data.message || '未知错误'}`
    }
  } catch (err) {
    error.value = `获取词失败，请稍后重试！错误: ${err instanceof Error ? err.message : String(err)}`
  } finally {
    loading.value = false
  }
}

// 获取评论列表
const fetchComments = async (articleId: number) => {
  try {
    const res = await fetch(`http://localhost:3000/api/comment/list?article_id=${articleId}&article_type=${currentType}`, {
      method: 'GET',
      headers: {}
    })

    if (!res.ok) {
      throw new Error(`获取评论失败! 状态码: ${res.status}`)
    }

    const data = await res.json()

    if (data.status === 0) {
      // 处理评论数据，构建嵌套结构
      const formattedComments = formatComments(data.data)
      comments.value = formattedComments
    } else {
      error.value = `获取评论失败: ${data.message || '未知错误'}`
    }
  } catch (err) {
    error.value = `获取评论失败，请稍后重试！错误: ${err instanceof Error ? err.message : String(err)}`
  }
}

// 格式化评论数据，构建嵌套结构
const formatComments = (commentList: Comment[]): Comment[] => {
  // 添加安全检查，确保 commentList 是数组
  if (!commentList || !Array.isArray(commentList)) {
    return [];
  }

  const commentMap: { [key: number]: Comment } = {}
  const topLevelComments: Comment[] = []

  // 首先将所有评论放入映射中
  commentList.forEach(comment => {
    comment.replies = comment.replies || [];
    commentMap[comment.id] = comment
  })

  // 构建嵌套结构
  commentList.forEach(comment => {
    if (comment.parent_id === 0) {
      topLevelComments.push(comment)
    } else if (commentMap[comment.parent_id]) {
      commentMap[comment.parent_id].replies.push(comment)
    }
  })

  return topLevelComments
}

//提交评论
const submitComment = async () => {
  if (!newComment.value.trim()) {
    error.value = '评论内容不能为空'
    setTimeout(() => error.value = '', 2000)
    return
  }

  if (!authStore.isLogin || !authStore.token) {
    error.value = '请先登录'
    setTimeout(() => error.value = '', 2000)
    return
  }

  try {
    const articleId = Number(route.params.id)
    const res = await fetch('http://localhost:3000/my/comment/add', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authStore.token}`
      },
      body: JSON.stringify({
        content: newComment.value,
        article_id: articleId,
        article_type: currentType,
        parent_id: 0
      })
    })

    if (!res.ok) {
      throw new Error(`提交评论失败! 状态码: ${res.status}`)
    }

    const data = await res.json()

    if (data.status === 0) {
      // 重新加载评论
      await fetchComments(articleId)
      newComment.value = ''
    } else {
      error.value = `提交评论失败: ${data.message || '未知错误'}`
      setTimeout(() => error.value = '', 2000)
    }
  } catch (err) {
    error.value = `提交评论失败，请稍后重试！错误: ${err instanceof Error ? err.message : String(err)}`
    setTimeout(() => error.value = '', 2000)
  }
}

// 递归查找并插入回复
// 处理回复
const handleAddReply = async ({ parentId, content }: { parentId: number, content: string }) => {
  if (!authStore.isLogin || !authStore.token) {
    error.value = '请先登录'
    setTimeout(() => error.value = '', 2000)
    return
  }

  try {
    const articleId = Number(route.params.id)
    const res = await fetch('http://localhost:3000/my/comment/add', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authStore.token}`
      },
      body: JSON.stringify({
        content,
        article_id: articleId,
        article_type: currentType,
        parent_id: parentId
      })
    })

    if (!res.ok) {
      throw new Error(`提交回复失败! 状态码: ${res.status}`)
    }

    const data = await res.json()

    if (data.status === 0) {
      // 重新加载评论
      await fetchComments(articleId)
    } else {
      error.value = `提交回复失败: ${data.message || '未知错误'}`
      setTimeout(() => error.value = '', 2000)
    }
  } catch (err) {
    error.value = `提交回复失败，请稍后重试！错误: ${err instanceof Error ? err.message : String(err)}`
    setTimeout(() => error.value = '', 2000)
  }
}

onMounted(async () => {
  await fetchCiDetail()
})
</script>

<style scoped>
/* 保持原有的古风样式 */
.acticle-detail-container {
  width: 100%;
  margin: auto;
  padding: 2.8rem 2.2rem 2.2rem 2.2rem;
  border-radius: 28px;
  box-shadow: 0 8px 40px rgba(180, 160, 120, 0.18);
  font-family: 'STKaiti', 'KaiTi', 'FZKai-Z03', '楷体', serif;
  position: relative;
  overflow: hidden;
  min-height: 100vh;
  background: #f9f6f2;
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.8s ease-out;
}

/* 加载状态样式 */
.loading {
  text-align: center;
  padding: 3rem;
  font-size: 1.5rem;
  color: #a67c52;
  font-family: 'STKaiti', 'KaiTi', 'FZKai-Z03', '楷体', serif;
}

/* 错误信息样式 */
.error {
  text-align: center;
  padding: 3rem;
  font-size: 1.2rem;
  color: #d9534f;
  font-family: 'STKaiti', 'KaiTi', 'FZKai-Z03', '楷体', serif;
}

/* 保留其他原有样式 */
.acticle-detail-header {
  background: linear-gradient(90deg, #f5e9da 80%, #f7f3ea 100%);
  padding: 30px 0 16px 0;
  font-size: 2.3rem;
  font-weight: bold;
  color: #a67c52;
  text-align: center;
  letter-spacing: 5px;
  border-bottom: 3px solid #bfa06a;
  border-radius: 18px 18px 0 0;
  margin-bottom: 1.7rem;
  font-family: 'STKaiti', 'KaiTi', 'FZKai-Z03', '楷体', serif;
  box-shadow: 0 2px 12px rgba(224, 192, 151, 0.10);
  position: relative;
}

.acticle-detail-header h1 {
  margin-bottom: 0.5rem;
  font-size: 2.7rem;
  letter-spacing: 8px;
  color: #2d1f13;
  text-shadow: 2px 2px 0 #f5e9da;
  display: inline-block;
  position: relative;
}

.acticle-detail-header h1::after {
  content: '';
  display: inline-block;
  width: 38px;
  height: 38px;
  position: absolute;
  right: -48px;
  top: 0;
  opacity: 0.7;
}

.acticle-detail-header p {
  font-size: 1.15rem;
  color: #8c6d3f;
  margin-top: 0.2rem;
}

/* 诗文内容 */
.acticle-detail-content {
  background: #e6ede3;
  padding: 1.7rem 2.2rem;
  border-radius: 14px;
  margin-bottom: 1.7rem;
  font-size: 1.22rem;
  color: #5b4636;
  white-space: pre-wrap;
  box-shadow: 0 2px 8px rgba(224, 192, 151, 0.08);
  border: 2px solid #bfa06a;
  font-family: 'STKaiti', 'KaiTi', 'FZKai-Z03', '楷体', serif;
  background-image: linear-gradient(135deg, #fdf6e3 60%, #e6ede3 100%);
  position: relative;
}

.acticle-detail-content::after {
  content: '';
  position: absolute;
  right: 18px;
  bottom: 10px;
  width: 38px;
  height: 24px;
  opacity: 0.13;
  pointer-events: none;
}

.line {
  text-align: center;
  margin: 10px 0;
  font-family: 'STKaiti', 'KaiTi', 'FZKai-Z03', '楷体', serif;
  font-size: 30px;
  line-height: 1.8;
}

/* 赏析 */
.acticle-detail-appreciation {
  background: #fdf6e3;
  padding: 1.3rem 2.2rem;
  border-radius: 14px;
  margin-bottom: 2.2rem;
  font-size: 1.12rem;
  color: #7c5c2b;
  border: 2px dashed #e0c097;
  box-shadow: 0 2px 8px rgba(224, 192, 151, 0.08);
  font-style: italic;
  position: relative;
}

.acticle-detail-appreciation h3 {
  color: #bfa06a;
  font-size: 1.18rem;
  margin-bottom: 0.7rem;
  font-family: 'STKaiti', 'KaiTi', 'FZKai-Z03', '楷体', serif;
}

/* 评论区 */
.comment-section {
  background: #f7f3ea;
  border-radius: 14px;
  padding: 2rem 2rem 1.5rem 2rem;
  margin-top: 2rem;
  box-shadow: 0 4px 16px rgba(224, 192, 151, 0.10);
  border: 2px solid #bfa06a;
  font-family: 'STKaiti', 'KaiTi', 'FZKai-Z03', '楷体', serif;
  position: relative;
}

.comment-section h3 {
  margin-bottom: 1.2rem;
  color: #a67c52;
  font-size: 1.25rem;
  font-weight: 600;
  letter-spacing: 2px;
  position: relative;
}

.comment-section h3::after {
  content: '';
  display: inline-block;
  width: 28px;
  height: 18px;
  margin-left: 10px;
  opacity: 0.18;
  vertical-align: middle;
}

.comment-list {
  list-style: none;
  padding: 0;
  margin: 1rem 0 2.5rem 0;
}

.comment-item {
  margin-bottom: 1.2rem;
  border-bottom: 1px dashed #e0c097;
  padding-bottom: 0.7rem;
  position: relative;
  border-radius: 8px;
  padding-left: 0.5rem;
}

.reply-list {
  list-style: none;
  padding-left: 2rem;
  margin: 0.5rem 0;
  border-left: 2px solid #e0c097;
}

.reply-list .comment-item {
  background: #f9f6f2;
  border-radius: 8px;
  margin-bottom: 0.7rem;
  border-bottom: none;
  box-shadow: 0 1px 4px rgba(224, 192, 151, 0.06);
}

.comment-item::before {
  content: '';
  position: absolute;
  left: -18px;
  top: 0;
  width: 24px;
  height: 24px;
  opacity: 0.10;
  pointer-events: none;
}

.reply-list .comment-item > div::before {
  content: attr(data-user-initial);
  display: inline-block;
  width: 28px;
  height: 28px;
  color: #fff;
  border-radius: 50%;
  text-align: center;
  line-height: 28px;
  font-weight: bold;
  margin-right: 0.7rem;
  font-size: 1rem;
}

.reply-item {
  font-size: 0.98rem;
  color: #6b4e2e;
  margin-bottom: 0.3rem;
  background: #f5e9da;
  border-radius: 6px;
  padding: 0.2rem 0.7rem;
  display: inline-block;
}

.reply-btn {
  margin-left: 1rem;
  font-size: 0.95rem;
  color: #bfa06a;
  background: none;
  border: 1px solid #e0c097;
  cursor: pointer;
  border-radius: 4px;
  padding: 2px 10px;
  transition: background 0.15s, color 0.15s;
  font-family: inherit;
  margin-bottom: 0.2rem;
}

.reply-btn:hover {
  background: #f5e6c8;
  color: #7c5c2b;
  text-decoration: underline;
}

.reply-box {
  margin-top: 0.3rem;
  display: flex;
  gap: 0.3rem;
}

.reply-box input {
  flex: 1;
  padding: 0.35rem 0.8rem;
  border: 1.5px solid #e0c097;
  border-radius: 6px;
  font-size: 1rem;
  background: #f9f6f2;
  transition: border 0.2s;
  font-family: inherit;
}

.reply-box input:focus {
  border: 1.5px solid #bfa06a;
  outline: none;
}

.reply-box button {
  padding: 0.35rem 1rem;
  background: linear-gradient(90deg, #e0c097 60%, #bfa06a 100%);
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 0.98rem;
  cursor: pointer;
  transition: background 0.2s;
  font-family: inherit;
}

.reply-box button:hover {
  background: #a67c52;
}

.add-comment {
  display: flex;
  gap: 0.5rem;
  margin-top: 1.2rem;
}

.add-comment input {
  flex: 1;
  padding: 0.55rem 1.1rem;
  border: 1.5px solid #e0c097;
  border-radius: 6px;
  font-size: 1.05rem;
  background: #f9f6f2;
  transition: border 0.2s;
  font-family: inherit;
}

.add-comment input:focus {
  border: 1.5px solid #bfa06a;
  outline: none;
}

.add-comment button {
  padding: 0.55rem 1.3rem;
  background: linear-gradient(90deg, #e0c097 60%, #bfa06a 100%);
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 1.05rem;
  cursor: pointer;
  transition: background 0.2s;
  font-family: inherit;
}

.add-comment button:hover {
  background: #a67c52;
}

.no-comments {
  color: #aaa;
  margin-bottom: 1rem;
  font-size: 1.05rem;
  text-align: center;
  font-family: inherit;
}

/* 古风滚动条 */
::-webkit-scrollbar {
  width: 8px;
  background: #f7f3ea;
}

::-webkit-scrollbar-thumb {
  background: #e0c097;
  border-radius: 6px;
}

/* 添加背景装饰 */
.background-decoration {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  pointer-events: none;
}

/* 四角装饰 */
.corner-decoration {
  position: absolute;
  width: 80px;
  height: 80px;
  z-index: 10;
  opacity: 0.6;
  pointer-events: none;
}

.top-left {
  top: 20px;
  left: 20px;
}

.top-right {
  top: 20px;
  right: 20px;
  transform: rotate(90deg);
}

.bottom-left {
  bottom: 20px;
  left: 20px;
  transform: rotate(270deg);
}

.bottom-right {
  bottom: 20px;
  right: 20px;
  transform: rotate(180deg);
}

/* 印章装饰 */
.seal {
  display: inline-block;
  width: 40px;
  height: 40px;
  margin-left: 10px;
  vertical-align: middle;
  opacity: 0.7;
}

/* 加载动画 */
.loading {
  text-align: center;
  padding: 3rem;
  font-size: 1.5rem;
  color: #a67c52;
  font-family: 'STKaiti', 'KaiTi', 'FZKai-Z03', '楷体', serif;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.loading-spinner {
  width: 60px;
  height: 60px;
  border: 4px solid #f3e8d6;
  border-top: 4px solid #bfa06a;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* 诗句出现动画 */
.line {
  text-align: center;
  margin: 10px 0;
  font-family: 'STKaiti', 'KaiTi', 'FZKai-Z03', '楷体', serif;
  font-size: 30px;
  line-height: 1.8;
  opacity: 0;
  transform: translateY(20px);
  animation: fadeInUp 0.8s forwards;
}

@keyframes fadeInUp {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 页面加载动画 */
.acticle-detail-container {
  opacity: 0;
  transition: opacity 0.8s ease-in-out;
}

.acticle-detail-container.loaded {
  opacity: 1;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .acticle-detail-container {
    padding: 1.5rem 1.2rem 1.2rem 1.2rem;
  }

  .acticle-detail-header h1 {
    font-size: 2rem;
    letter-spacing: 5px;
  }

  .line {
    font-size: 24px;
  }

  .corner-decoration {
    width: 60px;
    height: 60px;
  }
}
</style>
