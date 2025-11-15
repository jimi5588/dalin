<template>
    <div class="withdrawal-page">
        <TopBar :title="t('assets_withdrawal')"></TopBar>

        <!-- 提现类型选择 -->
        <div class="withdrawal-type">
            <div class="type-title" v-if="coin.name != 'BANK'">{{ coin?.protocol }} {{ t('assets_withdrawal') }}</div>
            <div class="type-title" v-else>{{ t('assets_fiat_money') }} {{ t('assets_withdrawal') }}</div>
            <div class="type-subtitle">  {{ t('mine_available') + ' ' + availableBalance }}</div>

            <div class="chain-type" v-if="chainTypes && chainTypes.length > 0">
                <div class="label">{{ t('mine_chain_type') }}</div>
                <van-row gutter="15">
                    <van-col v-for="item in chainTypes" span="4" @click="selectChainType(item)"
                        :class="selectedChain == item.protocol ? 'chain-type-active' : 'chain-type-default'"><span>{{
                            item.protocol }}</span></van-col>
                </van-row>
            </div>
        </div>

        <!-- 提现表单 -->
        <div class="withdrawal-form">
            <van-field v-model="withdrawalAddress" :label="t('mine_withdraw_address')" readonly
                v-if="coin.name != 'BANK'" />

            <van-field v-model="amount" :label="t('common_number')" type="number"
                :placeholder="t('subscription_input_amout')">
                <template #extra>
                    <div class="amount-right">
                        <span>{{ coin?.currency }}</span><span @click="amount = availableBalance">{{ t('common_all') }}</span>
                    </div>
                </template>
            </van-field>
            
            <van-field v-model="bankinfo.bankname" :label="t('mine_account_bank')" readonly
                v-if="coin.name == 'BANK'" />

            <van-field v-model="bankinfo.bankzhiname" :label="t('mine_bankzhiname')" readonly v-if="coin.name == 'BANK'" />    
            
            <van-field v-model="bankinfo.ifsc" :label="t('mine_bank_ifsc')" readonly v-if="coin.name == 'BANK'" />
           
            <van-field v-model="bankinfo.cardno" :label="t('mine_bank_card_number')" readonly
                v-if="coin.name == 'BANK'" />

            <van-field v-model="bankinfo.realname" :label="t('mine_real_name')" readonly v-if="coin.name == 'BANK'" />

            
            <van-field v-model="password" :label="t('assets_transaction_password')" type="password"
                :placeholder="t('mine_input_new_transace_password')" />

            <div class="amount-info">
                <span>{{ t('assets_arrival_quantity') }}</span>
                <span class="value" v-if="coin.name != 'BANK'">{{ ((1 - fee) * amount * exchangerate).toFixed(2) }} {{
                    coin?.protocol
                }}</span>
                <span v-else>
                    {{ ((1 - fee) * amount * exchangerate).toFixed(2) }}
                </span>
            </div>

            <div class="fee-info">
                <span>{{ t('trade_lot_fee') }}：{{ fee * 100 }}%</span>
                <!-- <span v-if="coin.name != 'BANK'">{{ coin.name }}</span> -->
                <span>{{ t('trade_rate') }}:{{ exchangerate }}</span>
            </div>

            <van-button block type="primary" color="#4cd964" @click="handleWithdraw">
                {{ t('assets_withdraw') }}
            </van-button>
        </div>

        <!-- 提现记录 -->
        <div class="withdrawal-records">
            <div class="record-title">{{ t('assets_withdrawal_record') }}</div>

            <List :listRefresh="listRefresh" @load-data="loadData" v-slot:default="slotProps">
                <van-row justify="space-between" :gutter="[15, 15]" v-for="record in slotProps.list" :key="record.id">
                    <van-col span="8">
                        <div class="item-item item-left">
                            <span class="item-title">{{ t('common_number') }}</span>
                            <span class="item-value">{{ record.tixian_jine }}</span>
                        </div>
                    </van-col>
                    <van-col span="8">
                        <div class="item-item">
                            <span class="item-title">{{ t('trade_lot_fee') }}</span>
                            <span class="item-value">{{ record.shoudufei }}</span>
                        </div>
                    </van-col>
                    <van-col span="8">
                        <div class="item-item item-right">
                            <span class="item-title">{{ t('assets_arrival_quantity') }}</span>
                            <span class="item-value">{{ record.daozhang_jine }}</span>
                        </div>
                    </van-col>
                    <van-col span="12">
                        <div class="item-item item-left">
                            <span class="item-title">{{ t('common_status') }}</span>
                            <span class="item-value">{{ getStatusText(record.tixian_status) }}</span>
                        </div>
                    </van-col>
                    <van-col span="12">
                        <div class="item-item item-right">
                            <span class="item-title">{{ t('common_time') }}</span>
                            <span class="item-value">{{ record.create_time }}</span>
                        </div>
                    </van-col>
                    <van-col span="24">
                        <div class="item-item item-left">
                            <span class="item-title">{{ t('mine_withdraw_mark') }}</span>
                            <span class="item-value">{{ record.shenhe_huifu }}</span>
                        </div>
                    </van-col>
                </van-row>
            </List>
        </div>
    </div>
