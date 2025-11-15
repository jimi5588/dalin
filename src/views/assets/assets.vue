<template>
    <div class="assets-page">
        <TopBar title="TEST"></TopBar>

        <!-- 账户类型选择 -->
        <van-tabs v-model:active="activeTab" line-width="20px" :border="false" swipe-threshold="3" scrollspy>
            <van-tab v-for="account in accounts" :key="account.name" :title="account.name">
                
            </van-tab>
        </van-tabs>
        <div >
            <!-- 总资产展示 -->
            <div class="total-assets">
                    <div class="assets-title">
                        <div class="account-name">{{ accounts[activeTab].name }}</div>
                        <div class="assets-label">Total assets converted (USDT)</div>
                        <van-icon :name="hideAssets ? 'closed-eye' : 'eye-o'" @click="toggleHideAssets" size="24"/>
                    </div>

                    <div class="assets-value">
                        <span>{{ hideAssets ? '******' : accounts[activeTab].totalAssets }}</span>
                    </div>
                </div>

                <!-- 币种列表 -->
                <div class="currency-list">
                    <van-cell-group>
                        <van-cell v-for="currency in currencies" :key="currency.name" :title="currency.name" is-link
                            @click="navigateToCurrencyDetail(currency)">
                            <template #label>
                                <div class="currency-info">
                                    <div class="info-row">
                                        <span class="label">available</span>
                                        <span class="value">{{ hideAssets ? '******' : currency.available }}</span>
                                    </div>
                                    <div class="info-row">
                                        <span class="label">folded(USDT)</span>
                                        <span class="value">{{ hideAssets ? '******' : currency.folded }}</span>
                                    </div>
                                    <div class="info-row">
                                        <span class="label">Under review</span>
                                        <span class="value">{{ hideAssets ? '******' : currency.underReview }}</span>
                                    </div>
                                </div>
                            </template>
                        </van-cell>
                    </van-cell-group>
                </div>
        </div>
    </div>
</template>

<script setup>
import TopBar from '@/components/common/TopBar.vue'
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const activeTab = ref(0)
const hideAssets = ref(false)

const accounts = [
    {
        name: 'changeAccount',
        totalAssets: '1001581243.72'
    },
    {
        name: 'legalAccount',
        totalAssets: '0.00'
    },
    {
        name: 'leverAccount',
        totalAssets: '0.00'
    },
    {
        name: 'deliveryAccount',
        totalAssets: '0.00'
    },
    {
        name: 'Forex Account',
        totalAssets: '0.00'
    }
]

const currencies = ref([
    {
        name: 'USDT',
        available: '2876.54000000',
        folded: '13430.54',
        underReview: '10554.00000000'
    },
    {
        name: 'BTC',
        available: '98098.21692850',
        folded: '1001579518.93',
        underReview: '0.00000000'
    },
    {
        name: 'ETH',
        available: '0.00000000',
        folded: '0.00',
        underReview: '0.00000000'
    },
    {
        name: 'DOT',
        available: '0.00000000',
        folded: '0.00',
        underReview: '0.00000000'
    }
])


const toggleHideAssets = () => {
    hideAssets.value = !hideAssets.value
}

const navigateToCurrencyDetail = (currency) => {
    router.push({
        name: 'CurrencyDetail',
        params: { currency: currency.name }
    })
}
</script>

<style lang="scss" scoped>
.assets-page {
    background: #f5f5f5;
    min-height: 100vh;

    :deep(.van-tabs) {

        .van-tab {

            font-size: 14px;
            color: #666;

            &--active {
                color: #4cd964;
            }
        }

        .van-tabs__line {
            background-color: #4cd964;
        }
    }

    .total-assets {
        padding: 20px 16px;
        background: #fff;
        margin-bottom: 12px;

        .assets-title {
            display: flex;
            flex-direction: row;
            justify-content: flex-start;
            align-items: center; 

            .account-name {
                font-size: 16px;
            }

            .assets-label {
                flex: 1;
                color: #999;
                font-size: 14px;
                margin-left: 10px;
            }
        }

        .assets-value {
            font-size: 24px;
            font-weight: bold;
        }
    }

    :deep(.currency-list) {
        padding: 0 16px;

        .van-cell-group {
            --van-cell-group-background: transparent;
        }

        .van-cell {
            margin: 12px 0;
            border-radius: 8px;

            .van-cell__title span {
                font-size: 20px;
                font-weight: bold;
            }
        }

        .currency-info {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
            
            .info-row {
                flex: 1 1 calc(50% - 10px);
                display: flex;
                flex-direction: column;

                .label {
                    font-size: 12px;
                    color: #838B99;
                }

                .value {
                    font-size: 15px;
                    color: #333;
                    font-weight: normal;
                }
            }
        }
    }
}
</style>