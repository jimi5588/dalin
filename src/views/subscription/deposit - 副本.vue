<template>
    <div class="deposit-container">
        <TopBar :title="t('common_deposit').toUpperCase()" />
        <div class="deposit-content">
            <!-- 金额输入框 -->
            <van-field v-model="amount" type="digit" :placeholder="minAmount" input-align="center" class="amount-input" @blur="onAmountUpdate"/>

            <!-- 推荐金额标题 -->
            <div class="section-title">{{ t('deposit_recommend_amount') }}</div>

            <!-- 推荐金额按钮组 -->
            <div class="amount-grid">
                <van-button v-for="amount in recommendedAmounts" :key="amount"
                    :class="['amount-button', selectedAmount === amount ? 'selected' : '']"
                    @click="selectAmount(amount)">
                    {{ symbol + amount }}
                </van-button>
            </div>

            <!-- 确认按钮 -->
            <van-button type="primary" block class="continue-button" @click="fetchChannels">
                {{ t('common_continue') }}
            </van-button>
        </div>

        <!-- 选择支付方式弹窗 -->
        <van-popup v-model:show="showChannelPopup" position="bottom">
            <div class="channel-title">
                <span>{{ t('deposit_select_channel_title') }}</span>
            </div>
            <div class="channel-grid">
                <div v-for="channel in channels" :key="channel.id"
                    :class="['channel-button', selectedChannel === channel ? 'selected' : '']"
                    @click="selectChannel(channel)">
                    <span>{{ channel.name }}</span>
                </div>
            </div>

            <van-button type="primary" block class="continue-button" @click="handleContinue">
                {{ t('common_continue') }}
            </van-button>
        </van-popup>
    </div>
</template>

<script setup>
import { ref, onBeforeMount } from 'vue'
import { useStore } from 'vuex';
import { useI18n } from 'vue-i18n';
import { Bankpaylist, Paybankbyid, getUserDetail } from '@/api'

const { t } = useI18n()
const store = useStore();
const symbol = ref(store.state.symbol)
const dictData = ref(store.state.dictData)
const minAmount = ref('0')
const amount = ref('')
const selectedAmount = ref(8008)
const recommendedAmounts = ref([5000, 10000, 20000, 50000, 100000, 200000])

const showChannelPopup = ref(false)
const selectedChannel = ref('')
const channels = ref([])

// **点击“继续”后请求支付方式**
const fetchChannels = () => {
    showLoadingToast(t('common_loading'))
    Bankpaylist().then(res => {
        if (res.status === 200 && res.result.length > 0) {
            channels.value = res.result
            showChannelPopup.value = true // **数据加载后再显示弹窗**
        } else {
            showFailToast(t('error_no_channels'))
        }
    }).catch(err => {
        showFailToast(err.message)
    })
}

const selectAmount = (value) => {
    selectedAmount.value = value
    amount.value = value.toString()
}

const selectChannel = (value) => {
    selectedChannel.value = value
}

const handleContinue = () => {
    if (!selectedChannel.value) {
        showFailToast(t('error_select_channel'))
        return
    }
    
    if (!amount.value || isNaN(amount.value) || Number(amount.value) <= 0) {
        showFailToast(t('error_invalid_amount'))
        return
    }
    const amountValue = Number(amount.value) // 确保 amount 是数值类型
    if (isNaN(amountValue) || amountValue <= 4990) {
        showFailToast(t('error_minimum_amount')) // 这里的 `t('error_minimum_amount')` 需要在 i18n 里配置提示信息
        return
    }
    const params = {
        amount: Number(amount.value),  // 确保传递的是数值类型
        paycode: selectedChannel.value?.paycode || '' // 兜底处理，避免 undefined
    }

    if (!params.paycode) {
        showFailToast(t('error_invalid_paycode'))
        return
    }

    // 打印日志
    console.log("请求参数:", params)

    showLoadingToast(t('common_loading'))
    Paybankbyid(params).then(res => {
        showSuccessToast(t('common_success'))
        showChannelPopup.value = false    

        if (res.result?.payurl) {
            setTimeout(() => {
                const payUrl = res.result.payurl
                console.log("支付跳转URL:", payUrl)

                if (isIos() && payUrl.includes('pay.people-pay.co')) {
                    window.location.href = payUrl
                } else {
                    window.open(payUrl, '_blank')
                }
            }, 0)
        }
    }).catch(err => {
        console.error("请求失败:", err)
        showFailToast(err.message)
    })
}



const isIos = () => {
    const userAgent = window.navigator.userAgent || ''
    return !!userAgent.match(/iPad/i) || !!userAgent.match(/iPhone/i)
}
</script>


<style lang="scss" scoped>
.deposit-container {
    min-height: 100vh;
}

.deposit-content {
    padding: 20px;
}

.amount-input {
    margin: 20px 0;
    font-size: 24px;
    // background-color: #f5f5f5;
    border-radius: 8px;
}

.section-title {
    font-size: 18px;
    font-weight: bold;
    margin: 20px 0;
}

.amount-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
    margin-bottom: 40px;
}

.amount-button {
    width: 100%;
    height: 44px;
    border-radius: 22px;
    font-size: 16px;
    border: 1px solid #999;
    background-color: var(--bg-sub);
}

.amount-button.selected {
    background-color: var(--color-theme);
    color: white;
    border: none;
}

.continue-button {
    background-color: var(--color-theme);
    border: none;
    border-radius: 8px;
    height: 44px;
    font-size: 16px;
}

.van-popup {
    padding: 20px;

    .channel-title {
        font-size: 18px;
        font-weight: bold;
    }

    .channel-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 16px;
        margin: 20px;
    }

    .channel-button {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 150px;
        color: #999;
        border-radius: 10px;
        word-break: break-all;
        border: 3px solid transparent;
        background: var(--bg-sub);
        box-shadow: 0 2px 10px 0 rgba(27, 47, 84, .125490);

        span {
            margin: 10px;
            text-align: center;
            font-size: 20px;
            font-weight: bold;
        }
    }

    .channel-button.selected {
        border: 3px solid var(--color-theme);
        color: var(--color-theme);
    }
}
</style>