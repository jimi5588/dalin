<template>
  <TopBar :title="t('assets_withdrawal_record')" />
  <div class="withdrawal-page">
    <div class="withdrawal-records">
      <List :listRefresh="listRefresh" @load-data="loadData" v-slot:default="slotProps">
        <div class="records-container">
          <div 
            class="record-card" 
            v-for="record in slotProps.list" 
            :key="record.id"
            :class="getStatusClass(record.tixian_status)"
          >
            <!-- 状态指示器 -->
            <div class="status-indicator">
              <div class="status-dot" :class="getStatusClass(record.tixian_status)"></div>
              <span class="status-text">{{ getStatusText(record.tixian_status) }}</span>
            </div>

            <!-- 主要信息区域 -->
            <div class="record-content">
              <!-- 金额信息 -->
              <div class="amount-section">
                <div class="primary-amount">
                  <span class="amount-label">{{ t('common_number') }}</span>
                  <span class="amount-value primary">{{ formatAmount(record.tixian_jine) }}</span>
                </div>
                <div class="secondary-info">
                  <div class="info-row">
                    <span class="info-label">{{ t('trade_lot_fee') }}</span>
                    <span class="info-value fee">{{ formatAmount(record.shoudufei) }}</span>
                  </div>
                  <div class="info-row">
                    <span class="info-label">{{ t('assets_arrival_quantity') }}</span>
                    <span class="info-value arrival">{{ formatAmount(record.daozhang_jine) }}</span>
                  </div>
                </div>
              </div>

              <!-- 时间和备注 -->
              <div class="record-meta">
                <div class="meta-item">
                  <van-icon name="clock-o" class="meta-icon" />
                  <span class="meta-text">{{ record.create_time }}</span>
                </div>
                <div class="meta-item" v-if="record.shenhe_huifu">
                  <van-icon name="info-o" class="meta-icon" />
                  <span class="meta-text">{{ record.shenhe_huifu }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 空状态 -->
          <div class="empty-state" v-if="slotProps.list.length === 0">
            <van-icon name="orders-o" class="empty-icon" />
            <p class="empty-text">{{ t('common_no_data') }}</p>
          </div>
        </div>
      </List>
    </div>
  </div>
</template>

<script setup>
import TopBar from '../../components/common/TopBar.vue'
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { getUserDetail, getWithdrawRecords } from '@/api'

const { t } = useI18n()
const store = useStore()
const router = useRouter()

const user = computed(() => store.state.user)
const fiatCurrency = computed(() => store.state.fiatCurrency)
const listRefresh = ref(false)

// 定时器
let refreshInterval = null

// 提现记录加载方法
const loadData = (params, successCallback, errCallback) => {
  listRefresh.value = false
   // 从路由参数中获取 currency，默认使用 'BANK'
  const currency = router.currentRoute.value.query.currency || 'BANK'
  params.currency = currency
  getWithdrawRecords(params)
    .then(res => {
      successCallback(res.result.data)
    })
    .catch(err => {
      errCallback(err)
    })
}

// 提现状态翻译
const getStatusText = (status) => {
  const statusMap = {
    1: t('common_withdrawpending'),
    2: t('common_withdrawsuccess'), 
    3: t('common_withdrawfailed')
  }
  return statusMap[status] || t('common_unknown')
}

// 获取状态对应的CSS类
const getStatusClass = (status) => {
  const classMap = {
    1: 'pending',
    2: 'success',
    3: 'failed'
  }
  return classMap[status] || 'unknown'
}

// 格式化金额
const formatAmount = (amount) => {
  if (!amount) return '0.00'
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount)
}

// 格式化时间
const formatTime = (timeStr) => {
  if (!timeStr) return ''
  const date = new Date(timeStr)
  const now = new Date()
  const diffTime = now - date
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
  
  if (diffDays === 0) {
    return date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit'
    })
  } else if (diffDays === 1) {
    return t('common_yesterday')
  } else if (diffDays < 7) {
    return `${diffDays}${t('common_days_ago')}`
  } else {
    return date.toLocaleDateString('zh-CN', {
      month: '2-digit',
      day: '2-digit'
    })
  }
}

// 页面挂载时初始化
onMounted(() => {
  // 移除手动刷新，让List组件自己处理初始加载
  // listRefresh.value = true
  // 定时每10秒刷新一次
  refreshInterval = setInterval(() => {
    listRefresh.value = true
  }, 10000)

  getUserDetail().then(res => store.commit('updateUser', res.result)).catch(() => {})
})

// 页面卸载时清除定时器
onUnmounted(() => {
  if (refreshInterval) clearInterval(refreshInterval)
})
</script>

<style lang="scss" scoped>
// 主题色彩变量
:root {
  --primary-color: #1989fa;
  --success-color: #07c160;
  --warning-color: #ff976a;
  --danger-color: #ee0a24;
  --text-primary: #323233;
  --text-secondary: #646566;
  --text-tertiary: #969799;
  --border-color: #ebedf0;
  --background-light: #f7f8fa;
  --card-shadow: 0 2px 12px rgba(50, 50, 51, 0.08);
  --card-radius: 12px;
}

