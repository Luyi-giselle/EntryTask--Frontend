<template>
  <div class="poem-detail-container">
    <!-- 页面标题 -->
    <div class="page-header" :class="{ 'header-loaded': !loading }">
      <h2>诗鉴赏</h2>
      <div class="decorative-line"></div>
      <div class="poetry-symbol"></div>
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

    <!-- 显示诗歌列表 -->
    <div v-else class="poem-list">
      <div v-for="(poem, index) in poemsData" :key="poem.id" class="poem-card" @click="goToDetail(poem.id)"
        :data-index="index">
        <div class="card-header">
          <h3>{{ poem.title }}</h3>
        </div>
        <p class="author">{{ poem.author }} - {{ poem.dynasty }}</p>
        <div class="content-container">
          <p class="content">{{ poem.content.slice(0, 20) }}...</p>
        </div>
        <div class="card-footer">
          <span class="read-more">点击查看详情</span>
        </div>
        <!-- 古风装饰元素 -->
        <div class="corner-decoration top-left"></div>
        <div class="corner-decoration top-right"></div>
        <div class="corner-decoration bottom-left"></div>
        <div class="corner-decoration bottom-right"></div>
        <div class="card-overlay"></div>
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
import { getPoemRecommend, type IPoem } from '@/api/recommend'

const router = useRouter()
const poemsData = ref<IPoem[]>([])
const loading = ref(false)
const error = ref('')

const fetchPoems = async () => {
  loading.value = true
  error.value = ''

  try {
    const data = await getPoemRecommend()

    if (data && Array.isArray(data)) {
      poemsData.value = data
    } else {
      error.value = `获取诗歌失败: 未知错误`
    }
  } catch (err) {
    error.value = `获取诗歌失败，请稍后重试！错误: ${err instanceof Error ? err.message : String(err)}`
  } finally {
    loading.value = false
  }
}

function goToDetail(id: number) {
  router.push({ name: 'poemDetail', params: { id } })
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
  overflow: hidden;
}

/* 页面标题 */
.page-header {
  text-align: center;
  margin-bottom: 3rem;
  padding: 1rem 0;
  position: relative;
  opacity: 0;
  transform: translateY(-20px);
  transition: all 0.8s ease-out;
}

.header-loaded {
  opacity: 1;
  transform: translateY(0);
}

.page-header h2 {
  font-size: 2.8rem;
  color: #2d1f13;
  letter-spacing: 12px;
  margin-bottom: 0.8rem;
  text-shadow: 3px 3px 6px rgba(0, 0, 0, 0.08);
  position: relative;
  display: inline-block;
  padding: 0 20px;
}

/* 标题装饰符号 */
.poetry-symbol {
  width: 60px;
  height: 60px;
  margin: 1rem auto 0;
  background: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="%23bfa06a" stroke-width="1.5"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>') no-repeat center center;
  opacity: 0.8;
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
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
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
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 2.5rem;
  padding: 0 2rem;
  max-width: 1400px;
  margin: 0 auto;
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.8s ease-out 0.2s;
}

.poem-detail-container:not(.loading) .poem-list {
  opacity: 1;
  transform: translateY(0);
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
  transition: all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  height: 100%;
  opacity: 0;
  transform: translateY(30px);
}

.poem-detail-container:not(.loading) .poem-card {
  animation: fadeIn 0.6s ease-out forwards;
}

@keyframes fadeIn {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.poem-card:nth-child(1) {
  animation-delay: 0.1s;
}

.poem-card:nth-child(2) {
  animation-delay: 0.2s;
}

.poem-card:nth-child(3) {
  animation-delay: 0.3s;
}

.poem-card:nth-child(4) {
  animation-delay: 0.4s;
}

.poem-card:nth-child(5) {
  animation-delay: 0.5s;
}

.poem-card:nth-child(6) {
  animation-delay: 0.6s;
}

.poem-card:hover {
  transform: translateY(-12px) scale(1.03);
  box-shadow: 0 20px 45px rgba(180, 160, 120, 0.25);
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