</template>

<script setup>
import TopBar from '@/components/common/TopBar.vue'
import { onBeforeMount, ref,computed } from 'vue'
import { useStore } from 'vuex'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { getCurrencyProtocols, getWithdrawTypeDetail, withdraw, getWithdrawRecords, getUserDetail } from '@/api'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const store = useStore()

const user = ref(store.state.user)
const homeData = ref(store.state.homeData)
const coin = ref(null)
const chainTypes = ref([])
const selectedChain = ref('')
const bindedAddress = ref({})
const bankinfo = ref({})
const withdrawalAddress = ref('')
const exchangerate = ref(null)
const fee = ref(null)
const amount = ref('')
const password = ref('')
const listRefresh = ref(false)


onBeforeMount(() => {
    if (route.query) {
        coin.value = JSON.parse(decodeURIComponent(route.query.coin))
    }
    chainTypes.value = [{ protocol: coin.value.protocol }]
    selectedChain.value = coin.value.protocol
    showLoadingToast(t('common_loading'))
    getWithdrawTypeDetail(coin.value.id).then(res => {
        if (coin.value.protocol === 'BANK') {
            bankinfo.value = res.result?.wallets
        } else {
            bindedAddress.value = res.result?.wallets           
        }
        exchangerate.value = res.result?.exchangerate
            fee.value = res.result?.fee
        if (chainTypes.value.length > 0) {
            selectChainType(chainTypes.value[0])
        }
    }).catch(err => {
        if (chainTypes.value.length > 0) {
            selectChainType(chainTypes.value[0])
        }
    })
})

// 计算可用余额
const availableBalance = computed(() => {
  if (!user.value || !coin.value) return '0.00'
  const key = (coin.value.currency || coin.value.name).toLowerCase()
  return user.value.balance[key] || '0.00'
})

const selectChainType = (value) => {
    let haveAddress = false
    if (coin.value.protocol === 'BANK') {
        if (bankinfo.value.username) haveAddress = true
    } else if (bindedAddress.value.protocol) {
        withdrawalAddress.value = bindedAddress.value.wallet_address
        haveAddress = true
    }

    if (haveAddress) {
        if (coin.name != 'BANK') selectedChain.value = value.protocol
    } else {
        showConfirmDialog({
            message: t('assets_withdraw_address_goto_bind_hint'),
            confirmButtonText: t('assets_goto_bind'),
            cancelButtonText: t('common_cancel'),
        })
            .then(() => {
                if (coin.value.name.toLowerCase() !== 'bank') {
                    router.push('/pages/assets/bindMentionAddress')
                } else {
                    router.push('/pages/mine/collect_money')
                }
            })
            .catch(() => { });
    }
}

const getStatusText = (status) => {
    if (status == 1) {
        return t('common_withdrawpending');
    } else if (status == 2) {
        return t('common_withdrawsuccess');
    } else if (status == 3) {
        return t('common_withdrawfailed');
    } else {
        return t('common_unknown'); // 默认返回值
    }
};