.withdrawal-page {
  min-height: 100vh;
  background: var(--background-light);
  padding-bottom: env(safe-area-inset-bottom);

  .withdrawal-records {
    background: transparent;
    padding: 0;

    .record-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 16px 16px;
      background: #fff;
      margin-bottom: 12px;
      border-radius: 0 0 var(--card-radius) var(--card-radius);
      box-shadow: var(--card-shadow);

      .record-title {
        font-size: 18px;
        font-weight: 600;
        color: var(--text-primary);
        margin: 0;
      }

      .refresh-indicator {
        width: 28px;
        height: 28px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        background: var(--background-light);
        transition: all 0.3s ease;

        .van-icon {
          font-size: 14px;
          color: var(--text-tertiary);
          transition: transform 0.3s ease;
        }

        &.active {
          background: var(--primary-color);
          
          .van-icon {
            color: #fff;
            transform: rotate(180deg);
          }
        }
      }
    }

    .records-container {
      padding: 10px 5px;

      .record-card {
        background: #fff;
        border-radius: var(--card-radius);
        padding: 20px;
        margin-bottom: 12px;
        box-shadow: var(--card-shadow);
        transition: all 0.3s ease;
        position: relative;
        overflow: hidden;

        &::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 4px;
          height: 100%;
          background: var(--border-color);
          transition: background 0.3s ease;
        }

        &.pending::before {
          background: var(--warning-color);
        }

        &.success::before {
          background: var(--success-color);
        }

        &.failed::before {
          background: var(--danger-color);
        }

        &:active {
          transform: translateY(1px);
          box-shadow: 0 1px 8px rgba(50, 50, 51, 0.06);
        }

        .status-indicator {
          display: flex;
          align-items: center;
          margin-bottom: 16px;

          .status-dot {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            margin-right: 8px;
            background: var(--border-color);

            &.pending {
              background: var(--warning-color);
              animation: pulse 2s infinite;
            }

            &.success {
              background: var(--success-color);
            }

            &.failed {
              background: var(--danger-color);
            }
          }

          .status-text {
            font-size: 14px;
            font-weight: 500;
            color: var(--text-secondary);

            .pending & {
              color: var(--warning-color);
            }

            .success & {
              color: var(--success-color);
            }

            .failed & {
              color: var(--danger-color);
            }
          }
        }

        .record-content {
          .amount-section {
            margin-bottom: 16px;

            .primary-amount {
              display: flex;
              justify-content: space-between;
              align-items: baseline;
              margin-bottom: 12px;

              .amount-label {
                font-size: 14px;
                color: var(--text-secondary);
              }

              .amount-value {
                font-size: 24px;
                font-weight: 600;
                color: var(--text-primary);

                &.primary {
                  color: var(--primary-color);
                }
              }
            }

            .secondary-info {
              background: var(--background-light);
              border-radius: 8px;
              padding: 12px;

              .info-row {
                display: flex;
                justify-content: space-between;
                align-items: center;

                &:not(:last-child) {
                  margin-bottom: 8px;
                  padding-bottom: 8px;
                  border-bottom: 1px solid #eee;
                }

                .info-label {
                  font-size: 13px;
                  color: var(--text-tertiary);
                }

                .info-value {
                  font-size: 14px;
                  font-weight: 500;
                  color: var(--text-primary);

                  &.fee {
                    color: var(--danger-color);
                  }

                  &.arrival {
                    color: var(--success-color);
                  }
                }
              }
            }
          }

          .record-meta {
            .meta-item {
              display: flex;
              align-items: center;
              margin-bottom: 8px;

              &:last-child {
                margin-bottom: 0;
              }

              .meta-icon {
                font-size: 14px;
                color: var(--text-tertiary);
                margin-right: 8px;
                flex-shrink: 0;
              }

              .meta-text {
                font-size: 13px;
                color: var(--text-secondary);
                line-height: 1.4;
              }
            }
          }
        }
      }

      .empty-state {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 60px 20px;
        background: #fff;
        border-radius: var(--card-radius);
        box-shadow: var(--card-shadow);

        .empty-icon {
          font-size: 48px;
          color: var(--text-tertiary);
          margin-bottom: 16px;
        }

        .empty-text {
          font-size: 14px;
          color: var(--text-tertiary);
          margin: 0;
        }
      }
    }
  }
}

// 动画效果
@keyframes pulse {
  0% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.6;
    transform: scale(1.1);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}

// 响应式设计
@media (max-width: 375px) {
  .withdrawal-records {
    .records-container {
      padding: 0 12px;

      .record-card {
        padding: 16px;

        .amount-section {
          .primary-amount {
            .amount-value {
              font-size: 20px;
            }
          }
        }
      }
    }
  }
}

// 深色模式支持
@media (prefers-color-scheme: dark) {
  :root {
    --text-primary: #f7f8fa;
    --text-secondary: #c8c9cc;
    --text-tertiary: #969799;
    --border-color: #323233;
    --background-light: #1e1e1e;
    --card-shadow: 0 2px 12px rgba(0, 0, 0, 0.3);
  }
}

// 平滑滚动
.records-container {
  scroll-behavior: smooth;
}

// 优化触摸反馈
.record-card {
  -webkit-tap-highlight-color: transparent;
  user-select: none;
}
</style>