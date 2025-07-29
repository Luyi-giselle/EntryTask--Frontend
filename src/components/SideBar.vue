<template>
  <aside class="sidebar">
    <button class="side-btn">诗人</button>
    <button class="side-btn">诗派</button>
    <button class="side-btn">朝代</button>
  </aside>
</template>

<style scoped>
.sidebar {
  display: flex;
  position: fixed;
  flex-direction: column;
  background: #f5e6cc;
  padding: 7.5rem 1rem;
  min-width: 170px;
  border-radius: 12px;
  margin-bottom: 7rem;
  box-shadow: 0 2px 8px rgba(224, 192, 151, 0.08);
  font-family: 'STKaiti', 'KaiTi', serif;
}

.side-btn {
  background: none;
  border: none;
  color: #a67c52;
  font-size: 2.1rem;
  margin-bottom: 4rem;
  cursor: pointer;
  padding: 1.5rem 0;
  border-radius: 6px;
  transition: background 0.2s;
}

.side-btn:last-child {
  margin-bottom: 0;
}

.side-btn:hover {
  background: #fffbe6;
}
</style>
