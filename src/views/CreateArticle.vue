<template>
  <div class="personal-info">
    <div class="create-article-container">
      <h2 class="gu-title">文心阁</h2>
      <input v-model="title" class="article-title-input gu-font" type="text" maxlength="30" placeholder="请为你的诗文拟一个标题" />
      <textarea v-model="content" class="article-textarea gu-font" placeholder="在此挥毫泼墨，书写你的诗文……"></textarea>
      <button class="submit-btn gu-font" @click="submitArticle">挥毫成章</button>
    </div>
    <div v-if="showDialog" class="gu-dialog-mask">
      <div class="gu-dialog">
        <div class="gu-dialog-title">温馨提示</div>
        <div class="gu-dialog-content">{{ dialogMsg }}</div>
        <button class="gu-dialog-btn" @click="showDialog = false">朕知晓了</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useAuthStore } from '../stores/auth'
const title = ref('')
const content = ref('')
const showDialog = ref(false)
const dialogMsg = ref('')

async function submitArticle() {
  const authStore = useAuthStore()
  if (!authStore.isLogin || !authStore.token) {
    dialogMsg.value = '请先登录！'
    showDialog.value = true
    return
  }
  if (!title.value.trim()) {
    dialogMsg.value = '标题不可为空，请为你的作品拟一个标题！'
    showDialog.value = true
    return
  }
  if (!content.value.trim()) {
    dialogMsg.value = '内容不可为空，挥毫需有物！'
    showDialog.value = true
    return
  }

  const params = new URLSearchParams()
  params.append('title', title.value.trim())
  params.append('content', content.value.trim())

  try {
    // 使用await等待fetch请求完成
    const res = await fetch('http://127.0.0.1:3000/my/publish', {
      method: 'POST',
      body: params,
      headers: {
        'Authorization': `Bearer ${authStore.token}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    })

    // 检查HTTP响应状态
    if (!res.ok) {
      throw new Error(`HTTP错误! 状态码: ${res.status}`)
    }

    // 使用await等待JSON解析完成
    const data = await res.json()

    // 根据后端返回的status字段判断成功与否
    if (data.status === 0) {
      dialogMsg.value = '提交成功，妙笔生花！'
      showDialog.value = true
      title.value = ''
      content.value = ''
    } else {
      // 显示后端返回的具体错误信息
      dialogMsg.value = `发布失败: ${data.message || '未知错误'}`
      showDialog.value = true
    }
  } catch (err) {
    // 捕获所有可能的错误
    dialogMsg.value = `发布失败，请稍后重试！错误: ${err instanceof Error ? err.message : String(err)}`
    showDialog.value = true
  }
}
</script>

<style scoped>
.personal-info {
  min-height: 100vh;
  width: 100vw;
  position: relative;
  overflow: hidden;
  /* 宣纸纹理叠加 */
  background:
    repeating-linear-gradient(135deg, #f8f5e6 0 2px, transparent 2px 20px),
    repeating-linear-gradient(45deg, #f8f5e6 0 2px, transparent 2px 20px),
    linear-gradient(120deg, #f8f5e6 60%, #e9e2d0 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

/* 多点水墨晕染 */
.personal-info::after,
.personal-info::before {
  content: "";
  position: absolute;
  width: 120px;
  height: 60px;
  background: radial-gradient(ellipse at center, #bfae8e55 0%, transparent 80%);
  opacity: 0.5;
  pointer-events: none;
}

.personal-info::after {
  left: 10vw;
  top: 80vh;
}

.personal-info::before {
  right: 8vw;
  top: 10vh;
  transform: rotate(-20deg);
}

/* 卡片加祥云角装饰 */
.create-article-container {
  position: relative;
  width: 100%;
  max-width: 800px;
  margin-left: -1rem;
  padding: 2rem;
  background: rgba(255, 255, 245, 0.85);
  border-radius: 20px;
  box-shadow: 0 12px 48px rgba(80, 60, 30, 0.13);
  border: 3px solid #e2c199;
  text-align: center;
  font-family: "STKaiti", "KaiTi", "楷体", serif;
  color: #5b4636;
  margin-top: 32px;
  font-size: 1.25rem;
}

.create-article-container::before,
.create-article-container::after {
  content: "";
  position: absolute;
  width: 64px;
  height: 64px;
  background:
    radial-gradient(circle at 60% 60%, #e2c199 60%, transparent 70%),
    radial-gradient(circle at 30% 30%, #e2c199 40%, transparent 60%);
  opacity: 0.25;
  z-index: 2;
  pointer-events: none;
}

.create-article-container::before {
  left: -24px;
  top: -24px;
  border-top-left-radius: 20px;
}

.create-article-container::after {
  right: -24px;
  bottom: -24px;
  border-bottom-right-radius: 20px;
  transform: scaleX(-1) scaleY(-1);
}

.gu-title {
  font-size: 2rem;
  letter-spacing: 4px;
  font-family: "STKaiti", "KaiTi", "楷体", serif;
  margin-bottom: 0;
  margin-right: 24px;
  color: #a67c52;
  padding-bottom: 8px;
}

/* 古风字体 */
.gu-font {
  font-family: "STKaiti", "KaiTi", "楷体", serif;
  letter-spacing: 2px;
}

/* 古风按钮 */
.submit-btn {
  padding: 0.8rem 2.5rem;
  background: linear-gradient(90deg, #e2c199 60%, #f8f5e6 100%);
  color: #5b4636;
  border: none;
  border-radius: 8px;
  font-size: 1.1rem;
  cursor: pointer;
  font-family: "STKaiti", "KaiTi", "楷体", serif;
  box-shadow: 0 2px 8px #e2c19933;
  margin-left: 10%;
  transition: background 0.2s;
}

.submit-btn:hover {
  background: linear-gradient(90deg, #f8f5e6 60%, #e2c199 100%);
}

/* 古风输入框 */
.article-textarea {
  margin-left: 10%;
  width: 80%;
  min-height: 600px;
  padding: 1rem;
  border: 1.5px solid #e2c199;
  border-radius: 8px;
  font-size: 1.1rem;
  margin-bottom: 1.5rem;
  resize: vertical;
  font-family: "STKaiti", "KaiTi", "楷体", serif;
  background: rgba(255, 255, 245, 0.7);
  color: #5b4636;
  outline: none;
  transition: border 0.2s;
}

.article-textarea:focus {
  border: 1.5px solid #bfae8e;
}

.article-title-input {
  margin-left: 10%;
  width: 80%;
  padding: 0.7rem 1rem;
  border: 1.5px solid #e2c199;
  border-radius: 8px;
  font-size: 1.2rem;
  margin-bottom: 1.2rem;
  font-family: "STKaiti", "KaiTi", "楷体", serif;
  background: rgba(255, 255, 245, 0.7);
  color: #5b4636;
  outline: none;
  transition: border 0.2s;
  box-sizing: border-box;
}

.article-title-input:focus {
  border: 1.5px solid #bfae8e;
}

.gu-dialog-mask {
  position: fixed;
  z-index: 9999;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.18);
  display: flex;
  align-items: center;
  justify-content: center;
}

.gu-dialog {
  background: #fffbe6;
  border: 2.5px solid #e2c199;
  border-radius: 18px;
  box-shadow: 0 8px 32px #e2c19955;
  min-width: 320px;
  max-width: 80vw;
  padding: 2rem 1.5rem 1.5rem 1.5rem;
  text-align: center;
  font-family: "STKaiti", "KaiTi", "楷体", serif;
  color: #5b4636;
  position: relative;
}

.gu-dialog-title {
  font-size: 1.3rem;
  color: #a67c52;
  margin-bottom: 1rem;
  letter-spacing: 2px;
  border-bottom: 1.5px dashed #e2c199;
  padding-bottom: 0.5rem;
}

.gu-dialog-content {
  font-size: 1.1rem;
  margin-bottom: 1.5rem;
  letter-spacing: 1.5px;
}

.gu-dialog-btn {
  padding: 0.5rem 2rem;
  background: linear-gradient(90deg, #e2c199 60%, #f8f5e6 100%);
  color: #5b4636;
  border: none;
  border-radius: 8px;
  font-size: 1.1rem;
  cursor: pointer;
  font-family: "STKaiti", "KaiTi", "楷体", serif;
  box-shadow: 0 2px 8px #e2c19933;
  transition: background 0.2s;
}

.gu-dialog-btn:hover {
  background: linear-gradient(90deg, #f8f5e6 60%, #e2c199 100%);
}

.header-row {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  margin-bottom: 20px;
}

.article-list {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
}

.article-item {
  background: #f8f5e6;
  border: 1.2px solid #e2c199;
  border-radius: 8px;
  padding: 2px 12px;
  font-size: 1rem;
  color: #a67c52;
  cursor: pointer;
  transition: background 0.2s;
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.article-item:hover {
  background: #e2c19922;
  color: #5b4636;
  border-color: #bfae8e;
}
</style>
