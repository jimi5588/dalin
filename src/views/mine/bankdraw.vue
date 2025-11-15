<template>
    <TopBar :title="t('assets_withdrawal')">
      <template #right>
        <div style="display: flex; align-items: center;">
          <span @click="onClickRecord">{{ t('assets_withdrawal_record') }}</span>
        </div>
      </template>
    </TopBar>
  
    <div class="content">
      <!-- 银行卡选择 -->
      <div class="title">{{ t('bank_address') }}</div>
      <van-cell
        class="cell-form"
        :title="selectedBank?.bankzhiname"
        is-link
        arrow-direction="down"
        @click="showWallet = true"
      />
  
      <!-- 提现金额输入 -->
      <div class="title">
        <span>{{ t('withdraw_amount') }}</span>
        <van-button type="primary" size="mini" @click="amount = user?.balance">
          {{ t('mine_available') }}
        </van-button>
      </div>
      <van-field class="cell-form" v-model="amount" type="number" />
  
      <!-- 支付密码输入 -->
      <div class="title">{{ t('user_money_password') }}</div>
      <van-field class="cell-form" v-model="payPassword" type="password" />
  
      <!-- 提现信息展示 -->
      <van-row>
        <van-col span="10">
            <span>
            {{ t('exchange_amout') }}
            {{ ((+user?.balance.jpy || 0) - (+user?.froze.jpy || 0)).toFixed(3) }} JPY
            </span>
        </van-col>
        <van-col span="14">
          {{ t('trade_minimum_amount') }} {{ selectedBank?.min_amont || 0 }} JPY
        </van-col>
      </van-row>
      <van-row>
        <van-col span="14">
          <span>
            {{ t('assets_arrival_quantity') }}
            {{ (amount * selectedBank?.rate).toFixed(2) }} 
          </span>
        </van-col>
        <van-col span="10">
          <span>
            {{ t('trade_fee') }} {{ (amount * selectedBank?.fee).toFixed(2) }} JPY
          </span>
        </van-col>
      </van-row>
  
      <!-- 提交按钮 -->
      <van-button block type="primary" @click="submit">
        {{ t('common_confirm') }}
      </van-button>
 
    </div>

    <!-- 银行卡选择弹窗 -->
    <van-popup v-model:show="showWallet" position="bottom" class="popup-wallet">
      <div class="wallet-content">
        <van-list class="wallet-list" v-model:loading="loading" :finished="finished">
          <van-cell-group
            v-for="item in banks"
            :key="item.id"
            :border="false"
            @click="selectWallet(item)"
          >
            <van-cell :title="t('mine_real_name')" :value="item.realname" />
            <van-cell :title="t('mine_bankzhiname')" :value="item.bankname" />
            <van-cell :title="t('mine_bankzhiname')" :value="item.bankzhiname" />
            <van-cell :title="t('mine_bank_ifsc')" :value="item.ifsc" />
            <van-cell :title="t('cardno')" :value="item.cardno" />
          </van-cell-group>
        </van-list>
  
        <div v-if="banks.length === 0" class="wallet-empty">
          <van-empty description="">
            <template #image>
              <img src="../../assets/images/empty.d67f5618.svg" />
            </template>
          </van-empty>
        </div>
  
        <van-button block type="primary" @click="addWallet">
          {{ t('add_bank_card') }}
        </van-button>
      </div>
    </van-popup>
  </template>
  
  <script setup>
  import TopBar from '../../components/common/TopBar.vue'
  import { ref, computed, onMounted, onUnmounted } from 'vue'
  import { useStore } from 'vuex'
  import { useRouter } from 'vue-router'
  import { useI18n } from 'vue-i18n'
  import { getUserDetail, getBanks, bankwithdraw } from '@/api'
  import { showSuccessToast, showFailToast, showLoadingToast, showConfirmDialog } from 'vant'
  
  const { t } = useI18n()
  const store = useStore()
  const router = useRouter()
  
  const user = computed(() => store.state.user)

  const loading = ref(false)
  const finished = ref(true)
  const amount = ref(0)
  const payPassword = ref('')
  const showWallet = ref(false)
  const banks = ref([])
  const selectedBank = ref({ bankzhiname: t('add_bank_card'), fee: 0, rate: 0 })
  const listRefresh = ref(false)
  
  // ✅ 用于 List 插槽的数据刷新
  const withdrawList = ref([])
  
  // ✅ 定时器
  let refreshInterval = null
  
  // ✅ 提现记录加载方法
  const loadData = (params, successCallback, errCallback) => {
    listRefresh.value = false
    params.currency = 'BANK'
  }
  
  // ✅ 成功回调
  const handleSuccess = (data) => {
    withdrawList.value = data
  }

  const onClickRecord = () => {
    router.push('/pages/mine/withrecords?currency=JPY')
}

  
  // ✅ 失败回调
  const handleError = (err) => {
    console.error('提现记录获取失败:', err)
  }
  
  // ✅ 提交提现申请
    const submit = () => {
    if (!selectedBank.value.id) return showFailToast(t('withdraw_select_bank'))
    if (!amount.value || amount.value < 1) return showFailToast(t('Minimum_withdrawal_amount'))
    if (!payPassword.value) return showFailToast(t('withdraw_pay_password_input'))

    //showLoadingToast(t('common_loading'))
    const params = {
      bank_card_id: selectedBank.value.id,
      amount: amount.value,
      pay_password: payPassword.value,
      currency: 'BANK',
      protocol: 'JPY',
    }

    bankwithdraw(params)
      .then(() => {
        showSuccessToast(t('common_success'))

        // ✅ 清空输入框
        amount.value = 0
        payPassword.value = ''

        // ✅ 重新获取用户信息
        getUserDetail()
          .then(res => store.commit('updateUser', res.result))
          .catch(() => {})
        
          router.push('/pages/mine/withrecords?currency=JPY')
      })
      .catch(err => {
        // ✅ 判断接口返回的数据
        if (err?.response?.data?.message) {
          showFailToast({
            message: err.response.data.message,
            duration: 5000, // 5 秒
            style: 'background-color: #db3f3f; color: white;',
          })
        } else {
          showFailToast({
            message: t('withdraw_error'),
            duration: 6000,
            type: 'fail',
          })
        }
      })
  }

  
  // ✅ 获取银行卡信息
  const getBanksInfo = () => {
    getBanks().then(res => {
      banks.value = res.result || []
      if (banks.value.length > 0) {
        selectedBank.value = banks.value[0]
      } else {
        showConfirmDialog({
          message: t('assets_withdraw_address_goto_bind_hint'),
          confirmButtonText: t('assets_goto_bind'),
          cancelButtonText: t('common_cancel'),
        }).then(() => {
          router.push('/pages/mine/collect_money')
        }).catch(() => {})
      }
    }).catch(() => {})
  }
  
  // ✅ 银行卡选择
  const selectWallet = (item) => {
    showWallet.value = false
    selectedBank.value = item
  }
  
  // ✅ 跳转新增银行卡
  const addWallet = () => {
    router.push('/pages/mine/collect_money')
  }
  
  // ✅ 页面挂载时初始化
    onMounted(() => {
    getUserDetail().then(res => store.commit('updateUser', res.result)).catch(() => {})
    getBanksInfo()
  })
  
  // ✅ 页面卸载时清除定时器
  onUnmounted(() => {
    if (refreshInterval) clearInterval(refreshInterval)
  })
  </script>
  
