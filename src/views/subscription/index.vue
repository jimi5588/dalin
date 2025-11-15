<template>
  <div class="ico-page">
    <TopBar :title="t('home_ico')">
      <template #right>
        <span @click="toPage('pages/subscription/orders')">{{ t('subscription_title') }}</span>
      </template>
    </TopBar>

    <!-- ICO列表 -->
    <List @load-data="loadData" v-slot:default="slotProps" class="ico-list">
      <div v-for="ico in slotProps.list" :key="ico.id" class="ico-card" @click="toDetail(ico)">
        <div class="card-header">
          <div class="left">
            <div class="ico-name">{{ ico.coinname }}</div>
            <van-tag :type="ico.state == 1 ? 'success' : 'primary'" plain size="large">
              {{ getStatusText(ico.state) }}
            </van-tag>
          </div>
          <van-button size="small" type="primary" class="activity-btn">
            {{ t('common_activity')}}
          </van-button>
        </div>

        <div class="ico-info">
          <div class="amount">
            <span class="current">{{ ico.num }} {{ ico.newcoin }}</span>
            <span class="separator">/</span>
            <span class="total">{{ ico.sellnum }} {{ ico.newcoin }}</span>
          </div>

          <div class="remaining">
            {{ t('subscription_remaining') }}: {{ ((ico.sellnum - ico.num) / ico.sellnum) * 100 }}%
          </div>
        </div>

        <div class="progress-bar">
          <van-progress :percentage="((ico.sellnum - ico.num) / ico.sellnum) * 100" color="#4cd964" track-color="#f5f5f5" />
          <!-- <span class="percentage">{{ ico.percentage }}%</span> -->
        </div>
      </div>
    </List>
  </div>
</template>

<script setup>
import TopBar from '@/components/common/TopBar.vue'
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { getICOList } from '@/api'

const { t } = useI18n()
const router = useRouter()

const loadData = (params, successCallback, errCallback) => {
    getICOList(params).then(res => {
        successCallback(res.result.data)
    }).catch(err => {
        errCallback(err)
    })
}

const getStatusText = (state) => {
  if(state == 1){
    return t('subscription_in_progress')
  }
  return t('subscription_listed')
}

const toPage = (path) => {
  router.push(`/${path}`)
}

const toDetail = (ico) => {
  router.push({
    path: '/pages/subscription/details',
    query: { ico: encodeURIComponent(JSON.stringify(ico)) }
  })
}
</script>

<style lang="scss" scoped>
.ico-page {
  background: #f5f5f5;
  min-height: 100vh;

  .van-nav-bar :deep(.van-nav-bar__right span) {
    color: #67e1ab;
    font-size: 14px;
    border: 1px solid #67e1ab;
    padding: 2px 10px;
  }

  .ico-list {
    padding: 15px;

    .ico-card {
      background: #fff;
      border-radius: 8px;
      padding: 16px;
      margin-bottom: 16px;
      cursor: pointer;

      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 16px;

        .left {
          display: flex;
          flex-direction: column;
          gap: 2px;

          .ico-name {
            font-size: 18px;
            font-weight: bold;
          }

          .van-tag {
            width: fit-content;
          }
        }

        .activity-btn {
          background: #4cd964;
          border: none;
          height: 36px !important;
        }
      }

      .ico-info {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;

        .amount {
          flex: 1;

          .current {
            font-weight: bold;
            color: #000;
          }

          .separator {
            margin: 0 4px;
            color: #000;
          }

          .total {
            color: #999;
          }
        }

        .remaining {
          font-size: 15px;
          color: #000;
          margin-left: 10px;
        }
      }

      .progress-bar {
        .van-progress {
          --van-progress-height: 4px;
        }
      }
    }
  }
}
</style>