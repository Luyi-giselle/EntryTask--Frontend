<template>
  <div class="home-page">
    <div class="main-content">
      <SideBar />
      <div class="recommend-area">
        <ArticleCard />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import SideBar from '../components/SideBar.vue'
import ArticleCard from '../components/ArticleCard.vue'
</script>

<style scoped>
.main-content {
  display: flex;
  width: 100%;
  margin: 0;
  padding: 0;
  padding-top: 5rem;
}

.recommend-area {
  flex: 1;
  display: flex;
  align-items: flex-start;
  justify-content: center;
}

header {
  line-height: 1.5;
  max-height: 100vh;
}

.logo {
  display: block;
  margin: 0 auto 2rem;
}
</style>
