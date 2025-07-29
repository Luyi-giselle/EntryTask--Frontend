<template>
  <div class="poem-detail-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>曲鉴赏</h2>
      <div class="decorative-line"></div>
    </div>

    <!-- 显示加载状态 -->
    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <p>加载中...</p>
    </div>

    <!-- 显示错误信息 -->
    <div v-else-if="error" class="error-container">
      <div class="error-icon"></div>
      <p>{{ error }}</p>
      <button @click="fetchPoems" class="retry-button">重试</button>
    </div>

    <!-- 显示曲列表 -->
    <div v-else class="poem-list">
      <div v-for="qu in qusData" :key="qu.id" class="poem-card" @click="goToDetail(qu.id)">
        <div class="card-header">
          <h3>{{ qu.title }}</h3>
        </div>
        <p class="author">{{ qu.author }} - {{ qu.dynasty }}</p>
        <div class="content-container">
          <p class="content">{{ qu.content.slice(0, 20) }}...</p> 
          <div class="read-more-container">
            <span class="read-more">点击查看详情</span>
          </div>
        </div>
        <div class="card-footer">
          <span class="read-more">点击查看详情</span>
        </div>
        <!-- 古风装饰元素 -->
        <div class="corner-decoration top-left"></div>
        <div class="corner-decoration top-right"></div>
        <div class="corner-decoration bottom-left"></div>
        <div class="corner-decoration bottom-right"></div>
      </div>
    </div>

    <!-- 页脚装饰 -->
    <div class="page-footer">
      <div class="decorative-line"></div>
      <p>腹有诗书气自华</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

interface Qu {
  id: number
  title: string
  author: string
  dynasty: string
  content: string
}

const router = useRouter()
const qusData = ref<Qu[]>([]) 
const loading = ref(false)
const error = ref('')

const fetchPoems = async () => {
  loading.value = true
  error.value = ''

  try {
    const res = await fetch('http://localhost:3000/api/recommend/qu', {
      method: 'GET',
      headers: {},
    })

    if (!res.ok) {
      throw new Error(`HTTP错误! 状态码: ${res.status}`)
    }

    const data = await res.json()

    if (data.state === 0) {
      qusData.value = data.data
    } else {
      error.value = `获取诗歌失败: ${data.message || '未知错误'}`
    }
  } catch (err) {
    error.value = `获取诗歌失败，请稍后重试！错误: ${err instanceof Error ? err.message : String(err)}`
  } finally {
    loading.value = false
  }
}

function goToDetail(id: number) {
  router.push({ name: 'quDetail', params: { id } })
}

// 组件挂载时获取诗歌数据
onMounted(async () => {
  await fetchPoems()
})
</script>

<style scoped>
.poem-detail-container {
  min-height: 100vh;
  padding: 2rem 0 3rem 0;
  font-family: 'STKaiti', 'KaiTi', 'FZKai-Z03', '楷体', serif;
  background-color: #f9f6f2;
  background-image: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23f9f6f2"/><path d="M0 0 L100 100 M100 0 L0 100" stroke="%23e0c097" stroke-width="0.5" stroke-opacity="0.1"/></svg>');
  position: relative;
}

/* 页面标题 */
.page-header {
  text-align: center;
  margin-bottom: 2rem;
  padding: 1rem 0;
  position: relative;
}

.page-header h2 {
  font-size: 2.5rem;
  color: #2d1f13;
  letter-spacing: 8px;
  margin-bottom: 0.5rem;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.05);
}

/* 装饰线 */
.decorative-line {
  height: 2px;
  background: linear-gradient(90deg, transparent, #bfa06a, transparent);
  width: 60%;
  margin: 0 auto;
}

/* 加载状态 */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 400px;
  text-align: center;
}

.loading-spinner {
  width: 50px;
  height: 50px;
  border: 4px solid #e0c097;
  border-top: 4px solid #a67c52;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* 错误信息 */
.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 400px;
  text-align: center;
  padding: 2rem;
  background: #FDF6E3;
  border: 2px solid #e0c097;
  border-radius: 15px;
  max-width: 500px;
  margin: 0 auto;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.05);
}

.error-icon {
  width: 60px;
  height: 60px;
  background: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="%23a67c52" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>') no-repeat center center;
  margin-bottom: 1rem;
}

