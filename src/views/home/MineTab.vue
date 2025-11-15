<template>
<div class="asset-center">

    <!-- 顶部用户信息 -->
    <div class="header">

        <div class="user-info" v-if="isLogin">
          <div>{{ user?.username }}</div>
          <div>UID: {{ user?.id }}</div>
        </div>      
        <div class="version-credit" v-if="isLogin"> <span>VIP:{{ user?.vip_level }}</span> <span>{{ t('mine_credit') }}: {{ user?.credit_score }}</span> </div> 
        <van-button size="small" type="primary" plain @click="handleLogout" v-if="isLogin"> {{ t('common_logout') }} </van-button> 

        <!-- 未登录显示登录/注册按钮 -->
        <div v-else class="login-register">
          <van-button
            class="login-btn"
            size="small"
            type="primary"
            plain
            @click="toPage('pages/mine/login')"
          >
            {{ t('user_sign_in') }}
          </van-button>
          <van-button
            class="register-btn"
            size="small"
            type="primary"
            plain
            @click="toPage('pages/mine/register')"
          >
            {{ t('user_sign_up') }}
          </van-button>
        </div>
    </div>

    <!-- 资产卡片 -->
    <div class="asset-card" v-if="isLogin">
      <div class="title">
        {{ t('mine_my_assets') }}
        <van-icon :name="hideAssets ? 'closed-eye' : 'eye-o'" @click="toggleHideAssets" size="24" />
      </div>

      <!-- 余额显示 -->
      <div class="balance-row">
        <span class="amount">
          {{ hideAssets ? '******' : formatAmount(getBalance(selectedCurrency).total) }}
        </span>
        <van-dropdown-menu class="currency-selector">
          <van-dropdown-item v-model="selectedCurrency" :options="currencyOptions" />
        </van-dropdown-menu>
          <!-- 刷新按钮 -->
        <!-- 刷新按钮，旋转动画绑定 isRefreshing -->
        <van-icon
          name="replay"
          class="refresh-icon"
          :class="{ spinning: isRefreshing }"
          style="margin-left: 8px; font-size: 20px; cursor: pointer;"
          @click="refreshBalance"
        />
      </div>
      <div class="subtitle">{{ t('mine_all_assets') }}  ({{ getCurrencyText(selectedCurrency) }})</div>

      <div class="goto-assets">
        <van-button class="available-btn" size="small">
          {{ hideAssets ? '****' : t('mine_available') + ' : ' + formatAmount(getlockbalance(selectedCurrency).available) }}
        </van-button>
        <van-icon name="arrow" size="24" @click="toPage('pages/assets/assets')" v-if="false" />
      </div>
    </div>

    <!-- 功能列表 -->
    <van-cell-group>
      <van-cell :title="t('common_deposit')" is-link @click="toPage('pages/home/recharge')" />
      <van-cell :title="t('mine_mention_money')" is-link @click="toPage('pages/mine/withdraw')" />
      <van-cell title="t('account_transfer')" is-link @click="toPage('pages/mine/transfer')" v-if="false" />
      <van-cell :title="t('exchange')" is-link @click="toPage('pages/mine/exchange')"/>
    </van-cell-group>

    <div class="section-title">{{ t('mine_accounts') }}</div>
    <van-cell-group>
      <van-cell :title="t('mine_share_link')" is-link @click="toPage('pages/mine/invite')" />
      <van-cell :title="t('mine_authorie_code')" is-link @click="toPage('pages/mine/authoriecode')" />
      <van-cell :title="t('mine_security_center')" is-link @click="toPage('pages/mine/security')" />
      <van-cell :title="t('mine_bind_withdraw_address')" is-link @click="toPage('pages/assets/bindMentionAddress')" />
      <van-cell :title="t('mine_fiat_money_collecte_method')" is-link @click="toPage('pages/mine/wallet')" />
    </van-cell-group>

    <div class="section-title">{{ t('mine_universal') }}</div>
    <van-cell-group>
      <van-cell is-link @click="toPage('pages/user/messagelist')">
        <template #title>
          <div class="flex items-center justify-between">
            <span>{{ t('message_info') }}</span>
            <!-- 未读消息徽章 -->
            <van-badge v-if="unreadCount > 0" :content="unreadCount" />
          </div>
        </template>
      </van-cell>
      <van-cell :title="t('mine_submit_tickets')" is-link @click="toPage('pages/mine/workOrder')" />
    </van-cell-group>
  </div>
</template>

