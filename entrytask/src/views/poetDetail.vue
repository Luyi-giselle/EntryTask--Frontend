<template>
  <div class="acticle-detail-container" v-if="poet">
    <div class="acticle-detail-header">
      <p>{{ poet.author }}</p>
    </div>
    <div class="acticle-detail-content">
      <pre>{{ poet.intro }}</pre>
    </div>
    <div class="acticle-detail-appreciation">
      <h3>小故事</h3>
      <p>{{ poet.story }}</p>
    </div>
    <!-- 评论区 -->
    <div class="comment-section">
      <h3>评论区</h3>
      <div v-if="comments.length === 0" class="no-comments">暂无评论</div>
      <ul class="comment-list">
        <li v-for="comment in comments" :key="comment.id" class="comment-item">
          <div>
            <b>{{ comment.user }}</b>：{{ comment.content }}
            <button class="reply-btn" @click="toggleReply(comment.id)">回复</button>
          </div>
          <!-- 回复列表 -->
          <ul v-if="comment.replies && comment.replies.length" class="reply-list">
            <li v-for="reply in comment.replies" :key="reply.id" class="reply-item">
              <b>{{ reply.user }}</b>：{{ reply.content }}
            </li>
          </ul>
          <!-- 回复输入框 -->
          <div v-if="replyingTo === comment.id" class="reply-box">
            <input v-model="replyContent" placeholder="回复内容..." @keyup.enter="submitReply(comment.id)" />
            <button @click="submitReply(comment.id)">发送</button>
            <button @click="cancelReply">取消</button>
          </div>
        </li>
      </ul>
      <div class="add-comment">
        <input v-model="newComment" placeholder="写下你的评论..." @keyup.enter="submitComment" />
        <button @click="submitComment">发布评论</button>
      </div>
    </div>
  </div>
  <div v-else>
    诗人不存在
  </div>
</template>
<script setup lang="ts">
import { useRoute } from 'vue-router'
import { ref, onMounted } from 'vue'

interface Poet {
  id: number
  author: string
  intro: string
  story: string
}

interface Reply {
  id: number
  user: string
  content: string
}

interface Comment {
  id: number
  user: string
  content: string
  replies: Reply[]
}

const route = useRoute()
const poet = ref<Poet | null>(null)
const poets: Poet[] = [
  { id: 1, author: '李白', intro: '字太白，号青莲居士.唐代诗人，有"诗仙"之称', story: '唐朝大诗人李白，小时候不喜欢读书。一天，乘老师不在屋，悄悄溜出门去玩儿。  他来到山下小河边，见一位老婆婆，在石头上磨一根铁杵。李白很纳闷，上前问：“老婆婆，您磨铁杵做什么？”老婆婆说：“我在磨针。”李白吃惊地问：“哎呀！铁杵这么粗大，怎么能磨成针呢？”老婆婆笑呵呵地说：“只要天天磨铁杵总能越磨越细，还怕磨不成针吗？” 聪明的李白听后，想到自己，心中惭愧，转身跑回了书屋。从此，他牢记“只要功夫深，铁杵磨成针”的道理，发奋读书。' },
  { id: 2, author: '杜甫', intro: '字子美，自号少陵野老.唐代伟大现实主义诗人，有\"诗圣\"之称', story: '杜甫是唐代著名的诗人，他的诗以描写山水田园和隐逸生活为主题，风格清新自然，意境深远。他的代表作有《春晓》、《过故人庄》等。' },
  { id: 3, author: '王维', intro: '字摩诘，号摩诘居士.唐代诗人、画家，有\"诗佛\"之称', story: '王维是唐代著名的诗人，他的诗以描写山水田园和隐逸生活为主题，风格清新自然，意境深远。他的代表作有《登鹳雀楼》、《凉州词》等。' },
]

const comments = ref<Comment[]>([
  {
    id: 1,
    user: '小明',
    content: '好诗！',
    replies: [
      { id: 1, user: '小红', content: '同感！' }
    ]
  },
  {
    id: 2,
    user: '小李',
    content: '意境很美',
    replies: []
  }
])
const newComment = ref('')
const replyingTo = ref<number | null>(null)
const replyContent = ref('')

function submitComment() {
  if (!newComment.value.trim()) return
  comments.value.push({
    id: Date.now(),
    user: '当前用户',
    content: newComment.value,
    replies: []
  })
  newComment.value = ''
}

function toggleReply(commentId: number) {
  if (replyingTo.value === commentId) {
    replyingTo.value = null
    replyContent.value = ''
  } else {
    replyingTo.value = commentId
    replyContent.value = ''
  }
}

