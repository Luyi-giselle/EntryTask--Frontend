<template>
  <div class="personal-info">
    <audio controls autoplay>
      <source class="music" src="../assets/music.mp3" type="audio/mpeg" />
    </audio>
    <div class="avatar-section">
      <img :src="avatarUrl" alt="头像" class="avatar" />
      <div v-if="isEditing" class="upload-btn">
        <input type="file" accept="image/*" @change="onAvatarChange" />
      </div>
    </div>
    <div class="info-section">
      <template v-if="!isEditing">
        <h2 class="username">{{ userInfo.nickname }}</h2>
        <p class="signature">个性签名：{{ userInfo.signature }}</p>
        <p class="job">职业：{{ userInfo.profession }}</p>
        <p class="bio">个人简介：{{ userInfo.userIntro }}</p>
        <button @click="isEditing = true">编辑</button>
        <!-- 添加退出登录按钮 -->
        <button @click="logout" class="logout-btn">退出登录</button>
      </template>
      <template v-else>
        <input v-model="editForm.nickname" placeholder="昵称" class="input" />
        <input v-model="editForm.signature" placeholder="个性签名" class="input" />
        <input v-model="editForm.profession" placeholder="职业" class="input" />
        <textarea v-model="editForm.userIntro" placeholder="个人简介" class="input textarea" />
        <button @click="saveInfo">保存</button>
        <button @click="cancelEdit" class="cancel-btn">取消</button>
      </template>
    </div>
    <div v-if="showDialog" class="dialog-mask">
      <div class="dialog">
        <div class="dialog-content">{{ dialogMsg }}</div>
        <button @click="showDialog = false">确定</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'

// 初始化状态
const authStore = useAuthStore()
const router = useRouter()
const userInfo = ref({ id: 0, nickname: '', signature: '', profession: '', userIntro: '',avatar: '' })
const isEditing = ref(false)
const editForm = ref({ id: 0, nickname: '', signature: '', profession: '', userIntro: '',avatar: '' })
const avatarUrl = ref('../assets/avatar.png')
const showDialog = ref(false)
const dialogMsg = ref('')

// 组件挂载时获取用户信息
onMounted(async () => {
  if (!authStore.isLogin || !authStore.token) {
    router.push('/login');
    return;
  }

  try {
    const res = await fetch('http://localhost:3000/my/userinfo', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${authStore.token}`.trim()
      },
      credentials: 'include'
    });

    if (!res.ok) {
      throw new Error(`HTTP错误! 状态码: ${res.status}`)
    }

    const data = await res.json()

    if (data.status === 0) {
      userInfo.value = data.data
      // 处理头像URL
      avatarUrl.value = data.data.avatar || '../assets/avatar.png'
      // 初始化编辑表单
      editForm.value = { ...data.data }
    } else {
      dialogMsg.value = `获取用户信息失败: ${data.message || '未知错误'}`
      showDialog.value = true
    }
  } catch (err) {
    dialogMsg.value = `获取用户信息失败，请稍后重试！错误: ${err instanceof Error ? err.message : String(err)}`
    showDialog.value = true
  }
})

// 头像上传处理
function onAvatarChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (file) {
    // 本地预览
    const reader = new FileReader()
    reader.onload = (ev) => {
      avatarUrl.value = ev.target?.result as string
    }
    reader.readAsDataURL(file)

    // 上传到服务器
    uploadAvatar(file)
  }
}

// 上传头像到服务器
async function uploadAvatar(file: File) {
  const formData = new FormData()
  formData.append('avatar', file)

  try {
    const res = await fetch('http://localhost:3000/my/upload-avatar', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authStore.token}`.trim()
      },
      body: formData,
      credentials: 'include'
    })

    const data = await res.json()
    if (data.status === 0) {
      // 上传成功，更新头像URL
      avatarUrl.value = data.data.avatar
      // 同时更新用户信息中的头像
      userInfo.value.avatar = data.data.avatar
      editForm.value.avatar = data.data.avatar
    } else {
      dialogMsg.value = `头像上传失败: ${data.message || '未知错误'}`
      showDialog.value = true
    }
  } catch (err) {
    dialogMsg.value = `头像上传失败，请稍后重试！错误: ${err instanceof Error ? err.message : String(err)}`
    showDialog.value = true
  }
}

