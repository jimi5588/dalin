<template>
    <div class="deposit-container">
        <!-- 顶部导航栏 -->
        <TopBar :title="t('deposit_coins')"></TopBar>

        <div class="coin-list">
            <div class="tip-text">
                {{ t('deposit_coin_tip') }}
            </div>

            <van-cell v-for="coin in coins" :key="coin.id" :title="coin.protocol" is-link
                @click="handleCoinSelect(coin)">
                <template #icon>
                    <img :src="baseUrl + coin.icon" class="coin-icon" />
                </template>
            </van-cell>

        </div>

        <!-- 交易所列表 -->
        <div class="exchange-list" v-if="false">
            <div class="exchange-item" v-for="exchange in exchanges" :key="exchange.name">
                <div>
                    <img :src="exchange.logo" class="exchange-logo" v-if="false"/>
                    <span class="exchange-name">{{ exchange.name }}</span>
                </div>
                <span class="exchange-desc">{{ exchange.description }}</span>
            </div>
        </div>
    </div>
</template>

<script setup>
import TopBar from '@/components/common/TopBar.vue'
import { ref } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { getDepositTypeList } from '@/api'
import { showLoadingToast, closeToast, showFailToast } from 'vant'

const { t } = useI18n()
const store = useStore()
const router = useRouter()

const baseUrl = ref(store.state.baseUrl)
const coins = ref([])


const getData = () => {
    showLoadingToast(t('common_loading'))
    getDepositTypeList().then(res => {
        closeToast()
        coins.value = res.result
    }).catch(err => {
        showFailToast(err.message)
    })
}

getData()

const handleCoinSelect = (coin) => {
    if (coin.currency === 'BANK' && coin.protocol === 'JPY') {
        router.push('/pages/recharge/bank?protocol=JPY')
    }else if(coin.currency === 'BANK' && coin.protocol === 'KRW') {
        router.push('/pages/recharge/krw?protocol=KRW')
    }else if(coin.currency === 'BANK' && coin.protocol === 'MYR') {
        router.push('/pages/recharge/myr?protocol=MYR')
    }else {
        router.push({
            path: '/pages/home/rechargeOpen',
            query: { id: coin.id }
        })
    }
}

const handleBankSelect = () => {
    router.push('/pages/recharge/bank')
}
</script>

<style lang="scss" scoped>
.deposit-container {
    background: #f5f5f5;
    min-height: 100vh;

    .coin-list {
        margin: 15px;
        padding-bottom: 10px;
        background: #fff;
        border-radius: 10px;

        .tip-text {
            padding: 15px;
            font-size: 15px;
            line-height: 1.5;
        }

        .van-cell {
            --van-cell-background: transparent;
        }

        .coin-icon {
            width: 24px;
            height: 24px;
            margin-right: 8px;
            vertical-align: middle;
        }

    }

    .exchange-item {
        margin: 15px;
        padding: 12px;
        background: #fff;
        border-radius: 10px;

        .exchange-logo {
            width: 32px;
            height: 24px;
            margin-right: 8px;
            vertical-align: middle;
        }

        .exchange-desc {
            color: #4cd964;
        }
    }
}
</style>