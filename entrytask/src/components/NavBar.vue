<template>
  <nav class="navbar">
    <div class="nav-left">
      <button class="nav-btn" @click="goToPoemDetail">诗</button>
      <button class="nav-btn">词</button>
      <button class="nav-btn">曲</button>
    </div>
    <div class="nav-center">
      <div class="search-wrapper">
        <input class="search-input" type="text" placeholder="搜索" />
        <span class="search-icon">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="11" cy="11" r="7" stroke="#e0c097" stroke-width="2" />
            <line x1="16.4142" y1="16" x2="21" y2="20.5858" stroke="#e0c097" stroke-width="2" stroke-linecap="round" />
          </svg>
        </span>
      </div>
    </div>
    <div class="nav-right">
      <button class="user-information" @click="goToShowUser">我的</button>
      <button class="creator-btn" @click="goToCreateArticle">创作者中心</button>
      <button class="login-btn" @click="handleLogin">登录 | 注册</button>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { defineProps } from 'vue'

const props = defineProps<{ onLoginClick?: () => void }>()

const router = useRouter()

function handleLogin() {
  if (props.onLoginClick) {
    props.onLoginClick()
  }
}

function goToShowUser() {
  router.push('/showUser')
}

function goToCreateArticle() {
  router.push('/createArticle')
}

function goToPoemDetail() {
  router.push('/poemDetail')
}
</script>

<style scoped>
.navbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 5rem;
  margin-top: 0;
  background: #fffbe6;
  border-bottom: 2px solid #e0c097;
  box-shadow: 0 2px 8px rgba(224, 192, 151, 0.08);
  font-family: 'STKaiti', 'KaiTi', serif;
}

.nav-left {
  display: flex;
  align-items: center;
  margin-left: 15rem;
}

.nav-btn {
  background: none;
  border: none;
  font-size: 2.1rem;
  margin-right: 3.5rem;
  color: #a67c52;
  cursor: pointer;
  padding: 0.3rem 1.2rem;
  border-radius: 6px;
  transition: background 0.2s;
}

.nav-btn:last-child {
  margin-right: 0;
}

.nav-btn:hover {
  background: #f5e6cc;
}

.nav-center {
  margin-left: 5rem;
}

.search-wrapper {
  display: flex;
  align-items: center;
  position: relative;
}

.search-input {
  padding: 0.4rem 1rem;
  border: 1px solid #e0c097;
  border-radius: 20px;
  outline: none;
  font-size: 1.5rem;
  background: #fff;
  width: 250px;
}

.search-icon {
  display: flex;
  align-items: center;
  margin-left: -2.2rem;
  cursor: pointer;
  z-index: 1;
}

.creator-btn,
.login-btn,
.user-information {
  background: #e0c097;
  border: none;
  color: #fff;
  font-size: 1.4rem;
  margin-left: 4rem;
  padding: 0.4rem 1.2rem;
  border-radius: 20px;
  cursor: pointer;
  transition: background 0.2s;
}

.creator-btn:hover,
.login-btn:hover,
.user-information:hover {
  background: #a67c52;
}



.nav-right {
  display: flex;
  align-items: center;
  margin-right: 5rem;
}
</style>
