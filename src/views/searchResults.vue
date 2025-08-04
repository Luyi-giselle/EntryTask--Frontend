<template>
  <div class="search-results-container">
    <!-- 背景装饰 -->
    <div class="bg-decoration"></div>

    <!-- 四角装饰 -->
    <div class="corner-decoration top-left"></div>
    <div class="corner-decoration top-right"></div>
    <div class="corner-decoration bottom-left"></div>
    <div class="corner-decoration bottom-right"></div>

    <h2 class="page-title">搜索结果: {{ searchKeyword }}</h2>

    <!-- 诗词结果 -->
    <div v-if="searchResults.poem && searchResults.poem.length > 0">
      <h3 class="section-title">诗</h3>
      <div class="card-container">
        <div class="result-card" v-for="item in searchResults.poem" :key="item.title + item.author">
          <div class="card-header">
            <h4>{{ item.title }}</h4>
            <p class="author-info">{{ item.author }} ({{ item.dynasty }})</p>
          </div>
          <div class="card-body">
            <p class="content" v-html="formatContent(item.content)"></p>
            <p v-if="item.appreciation" class="appreciation">{{ item.appreciation }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 词人结果 -->
    <div v-if="searchResults.ci && searchResults.ci.length > 0">
      <h3>词</h3>
      <div class="card-container">
        <div class="result-card" v-for="item in searchResults.ci" :key="item.title + item.author">
          <div class="card-header">
            <h4>{{ item.title }}</h4>
            <p class="author-info">{{ item.author }} ({{ item.dynasty }})</p>
          </div>
          <div class="card-body">
            <p class="content" v-html="formatContent(item.content)"></p>
            <p v-if="item.appreciation" class="appreciation">{{ item.appreciation }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 曲结果 -->
    <div v-if="searchResults.qu && searchResults.qu.length > 0">
      <h3>曲</h3>
      <div class="card-container">
        <div class="result-card" v-for="item in searchResults.qu" :key="item.title + item.author">
          <div class="card-header">
            <h4>{{ item.title }}</h4>
            <p class="author-info">{{ item.author }} ({{ item.dynasty }})</p>
          </div>
          <div class="card-body">
            <p class="content" v-html="formatContent(item.content)"></p>
            <p v-if="item.appreciation" class="appreciation">{{ item.appreciation }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 诗人结果 -->
    <div v-if="searchResults.poet && searchResults.poet.length > 0">
      <h3>诗人</h3>
      <div class="card-container">
        <div class="result-card" v-for="item in searchResults.poet" :key="item.poetName">
          <div class="card-header">
            <h4>{{ item.poetName }}</h4>
            <p class="author-info">{{ item.dynastyName }} · {{ item.factionName || '无流派' }}</p>
          </div>
          <div class="card-body">
            <p>{{ item.intro }}</p>
            <p v-if="item.works" class="works"><strong>代表作品:</strong> {{ item.works }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 诗派结果 -->
    <div v-if="searchResults.faction && searchResults.faction.length > 0">
      <h3>诗派</h3>
      <div class="card-container">
        <div class="result-card" v-for="item in searchResults.faction" :key="item.factionName">
          <div class="card-header">
            <h4>{{ item.factionName }}</h4>
          </div>
          <div class="card-body">
            <p>{{ item.factionIntro }}</p>
            <p v-if="item.poets" class="works"><strong>代表诗人:</strong> {{ item.poets }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 朝代结果 -->
    <div v-if="searchResults.dynasty && searchResults.dynasty.length > 0">
      <h3>朝代</h3>
      <div class="card-container">
        <div class="result-card" v-for="item in searchResults.dynasty" :key="item.dynastyName">
          <div class="card-header">
            <h4>{{ item.dynastyName }}</h4>
            <p class="author-info">{{ item.startYear }}-{{ item.endYear }}</p>
          </div>
          <div class="card-body">
            <p>{{ item.historyDesc }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 无结果提示 -->
    <div v-if="!hasResults" class="no-results">
      没有找到相关结果
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

// 定义搜索结果的类型接口
interface SearchResults {
  poem: Array<{
    title: string
    author: string
    dynasty: string
    content: string
    appreciation?: string
  }>
  ci: Array<{
    title: string
    author: string
    dynasty: string
    content: string
    appreciation?: string
  }>
  qu: Array<{
    title: string
    author: string
    dynasty: string
    content: string
    appreciation?: string
  }>
  poet: Array<{
    poetName: string
    dynastyName: string
    factionName?: string
    intro: string
    works?: string
  }>
  faction: Array<{
    factionName: string
    factionIntro: string
    poets?: string
  }>
  dynasty: Array<{
    dynastyName: string
    startYear: string
    endYear: string
    historyDesc: string
  }>
}

const searchResults = ref<SearchResults>({
  poem: [],
  ci: [],
  qu: [],
  poet: [],
  faction: [],
  dynasty: [],
})
const searchKeyword = ref('')
const hasResults = ref(false)

// 格式化诗词内容，添加换行
const formatContent = (content: string): string => {
  // 将换行符替换为<br>标签
  return content.replace(/\n/g, '<br>')
}

onMounted(() => {
  try {
    // 从本地存储获取搜索结果
    const results = localStorage.getItem('searchResults')
    const keyword = localStorage.getItem('searchKeyword')

    if (results) {
      const parsedResults = JSON.parse(results)
      // 检查是否有data字段（根据API响应格式）
      searchResults.value = parsedResults.data || parsedResults
      // 检查是否有结果
      hasResults.value = Object.values(searchResults.value).some((item) => {
        return Array.isArray(item) && item.length > 0
      })
    }

    if (keyword) {
      searchKeyword.value = keyword
    }
  } catch (error) {
    console.error('获取搜索结果失败:', error)
    // 显示错误信息给用户
    alert('加载搜索结果时发生错误，请重试')
  }
})
</script>

<style scoped>
/* 基础样式重置 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

/* 页面容器样式 */
.search-results-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 30px 20px;
  position: relative;
  min-height: 100vh;
  background-color: #f9f6f0;
  background-image: url('@/assets/bg-pattern.png');
  background-repeat: repeat;
}

/* 背景装饰 */
.bg-decoration {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: url('@/assets/bg-decoration.png');
  background-repeat: no-repeat;
  background-position: center;
  background-size: contain;
  opacity: 0.05;
  z-index: 0;
  pointer-events: none;
}

/* 四角装饰 */
.corner-decoration {
  position: absolute;
  width: 80px;
  height: 80px;
  background-image: url('@/assets/corner-decoration.png');
  background-size: contain;
  background-repeat: no-repeat;
  opacity: 0.6;
  z-index: 1;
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

/* 页面标题 */
.page-title {
  text-align: center;
  margin-bottom: 40px;
  color: #8a6d3b;
  font-size: 28px;
  font-weight: bold;
  position: relative;
  padding-bottom: 15px;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.1);
}

.page-title::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 120px;
  height: 3px;
  background: linear-gradient(to right, transparent, #8a6d3b, transparent);
}

/* 卡片容器 */
.card-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 25px;
  margin-bottom: 35px;
  position: relative;
  z-index: 2;
}

/* 结果卡片 */
.result-card {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  transition: all 0.4s ease;
  border: 1px solid #e0d6c2;
  position: relative;
  transform-origin: center bottom;
  padding-bottom: 15px;
}

.result-card:hover {
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
}

/* 卡片头部 */
.card-header {
  background-color: #f5f0e6;
  padding: 18px;
  border-bottom: 2px solid #e0d6c2;
  position: relative;
}

.card-header::after {
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 100%;
  height: 2px;
  background: linear-gradient(to right, #8a6d3b, transparent);
}

.card-header h4 {
  margin: 0 0 8px;
  color: #8a6d3b;
  font-size: 18px;
  font-weight: bold;
}

.author-info {
  margin: 0;
  font-size: 14px;
  color: #666;
  font-style: italic;
}

/* 卡片内容 */
.card-body {
  padding: 20px;
}

.content {
  line-height: 1.7;
  color: #333;
  margin-bottom: 15px;
  font-size: 15px;
  text-align: justify;
}

.appreciation {
  font-size: 14px;
  color: #666;
  font-style: italic;
  line-height: 1.6;
  border-left: 3px solid #d4c5a8;
  padding-left: 12px;
}

.works {
  margin-top: 15px;
  font-size: 14px;
  color: #555;
}

/* 无结果提示 */
.no-results {
  text-align: center;
  padding: 60px 0;
  color: #999;
  font-size: 18px;
  position: relative;
  z-index: 2;
}

/* 印章装饰 */
.result-card::before {
  content: '';
  position: absolute;
  top: 10px;
  right: 10px;
  width: 40px;
  height: 40px;
  background-image: url('@/assets/seal.png');
  background-size: contain;
  background-repeat: no-repeat;
  opacity: 0.15;
  transform: rotate(15deg);
  z-index: 1;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .search-results-container {
    padding: 20px 15px;
  }

  .page-title {
    font-size: 24px;
    margin-bottom: 30px;
  }

  .section-title {
    font-size: 20px;
  }

  .card-container {
    grid-template-columns: 1fr;
    gap: 20px;
  }

  .corner-decoration {
    width: 60px;
    height: 60px;
  }
}

@media (max-width: 480px) {
  .page-title {
    font-size: 22px;
  }

  .section-title {
    font-size: 18px;
  }

  .corner-decoration {
    width: 40px;
    height: 40px;
  }
}
</style>
