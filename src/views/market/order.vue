<template>
    <div class="order-page">
        <TopBar :title="t('trade_order_record')"></TopBar>
        <van-tabs v-model:active="activeTab" :ellipsis="false" @click-tab="listRefresh = true">         
            <van-tab :title="t('trade_close_position')" />
            <van-tab :title="t('trade_in_transaction')" />
        </van-tabs>

        <List :listRefresh="listRefresh" @load-data="loadData" v-slot:default="slotProps">
            <div class="trade-records">
                <div class="trade-item" v-for="(item, index) in slotProps.list" :key="index"
                    @click="showOrderDetail(item)">
                    <div class="item-row">
                        <span>{{ t('trade_close_position') }} </span>
                        <span class="direction" :class="item.direction === 1 ? 'green' : 'red'">
                            {{ item.direction === 1 ? '↑' : '↓' }}
                        </span>
                        <span>{{ item.product_name }} {{ item.trade_time }}{{ t('common_second') }}</span>
                    </div>
                    <div class="item-row">
                        <div class="item">
                            <div class="label">{{ t('buy_currency') }}</div>
                            <div class="value">{{ displayCurrency(item.currency) }}</div>
                        </div>

                        <div class="item">
                            <div class="label">{{ t('trade_quantity') }}</div>
                            <div class="value">{{ item.amount }}</div>
                        </div>
                        <div class="item">
                            <div class="label">{{ t('trade_purchase_price') }}</div>
                            <div class="value">{{ item.open_price }}</div>
                        </div>
                        <div class="item">
                            <div class="label">{{ t('trade_transaction_price') }}</div>
                            <div class="value">{{ item.close_price }}</div>
                        </div>
                        <div class="item">
                            <div class="label">{{ t('trade_handling_fee') }}</div>
                            <div class="value">{{ item.fee }}</div>
                        </div>
                        <div class="item">
                            <div class="label">{{ t('trade_profit_and_loss') }}</div>
                            <div class="value">{{ item.profitloss }}</div>
                        </div>
                    </div>
                    <div class="item-row">

                        <span>{{ t('trade_position_opening_time') }}: {{ item.create_time }}</span>
                    </div>
                </div>
            </div>
        </List>
    </div>

    <van-dialog v-model:show="showOrderDialog" :show-confirm-button="false" :show-cancel-button="false">
        <div class="dialog-content">
            <div class="dialog-title">
                <span>{{ order.product_name }}</span>
                <van-icon name="cross" size="20" @click="showOrderDialog = false" />
            </div>

            <div class="dialog-price" :class="{ green: profit > 0 }">
                {{ order.profitloss }}
            </div>

            <div class="dialog-item">
                <span class="label">{{ t('common_type') }}</span>
                <span class="value" v-if="order.direction == 1">{{ t('trade_buy_up') }}</span>
                <span class="value" v-else>{{ t('trade_buy_fall') }}</span>
            </div>

            <div class="dialog-item">
                <span class="label">{{ t('buy_currency') }}</span>
                <span class="value">{{ displayCurrency(order.currency) }}</span>
            </div>

            <div class="dialog-item">
                <span class="label">{{ t('common_number') }}</span>
                <span class="value">{{ order.amount }}</span>
            </div>

            <div class="dialog-item">
                <span class="label">{{ t('trade_opening_price') }}</span>
                <span class="value">{{ order.open_price }}</span>
            </div>

            <div class="dialog-item">
                <span class="label">{{ t('trade_actual_deal') }}</span>
                <span class="value">{{ order.close_price }}</span>
            </div>

            <div class="dialog-item">
                <span class="label">{{ t('common_second') }}</span>
                <span class="value">{{ order.trade_time }}</span>
            </div>

            <div class="dialog-item">
                <span class="label">{{ t('trade_profit_rate') }}</span>
                <span class="value">{{ order.profitrate }}</span>
            </div>

            <div class="dialog-item">
                <span class="label">{{ t('trade_estimated_profit_and_loss') }}</span>
                <span class="value" :class="{ green: order.profitloss > 0 }">{{ order.profitloss }}</span>
            </div>

            <div class="dialog-item">
                <span class="label">{{ t('trade_position_opening_time') }}</span>
                <span class="value">{{ order.create_time }}</span>
            </div>

            <div class="dialog-item">
                <span class="label">{{ t('trade_close_time') }}</span>
                <span class="value">{{ order.pincang_time }}</span>
            </div>
        </div>
    </van-dialog>
</template>

<script setup>
import TopBar from '@/components/common/TopBar.vue';
import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useStore } from 'vuex'
import { getOrderList } from '@/api';

const { t } = useI18n()
const store = useStore()
const activeTab = ref(0);

const currencySymbol = computed(() => store.state.currencySymbol)
const listRefresh = ref(false)

const showOrderDialog = ref(false)
const order = ref({})

const displayCurrency = (currency) => {
    return currency === 'BANK' ? 'JPY' : currency;
};

const loadData = (params, successCallback, errCallback) => {
    listRefresh.value = false;
    // activeTab 0 = 已平仓, 1 = 进行中
    const tabType = activeTab.value === 0 ? 1 : 0;
    getOrderList(currencySymbol.value, tabType, params)
        .then(res => {
            successCallback(res.result)
        })
        .catch(err => {
            errCallback(err)
        })
}

const showOrderDetail = (item) => {
    order.value = item
    showOrderDialog.value = true
}

</script>

<style lang="scss" scoped>
.order-page {
    min-height: 100vh;
    background: #f5f5f5;
}

:deep(.van-tabs__line) {
    background-color: #07c160;
}

:deep(.van-tab--active) {
    color: #07c160;
}

.trade-records {
    .trade-item {
        margin: 12px;
        padding: 10px;
        border-radius: 5px;
        background: linear-gradient(138deg, #90a9dd, #276dff);
    }

    .item-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 5px;

        &:first-child {
            justify-self: start;
        }

        .item {
            display: flex;
            flex-direction: column;
            align-items: center;
        }

        span {
            color: #fff;
        }
    }

    .direction {
        font-weight: bold;
        margin: 0 5px;
    }

    .green {
        color: #00b578 !important;
    }

    .red {
        color: #ff3141 !important;
    }

    .label {
        font-size: 12px;
        color: #fff;
        margin-bottom: 4px;
    }

    .value {
        font-size: 14px;
        color: #fff;
    }
}

.dialog-content {
    padding-bottom: 10px;

    .dialog-title {
        height: 48px;
        display: flex;
        align-items: center;
        border-bottom: 1px solid #E5E7EB;
        margin-bottom: 16px;

        span {
            flex: 1;
            text-align: center;
            font-size: 20px;
            font-weight: bold;
        }

        .van-icon {
            margin-right: 12px;
            cursor: pointer;
        }
    }

    .dialog-header {
        margin: 16px auto;
        display: flex;
        flex-direction: row;
        justify-content: center;
        align-items: center;

        .van-count-down,
        span {
            font-size: 24px;
            font-weight: bold;
            margin-left: 5px;
        }
    }

    .dialog-price {
        text-align: center;
        color: #4CAF50;
        font-size: 24px;
        font-weight: bold;
    }

    .dialog-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin: 0 16px 10px;

        .label {
            color: #666;
        }

        .value {
            font-weight: 500;

            &.green {
                color: #4CAF50;
            }
        }
    }

}

</style>