<script setup>
import { ref ,onMounted ,computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { getUserDetail,getUnreadMessageCount  } from '@/api'
import { useKlineSocket } from '@/service/KlinkSocket';

const { t } = useI18n()
const store = useStore()
const router = useRouter()
const user = ref(store.state.user)
const homeData = ref(store.state.homeData)
const isRefreshing = ref(false); // 加载状态
const hideAssets = ref(false)
const selectedCurrency = ref('jpy')
const currencyOptions = [
  { text: 'JPY', value: 'jpy' },
  { text: 'KRW', value: 'krw' },
  { text: 'MYR', value: 'myr' },
  { text: 'USDT', value: 'usdt' },
  { text: 'BTC', value: 'btc' },
  { text: 'ETH', value: 'eth' }
]

const unreadCount = ref(0)
// 登录状态
const isLogin = computed(() => !!localStorage.getItem('token'))

// 模拟的用户资产数据（真实数据需从后端获取）

// 进入页面时请求最新的用户数据
const fetchUserDetail = () => {
  if (!isLogin.value) return
  getUserDetail().then(res => {
    if (res.result) {
      store.commit('updateUser', res.result)
      user.value = res.result
    }
  }).catch(err => { })
  // 获取未读消息数量
  getUnreadMessageCount().then(res => {
    if (res.data) { 
      unreadCount.value = res.data.unread || 0; // 假设返回的数据结构中有 unread 字段 
    }
  }).catch(err => { })  
}

onMounted(() => {
  fetchUserDetail()
})

const getCurrencyText = (currency) => {
  const currencyOption = currencyOptions.find(option => option.value === currency);
  return currencyOption ? currencyOption.text : '';
};

const getBalance = (currency) => {
  if (!user.value || !user.value.balance) {
    return { total: 0, available: 0 };
  }
  const total = parseFloat(user.value.balance[currency] || 0); // 动态获取对应货币的余额
  return { total, available: total };
};

const refreshBalance = async () => {
  if (isRefreshing.value) return; // 避免重复请求

  isRefreshing.value = true;
  try {
    const res = await getUserDetail();
    if (res.result) {
      store.commit('updateUser', res.result);
      user.value = res.result;
    }
  } catch (err) {
    console.error('刷新失败', err);
  } finally {
    isRefreshing.value = false;
  }
}


const getlockbalance = (currency) => {
  if (!user.value || !user.value.froze) {
    return { total: 0, available: 0 };
  }
  const frozenBalance = parseFloat(user.value.froze[currency] || 0); // 动态获取对应货币的冻结金额
  const total = parseFloat(user.value.balance[currency] || 0) - frozenBalance; // 从总余额中减去冻结余额
  return { total, available: total };
};

const toPage = (path) => {
  router.push(`/${path}`);
}

// 资产隐藏/显示切换
const toggleHideAssets = () => {
  hideAssets.value = !hideAssets.value
}

const toWhitePaper = () => {
  window.open(homeData.value.download, '_blank');
}

const toDownloadApp = () => {
  window.open(homeData.value.downloadapp, '_blank');
}

// 方法
const handleLogout = () => {
  localStorage.removeItem('token');
  useKlineSocket().close()
  toPage('pages/mine/login')
}

// 格式化金额
const formatAmount = (amount) => {
    if (amount === undefined || amount === null) return '0.00';
    return new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
};
</script>

<style lang="scss" scoped>
.asset-center {
  padding-bottom: 50px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  background: #fff;

  .user-info {
    font-size: 14px;
    color: #333;
  }

  .version-credit {
    display: flex;
    flex-direction: column;
    font-size: 14px;
    color: #00b897;
  }

  .van-button {
    --van-button-primary-background: #fff;
  }
}

.asset-card {
  background: linear-gradient(138deg, #90a9dd, #276dff);
  color: #fff;
  padding: 20px;
  margin: 15px;
  border-radius: 10px;

  .title {
    font-size: 20px;
    font-weight: bold;
    margin-bottom: 10px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .subtitle {
    font-size: 14px;
    opacity: 0.8;
  }

  /* 余额 + 币种选择 并排 */
  .balance-row {
    display: flex;
    align-items: center;
    gap: 8px; /* 余额和币种选择之间的间距 */
  }
  .amount {
    font-size: 18px;
    margin: 10px 0;
  }
  /* 币种选择器样式优化 */
  .currency-selector {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;

    /* 解决 van-dropdown-menu 宽度问题 */
    :deep(.van-dropdown-menu) {
      width: auto !important; /* 根据内容自适应 */
      min-width: 80px;
    }

    /* 让货币选择框背景透明 */
    :deep(.van-dropdown-menu__bar) {
      background: transparent !important;
      box-shadow: 0 0px 0px hsla(210, 0%, 0%, .12);
    }

    /* 调整下拉内容 */
    :deep(.van-dropdown-item__content) {
      padding: 5px 30px;
      width: 430px !important;
    }
  }

  .van-dropdown-menu__bar {
    position: relative;
    display: flex;
    height: var(--van-dropdown-menu-height);
    background: #ffffff00;
    box-shadow: 0 0px 0px hsla(210, 1%, 40%, .12);
  }
  .goto-assets {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .available-btn {
      background: rgba(255, 255, 255, 0.2);
      border: none;
      color: #fff;
      border-radius: 20px;
      --van-button-small-padding: 2px 12px;
    }
  }
}

.section-title {
  padding: 15px;
  font-size: 16px;
  color: #333;
  background: #f5f5f5;
}

.van-cell {
  align-items: center;
  padding: 20px 16px;
  --van-cell-line-height: 20px;

  :deep(.van-cell__title) {
    padding-left: 10px;
    border-left: 3px solid var(--color-theme);
  }
}

.van-tabbar-item {
  color: #666;

  &--active {
    color: #00b897;
  }
}

.refresh-icon:hover {
  color: #1989fa;
  transform: rotate(90deg);
  transition: all 0.3s ease;
}
.refresh-icon.spinning {
  animation: spin 0.8s linear infinite;
}
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* 登录注册按钮样式 */
.login-register {
  display: flex;
  gap: 12px;
  justify-content: center;
  width: 100%;
}

.login-btn, .register-btn {
  flex: 1;
  text-align: center;
}

/* 旋转动画 */
.spinning {
  animation: spin 1s linear infinite;
}

</style>