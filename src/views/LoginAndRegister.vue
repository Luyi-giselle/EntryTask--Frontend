<template>
  <div class="container" v-if="isLogin">
    <h2>登录</h2>
    <form class="form">
      <input type="text" placeholder="用户名" v-model="username" />
      <input type="password" placeholder="密码" v-model="password" />
      <button type="submit" @click="login">登录</button>
      <p class="register-link" @click="isLogin = false">没有账号？点击注册</p>
    </form>
  </div>
  <div class="container" v-else>
    <h2>注册</h2>
    <form class="form">
      <input type="text" placeholder="用户名" v-model="username" />
      <input type="password" placeholder="密码" v-model="password" />
      <input type="password" placeholder="确认密码" v-model="confirmPassword" />
      <button type="submit" @click="register">注册</button>
      <p class="login-link" @click="isLogin = true">已有账号？点击登录</p>
    </form>
  </div>
</template>
<script setup lang="ts">
import { ref } from 'vue'
const isLogin = ref(true)
const username = ref('')
const password = ref('')
const confirmPassword = ref('')
function register() {
  if (username.value === '' || password.value === '' || confirmPassword.value === '') {
    alert('请输入用户名和密码')
    return
  }
  if (password.value !== confirmPassword.value) {
    alert('密码不一致')
    return
  }
  alert('注册成功')
  isLogin.value = true
}
function login() {
  if (username.value === '' || password.value === '') {
    alert('请输入用户名和密码')
    return
  }
  alert('登录成功')
  isLogin.value = false
}
</script>

<style scoped>
.container {
  max-width: 600px;
  width: 700px;
  height: 400px;
  margin: 100px auto;
  padding: 1rem;
  background: #fffbe6;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(224, 192, 151, 0.10);
  text-align: center;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.form input {
  padding: 0.8rem;
  border: 1px solid #e0c097;
  border-radius: 6px;
  font-size: 1.1rem;
  width: 70%;
  margin-left: 15%;
}

.form button {
  padding: 0.8rem;
  background: #e0c097;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 1.1rem;
  cursor: pointer;
  transition: background 0.2s;
  width: 30%;
  margin-left: 35%;
}

.form button:hover {
  background: #a67c52;
}

.form p {
  cursor: pointer;
}
</style>