function submitReply(commentId: number) {
  if (!replyContent.value.trim()) return
  const comment = comments.value.find(c => c.id === commentId)
  if (comment) {
    comment.replies.push({
      id: Date.now(),
      user: '当前用户',
      content: replyContent.value
    })
  }
  replyingTo.value = null
  replyContent.value = ''
}

function cancelReply() {
  replyingTo.value = null
  replyContent.value = ''
}

onMounted(() => {
  const name = route.params.name
  poet.value = poets.find(p => p.author === name) || null
})
</script>

<style scoped>
.acticle-detail-container {
  width: 100%;
  height: 100%;
  margin: 2rem auto;
  background-color: #f8f8f8;
  padding: 2.5rem 2rem;
  border-radius: 18px;
  box-shadow: 0 4px 24px rgba(180, 160, 120, 0.10);
}

.acticle-detail-header {
  padding: 20px 0 10px 0;
  font-size: 2rem;
  font-weight: bold;
  color: #a67c52;
  text-align: center;
  letter-spacing: 2px;
}

.acticle-detail-content {
  background: #fff;
  padding: 1.5rem 2rem;
  border-radius: 12px;
  margin-bottom: 1.5rem;
  font-size: 1.15rem;
  color: #333;
  white-space: pre-wrap;
  box-shadow: 0 2px 8px rgba(224, 192, 151, 0.06);
}

.acticle-detail-appreciation {
  background: #fffbe6;
  padding: 1.2rem 2rem;
  border-radius: 12px;
  margin-bottom: 2rem;
  font-size: 1.08rem;
  color: #7c5c2b;
  box-shadow: 0 2px 8px rgba(224, 192, 151, 0.06);
}

.comment-section {
  background: #fff;
  border-radius: 12px;
  padding: 2rem 2rem 1.5rem 2rem;
  margin-top: 2rem;
  box-shadow: 0 4px 16px rgba(224, 192, 151, 0.10);
}

.comment-section h3 {
  margin-bottom: 1.2rem;
  color: #a67c52;
  font-size: 1.25rem;
  font-weight: 600;
}

.comment-list {
  list-style: none;
  padding: 0;
  margin: 0 0 1.5rem 0;
}

.comment-item {
  margin-bottom: 1.2rem;
  border-bottom: 1px solid #f0e6d6;
  padding-bottom: 0.7rem;
}

.reply-list {
  list-style: none;
  padding-left: 1.5rem;
  margin: 0.5rem 0;
}

.reply-item {
  font-size: 0.98rem;
  color: #555;
  margin-bottom: 0.3rem;
}

.reply-btn {
  margin-left: 1rem;
  font-size: 0.95rem;
  color: #bfa06a;
  background: none;
  border: none;
  cursor: pointer;
  border-radius: 4px;
  padding: 2px 8px;
  transition: background 0.15s;
}

.reply-btn:hover {
  background: #f5e6c8;
  text-decoration: underline;
}

.reply-box {
  margin-top: 0.5rem;
  display: flex;
  gap: 0.5rem;
}

.reply-box input {
  flex: 1;
  padding: 0.35rem 0.8rem;
  border: 1px solid #e0c097;
  border-radius: 6px;
  font-size: 1rem;
  background: #f9f6f2;
  transition: border 0.2s;
}

.reply-box input:focus {
  border: 1.5px solid #bfa06a;
  outline: none;
}

.reply-box button {
  padding: 0.35rem 1rem;
  background: #e0c097;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 0.98rem;
  cursor: pointer;
  transition: background 0.2s;
}

.reply-box button:hover {
  background: #a67c52;
}

.add-comment {
  display: flex;
  gap: 0.5rem;
  margin-top: 1.2rem;
}

.add-comment input {
  flex: 1;
  padding: 0.55rem 1.1rem;
  border: 1px solid #e0c097;
  border-radius: 6px;
  font-size: 1.05rem;
  background: #f9f6f2;
  transition: border 0.2s;
}

.add-comment input:focus {
  border: 1.5px solid #bfa06a;
  outline: none;
}

.add-comment button {
  padding: 0.55rem 1.3rem;
  background: #e0c097;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 1.05rem;
  cursor: pointer;
  transition: background 0.2s;
}

.add-comment button:hover {
  background: #a67c52;
}

.no-comments {
  color: #aaa;
  margin-bottom: 1rem;
  font-size: 1.05rem;
  text-align: center;
}
</style>
