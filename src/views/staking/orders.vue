<template>
    <div class="subscription-list">
        <TopBar :title="t('subscription_list')"></TopBar>

        <!-- 订阅列表 -->
        <List :listRefresh="listRefresh" @load-data="loadData" v-slot:default="slotProps" class="list-container">
            <van-cell-group v-for="(item, index) in slotProps.list" :key="index" inset class="subscription-item">
                <div class="item-title">{{ item.product_title }}</div>

                <div class="token-row">
                    <span class="token-name">{{ item.currency }}</span>
                    <span class="list-label">{{ getRedeemedText(item.is_redeemed) }}</span>
                </div>

                <div class="info-row">
                    <div class="info-col">
                        <div class="amount">{{ item.amount }}</div>
                        <div class="label">{{ t('staking_quantity_of_sub' )}}</div>
                    </div>
                    <div class="info-col">
                        <div class="time">{{ item.created_at }}</div>
                        <div class="label">{{ t('staking_sub_time') }}</div>
                    </div>
                </div>

                <div class="button-group">
                    <van-button block round type="primary"
                        :class="item.status == 0 ? 'action-button0' : 'action-button'" @click="handleRedeem(item)">
                        {{ t('staking_default_to_redeem') }}
                    </van-button>
                    <van-button block round type="primary"
                        :class="item.status == 0 ? 'action-button0' : 'action-button'" @click="viewRevenue(item)">
                        {{ t('staking_view_revenue_list') }}
                    </van-button>
                </div>
            </van-cell-group>
        </List>
    </div>
</template>

<script setup>
import TopBar from '@/components/common/TopBar.vue'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { useI18n } from 'vue-i18n'
import { getFundBuyList, applyRefund } from '@/api'

const { t } = useI18n()
const store = useStore()
const router = useRouter()
const listRefresh = ref(false)

const loadData = (params, successCallback, errCallback) => {
    listRefresh.value = false
    getFundBuyList(params).then(res => {
        successCallback(res.result.data)
    }).catch(err => {
        errCallback(err)
    })
}

const getRedeemedText = (is_redeemed) => {
    switch (is_redeemed) {
        case 0:
            return t('subscription_list')          //正常
        case 1:
            return t('staking_applying_for_redemption')    //申请赎回
        case 2:
            return t('staking_redeemed')                  //已赎回
        case 3:
            return t('staking_refusal_to_redeem')         //拒绝赎回
        case 4:
            return t('common_ended')                     //已结束
        default:
            return ''
    }
}

const handleRedeem = (item) => {
    if (item.status == 0) return
    if (item.is_redeemed != 0) return
    showConfirmDialog({
        title: t('common_hint'),
        message: t('staking_redeem_confirm_message', { penalty: item.amount*item.penalty }),
        confirmButtonText: t('staking_the_redemption'),
        cancelButtonText: t('common_cancel')
    })
    .then(() => {
        // 调用赎回接口
        applyRedeem(item.id)
    })
    .catch(() => {

    });
}

const applyRedeem = (id) => {
    //showLoadingToast(t('common_loading'))
    applyRefund(id).then(res => {
        showSuccessToast(t('common_success'))
        listRefresh.value = true
    }).catch(err => {
        showFailToast('未到赎回时间，暂无法申请赎回')
    })
}

const viewRevenue = (item) => {
    router.push({
        path: '/pages/staking/income',
        query: { id: item.id }
    })
}
</script>

<style scoped>
.subscription-list {
    min-height: 100vh;
    background: #f5f5f5;
    padding-bottom: 20px;
}

.list-container {
    padding-top: 16px;
}

.subscription-item {
    margin-bottom: 16px;
    background: #fff;
    border-radius: 8px;
    padding: 16px;
}

.item-title {
    font-size: 18px;
    font-weight: bold;
    padding-bottom: 16px;
    text-align: center;
    border-bottom: 1px solid #E5E7EB;
}

.token-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin: 16px 0;
}

.token-name {
    font-size: 20px;
    font-weight: bold;
}

.info-row {
    display: flex;
    justify-content: space-between;
    margin-bottom: 16px;
}

.info-col {
    flex: 1;
    text-align: center;
}

.amount,
.time {
    font-size: 14px;
    margin-bottom: 4px;
}

.label {
    color: #666;
    font-size: 14px;
}

.button-group {
    display: flex;
    flex-direction: column;
    gap: 12px;

    .van-button {
        border-radius: 30px !important;
    }
}

.action-button {
    background: linear-gradient(to right, #4cd964, #5ee7df);
    border: none;
}

.action-button0 {
    background: linear-gradient(157deg, #f6eb6f, #ffd248) !important;
    border: none;
    color: #000 !important;
    cursor: default !important;
}
</style>