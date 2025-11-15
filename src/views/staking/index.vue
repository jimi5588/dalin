<template>
    <div class="mill-mall">
        <TopBar :title="$t('staking_mill_mall')">
            <template #right>
                <img src="../../assets/images/record1.png" width="20px" @click="onClickRecord" />
            </template>
        </TopBar>

        <!-- 矿机列表 -->
        <List @load-data="loadData" v-slot:default="slotProps" class="mill-list">
            <div v-for="mill in slotProps.list" :key="mill.id" class="mill-card">
                <div class="mill-title">{{ mill.title }}</div>

                <div class="mill-info">
                    <div class="mill-icon">
                        <img :src="baseUrl + mill.image_url">
                    </div>

                    <div class="mill-details">
                        <div class="currency">{{ mill.currency }}</div>
                        <div class="mill-details-right">
                            <div class="expected">{{ $t('staking_expect_daily_output' )}} {{ mill.interest_rate*100 }}%</div>
                            <div class="rent">{{ $t('staking_mill_rental' )}} {{ mill.min_amount }}</div>
                        </div>
                    </div>
                </div>

                <van-button block round type="primary" class="subscribe-btn" @click="handleSubscribe(mill)">
                    {{ $t('staking_the_submit') }}
                </van-button>

                <div class="mill-params">
                    <div class="param-item">
                        <div class="value">{{ mill.lockdays }}{{ $t('time_day' )}}</div>
                        <div class="label">{{ $t('staking_mining_period') }}</div>
                    </div>
                    <div class="param-item">
                        <div class="value">{{ mill.max_amount }}</div>
                        <div class="label">{{ $t('staking_maximum_subscription') }}</div>
                    </div>
                </div>
            </div>
        </List>
    </div>
</template>

<script setup>
import TopBar from '@/components/common/TopBar.vue'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { getFundList } from '@/api'

const store = useStore()
const router = useRouter()

const baseUrl = ref(store.state.baseUrl)


const loadData = (params, successCallback, errCallback) => {
    getFundList(params).then(res => {
        successCallback(res.result.data)
    }).catch(err => {
        errCallback(err)
    })
}

const onClickRecord = () => {
    router.push('/pages/staking/orders')
}

const handleSubscribe = (mill) => {
    router.push({
        path: '/pages/staking/details',
        query: { id: mill.id }
    })
}
</script>

<style lang="scss" scoped>
.mill-mall {
    background: #f5f5f5;
    min-height: 100vh;

    .mill-list {
        padding: 15px;

        .mill-card {
            background: #fff;
            border-radius: 8px;
            padding: 16px;
            margin-bottom: 16px;

            .mill-title {
                font-size: 20px;
                font-weight: bold;
                padding-bottom: 12px;
                text-align: center;
                border-bottom: 1px solid #ccc;
            }

            .mill-info {
                display: flex;
                gap: 16px;
                margin: 12px 0 16px;

                .mill-icon {
                    width: 77px;
                    height: 77px;
                    border-radius: 8px;
                    display: flex;
                    
                    align-items: center;
                    justify-content: center;

                    img {
                        width: 100%;
                        height: 100%;
                        object-fit: cover;
                    }

                    .currency-name {
                        font-size: 18px;
                        font-weight: 500;
                    }
                }

                .mill-details {
                    flex: 1;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;

                    .currency {
                        font-size: 23px;
                        font-weight: bold;
                    }

                    .expected,
                    .rent {
                        color: #000;
                        text-align: center;
                    }
                }
            }

            .subscribe-btn {
                margin: 16px 0;
                height: 44px !important;
                font-size: 16px;
                background: linear-gradient(to right, #4cd964, #1989fa);
                border: none;
                border-radius: 22px !important;
            }

            .mill-params {
                display: flex;
                justify-content: space-around;
                text-align: center;
                margin-top: 16px;

                .param-item {
                    .value {
                        font-size: 16px;
                        font-weight: 500;
                        margin-bottom: 4px;
                    }

                    .label {
                        color: #999;
                        font-size: 14px;
                    }
                }
            }
        }
    }
}
</style>