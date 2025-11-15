<template>
    <div class="page-container">
        <div class="tabs-wrap">
            <van-tabs v-model:active="active" type="card">
                <van-tab :title="t('trade_delivery_contract')"></van-tab>
                <van-tab :title="t('trade_margined_swaps')"></van-tab>
            </van-tabs>
        </div>
        <div class="pair-info">
            <van-cell>
                <template #title>
                    <van-icon name="wap-nav" size="24" @click="showCurrencyPopup = true" />
                    <span class="pair">{{ t('currency_rise_and_fall') }}</span>
                    <span v-if="currency?.status === -1" class="price">--</span>
                    <span v-else :class="['change', currency?.change >= 0 ? 'up' : 'down']">{{ currency?.change > 0 ? '+' : '-' }}{{ Math.abs(currency?.change).toFixed(2) }}%</span>
                </template>
                <template #value>
                    <img src="../../assets/images/datamap.png" v-if="active == 1" />
                    <span @click="toOrderRecord">{{t('order_record')}}</span>
               
                </template>
            </van-cell>
        </div>
        <div class="tab-content">
            <DeliveryContract v-if="active == 0"></DeliveryContract>
            <MarginedSwaps v-else></MarginedSwaps>
        </div>
    </div>

    <van-popup v-model:show="showCurrencyPopup" position="left" :style="{ width: '320px', height: '100%' }"
        v-if="showCurrencyPopup">
        <Currency :isPopupSelect="true" @closePopup="showCurrencyPopup = false"></Currency>
    </van-popup>

</template>

<script setup>
import DeliveryContract from '@/components/trade/DeliveryContract.vue';
import MarginedSwaps from '@/components/trade/MarginedSwaps.vue';
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n';
import { useStore } from 'vuex'
import { useRouter } from 'vue-router';

const { t } = useI18n()
const store = useStore()
const router = useRouter();
const showCurrencyPopup = ref(false)
const active = ref(0);
const currency = computed(() => store.state.currencyMap[store.state.currencySymbol])

const toOrderRecord = () => {
    if (active.value == 0) {
        toPage('pages/market/order')
    } else {
        toPage('pages/lever/leverList')
    }
}

const toPage = (path) => {
    router.push(`/${path}`)
}

</script>

<style lang="scss" scoped>
.page-container {
    background: #FFF;
    overflow-y: hidden;

    .tabs-wrap {
        :deep(.van-tabs) {
            padding: 20px 0 0;
            background-color: linear-gradient(138deg, #90a9dd, #276dff);
            --van-border-width: 0;
            --van-tabs-card-height: 36px;
            --van-tabs-nav-background: #F5F5F5;
            --van-tabs-default-color: #000;

            .van-tabs__wrap {
                display: flex;
                justify-content: center;
            }

            .van-tab {
                flex: none;
                padding: 0 15px;
            }

            .van-tab span {
                font-size: 14px;
                font-weight: normal;
            }

            .van-tabs__nav {
                border-radius: 18px;
                width: fit-content;
            }

            .van-tab--card {

                // 第一个标签左边圆角
                &:first-child {
                    border-radius: 18px 0 0 18px;
                }

                // 最后一个标签右边圆角
                &:last-child {
                    border-radius: 0 18px 18px 0;
                }
            }

            .van-tab--active {
                background-color: #276dff;
                color: #FFF;
            }
        }
    }

    .pair-info {
        :deep(.van-cell__title) {
            display: flex;
            align-items: center;

            .van-icon-wap-nav {
                margin-right: 8px;
                cursor: pointer;
            }
        }

        :deep(.van-cell__value img) {
            width: 24px;
            height: 24px;
            margin-left: 5px;
            cursor: pointer;

            &:last-child {
                width: 18px;
                height: 18px;
            }
        }

        .pair {
            font-size: 16px;
            font-weight: bold;
        }

        .change {
            margin-left: 8px;
            font-size: 14px;

            &.up {
                color: var(--color-theme);
            }
            &.down {
                color: #f44336;
            }
        }

        .price {
            font-size: 16px;
            font-weight: bold;
        }
    }

    .tab-content {
        height: calc(100vh - 160px);
        overflow: auto;
    }
}

.van-popup--left {
    left: auto !important;
}
</style>