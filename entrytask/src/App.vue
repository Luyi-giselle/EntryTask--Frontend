<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import NavBar from './components/NavBar.vue'
import LoginAndRegister from './views/LoginAndRegister.vue'

const route = useRoute()
const showLogin = ref(false)

//只有路由为首页时才显示导航栏
const showNavBar = computed(() => route.name === 'HomePage')

function openLogin() {
  showLogin.value = true
}
function closeLogin() {
  showLogin.value = false
}
</script>

<template>
  <div class="app-container">
    <NavBar v-if="showNavBar" :onLoginClick="openLogin" />
    <RouterView />
    <!--登录注册弹窗-->
    <div v-if="showLogin" class="modal-mask" @click.self="closeLogin">
      <div class="modal-wrapper">
        <LoginAndRegister />
      </div>
    </div>
  </div>
</template>

<style scoped>
.app-container {
  min-height: 100vh;
  height: 100vh;
  width: 100vw;
  background: #f9f6f2;
  box-sizing: border-box;
}

/* 全局样式 */
:global(html, body) {
  height: 100%;
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

:global(body) {
  width: 100vw;
  min-height: 100vh;
  margin-left: -13rem;
  background: #f9f6f2;
  overflow-x: hidden;
}

header {
  line-height: 1.5;
  max-height: 100vh;
}

nav {
  width: 100%;
  font-size: 12px;
  text-align: center;
  margin-top: 2rem;
}

nav a.router-link-exact-active {
  color: var(--color-text);
}

nav a.router-link-exact-active:hover {
  background-color: transparent;
}

nav a {
  display: inline-block;
  padding: 0 1rem;
  border-left: 1px solid var(--color-border);
}

nav a:first-of-type {
  border: 0;
}



@media (min-width: 1024px) {
  header {
    display: flex;
    place-items: center;
    padding-right: calc(var(--section-gap) / 2);
  }

  header .wrapper {
    display: flex;
    place-items: flex-start;
    flex-wrap: wrap;
  }

  nav {
    text-align: left;
    margin-left: -1rem;
    font-size: 1rem;
    padding: 1rem 0;
    margin-top: 1rem;
  }
}

.modal-mask {
  position: fixed;
  z-index: 9999;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-wrapper {
  pointer-events: auto;
  user-select: auto;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}
</style>
