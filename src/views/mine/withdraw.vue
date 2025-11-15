<template>
    <div class="page-container">
        <TopBar :title="t('mine_mention_money')"></TopBar>

        <!-- 币种列表 -->
        <div class="coin-list" v-if="coins && coins.length > 0">
            <div class="tip-text">
                {{ t('mention_coin_tip') }}
            </div>
            <van-cell-group>
                <van-cell v-for="coin in coins" :key="coin.id" :title="coin.protocol" is-link
                    @click="handleCoinSelect(coin)">
                    
                    <template #icon>
                        <img :src="baseUrl + coin.icon" class="coin-icon" />
                    </template>
                </van-cell>
            </van-cell-group>
        </div>
    </div>

</template>

<script setup>
import TopBar from '@/components/common/TopBar.vue'
import { ref } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { getWithdrawTypeList } from '@/api'

const { t } = useI18n()
const store = useStore()
const router = useRouter()

const baseUrl = ref(store.state.baseUrl)
const coins = ref([])


const getData = () => {
    //showLoadingToast(t('common_loading'))
    getWithdrawTypeList().then(res => {
        closeToast()
        coins.value = res.result
    }).catch(err => {
        showFailToast(err.message)
    })
}

getData()

const handleCoinSelect = (coin) => {
    coin.name = coin.currency
    if(coin.protocol === 'JPY') {
        router.push({
        path: '/pages/mine/bankdraw'        
        })
    }else if(coin.protocol === 'KRW'){
        router.push({
        path: '/pages/mine/krwdraw'        
        })
    }else if(coin.protocol === 'MYR'){
        router.push({
        path: '/pages/mine/myrdraw'        
        })
    } else {
        router.push({
        path: '/pages/assets/mention',
        query: { coin: encodeURIComponent(JSON.stringify(coin)) }
    })

    }

}

</script>

<style lang="scss" scoped>
.page-container {
    background: #f5f5f5;
    min-height: 100vh;

    .coin-list {
        margin-bottom: 12px;

        .coin-icon {
            width: 24px;
            height: 24px;
            margin-right: 8px;
            vertical-align: middle;
        }

        .tip-text {
            padding: 15px;
            font-size: 15px;
            line-height: 1.5;
        }
        .van-cell {
            --van-cell-background: transparent;
        }
    }

}
</style>