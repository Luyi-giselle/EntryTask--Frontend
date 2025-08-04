<template>
  <div class="article-list">
    <!-- 错误提示 -->
    <div v-if="error" class="error-message">{{ error }}</div>
    <!-- 内容展示 -->
    <div v-else>
      <!-- 诗人列表 -->
      <div v-if="recommendType === 'poet'">
        <div class="article-card" v-for="poet in poets" :key="poet.id" @click="goToPoetDetail(poet.poetName)">
          <h2 class="author">{{ poet.poetName }}</h2>
          <div class="dynasty">【{{ poet.dynastyName }}】</div>
          <div class="faction">{{ poet.factionName }}</div>
          <div class="intro" v-html="poet.intro"></div>
          <div class="works">
            <span class="works-title">代表作品：</span>
            <span>{{ poet.works }}</span>
          </div>
        </div>
      </div>

      <!-- 诗派列表 -->
      <div v-else-if="recommendType === 'faction'">
        <div class="article-card" v-for="faction in factions" :key="faction.id" @click="goToFactionDetail(faction.factionName)">
          <h2 class="author">{{ faction.factionName }}</h2>
          <div class="intro" v-html="faction.factionIntro"></div>
          <div class="works">
            <span class="works-title">代表诗人：</span>
            <span>{{ faction.potes }}</span>
          </div>
        </div>
      </div>

      <!-- 朝代列表 -->
      <div v-else-if="recommendType === 'dynasty'">
        <div class="article-card" v-for="dynasty in dynasties" :key="dynasty.id" @click="goToDynastyDetail(dynasty.dynastyName)">
          <h2 class="author">{{ dynasty.dynastyName }}</h2>
          <div class="dynasty">{{ dynasty.startYear }} - {{ dynasty.endYear }}</div>
          <div class="intro" v-html="dynasty.historyDesc"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted,computed } from 'vue'
import { useRouter } from 'vue-router'
import { useRecommendStore } from '../stores/recommend'


const router = useRouter()
const recommendStore = useRecommendStore()

// 从store中获取数据
const recommendType = computed(() => recommendStore.type)
const poets = computed(() => recommendStore.poets)
const factions = computed(() => recommendStore.factions)
const dynasties = computed(() => recommendStore.dynasties)
const error = computed(() => recommendStore.error)

// 组件挂载时获取数据
onMounted(() => {
  recommendStore.fetchRecommendData()
})

function goToPoetDetail(name: string) {
  router.push({ name: 'poetDetail', params: { name } })
}

function goToFactionDetail(name: string) {
  // 假设存在factionDetail路由
  router.push({ name: 'factionDetail', params: { name } })
}

function goToDynastyDetail(name: string) {
  // 假设存在dynastyDetail路由
  router.push({ name: 'dynastyDetail', params: { name } })
}
</script>

<style scoped>
:root {
  --main-bg: #f7f3ea;
  /* 宣纸底色 */
  --card-bg: #FDF6E3;
  /* 竹青色，古风卡片色 */
  --border: #bfa06a;
  /* 竹黄 */
  --accent: #a67c52;
  /* 棕色点缀 */
  --ink: #2d1f13;
  /* 墨色 */
  --shadow: 0 6px 32px rgba(180, 160, 120, 0.13);
}

.article-list {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 100vh;
  padding: 2.5rem 0 3rem 0;
  font-family: 'STKaiti', 'KaiTi', 'FZKai-Z03', '楷体', serif;
}

.article-card {
  width: 100%;
  max-width: 600px;
  background: var(--card-bg);
  border: 3px solid #bfa06a;
  border-radius: 20px;
  box-shadow: var(--shadow);
  margin-bottom: 2rem;
  padding: 1.7rem 2rem 1.2rem 2rem;
  cursor: pointer;
  position: relative;
  transition: transform 0.18s, box-shadow 0.18s, border-color 0.18s;
  overflow: hidden;
}

.article-card:hover {
  transform: translateY(-6px) scale(1.01);
}

/* 竹节角装饰 */
.article-card::before,
.article-card::after {
  content: '';
  position: absolute;
  width: 38px;
  height: 38px;
  opacity: 0.13;
  z-index: 2;
  pointer-events: none;
}

.article-card::before {
  left: -12px;
  top: -12px;
  transform: rotate(-10deg);
}

.article-card::after {
  right: -12px;
  bottom: -12px;
  transform: rotate(10deg);
}

/* 作者名 */
.author {
  font-size: 1.6rem;
  color: var(--ink);
  letter-spacing: 4px;
  margin-bottom: 0.5rem;
  font-family: 'STKaiti', 'KaiTi', 'FZKai-Z03', '楷体', serif;
  text-align: center;
  position: relative;
}

.author::after {
  content: '';
  display: inline-block;
  width: 28px;
  height: 28px;
  position: absolute;
  right: -36px;
  top: 0;
  opacity: 0.7;
}

/* 朝代 */
.dynasty {
  font-size: 1.08rem;
  color: var(--accent);
  margin-bottom: 0.7rem;
  text-align: center;
  letter-spacing: 2px;
  font-family: 'STKaiti', 'KaiTi', 'FZKai-Z03', '楷体', serif;
}

/* 诗派 */
.faction {
  font-size: 1rem;
  color: #6b4e2e;
  margin-bottom: 0.7rem;
  text-align: center;
  font-family: 'STKaiti', 'KaiTi', 'FZKai-Z03', '楷体', serif;
  font-style: italic;
}

/* 简介 */
.intro {
  font-size: 1.08rem;
  color: #6b4e2e;
  background: rgba(255, 255, 255, 0.85);
  border-radius: 10px;
  padding: 0.7rem 0.7rem;
  min-height: 40px;
  line-height: 1.7;
  box-shadow: 0 2px 8px rgba(224, 192, 151, 0.08);
  border: 1.5px solid #e0c097;
  font-family: 'STKaiti', 'KaiTi', 'FZKai-Z03', '楷体', serif;
  position: relative;
}

.intro::after {
  content: '';
  position: absolute;
  right: 8px;
  bottom: 6px;
  width: 22px;
  height: 14px;
  opacity: 0.18;
  pointer-events: none;
}

/* 代表作品 */
.works {
  font-size: 1rem;
  color: #6b4e2e;
  background: rgba(255, 255, 255, 0.7);
  border-radius: 10px;
  padding: 0.5rem 0.7rem;
  line-height: 1.5;
  border: 1px solid #e0c097;
  font-family: 'STKaiti', 'KaiTi', 'FZKai-Z03', '楷体', serif;
}

.works-title {
  font-weight: bold;
  color: var(--accent);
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
