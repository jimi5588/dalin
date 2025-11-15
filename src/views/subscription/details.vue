<template>
    <div class="ico-container">
        <TopBar :title="ico.coinname"></TopBar>

        <div class="content">
            <!-- 余额信息 -->
            <van-cell-group :border="false" inset>
                <van-cell>
                    <template #title>
                        <div class="balance-title">{{ t('common_balance') }}</div>
                        <div class="balance">{{ user.balance.usdt }} USDT</div>
                    </template>
                </van-cell>

            </van-cell-group>

            <van-cell-group inset class="info-card">
                <van-cell>
                    <template #title>
                        <div class="price-title">{{ t('subscription_issue_price') }}</div>
                        <div class="price-value">{{ ico.price }} {{ ico.newcoin }} = {{ price }} USDT</div>
                    </template>
                </van-cell>
                <div class="coin-num">
                    <van-row :gutter="[10, 10]">
                        <van-col span="12">{{ t('subscription_number_of_issues') }}</van-col>
                        <van-col span="12">{{ ico.sellnum }} {{ ico.newcoin }}</van-col>
                        <van-col span="12">{{ t('subscription_remaining_quantity') }}</van-col>
                        <van-col span="12">{{ ico.sellnum - ico.num }} {{ ico.newcoin }}</van-col>
                    </van-row>
                </div>

                <van-grid :border="false" :column-num="2">
                    <van-grid-item>
                        <div class="grid-label">{{ t('subscription_currency') }}</div>
                        <div class="grid-value">{{ ico.newcoin }}</div>
                    </van-grid-item>
                    <van-grid-item>
                        <div class="grid-label">{{ t('subscription_estimated_online_time') }}</div>
                        <div class="grid-value">{{ ico.markettime }}</div>
                    </van-grid-item>
                    <van-grid-item>
                        <div class="grid-label">{{ t('subscription_start_time') }}</div>
                        <div class="grid-value">{{ ico.starttime }}</div>
                    </van-grid-item>
                    <van-grid-item>
                        <div class="grid-label">{{ t('subscription_closing_time') }}</div>
                        <div class="grid-value">{{ ico.finishtime }}</div>
                    </van-grid-item>
                </van-grid>

                <!-- <van-cell title="Start time of subscription" :value="startTime" />
                <van-cell title="Closing time of subscription" :value="endTime" /> -->
            </van-cell-group>

            <!-- 认购输入 -->
            <div class="subscription-input">
                <van-field v-model="subscriptionAmount" type="number" label="USDT" :placeholder="t('subscription_input_amout')"
                    :border="false" />

                <div class="button-wrapper">
                    <van-button type="primary" block @click="handleSubscribe">
                        {{ t('subscription_immediate') }}
                    </van-button>
                </div>
            </div>

            <div class="introduce">
                <span class="title">{{ t('subscription_introduce') }}</span>
                <div class="intro-content" v-html="ico.content"></div>
            </div>
        </div>
    </div>
</template>

<script setup>
import TopBar from '@/components/common/TopBar.vue'
import { computed, onBeforeMount, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStore } from 'vuex' 
import { useI18n } from 'vue-i18n'
import { getICODetail, buyICO } from '@/api'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const store = useStore()

const user = computed(() => store.state.user)
const ico = ref({})
// 数据
const price = ref(1.0000)
const subscriptionAmount = ref('')

onBeforeMount(() => {
    if(route.query){
        ico.value = JSON.parse(decodeURIComponent(route.query.ico))
        //showLoadingToast(t('common_loading'))
        getICODetail(ico.value.id).then(res => {
            closeToast()
            let name = ico.value.coinname
            ico.value = res.result.data
            ico.value.coinname = name
        }).catch(err => {
            showFailToast(err.message)
        })
    }
})


// 处理认购
const handleSubscribe = () => {
    if (!subscriptionAmount.value) {
        showToast(t('subscription_input_amout'))
        return
    }
    showLoadingToast(t('common_loading'))
    let params = {
        id: ico.value.id,
        buycoin: ico.value.newcoin,
        amount: subscriptionAmount.value
    }
    buyICO(params).then(res => {
        showSuccessToast(t('common_success'))
        router.back()
    }).catch(err => {
        showFailToast(err.message)
    })
}
</script>

<style scoped>
.ico-container {
    min-height: 100vh;
}

.content {
    margin: 16px;
    background: #fff;
    border-radius: 8px;
}

.van-cell {
    --van-cell-border-color: #E5E7EB;
}

.balance-title {
    font-size: 19px;
    color: #9CA3AF;
}

.balance {
    font-size: 19px;
    color: #333;
}

.info-card {
    margin: 16px 0;
}

.price-title {
    font-size: 16px;
    color: #9CA3AF;
}

.price-value {
    color: #00b897;
    font-size: 21px;
    font-weight: bold;
    margin-top: 4px;
}

.coin-num {
    padding: 16px;
    border-bottom: 1px solid #E5E7EB;

    .van-col:nth-child(odd) {
        color: #9CA3AF;
        font-size: 16px;
    }

    .van-col:nth-child(even) {
        text-align: right;
        color: #00b897;
        font-size: 16px;
    }

}

:deep(.van-grid) {
    padding: 8px 16px;
    --van-grid-item-content-padding: 8px 0px;

    .grid-label {
        color: #9CA3AF;
        font-size: 15px;
    }

    .grid-value {
        color: #9CA3AF;
        font-size: 16px;
    }

    .van-grid-item:nth-child(odd) {
        .van-grid-item__content--center {
            align-items: flex-start;
        }

        .grid-label,
        .grid-value {
            text-align: left;
        }
    }

    .van-grid-item:nth-child(even) {
        .van-grid-item__content--center {
            align-items: flex-end;
        }

        .grid-label,
        .grid-value {
            text-align: right;
        }
    }
}

.subscription-input :deep(.van-cell, .van-field) {
    --van-field-placeholder-text-color: #999;
    --van-field-label-margin-right: 0px;

    :deep(.van-cell__title label) {
        color: #9CA3AF;
        font-size: 19px;
        padding: 0 10px 4px;
        border-bottom: 2px solid #00b897;
    }

    :deep(.van-field__value input) {
        font-size: 19px;
        padding: 0 10px 6px;
        border-bottom: 2px solid #00b897;
    }
}

.button-wrapper {
    margin: 16px 16px 0;
}

.introduce {
    padding: 16px;

    .title {
        font-size: 19px;
    }

    .intro-content {
        margin-top: 20px;
        font-size: 14px;
        line-height: 1.2;
        color: #000;
    }
}



:deep(.van-button--primary) {
    background: #00b897;
    border-color: #00b897;
}
</style>