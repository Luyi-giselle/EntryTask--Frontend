<template>
  <nav class="navbar">
    <div class="nav-left">
      <button class="nav-btn" @click="goToPoemRecommend">诗</button>
      <button class="nav-btn" @click="goToCiRecommend">词</button>
      <button class="nav-btn" @click="goToQuRecommend">曲</button>
    </div>
    <div class="nav-center">
      <div class="search-wrapper">
        <input class="search-input" type="text" placeholder="搜索" v-model="searchKeyword" @keyup.enter="handleSearch" />
        <span class="search-icon" @click="handleSearch">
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
      <template v-if="!authStore.isLogin">
        <button class="login-btn" @click="handleLogin">登录 | 注册</button>
      </template>
      <template v-else>
        <button class="logout-btn" @click="logout">退出登录</button>
      </template>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { ref } from 'vue'
import axios from 'axios'

const router = useRouter()
const authStore = useAuthStore()
const searchKeyword = ref('')
const searchType = ref<'all' | 'poem' | 'ci' | 'qu' | 'poet' | 'faction' | 'dynasty'>('all')

function goToShowUser() {
  router.push('/showUser')
}

function goToCreateArticle() {
  router.push('/createArticle')
}

function goToPoemRecommend() {
  router.push('/poemRecommend')
}

function goToCiRecommend() {
  router.push('/ciRecommend')
}

function goToQuRecommend() {
  router.push('/quRecommend')
}

function handleLogin() {
  authStore.setShowLoginDialog(true)
}

function handleSearch() {
  if (!searchKeyword.value.trim()) {
    alert('请输入搜索内容')
    return
  }
  // 修复URL参数拼接问题
  axios.get('http://127.0.0.1:3000/api/search/all', {
    params: {
      q: searchKeyword.value,
      type: searchType.value,
    }
  }).then(response => {
    const { status, message } = response.data
    if (status === 0) {
      // 确保存储完整的响应数据
      localStorage.setItem('searchResults', JSON.stringify(response.data))
      localStorage.setItem('searchKeyword', searchKeyword.value)
      router.push({ name: 'searchResults' })
    } else {
      alert(message || '搜索失败')
    }
  }).catch(error => {
    alert('搜索失败: ' + error.message)
  })
}

function logout() {
  // 清除token和用户信息
  authStore.clearToken();
  // 跳转到登录页面
  router.push('/');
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
.logout-btn,
.user-information {
  background: #e0c097;
  border: none;
  color: #000000;
  font-size: 1.4rem;
  margin-left: 4rem;
  padding: 0.4rem 1.2rem;
  border-radius: 20px;
  cursor: pointer;
  transition: background 0.2s;
}

.creator-btn:hover,
.login-btn:hover,
.logout-btn:hover,
.user-information:hover {
  background: #a67c52;
}



.nav-right {
  display: flex;
  align-items: center;
  margin-right: 5rem;
}
</style>