<style lang="scss" scoped>
.content {
    padding: 16px;
}

.van-tabs {
    margin-bottom: 15px;
    background: #ECEFF4;
    border-radius: 5px;
    --van-tabs-card-height: 36px;
    --van-padding-md: 0;
    --van-border-width: 0;
    --van-tabs-nav-background: transparent;

    :deep(.van-tabs__wrap) {
        height: auto;
    }

    :deep(.van-tabs__nav--card) {
        margin: 3px;
    }

    :deep(.van-tab--card) {
        color: #808080;
    }

    :deep(.van-tab--card.van-tab--active) {
        background-color: #fff;
        color: #000;
        border-radius: 5px;
    }
}

.cell-form {
    border-radius: 6px;
}

.title {
    margin: 20px 5px 10px;
    display: flex;
    justify-content: space-between;
    align-items: center;

    .van-button {
        height: auto !important;
        margin: 0 5px;
    }
}

.van-row {
    margin: 20px 10px;

    .van-col:last-child {
        text-align: right;
    }

    span {
        font-size: 13px;
    }
}

.van-popup--bottom {
    border-top-left-radius: 20px;
    border-top-right-radius: 20px;
    padding: 20px;
    overflow-y: hidden;
}

.wallet-list {
    max-height : 300px;
    overflow-y: auto;
    .van-cell-group {
        margin: 10px 0;
        padding: 10px 0;
        border: 1px solid #ddd;
        border-radius: 8px;
        cursor: pointer;
        --van-cell-vertical-padding: 2px;
    }
}

