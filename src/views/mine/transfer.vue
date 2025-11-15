<template>
    <div class="transfer-page">
        <TopBar title="transfer"></TopBar>

        <!-- 转账账户选择 -->
        <div class="account-select">
            <div class="select-area">
                <div class="area-left">
                    <div class="dot from-dot"></div>
                    <div class="dot-line"></div>
                    <div class="dot to-dot"></div>
                </div>

                <div class="area-right">
                    <div class="account-from">
                        <span>from</span>
                        <span>{{ fromAccount }}</span>
                    </div>
                    <div class="account-to">
                        <span>to</span>
                        <span>{{ toAccount }}</span>
                    </div>
                </div>
            </div>
        </div>

        <!-- 转账金额输入 -->
        <div class="transfer-amount">
            <van-field v-model="amount" label="Transfer amount" type="number"
                placeholder="Please enter the transfer numbe">
                <template #extra>
                    <div class="amount-right">
                        <span>USDT</span><span>All</span>
                    </div>
                </template>
            </van-field>

            <div class="available-amount">
                available: {{ availableAmount }} USDT
            </div>

            <div class="transfer-action">
                <van-button block type="primary" color="linear-gradient(to right, #4cd964, #1989fa)"
                    @click="handleTransfer">
                    transfer
                </van-button>
            </div>
        </div>

        <!-- 转账记录 -->
        <div class="transfer-records">
            <div class="record-title">transfer record</div>
            <div class="record-item-title">
                <span>number</span>
                <span>Record</span>
                <span>Time</span>
            </div>
            <div class="record-item" v-for="item in records" :key="item.number">
                <span>{{ item.number }}</span>
                <span>{{ item.record }}</span>
                <span>{{ item.time }}</span>
            </div>
        </div>

        <!-- 账户选择弹窗 -->
        <van-popup v-model:show="showFromPicker" position="bottom">
            <van-picker :columns="accountColumns" @confirm="onFromConfirm" @cancel="showFromPicker = false"
                show-toolbar />
        </van-popup>

        <van-popup v-model:show="showToPicker" position="bottom">
            <van-picker :columns="accountColumns" @confirm="onToConfirm" @cancel="showToPicker = false" show-toolbar />
        </van-popup>
    </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import TopBar from '@/components/common/TopBar.vue'

const router = useRouter()
const fromAccount = ref('changeAccount')
const toAccount = ref('legalAccount')
const amount = ref('')
const availableAmount = ref('2876.54000000')
const showFromPicker = ref(false)
const showToPicker = ref(false)

const accountColumns = [
    'changeAccount',
    'legalAccount',
    'deliveryAccount'
]

const records = ref([
    {
        number: '70505.784916',
        record: 'change_account-delivery account',
        time: '2025-01-02 22:08:42'
    },
    {
        number: '111',
        record: 'change_account-legal_account',
        time: '2025-01-02 17:44:50'
    },
    {
        number: '70505.784916',
        record: 'change_account-delivery account',
        time: '2025-01-02 22:08:42'
    },
    {
        number: '112',
        record: 'change_account-legal_account',
        time: '2025-01-02 17:44:50'
    },
    {
        number: '70505.784916',
        record: 'change_account-delivery account',
        time: '2025-01-02 22:08:42'
    },
    {
        number: '113',
        record: 'change_account-legal_account',
        time: '2025-01-02 17:44:50'
    },
])

const onClickLeft = () => {
    router.back()
}

const onFromConfirm = (value) => {
    fromAccount.value = value
    showFromPicker.value = false
}

const onToConfirm = (value) => {
    toAccount.value = value
    showToPicker.value = false
}

const setMaxAmount = () => {
    amount.value = availableAmount.value
}

const handleTransfer = () => {
    if (!amount.value) {
        showToast('Please enter transfer amount')
        return
    }
    // 处理转账逻辑
}
</script>

<style lang="scss" scoped>
.transfer-page {
    background: #f5f5f5;
    min-height: 100vh;

    .account-select {
        background: #fff;
        padding: 15px;
        margin-bottom: 12px;

        .select-area {
            border: 1px solid #E5E7EB;
            border-radius: 6px;
            display: flex;
            flex-direction: row;

            .area-left {
                padding: 0 20px;
                display: flex;
                flex-direction: column;
                justify-content: center;
                align-items: center;

                .dot {
                    width: 6px;
                    height: 6px;
                    border-radius: 50%;

                    &.from-dot {
                        background: #4cd964;
                    }

                    &.to-dot {
                        background: #ff4b5c;
                    }
                }

                .dot-line {
                    width: 1px;
                    height: 28px;
                    margin: 10px 0;
                    background: #E5E7EB;
                }
            }

            .area-right {
                flex: 1;

                .account-from,
                .account-to {
                    height: 64px;
                    display: flex;
                    align-items: center;

                    span {
                        &:first-child {
                            color: #9CA3AF;
                        }

                        &:last-child {
                            margin-left: 15px;
                            cursor: pointer;
                        }
                    }
                }

                .account-from {
                    border-bottom: 1px solid #E5E7EB;
                }
            }
        }
    }

    .transfer-amount {
        background: #fff;
        padding: 16px;
        margin-bottom: 12px;

        :deep(.van-cell) {
            flex-direction: column;
            --van-cell-horizontal-padding: 5px;

            .van-field__label {
                width: 100%;
                margin-bottom: 5px;

                label {
                    font-size: 16px;
                }
            }

            .van-field__value {
                line-height: 42px;
                padding-bottom: 5px;
                margin-right: 16px;
                border-bottom: 1px solid #E5E7EB;
            }

            .amount-right {
                position: absolute;
                right: 20px;
                bottom: 26px;

                span {
                    line-height: 20px !important;
                    padding: 0 10px;
                    font-size: 16px;
                    cursor: pointer;

                    &:first-child {
                        color: #6B7280;
                        border-right: 0.5px solid #ccc;
                    }

                    &:last-child {
                        color: #000;
                    }
                }
            }
        }

        .available-amount {
            margin-top: 8px;
            color: #9CA3AF;
            font-size: 15px;
        }

        .transfer-action {
            margin-top: 20px;
        }
    }

    .transfer-records {
        background: #fff;
        padding: 16px;
        border-radius: 8px;

        .record-title {
            margin-bottom: 12px;
            font-size: 16px;
        }

        .record-item-title, .record-item{
            display: flex;
            align-items: center;
            
            span {
                flex: 1;
                font-size: 14px;
            }
        }
        .record-item-title {
            span:last-child{
                text-align: right;                     
            }
        }
        .record-item {
            margin: 10px 0;
            span:last-child{               
                  font-size: 13px;       
            }
        }
    }
}
</style>