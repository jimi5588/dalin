<template>
    <TopBar :title="t('mine_bind_withdraw_address')"></TopBar>
    <div class="page-content">

        <div class="currency-type">
            <div class="label">{{ t('mine_currently_selected_currency') }}</div>
            <van-row gutter="15">
                <van-col v-for="(value, key) in currencyProtocols" span="4" @click="selectCurrencyType(key)"
                    :class="selectedCurrency == key ? 'currency-type-active' : 'currency-type-default'"><span>{{ key
                        }}</span></van-col>
            </van-row>
        </div>

        <div class="chain-type" v-if="chainTypes && chainTypes.length > 0">
            <div class="label">{{ t('mine_chain_type') }}</div>
            <van-row gutter="15">
                <van-col v-for="item in chainTypes" span="4" @click="selectChainType(item)"
                    :class="selectedChain == item ? 'chain-type-active' : 'chain-type-default'"><span>{{ item.protocol
                        }}</span></van-col>
            </van-row>
        </div>

        <!-- 提现地址输入 -->
        <div class="address-wrap">
            <span class="title">{{ t('mine_withdraw_address') }}:</span>
            <input v-model="withdrawalAddress" :placeholder="t('mine_input_withdraw_address')" />
        </div>

        <van-button block type="primary" :disabled="isBinded" color="linear-gradient(to right, #4cd964, #1989fa)" @click="handleBind" >
            {{ t('common_bind') }}
        </van-button>

    </div>
</template>

<script setup>
import TopBar from '@/components/common/TopBar.vue'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { getCurrencyProtocols, getBindedAddress, bindWalletAddress } from '@/api'
import { closeToast } from 'vant'

const { t } = useI18n()
const router = useRouter()
const currencyProtocols = ref({})
const chainTypes = ref([])
const selectedCurrency = ref('')
const selectedChain = ref('')
const withdrawalAddress = ref('')
const bindedAddress = ref([])
const isBinded = ref(false)

const selectCurrencyType = (type) => {
    withdrawalAddress.value = ''
    selectedCurrency.value = type
    isBinded.value = false
    chainTypes.value = currencyProtocols.value[selectedCurrency.value];
    selectedChain.value = {}
    // if (chainTypes.value.length > 0) {
    //     selectedChain.value = chainTypes.value[0]
    // } else {
    //     selectedChain.value = {}
    // }
    getBindAddress()
}

const selectChainType = (type) => {
    selectedChain.value = type
    isBinded.value = false 
    withdrawalAddress.value = ''
    bindedAddress.value?.forEach(item => {
        if(type.protocol.toLowerCase() === item.protocol.toLowerCase()){
            withdrawalAddress.value = item.wallet_address
            isBinded.value = true
        }
    })
}

const getProtocols = () => {
    showLoadingToast(t('common_loading'))
    getCurrencyProtocols().then(res => {
        closeToast()
        currencyProtocols.value = res.result.protocols
        selectedCurrency.value = Object.keys(currencyProtocols.value)[0]
        selectCurrencyType(selectedCurrency.value)
    }).catch(err => {
        showFailToast(err.message)
    })
}

getProtocols()

const getBindAddress = () => {
    getBindedAddress(selectedCurrency.value.toLowerCase()).then(res => {
        bindedAddress.value = res.result?.wallets
    }).catch(err => {})
}

const handleBind = () => {
    if (!withdrawalAddress.value) {
        showFailToast('Please enter withdrawal address')
        return
    }
    showLoadingToast(t('common_loading'))
    let params = {
        currency: selectedCurrency.value,
        wallet_address: withdrawalAddress.value
    }
    if (selectedChain.value) {
        params.protocol = selectedChain.value.protocol
    }
    bindWalletAddress(params).then(res => {
        showSuccessToast(t('common_success'));
        selectedChain.value = {}
    }).catch(err => {
        showFailToast(err.message)
    })
}

</script>

<style lang="scss" scoped>
.page-content {
    padding: 16px;

    .currency-type {
        display: flex;
        flex-direction: column;
        gap: 10px;

        .label {
            font-size: 18px;
            font-weight: bold;
        }

        .van-col span {
            height: 30px;
            display: flex;
            justify-content: center;
            align-items: center;
            font-size: 15px;
            cursor: pointer;
        }

        .currency-type-default span {
            border: 1px solid #E5E7EB;
        }

        .currency-type-active span {
            color: #fff;
            background: #67e1ab;
            border: 1px solid #67e1ab;
        }
    }

    .chain-type {
        display: flex;
        flex-direction: column;
        margin-top: 15px;
        gap: 10px;

        .label {
            font-size: 18px;
            font-weight: bold;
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
            border: 1px solid #E5E7EB;
        }

        .chain-type-active span {
            color: #67e1ab;
            border: 1px solid #67e1ab;
        }
    }

    .address-wrap {
        margin: 15px 0;
        display: flex;

        .title {
            padding: 15px 0;
        }

        input {
            flex: 1;
            background: transparent;
            margin-left: 20px;
            padding: 15px 0;
            border: 0;
            border-bottom: 1px solid #E5E7EB;
        }
    }

    .van-button {
        margin-top: 50px;
        height: 44px;
        font-size: 16px;
        border-radius: 22px;
    }


}
</style>