// 保存用户信息
async function saveInfo() {
  if (!editForm.value.nickname.trim()) {
    dialogMsg.value = '昵称不能为空'
    showDialog.value = true
    return
  }

  if (!editForm.value.signature.trim()) {
    dialogMsg.value = '个性签名不能为空'
    showDialog.value = true
    return
  }

  if (!editForm.value.profession.trim()) {
    dialogMsg.value = '职业不能为空'
    showDialog.value = true
    return
  }

  if (!editForm.value.userIntro.trim()) {
    dialogMsg.value = '个人简介不能为空'
    showDialog.value = true
    return
  }

  try {
    const res = await fetch('http://localhost:3000/my/userinfo', {
      method: 'POST', // 或根据后端实现调整为'PUT'
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authStore.token}`.trim()
      },
      body: JSON.stringify({
        ...editForm.value,
        // 确保头像字段也被提交
        avatar: avatarUrl.value
      }),
      credentials: 'include'
    });

    if (!res.ok) {
      throw new Error(`HTTP错误! 状态码: ${res.status}`)
    }

    const data = await res.json()

    if (data.status === 0) {
      // 更新成功，更新用户信息
      userInfo.value = editForm.value
      isEditing.value = false
      dialogMsg.value = '更新用户信息成功'
      showDialog.value = true
    } else {
      dialogMsg.value = `更新用户信息失败: ${data.message || '未知错误'}`
      showDialog.value = true
    }
  } catch (err) {
    dialogMsg.value = `更新用户信息失败，请稍后重试！错误: ${err instanceof Error ? err.message : String(err)}`
    showDialog.value = true
  }
}

// 取消编辑
function cancelEdit() {
  // 重置编辑表单
  editForm.value = { ...userInfo.value }
  isEditing.value = false
}

// 添加退出登录功能
function logout() {
  // 清除token和用户信息
  authStore.clearToken();
  // 跳转到登录页面
  router.push('/HomePage');
}
</script>

<style scoped>

.upload-btn {
  margin-top: 10px;
}

.signature, .job, .bio {
  margin-bottom: 10px;
  color: #666;
}

button:hover {
  background-color: #45a049;
}

.dialog-mask {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0,0,0,0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.dialog {
  background-color: white;
  padding: 20px;
  border-radius: 8px;
  width: 300px;
  text-align: center;
}

.dialog-content {
  margin-bottom: 20px;
  color: #333;
}
/* 古风宣纸背景+淡淡的纹理和渐变 */
.personal-info {
  min-height: 100vh;
  width: 100vw;
  position: relative;
  overflow: hidden;
  background:
    repeating-linear-gradient(135deg, #f8f5e6 0 2px, transparent 2px 20px),
    repeating-linear-gradient(45deg, #f8f5e6 0 2px, transparent 2px 20px),
    linear-gradient(120deg, #f8f5e6 60%, #e9e2d0 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

/* 卡片仿古风边框+祥云角装饰 */
.info-section {
  position: relative;
  z-index: 1;
  margin: 0 auto;
  max-width: 700px;
  padding: 56px 48px;
  background: rgba(255, 255, 255, 0.85);
  border-radius: 28px;
  box-shadow: 0 12px 48px rgba(80, 60, 30, 0.13);
  border: 3px solid #e2c199;
  font-family: "STKaiti", "KaiTi", "楷体", serif;
  color: #5b4636;
  margin-top: 32px;
  font-size: 1.25rem;
}

.info-section::before,
.info-section::after {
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

.info-section::before {
  left: -24px;
  top: -24px;
  border-top-left-radius: 20px;
}

.info-section::after {
  right: -24px;
  bottom: -24px;
  border-bottom-right-radius: 20px;
  transform: scaleX(-1) scaleY(-1);
}

/* 头像样式古风化 */
.avatar-section {
  margin-bottom: 30px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.avatar {
  width: 250px;
  height: 250px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid #e2c199;
  box-shadow: 0 2px 8px #e2c19955;
  background: #f8f5e6;
  margin-bottom: 8px;
}

/* 编辑按钮古风化 */
button {
  margin: 12px 8px 0 8px;
  padding: 6px 18px;
  border: none;
  border-radius: 6px;
  background: linear-gradient(90deg, #e2c199 60%, #f8f5e6 100%);
  color: #5b4636;
  cursor: pointer;
  font-size: 1rem;
  font-family: "STKaiti", "KaiTi", "楷体", serif;
  box-shadow: 0 2px 8px #e2c19933;
  transition: background 0.2s;
}

button:hover {
  background: linear-gradient(90deg, #f8f5e6 60%, #e2c199 100%);
}

.cancel-btn {
  background: #bfae8e;
  color: #fff;
}

/* 输入框古风化 */
.input,
.textarea {
  width: 90%;
  margin: 8px 0;
  padding: 8px;
  border-radius: 8px;
  border: 1.5px solid #e2c199;
  font-size: 1rem;
  font-family: "STKaiti", "KaiTi", "楷体", serif;
  background: rgba(255, 255, 245, 0.7);
  color: #5b4636;
  outline: none;
  transition: border 0.2s;
}

.input:focus,
.textarea:focus {
  border: 1.5px solid #bfae8e;
}

.textarea {
  min-height: 60px;
  resize: vertical;
}

/* 古风分割线和标题 */
.username {
  font-size: 1.7rem;
  margin-bottom: 18px;
  letter-spacing: 2px;
  font-weight: normal;
  border-bottom: 1.5px dashed #e2c199;
  padding-bottom: 8px;
}

.signature,
.job,
.bio {
  margin: 10px 0;
  font-size: 1.1rem;
  letter-spacing: 1px;
}

/* 可选：添加水墨点缀 */
.personal-info::after {
  content: "";
  position: absolute;
  left: 10vw;
  top: 80vh;
  width: 120px;
  height: 60px;
  background: radial-gradient(ellipse at center, #bfae8e55 0%, transparent 80%);
  opacity: 0.5;
  pointer-events: none;
}

.music {
  position: fixed;
  left: 0;
  top: 30%;
  z-index: 1000;
  width: 180px;
}
/* 添加退出按钮样式 */
.logout-btn {
  margin-left: 10px;
  background-color: #ff4d4f;
  color: white;
  border: none;
  padding: 5px 10px;
  border-radius: 4px;
  cursor: pointer;
}

.logout-btn:hover {
  background-color: #ff7875;
}
</style>