const loadData = (params, successCallback, errCallback) => {
    listRefresh.value = false
    params.currency = coin.value.name.toLowerCase()
    getWithdrawRecords(params).then(res => {
        successCallback(res.result.data)
    }).catch(err => {
        errCallback(err)
    })
}

const handleWithdraw = () => {
    if (!amount.value) {
        showToast(t('subscription_input_amout'))
        return
    }
    if (!password.value) {
        showToast(t('mine_input_new_transace_password'))
        return
    }
    showLoadingToast(t('common_loading'))
    let params = {
        currency: coin.value.currency,
        amount: amount.value,
        withdraw_password: password.value,
        protocol: selectedChain.value
    }
    if (coin.value.name === 'BANK') {
        params.currency= 'BANK'
        params.realname = bankinfo.value.realname
        params.bankname = bankinfo.value.bankname
        params.bankzhiname = bankinfo.value.bankzhiname
        params.cardno = bankinfo.value.cardno
        params.ifsc = bankinfo.value.ifsc
    } else {       
        params.address = withdrawalAddress.value
    }
    withdraw(params).then(res => {
        showSuccessToast(t('common_success'));
        listRefresh.value = true
        amount.value = ''
        password.value = ''
        updateUserDetail()
    }).catch(err => {
        showFailToast(err.message)
    })
}

const updateUserDetail = () => {
    getUserDetail().then(res => {
        if (res.result) {
            store.commit('updateUser', res.result)
        }
    }).catch(err => { })
}

</script>

<style lang="scss" scoped>
.withdrawal-page {
    background: #f5f5f5;
    min-height: 100vh;

    .withdrawal-type {
        padding: 16px;
        background: #fff;
        margin-bottom: 12px;

        .type-title {
            font-size: 16px;
            font-weight: bold;
        }

        .type-subtitle {
            color: #666;
            font-size: 14px;
            margin: 4px 0 12px;
        }

        .chain-type {
            display: flex;
            flex-direction: column;
            gap: 16px;

            .label {
                color: #666;
            }

            .van-col span {
                height: 30px;
                display: flex;
                justify-content: center;
                align-items: center;
                font-size: 15px;
                cursor: pointer;
            }

            .chain-type-default span {
                color: #666;
                border: 1px solid #666;
            }

            .chain-type-active span {
                color: #4cd964;
                border: 1px solid #4cd964;
            }
        }
    }

    .withdrawal-form {
        padding: 5px 16px 12px;
        background: #fff;
        margin-bottom: 12px;

        :deep(.van-cell) {
            flex-direction: column;
            --van-cell-horizontal-padding: 5px;

            .van-field__label {
                width: 100%;
                margin-bottom: 5px;

                span {
                    font-size: 20px;
                }
            }

            .van-field__value {
                padding-bottom: 5px;
                margin-right: 16px;
                border-bottom: 1px solid #E5E7EB;
            }

            .amount-right {
                position: absolute;
                right: 20px;
                bottom: 16px;

                span {
                    line-height: 20px !important;
                    padding: 0 10px;
                    font-size: 18px;

                    &:first-child {
                        color: #6B7280;
                        border-right: 0.5px solid #ccc;
                    }

                    &:last-child {
                        color: #000;
                        cursor: pointer;
                    }
                }
            }
        }

        .amount-info {
            display: flex;
            justify-content: space-between;
            padding: 12px 5px 6px;


            .value {
                // color: #4cd964;
            }
        }

        .fee-info {
            margin: 5px 5px 16px;

            span {
                font-size: 13px;
                margin-right: 10px;
            }
        }
    }

    .withdrawal-records {
        background: #fff;
        padding: 16px;

        .record-title {
            font-size: 16px;
        }

        .van-row {
            padding: 15px 0;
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
                margin-top: 6px;
            }
        }

        .item-left {
            align-items: flex-start;
        }

        .item-right {
            align-items: flex-end;
        }

    }
}
</style>