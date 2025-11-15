<template>
    <div class="fiat-trading">
        <TopBar title="fiat currency">
            <template #right>
                <img src="../../assets/images/record1.png" width="20px" @click="onClickRecord" />
            </template>
        </TopBar>

        <!-- 买卖切换 -->
        <div class="trade-type">
            <van-tabs v-model:active="activeTab" line-width="100px">
                <van-tab title="I want to buy" name="buy" />
                <van-tab title="I want to sell" name="sell" />
            </van-tabs>
        </div>

        <!-- 币种选择 -->
        <div class="currency-select">
            <van-tabs v-model:active="activeCurrency" scrollable swipeable>
                <van-tab v-for="currency in currencies" :key="currency" :title="currency" :name="currency" />
            </van-tabs>
        </div>

        <!-- 交易商列表 -->
        <div class="merchant-list">

            <div class="merchant-card">
                <div class="card-left">
                    <span class="name">thương nhân Việt Nam</span>
                    <div class="info-row">
                        <span class="label">number</span>
                        <span class="value">10000000.0000 USDT</span>
                    </div>
                    <div class="info-row">
                        <span class="label">Limit</span>
                        <span class="value">1.00 USD-100000.00 USD</span>
                    </div>
                    <van-icon name="credit-pay" size="24" color="#4cd964"/>
                </div>
                <div class="card-right">
                    <div class="unit-price">
                        <span class="label">unit price</span>
                        <span class="price">1.00USD</span>
                    </div>
                    <van-button type="primary" size="small" @click="handleBuy">
                        Buy
                    </van-button>
                </div>
            </div>

        </div>
    </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'

const router = useRouter()
const activeTab = ref('buy')
const activeCurrency = ref('USDT')

const currencies = [
    'USDT',
    'BTC',
    'ETH',
    'ACTC',
    'AAA',
    'Dragon Coin'
]



const onClickRecord = () => {
    router.push('/fiat/records')
}

const handleBuy = () => {
    showToast('Processing...')
    // 处理购买逻辑
}
</script>

<style lang="scss" scoped>
.fiat-trading {
    background: #f5f5f5;
    min-height: 100vh;

    .trade-type {
        background: #fff;

        :deep(.van-tabs__line) {
            background-color: #4cd964;
        }

        :deep(.van-tab--active) {
            color: #4cd964;
        }
    }

    .currency-select {
        background: #fff;

        :deep(.van-tab--active) {
            color: #4cd964;
            font-weight: 500;
        }

        :deep(.van-tabs__line) {
            background-color: #4cd964;
        }
    }

    .merchant-list {
        padding: 16px;

        .merchant-card {
            background: #fff;
            border-radius: 8px;
            padding: 16px;
            margin-bottom: 16px;
            display: flex;
            flex-direction: row;
            justify-content: space-between;
            
            .card-left .name {
                font-size: 18px;
                color: #333;
            }

            .card-left .info-row {
                margin-top: 8px;
                .value {
                    margin-left: 10px;
                }
                span {
                    font-size: 14px;
                    color: #363a40;
                }
                
            }

            .card-left .van-icon {
                margin-top: 5px;
            }

            .card-right {
                display: flex;
                flex-direction: column;
                justify-content: end;
                align-items: end;

                .unit-price {
                    display: flex;
                    flex-direction: column;
                    align-items: end;

                    .label {
                        font-size: 14px;
                        color: #363a40;
                    }
                    .price {
                        font-size: 20px;
                        color: #4cd964;
                        margin-top: 5px;
                    }
                }

                .van-button {
                    height: 36px !important;
                    min-width: 80px;
                    margin-top: 5px;
                }
            }
            
        }
    }
}
</style>