.error-container p {
  color: #a67c52;
  font-size: 1.1rem;
  margin-bottom: 1.5rem;
}

.retry-button {
  padding: 0.6rem 1.5rem;
  background: linear-gradient(90deg, #e0c097 60%, #bfa06a 100%);
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  font-family: inherit;
  transition: all 0.3s;
}

.retry-button:hover {
  background: #a67c52;
  transform: translateY(-2px);
}

/* 诗歌卡片列表 */
.poem-list {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2rem;
  padding: 0 1.5rem;
  max-width: 1200px;
  margin: 0 auto;
}

@media (max-width: 768px) {
  .page-header h2 {
    font-size: 2rem;
  }
}

/* 单个诗歌卡片 */
.poem-card {
  background: #FDF6E3;
  border: 3px solid #bfa06a;
  border-radius: 20px;
  box-shadow: 0 6px 32px rgba(180, 160, 120, 0.13);
  padding: 1.7rem 1.5rem;
  cursor: pointer;
  position: relative;
  transition: all 0.3s;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.poem-card:hover {
  transform: translateY(-8px) scale(1.02);
  box-shadow: 0 15px 40px rgba(180, 160, 120, 0.2);
  border-color: #a67c52;
}

.card-header {
  margin-bottom: 0.5rem;
  position: relative;
}

/* 标题 */
.poem-card h3 {
  font-size: 1.5rem;
  color: #2d1f13;
  letter-spacing: 4px;
  margin-bottom: 0.5rem;
  font-family: 'STKaiti', 'KaiTi', 'FZKai-Z03', '楷体', serif;
  text-align: center;
  position: relative;
  padding-bottom: 0.5rem;
}

.poem-card h3::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 60%;
  height: 1px;
  background: linear-gradient(90deg, transparent, #bfa06a, transparent);
}

/* 作者 */
.poem-card .author {
  font-size: 1rem;
  color: #a67c52;
  margin-bottom: 1rem;
  text-align: center;
  letter-spacing: 2px;
  font-family: 'STKaiti', 'KaiTi', 'FZKai-Z03', '楷体', serif;
}

/* 内容容器 */
.content-container {
  flex: 1;
  position: relative;
}

/* 内容预览 */
.poem-card .content {
  font-size: 1.05rem;
  color: #6b4e2e;
  background: rgba(255, 255, 255, 0.85);
  border-radius: 10px;
  padding: 1rem;
  line-height: 1.8;
  box-shadow: 0 2px 8px rgba(224, 192, 151, 0.08);
  border: 1.5px solid #e0c097;
  font-family: 'STKaiti', 'KaiTi', 'FZKai-Z03', '楷体', serif;
  position: relative;
  min-height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
}

/* 卡片底部 */
.card-footer {
  margin-top: 1rem;
  text-align: center;
}

.read-more {
  font-size: 0.9rem;
  color: #a67c52;
  font-style: italic;
  transition: color 0.3s;
}

.poem-card:hover .read-more {
  color: #8b5a2b;
}

/* 四角装饰 */
.corner-decoration {
  position: absolute;
  width: 30px;
  height: 30px;
  pointer-events: none;
  opacity: 0.7;
}

.top-left {
  top: 10px;
  left: 10px;
  background: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="%23bfa06a" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>') no-repeat center center;
  transform: rotate(-45deg);
}

.top-right {
  top: 10px;
  right: 10px;
  background: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="%23bfa06a" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>') no-repeat center center;
  transform: rotate(45deg);
}

.bottom-left {
  bottom: 10px;
  left: 10px;
  background: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="%23bfa06a" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>') no-repeat center center;
  transform: rotate(-135deg);
}

.bottom-right {
  bottom: 10px;
  right: 10px;
  background: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="%23bfa06a" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>') no-repeat center center;
  transform: rotate(135deg);
}

/* 页脚 */
.page-footer {
  text-align: center;
  margin-top: 3rem;
  padding: 1rem 0;
}

.page-footer p {
  color: #a67c52;
  font-size: 1.1rem;
  letter-spacing: 3px;
  margin-top: 0.5rem;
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

/* 响应式调整 */
@media (max-width: 768px) {
  .poem-list {
    grid-template-columns: 1fr;
  }

  .page-header h2 {
    font-size: 2rem;
  }
}
</style>