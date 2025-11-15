<template>
  <TopBar :title="t('wallet_bind_bank_go')" />
  <div class="content">
    <!-- Tabs: JPY / KRW / HKD -->
    <van-tabs v-model:active="activeTab" @change="loadData">
      <van-tab :title="t('jpy_bank_card')" name="JPY" />
      <van-tab :title="t('krw_bank_card')" name="KRW" />
      <van-tab :title="t('myr_bank_card')" name="MYR" />
    </van-tabs>

    <!-- 添加按钮 -->
    <van-button type="primary" block class="mt-2" @click="handleAddClick">
      <van-icon name="plus" size="16px" />
      {{ addButtonText }}
    </van-button>

    <!-- 银行卡列表 -->
    <div
      v-for="(item, index) in list"
      :key="index"
      class="item"
      @click="editbank(item.id)"
    >
      <van-cell-group :border="false">
        <van-cell v-if="item.realname" :title="t('mine_real_name')" :value="item.realname" />
        <van-cell v-if="item.bankname" :title="t('myr_bank_name')" :value="item.bankname" />
        <van-cell v-if="item.bankzhiname" :title="t('mine_bankzhiname')" :value="item.bankzhiname" />
        <van-cell v-if="item.ifsc" :title="t('myr_bank_code')" :value="item.ifsc" />
        <van-cell v-if="item.cardno" :title="t('cardno')" :value="item.cardno" />
      </van-cell-group>
    </div>
  </div>
</template>

<script setup>
import TopBar from '../../components/common/TopBar.vue'
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { getBanks } from '@/api'

const { t } = useI18n()
const router = useRouter()

const list = ref([])
const activeTab = ref('JPY') // 默认币种
const typeMap = {
  JPY: 1,
  KRW: 2,
  MYR: 3,
}

// 动态按钮文本
const addButtonText = computed(() => {
  return t('add_bank_card')
})

// 添加银行卡点击事件
const handleAddClick = () => {
  if (activeTab.value === 'JPY') {
    toPage('mine/collect_money')
  } else if (activeTab.value === 'KRW') {
    toPage('mine/collect_krw')
  } else if (activeTab.value === 'MYR') {
    toPage('mine/collect_myr')
  }
}

// 编辑银行卡点击事件
const editbank = (id) => {
  if (activeTab.value === 'JPY') {
    toPage(`mine/editbank?id=${id}`)
  } else if (activeTab.value === 'KRW') {
    toPage(`mine/editbankkrw?id=${id}`)
  } else if (activeTab.value === 'MYR') {
    toPage(`mine/editmyr?id=${id}`) // 修正路径
  }
}

// 路由跳转封装
const toPage = (path) => {
  router.push('/pages/' + path)
}

// 根据币种加载银行卡数据
const loadData = () => {
  const type = typeMap[activeTab.value] || 1
  getBanks({ type })
    .then(res => {
      list.value = res.result
    })
    .catch(err => {
      console.error('加载银行列表失败', err)
    })
}

// 初始加载
onMounted(() => {
  loadData()
})
</script>


<style lang="scss" scoped>
.content {
  padding: 16px;

  // 添加按钮
  .van-button--primary {
    width: 90%;
    margin: 20px auto 16px;
    border-radius: 24px !important;
    background-image: linear-gradient(135deg, #00c6fb, #005bea);
    font-size: 16px;
    display: flex;
    align-items: center;
    justify-content: center;

    .van-icon {
      margin-right: 6px;
    }
  }

  // 银行卡项容器
  .item {
    margin: 12px 0;
    padding: 0 8px;

    .van-cell-group {
      border-radius: 10px;
      overflow: hidden;
      box-shadow: 0 4px 10px rgba(0, 0, 0, 0.05);
      background-color: #fff;
    }

    .van-cell {
      background-color: transparent;
    }
  }
}

// Tabs 顶部间距（与按钮错开）
.van-tabs {
  background-color: #fff;
  margin-bottom: 12px;
}
</style>
