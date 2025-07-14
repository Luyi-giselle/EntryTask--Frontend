<template>
  <div class="article-list">
    <div class="article-card" v-for="poet in poets" :key="poet.name" @click="goToPoetDetail(poet.name)">
      <h2 class="author">{{ poet.name }}</h2>
      <div class="dynasty">{{ poet.dynasty }}</div>
      <div class="intro" v-html="poet.intro"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
const router = useRouter()
const poets = ref([
  { name: '李白', dynasty: '唐代', intro: '字太白，号青莲居士<br />唐代诗人，有"诗仙"之称' },
  { name: '杜甫', dynasty: '唐代', intro: '字子美，自号少陵野老<br />唐代伟大现实主义诗人，有"诗圣"之称' },
  { name: '王维', dynasty: '唐代', intro: '字摩诘，号摩诘居士<br />唐代诗人、画家，有"诗佛"之称' }
])

function goToPoetDetail(name: string) {
  router.push({ name: 'poetDetail', params: { name } })
}
</script>

<style scoped>
.article-list {
  display: flex;
  flex-direction: column;
  gap: 2rem;
  align-items: center;
}

.article-card {
  background: #fffbe6;
  border: 1.5px solid #e0c097;
  border-radius: 12px;
  padding: 2rem 2.5rem;
  box-shadow: 0 2px 8px rgba(224, 192, 151, 0.10);
  font-family: 'STKaiti', 'KaiTi', serif;
  width: 1000px;
  height: 200px;
}

.author {
  color: #bfa06a;
  font-size: 2rem;
  text-align: center;
  letter-spacing: 0.2em;
}

.dynasty {
  color: #a67c52;
  font-size: 1.8rem;
  margin-bottom: 0.2rem;
  text-align: center;
}

.intro {
  color: #333;
  font-size: 1.5rem;
  line-height: 2rem;
  text-align: center;
}
</style>
