<template>
    <div class="notifications">
        <TopBar :title="t('message_system_message')" />

        <!-- 通知列表 -->
        <List @load-data="loadData" v-slot:default="slotProps">
            <div class="notification-list">
                <div 
                    v-for="(item, index) in slotProps.list" 
                    :key="index" 
                    class="notification-card" 
                    @click="toDetail(item)"
                >
                    <div class="card-header">
                        <van-icon name="volume-o" class="icon" />
                        <div class="title">{{ item.title }}</div>
                    </div>

                    <div class="card-body" v-if="item.htmls" v-html="item.htmls"></div>

                    <div class="card-footer">
                        <span class="time">{{ item.create_time }}</span>
                        <van-icon name="arrow" size="14" color="#bbb" />
                    </div>
                </div>
            </div>
        </List>
    </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { getSystemMessages, getAnnouncementlist } from '@/api'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const type = ref(route.query.type || 1)

const loadData = (params, successCallback, errCallback) => {
    const api = type.value == 1 ? getSystemMessages : getAnnouncementlist
    api(params).then(res => {
        successCallback(res.result.data)
    }).catch(err => errCallback(err))
}

const toDetail = (item) => {
    router.push({
        path: "/pages/message/detail",
        query: {
            id: item.id,
            type: type.value
        }
    })
}
</script>

<style lang="scss" scoped>
.notifications {
    min-height: 100vh;
    background: var(--bg-main, #f6f7fb);
    padding-bottom: 20px;
}

/* 列表容器 */
.notification-list {
    padding: 12px 12px 60px;
    display: flex;
    flex-direction: column;
    gap: 10px;
}

/* 每条消息卡片 */
.notification-card {
    background: var(--bg-sub, #fff);
    border-radius: 12px;
    padding: 14px 16px;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.06);
    transition: all 0.25s ease;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 8px;

    &:active {
        transform: scale(0.98);
        background: #f9fafc;
    }
}

/* 头部区域 */
.card-header {
    display: flex;
    align-items: center;
    gap: 8px;

    .icon {
        color: var(--color-theme, #ff6b35);
        font-size: 20px;
    }

    .title {
        font-size: 16px;
        font-weight: 600;
        color: #333;
        flex: 1;
        line-height: 1.4;
    }
}

/* 内容区域（可选显示） */
.card-body {
    font-size: 14px;
    color: #666;
    line-height: 1.5;
    margin-top: 4px;
    word-break: break-word;
}

/* 底部时间区域 */
.card-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 6px;
    border-top: 1px solid rgba(0, 0, 0, 0.05);

    .time {
        font-size: 12px;
        color: #999;
    }
}

/* 顶部栏微调 */
:deep(.van-nav-bar__title) {
    font-weight: 600;
}

/* 覆盖 vant 样式 */
:deep(.van-cell-group),
:deep(.van-cell) {
    background-color: transparent !important;
    border: none;
    padding: 0;
}
</style>
