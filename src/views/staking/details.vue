<template>
    <div class="staking-details">
      <TopBar :title="t('subscribe_title')" />
  
      <!-- 项目信息 -->
      <div class="project-info">
        <van-image width="84" height="84" :src="baseUrl + data?.image_url" />
        <div class="info-text">
          <span class="title">{{ data?.title }}</span>
          <div class="token-info">
            <span class="token-name">{{ data?.currency }}</span>
            <van-tag>{{ t('staking_expect_daily_output') }} {{ data?.interest_rate*100 }}%</van-tag>
          </div>
        </div>
      </div>
  
      <div class="mail-info">
        <van-cell-group>
          <van-cell :title="t('staking_mill_rental')" :value="data?.min_amount" />
          <van-cell :title="t('staking_mill_mrental')" :value="data?.max_amount" />
          <van-cell :title="t('staking_mining_period')" :value="`${data?.lockdays} ${t('time_day')}`" />
          <van-cell :title="t('staking_expect_daily_output')" :value="`${(data?.interest_rate * 100).toFixed(2)}%`" />

  
          <!-- 金额输入 -->
          <van-field
            v-model="amount"
            type="number"
            :label="t('staking_maximum_subscription')"
            :placeholder="`${data?.min_amount} - ${data?.max_amount}`"
            input-align="right"
          />
        </van-cell-group>
  
        <div class="bottom-button">
          <van-button type="primary" block round @click="buy">
            {{ t('staking_the_submit') }}
          </van-button>
        </div>
  
        <div class="product-intro">
          <span class="title">{{ t('staking_product_intro') }}</span>
          <div class="content" v-html="data?.description"></div>
        </div>
      </div>
    </div>
  </template>
  
  <script setup>
  import TopBar from '@/components/common/TopBar.vue';
  import { ref, onBeforeMount } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import { useStore } from 'vuex';
  import { useI18n } from 'vue-i18n';
  import { getFundDetail, buyFund } from '@/api';
  import { showLoadingToast, closeToast, showToast, showFailToast, showSuccessToast } from 'vant';
  
  const { t } = useI18n();
  const store = useStore();
  const route = useRoute();
  const router = useRouter();
  
  const baseUrl = ref(store.state.baseUrl);
  const id = ref('');
  const data = ref(null);
  const amount = ref('');
  
  onBeforeMount(() => {
    if (route.query) {
      id.value = route.query.id;
    }
    //showLoadingToast(t('common_loading'));
    getFundDetail(id.value)
      .then((res) => {
        closeToast();
        data.value = res.result.data;
      })
      .catch((err) => {
        showFailToast(err.message);
      });
  });
  
  const buy = () => {
    const min = Number(data.value?.min_amount);
    const max = Number(data.value?.max_amount);
    const num = Number(amount.value);
  
    if (!amount.value) {
      showToast(t('subscription_input_amout'));
      return;
    }
  
    if (isNaN(num) || num < min) {
      showToast(t('staking_mill_rental') + min);
      return;
    }
  
    if (num > max) {
      showToast(t('staking_mill_mrental') + max);
      return;
    }
  
    //showLoadingToast(t('common_loading'));
    const params = {
      id: id.value,
      amount: amount.value,
    };
  
    buyFund(params)
      .then((res) => {
        showSuccessToast(t('common_success'));
        router.back();
      })
      .catch((err) => {
        showFailToast(err.message);
      });
  };
  </script>
  

<style lang="scss" scoped>
.staking-details {
    min-height: 100vh;
    background: #fff;
}

.project-info {
    padding: 16px;
    background: #fff;
    display: flex;
    gap: 12px;
    align-items: center;

    .info-text {
        height: 84px;
        margin-left: 15px;

        .title {
            font-size: 21px;
        }

        .token-info {
            margin-top: 15px;
            display: flex;
            align-items: center;
            gap: 8px;

            .token-name {
                font-size: 24px;
                font-weight: bold;
            }

            .van-tag {
                height: 24px !important;
                border-radius: 12px !important;
                background: linear-gradient(138deg, #67e1ab, #28c2c8);

                :deep(span) {
                    font-size: 14px;
                }
            }
        }
    }
}

.mail-info {
    background: #F3F4F6;
    border-radius: 6px;
    margin: 16px;
    padding: 16px;

    :deep(.van-cell-group) {
        --van-cell-group-background: transparent;

        .van-cell {
            padding: 10px 0 !important;
            --van-cell-background: transparent;
        }

        .van-field {
            margin-top: 10px;
            border-bottom: 1px #D1D5DB solid;
            input {
                font-size: 19px;
            }
        }

        span {
            font-size: 19px;
        }

        .van-cell__title span {
            color: #9CA3AF;
        }

        .van-cell__value span {
            color: #000;
        }

    }

    .bottom-button {
        margin-top: 20px;
        .van-button {
            border-radius: 30px !important;
        } 
    }

    .product-intro {
        margin: 20px 0;
        .title {
            font-size: 19px;
        }
        .content {
            margin-top: 15px;
            font-size: 14px;
        }
    }

    
}
</style>