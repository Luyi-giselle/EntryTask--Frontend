<template>
  <div class="modal-overlay">
    <div class="modal-content">
      <div class="container" v-if="isLogin">
        <h2 class="modal-title">登录</h2>
        <form class="form">
          <input type="text" placeholder="用户名" v-model="username" />
          <input type="password" placeholder="密码" v-model="password" />
          <button type="submit" @click="login">登录</button>
          <p class="register-link" @click="isLogin = false">没有账号？点击注册</p>
        </form>
      </div>
      <div class="container" v-else>
        <h2 class="modal-title">注册</h2>
        <form class="form">
          <input type="text" placeholder="用户名" v-model="username" />
          <input type="password" placeholder="密码" v-model="password" />
          <input type="password" placeholder="确认密码" v-model="confirmPassword" />
          <button type="submit" @click="register">注册</button>
          <p class="login-link" @click="isLogin = true">已有账号？点击登录</p>
        </form>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref } from 'vue'
import { useAuthStore } from '../stores/auth'

const isLogin = ref(true)
const username = ref('')
const password = ref('')
const confirmPassword = ref('')

async function register(event: Event) {
  event.preventDefault();
  if (username.value === '' || password.value === '' || confirmPassword.value === '') {
    alert('请输入用户名和密码')
    return
  }
  if (password.value !== confirmPassword.value) {
    alert('密码不一致')
    return
  }
  const authStore = useAuthStore();
  try {
    const response = await fetch('http://127.0.0.1:3000/api/register', {
      method: 'POST',
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: username.value,
        password: password.value,
      }),
    })
    const data = await response.json()
    if (data.status === 0) {
      authStore.setToken(data.token);
      authStore.setLogin(true);
      authStore.setShowLoginDialog(false);
      alert(data.message || '注册成功')
    } else {
      alert(`注册失败: ${data.message || '未知错误'}`)
    }
  } catch {
    alert('注册请求失败')
  }
}
async function login(event: Event) {
  event.preventDefault();
  if (username.value === '' || password.value === '') {
    alert('请输入用户名和密码')
    return
  }
  const authStore = useAuthStore();
  try {
    const response = await fetch('http://127.0.0.1:3000/api/login', {
      method: 'POST',
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: username.value,
        password: password.value,
      }),
    })
    const data = await response.json()
    if (data.status === 0) {
      authStore.setToken(data.token);
      authStore.setLogin(true);
      authStore.setShowLoginDialog(false);
    } else {
      alert(data.message || '登录失败')
    }
  } catch {
    alert('登录请求失败')
  }
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.28);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.modal-content {
  background: #fffbe6;
  border-radius: 18px;
  box-shadow: 0 6px 32px rgba(224, 192, 151, 0.18);
  padding: 0;
  min-width: 340px;
  min-height: 320px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.container {
  width: 340px;
  padding: 2.2rem 2.2rem 1.5rem 2.2rem;
  background: none;
  border-radius: 0;
  box-shadow: none;
  text-align: center;
}

.modal-title {
  font-family: 'STKaiti', 'KaiTi', 'FZShuTi', 'FZYaoti', 'serif';
  font-size: 2.2rem;
  color: #a67c52;
  margin-bottom: 2.2rem;
  letter-spacing: 0.15em;
  font-weight: bold;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form input {
  padding: 0.7rem 1rem;
  border: 1px solid #e0c097;
  border-radius: 8px;
  font-size: 1.1rem;
  font-family: 'STKaiti', 'KaiTi', 'FZShuTi', 'FZYaoti', 'serif';
  background: #fff;
  color: #a67c52;
  width: 100%;
  box-sizing: border-box;
}

.form button {
  padding: 0.7rem;
  background: #e0c097;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 1.1rem;
  font-family: 'STKaiti', 'KaiTi', 'FZShuTi', 'FZYaoti', 'serif';
  cursor: pointer;
  transition: background 0.2s;
  width: 100%;
  margin: 0 auto;
  letter-spacing: 0.1em;
}

.form button:hover {
  background: #a67c52;
}

.form p {
  cursor: pointer;
  color: #a67c52;
  font-family: 'STKaiti', 'KaiTi', 'FZShuTi', 'FZYaoti', 'serif';
  font-size: 1rem;
  margin-top: 1.2rem;
  transition: color 0.2s;
}

.form p:hover {
  color: #e0c097;
}
</style>