.wallet-content {
    display: flex;
    flex-direction: column;
    .van-empty {
        --van-empty-padding: 0;
    }
}
.withdrawal-page {
    background: #f5f5f5;
    //min-height: 100vh;

    .withdrawal-type {
        //padding: 16px;
        background: #fff;
        margin-bottom: 12px;

        .type-title {
            font-size: 16px;
            font-weight: bold;
        }

        .type-subtitle {
            color: #666;
            font-size: 14px;
            margin: 4px 0 12px;
        }

        .chain-type {
            display: flex;
            flex-direction: column;
            gap: 16px;

            .label {
                color: #666;
            }

            .van-col span {
                height: 30px;
                display: flex;
                justify-content: center;
                align-items: center;
                font-size: 15px;
                cursor: pointer;
            }

            .chain-type-default span {
                color: #666;
                border: 1px solid #666;
            }

            .chain-type-active span {
                color: #4cd964;
                border: 1px solid #4cd964;
            }
        }
    }

    .withdrawal-form {
        padding: 5px 16px 12px;
        background: #fff;
        margin-bottom: 12px;

        :deep(.van-cell) {
            flex-direction: column;
            --van-cell-horizontal-padding: 5px;

            .van-field__label {
                width: 100%;
                margin-bottom: 5px;

                span {
                    font-size: 20px;
                }
            }

            .van-field__value {
                padding-bottom: 5px;
                margin-right: 16px;
                border-bottom: 1px solid #E5E7EB;
            }

            .amount-right {
                position: absolute;
                right: 20px;
                bottom: 16px;

                span {
                    line-height: 20px !important;
                    padding: 0 10px;
                    font-size: 18px;

                    &:first-child {
                        color: #6B7280;
                        border-right: 0.5px solid #ccc;
                    }

                    &:last-child {
                        color: #000;
                        cursor: pointer;
                    }
                }
            }
        }

        .amount-info {
            display: flex;
            justify-content: space-between;
            padding: 12px 5px 6px;


            .value {
                // color: #4cd964;
            }
        }

        .fee-info {
            margin: 5px 5px 16px;

            span {
                font-size: 13px;
                margin-right: 10px;
            }
        }
    }

    .withdrawal-records {
        background: #fff;
        padding: 16px;

        .record-title {
            font-size: 16px;
        }

        .van-row {
            padding: 15px 0;
            border-bottom: 1px solid #E5E7EB;
        }

        .item-item {
            display: flex;
            flex-direction: column;
            align-items: center;

            .item-title {
                font-size: 14px;
                color: #6B7280;
            }

            .item-value {
                font-size: 16px;
                margin-top: 6px;
            }
        }

        .item-left {
            align-items: flex-start;
        }

        .item-right {
            align-items: flex-end;
        }

    }
}
</style>
