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
    <div v-else-if="error" class="error">
      <div class="error-icon"></div>
      <p>{{ error }}</p>
    </div>
    <!-- 显示诗歌详情 -->
    <div v-else-if="poem" class="poem-content">
      <div class="acticle-detail-header" :class="{ 'header-loaded': !loading }">
        <h1>{{ poem.title }}</h1>
        <p>作者：{{ poem.author }} - {{ poem.dynasty }}</p>
        <div class="poetry-seal"></div>
      </div>
      <div class="acticle-detail-content">
        <!-- 使用div和v-for循环每一句诗 -->
        <div v-for="(line, index) in poemLines" :key="index" class="line" :style="{ animationDelay: `${index * 0.2}s` }">
          {{ line }}
        </div>
      </div>
      <div class="acticle-detail-appreciation">
        <h3>赏析</h3>
        <p>{{ poem.appreciation }}</p>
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
    <div v-else class="no-content">
      诗歌不存在
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'
import { ref, onMounted, computed } from 'vue'
import CommentItem from '@/components/CommentItem.vue'
import { useAuthStore } from '@/stores/auth'

interface Poem {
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
const poem = ref<Poem | null>(null)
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

const currentType = ARTICLE_TYPE.POEM;

// 计算属性，将诗歌内容分割成多行
const poemLines = computed(() => {
  if (!poem.value) return []
  // 假设诗歌句子以句号、问号、感叹号等结尾
  // 使用正则表达式分割句子
  const lines = poem.value.content.split(/([。？！；.?!;])/)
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

const fetchPoemDetail = async () => {
  loading.value = true
  error.value = ''

  try {
    const id = Number(route.params.id)
    const res = await fetch(`http://localhost:3000/api/recommend/poem/${id}`, {
      method: 'GET',
      headers: {}
    })

    if (!res.ok) {
      throw new Error(`HTTP错误! 状态码: ${res.status}`)
    }

    const data = await res.json()

    if (data.state === 0) {
      poem.value = data.data
      // 获取诗详情后，加载评论
      await fetchComments(id)
    } else {
      error.value = `获取诗歌失败: ${data.message || '未知错误'}`
    }
  } catch (err) {
    error.value = `获取诗歌失败，请稍后重试！错误: ${err instanceof Error ? err.message : String(err)}`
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
    commentMap[comment.id] = comment;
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

// 提交评论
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
        parent_id: 0,
        article_type: currentType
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
        parent_id: parentId,
        article_type: currentType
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
  await fetchPoemDetail()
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

.loaded {
  opacity: 1;
  transform: translateY(0);
}

/* 背景装饰 */
.background-decoration {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
}

/* 四角装饰 */
.corner-decoration {
  position: absolute;
  width: 60px;
  height: 60px;
  opacity: 0.4;
  pointer-events: none;
  z-index: 1;
}

top-left {
  top: 20px;
  left: 20px;
  transform: rotate(-45deg);
}

top-right {
  top: 20px;
  right: 20px;
  transform: rotate(45deg);
}

bottom-left {
  bottom: 20px;
  left: 20px;
  transform: rotate(-135deg);
}

bottom-right {
  bottom: 20px;
  right: 20px;
  transform: rotate(135deg);
}

/* 加载状态样式 */
.loading {
  text-align: center;
  padding: 6rem 0;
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
  width: 50px;
  height: 50px;
  border: 4px solid #e0c097;
  border-top: 4px solid #a67c52;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 1.5rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* 错误信息样式 */
.error {
  text-align: center;
  padding: 4rem 2rem;
  font-size: 1.2rem;
  color: #d9534f;
  font-family: 'STKaiti', 'KaiTi', 'FZKai-Z03', '楷体', serif;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #FDF6E3;
  border-radius: 15px;
  border: 2px solid #e0c097;
  max-width: 600px;
  margin: 0 auto;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.05);
}

.error-icon {
  width: 60px;
  height: 60px;
  margin-bottom: 1.5rem;
}

/* 保留其他原有样式 */
.acticle-detail-header {
  background: linear-gradient(90deg, #f5e9da 80%, #f7f3ea 100%);
  padding: 30px 0 20px 0;
  font-size: 2.3rem;
  font-weight: bold;
  color: #a67c52;
  text-align: center;
  letter-spacing: 5px;
  border-bottom: 3px solid #bfa06a;
  border-radius: 18px 18px 0 0;
  margin-bottom: 2.2rem;
  font-family: 'STKaiti', 'KaiTi', 'FZKai-Z03', '楷体', serif;
  box-shadow: 0 4px 16px rgba(224, 192, 151, 0.15);
  position: relative;
  opacity: 0;
  transform: translateY(-30px);
  transition: all 0.8s ease-out 0.3s;
  z-index: 10;
}

.header-loaded {
  opacity: 1;
  transform: translateY(0);
}

.acticle-detail-header h1 {
  margin-bottom: 0.8rem;
  font-size: 3rem;
  letter-spacing: 10px;
  color: #2d1f13;
  text-shadow: 2px 2px 0 #f5e9da;
  display: inline-block;
  position: relative;
  padding: 0 25px;
}

.acticle-detail-header h1::before, .acticle-detail-header h1::after {
  content: '';
  position: absolute;
  top: 50%;
  width: 20px;
  height: 20px;
  background-size: contain;
  background-repeat: no-repeat;
  transform: translateY(-50%);
}

.acticle-detail-header h1::before {
  left: 0;
}

.acticle-detail-header h1::after {
  right: 0;
}

/* 印章装饰 */
.poetry-seal {
  position: absolute;
  right: 50px;
  top: 30px;
  width: 60px;
  height: 60px;
  transform: rotate(15deg);
}

.acticle-detail-header p {
  font-size: 1.2rem;
  color: #8c6d3f;
  margin-top: 0.5rem;
  letter-spacing: 1px;
}

/* 诗文内容 */
.acticle-detail-content {
  background: #e6ede3;
  padding: 2.2rem 3rem;
  border-radius: 14px;
  margin-bottom: 2.2rem;
  font-size: 1.3rem;
  color: #5b4636;
  white-space: pre-wrap;
  box-shadow: 0 4px 20px rgba(224, 192, 151, 0.12);
  border: 2px solid #bfa06a;
  font-family: 'STKaiti', 'KaiTi', 'FZKai-Z03', '楷体', serif;
  background-image: linear-gradient(135deg, #fdf6e3 60%, #e6ede3 100%);
  position: relative;
  overflow: hidden;
  z-index: 10;
}

.acticle-detail-content::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 8px;
  background: linear-gradient(90deg, transparent, #bfa06a, transparent);
}

.line {
  text-align: center;
  margin: 18px 0;
  font-family: 'STKaiti', 'KaiTi', 'FZKai-Z03', '楷体', serif;
  font-size: 32px;
  line-height: 1.8;
  opacity: 0;
  transform: translateY(15px);
  animation: fadeInUp 0.8s ease-out forwards;
}

@keyframes fadeInUp {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 赏析 */
.acticle-detail-appreciation {
  background: #fdf6e3;
  padding: 1.8rem 2.5rem;
  border-radius: 14px;
  margin-bottom: 2.5rem;
  font-size: 1.15rem;
  color: #7c5c2b;
  border: 2px dashed #e0c097;
  box-shadow: 0 4px 20px rgba(224, 192, 151, 0.10);
  font-style: italic;
  position: relative;
  line-height: 1.8;
  z-index: 10;
}

.acticle-detail-appreciation::before {
  font-size: 5rem;
  color: rgba(191, 160, 106, 0.1);
  position: absolute;
  top: -20px;
  left: 10px;
  font-family: serif;
}

.acticle-detail-appreciation h3 {
  color: #bfa06a;
  font-size: 1.25rem;
  margin-bottom: 1rem;
  font-family: 'STKaiti', 'KaiTi', 'FZKai-Z03', '楷体', serif;
  display: inline-block;
  padding-right: 15px;
  position: relative;
}

/* 评论区 */
.comment-section {
  background: #f7f3ea;
  border-radius: 14px;
  padding: 2rem;
  margin-top: 2.5rem;
  box-shadow: 0 6px 25px rgba(224, 192, 151, 0.12);
  border: 2px solid #bfa06a;
  font-family: 'STKaiti', 'KaiTi', 'FZKai-Z03', '楷体', serif;
  position: relative;
  z-index: 10;
}

.comment-section h3 {
  margin-bottom: 1.5rem;
  color: #a67c52;
  font-size: 1.35rem;
  font-weight: 600;
  letter-spacing: 3px;
  position: relative;
  display: inline-block;
  padding-bottom: 5px;
}

.add-comment {
  display: flex;
  gap: 0.8rem;
  margin-top: 1.8rem;
}

.add-comment input {
  flex: 1;
  padding: 0.65rem 1.2rem;
  border: 1.5px solid #e0c097;
  border-radius: 8px;
  font-size: 1.1rem;
  background: #f9f6f2;
  transition: all 0.3s;
  font-family: inherit;
}

.add-comment input:focus {
  border: 1.5px solid #bfa06a;
  outline: none;
  box-shadow: 0 0 0 3px rgba(191, 160, 106, 0.2);
}

.add-comment button {
  padding: 0.65rem 1.5rem;
  background: linear-gradient(90deg, #e0c097 60%, #bfa06a 100%);
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 1.1rem;
  cursor: pointer;
  transition: all 0.3s;
  font-family: inherit;
  box-shadow: 0 2px 8px rgba(191, 160, 106, 0.3);
}

.add-comment button:hover {
  background: #a67c52;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(191, 160, 106, 0.4);
}

.no-content {
  text-align: center;
  padding: 6rem 0;
  font-size: 1.5rem;
  color: #a67c52;
  font-family: 'STKaiti', 'KaiTi', 'FZKai-Z03', '楷体', serif;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .acticle-detail-container {
    padding: 2rem 1.5rem 1.5rem 1.5rem;
  }

  .acticle-detail-header h1 {
    font-size: 2.2rem;
    letter-spacing: 6px;
  }

  .poetry-seal {
    width: 40px;
    height: 40px;
    right: 20px;
    top: 20px;
  }

  .acticle-detail-content {
    padding: 1.5rem 1.5rem;
  }

  .line {
    font-size: 26px;
    margin: 12px 0;
  }

  .acticle-detail-appreciation {
    padding: 1.5rem 1.5rem;
  }

  .corner-decoration {
    width: 40px;
    height: 40px;
  }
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
</style>
