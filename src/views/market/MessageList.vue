<template>
  <TopBar :title="t('message_info')" />
  <div class="message-list">
    <van-list
      v-model="loading"
      :finished="finished"
      finished-text="没有更多消息了"
      @load="onLoad"
    >
      <div class="message-container">
        <div
          v-for="item in messages"
          :key="item.id"
          class="message-card"
          @click="toggleContent(item.id)"
        >
          <!-- 第一行：标题 -->
          <div class="message-title">
            <span class="title-text" :class="{ unread: item.is_read === 0 }">
              {{ item.title }}
            </span>
            <van-icon
              name="arrow-down"
              :class="{ rotated: expandedIds.includes(item.id) }"
              size="16"
              class="expand-icon"
            />
          </div>

          <!-- 第二行：内容 -->
          <div class="message-content">
            <div
              v-if="!expandedIds.includes(item.id)"
              class="content-preview"
              v-html="getPreviewContent(item.content)"
            ></div>
            <transition name="expand">
              <div
                v-if="expandedIds.includes(item.id)"
                class="content-full"
                v-html="item.content"
              ></div>
            </transition>
          </div>

          <!-- 第三行：时间 -->
          <div class="message-time">
            {{ formatTime(item.create_time) }}
          </div>
        </div>
      </div>
    </van-list>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { getMessageList, markMessageRead } from '@/api'
import { showFailToast, closeToast } from 'vant'

const { t } = useI18n()

const messages = ref([]) // 消息数据
const expandedIds = ref([]) // 展开的消息ID
const loading = ref(false)
const finished = ref(false)
const page = ref(1)
const pageSize = 10
const totalCount = ref(0)

// 格式化时间
const formatTime = (time) => {
  if (!time) return ''
  const date = new Date(time)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

// 获取预览内容（截取部分内容）
const getPreviewContent = (content) => {
  if (!content) return ''
  // 移除HTML标签
  const text = content.replace(/<[^>]+>/g, '')
  // 截取前80个字符
  return text.length > 80 ? text.substring(0, 80) + '...' : text
}

// 切换展开状态
const toggleContent = async (id) => {
  if (expandedIds.value.includes(id)) {
    // 如果已展开，则收起
    expandedIds.value = expandedIds.value.filter(i => i !== id)
  } else {
    // 展开消息
    expandedIds.value.push(id)

    // 找到该消息
    const msg = messages.value.find(m => m.id === id)
    // 如果未读，则调用接口标记为已读
    if (msg && msg.is_read === 0) {
      try {
        await markMessageRead({ id })
        msg.is_read = 1 // 本地更新为已读状态
      } catch (err) {
        console.error('标记已读失败:', err)
      }
    }
  }
}

// 加载消息列表（分页）
const onLoad = async () => {
  loading.value = true
  try {
    const res = await getMessageList({ page: page.value, pageSize })
    closeToast()
    if (res.status === 200 && res.result?.data) {
      const list = res.result.data
      totalCount.value = res.result.count

      // 去重逻辑，防止重复追加
      const newData = list.filter(item => !messages.value.find(m => m.id === item.id))
      messages.value.push(...newData)

      if (messages.value.length >= totalCount.value) {
        finished.value = true
      } else {
        page.value++
      }
    } else {
      finished.value = true
      showFailToast('获取消息失败')
    }
  } catch (err) {
    showFailToast(err.message || '请求出错')
    finished.value = true
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  onLoad()
})
</script>

<style scoped>
.message-list {
  padding: 12px;
  background: linear-gradient(180deg, #f5f7fa 0%, #f9fafb 100%);
  min-height: 100vh;
}

.message-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* 消息卡片 */
.message-card {
  background: #ffffff;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  transition: all 0.3s ease;
  cursor: pointer;
  position: relative;
  overflow: hidden;
}

.message-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 4px;
  height: 100%;
  background: linear-gradient(180deg, #007aff 0%, #5ac8fa 100%);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.message-card:active {
  transform: scale(0.98);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
}

.message-card:active::before {
  opacity: 1;
}

/* 第一行：标题 */
.message-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.title-text {
  font-size: 16px;
  font-weight: 600;
  color: #2c3e50;
  flex: 1;
  line-height: 1.4;
}

.title-text.unread {
  color: #007aff;
  position: relative;
  padding-right: 12px;
}

.title-text.unread::after {
  content: '';
  position: absolute;
  top: 4px;
  right: 0;
  width: 6px;
  height: 6px;
  background: #ff4d4f;
  border-radius: 50%;
}

.expand-icon {
  color: #8e8e93;
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  flex-shrink: 0;
  margin-left: 8px;
}

.expand-icon.rotated {
  transform: rotate(180deg);
}

/* 第二行：内容 */
.message-content {
  margin-bottom: 10px;
}

.content-preview {
  font-size: 14px;
  color: #666;
  line-height: 1.6;
}

.content-full {
  font-size: 14px;
  color: #2c3e50;
  line-height: 1.8;
  background: linear-gradient(135deg, #f8f9ff 0%, #ffffff 100%);
  padding: 12px;
  border-radius: 8px;
  border: 1px solid #e8eaf6;
  margin-top: 8px;
}

.content-full :deep(p) {
  margin: 0 0 8px 0;
}

.content-full :deep(p:last-child) {
  margin-bottom: 0;
}

/* 第三行：时间 */
.message-time {
  font-size: 12px;
  color: #999;
  display: flex;
  align-items: center;
}

.message-time::before {
  content: '🕐';
  margin-right: 4px;
  font-size: 12px;
}

/* 展开动画 */
.expand-enter-active,
.expand-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
}

.expand-enter-from,
.expand-leave-to {
  opacity: 0;
  max-height: 0;
  transform: translateY(-10px);
}

.expand-enter-to,
.expand-leave-from {
  opacity: 1;
  max-height: 800px;
  transform: translateY(0);
}
</style>