<template>
  <div class="search-results-container">
    <h2>搜索结果: {{ searchKeyword }}</h2>

    <!-- 诗词结果 -->
    <div v-if="searchResults.poem && searchResults.poem.length > 0">
      <h3>诗</h3>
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
.search-results-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

h2 {
  text-align: center;
  margin-bottom: 30px;
  color: #333;
}

h3 {
  margin: 20px 0 15px;
  color: #444;
  border-left: 4px solid #8a6d3b;
  padding-left: 10px;
}

.card-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.result-card {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.result-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.15);
}

.card-header {
  background-color: #f5f0e6;
  padding: 15px;
  border-bottom: 1px solid #e0d6c2;
}

.card-header h4 {
  margin: 0 0 5px;
  color: #8a6d3b;
}

.author-info {
  margin: 0;
  font-size: 14px;
  color: #666;
}

.card-body {
  padding: 15px;
}

.content {
  line-height: 1.6;
  color: #333;
  margin-bottom: 10px;
  white-space: pre-line;
}

.appreciation {
  font-size: 14px;
  color: #666;
  font-style: italic;
}

.works {
  margin-top: 10px;
  font-size: 14px;
}

.no-results {
  text-align: center;
  padding: 40px 0;
  color: #999;
  font-size: 16px;
}
</style>
