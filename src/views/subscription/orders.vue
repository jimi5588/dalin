<template>
    <TopBar :title="$t('subscription_title')"></TopBar>
    <List @load-data="loadData" v-slot:default="slotProps">
        <van-row justify="space-between" :gutter="[5, 15]" v-for="item in slotProps.list">
            <van-col span="6">
                <div class="item-item item-left">
                    <span class="item-title">{{ $t('common_currency') }}</span>
                    <span class="item-value">{{ item.name }}</span>
                </div>
            </van-col>
            <van-col span="18">
                <div class="item-item item-right">
                    <span class="item-title">{{ $t('common_status') }}</span>
                    <span class="item-value">{{ item.status }}</span>
                </div>
            </van-col>
            <van-col span="12">
                <div class="item-item item-left">
                    <span class="item-title">{{ $t('subscription_apply_num') }}</span>
                    <span class="item-value">{{ item.buynum }}</span>
                </div>
            </van-col>
            <van-col span="12">
                <div class="item-item item-right">
                    <span class="item-title">{{ $t('subscription_winning_lot_quantity') }}</span>
                    <span class="item-value">{{ item.number }}</span>
                </div>
            </van-col>
            <van-col span="12">
                <div class="item-item item-left">
                    <span class="item-title">{{ $t('staking_sub_time') }}</span>
                    <span class="item-value">{{ item.buytime }}</span>
                </div>
            </van-col>
            <van-col span="12">
                <div class="item-item item-right">
                    <span class="item-title">{{ $t('subscription_time_to_market') }}</span>
                    <span class="item-value">{{ item.markettime }}</span>
                </div>
            </van-col>

        </van-row>
    </List>
</template>

<script setup>
import TopBar from '@/components/common/TopBar.vue';
import { ref } from 'vue'
import { getICOBuyList } from '@/api';

const loadData = (params, successCallback, errCallback) => {
    getICOBuyList(params).then(res => {
        successCallback(res.result.data)
    }).catch(err => {
        errCallback(err)
    })
}


</script>

<style lang="scss" scoped>
.van-row {
    padding: 15px;
    background: #fff;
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
        margin-top: 2px;
    }
}

.item-left {
    align-items: flex-start;
}

.item-right {
    align-items: flex-end;
}
</style>