<template>
    <TopBar :title="t('mine_payment_method')"></TopBar>
    <div class="page-content">
      <van-form :validate-first="true" :show-error-message="false" @submit="onSubmit" @failed="onFailed">
        <van-cell-group :border="false">
  
          <van-field
            v-model="formData.bankname"
            name="bankname"
            :label="t('mine_account_bank') + '：'"
            :placeholder="t('mine_input_bank_name')"
            input-align="right"
            :rules="[{ required: true, message: t('mine_input_bank_name') }]"
          />
  
          <van-field
            v-if="true"
            v-model="formData.bankzhiname"
            name="bankzhiname"
            :label="t('mine_bankzhiname') + '：'"
            :placeholder="t('mine_input_bank_branch')"
            input-align="right"
            :rules="[{ required: true, message: t('mine_input_bank_branch') }]"
          />
  
          <van-field
            v-if="true"
            v-model="formData.ifsc"
            name="ifsc"
            :label="t('mine_bank_ifsc') + '：'"
            :placeholder="t('mine_input_ifsc')"
            input-align="right"
            :rules="[{ required: true, message: t('mine_input_ifsc') }]"
          />
  
          <van-field
            v-model="formData.cardno"
            name="cardno"
            :label="t('cardno') + '：'"
            :placeholder="t('mine_input_cardno')"
            input-align="right"
            :rules="[{ required: true, message: t('mine_input_cardno') }]"
          />
  
          <van-field
            v-model="formData.realname"
            name="realname"
            :label="t('mine_real_name') + '：'"
            :placeholder="t('mine_input_real_name')"
            input-align="right"

            :rules="[{ required: true, message: t('mine_input_real_name') }]"
          />

          <van-field
            v-model="formData.moneypassword"
            name="moneypassword"
            :label="t('user_money_password') + '：'"
            :placeholder="t('user_money_password')"
            input-align="right"
            :rules="[{ required: true, message: t('user_money_password') }]"
          />
        </van-cell-group>
  
        <van-button block type="primary" native-type="submit">
          {{ t('common_confirm') }}
        </van-button>
      </van-form>
    </div>
  </template>
  
  <script setup>
  import TopBar from '@/components/common/TopBar.vue';
  import { ref, onMounted } from 'vue';
  import { useRoute, useRouter } from 'vue-router'
  import { useI18n } from 'vue-i18n';
  import { useStore } from 'vuex';
  import { getWithdrawTypeDetail, bindWalletBank,getUserDetail,getbankbyid } from '@/api';
  
  const { t } = useI18n();
  const router = useRouter();
  const route = useRoute() // ✅ 添加这行
  const store = useStore();
  const user = ref(store.state.user)
  const userData = ref(store.state.user);

  const isBinded = ref(false);
  const formData = ref({
    id: '',
    bankname: '',
    bankzhiname: '',
    ifsc: '',
    cardno: '',
    realname: '',
    moneypassword: ''
  });

  onMounted(() => {
  getUserDetail().then(res => {
    if (res.result) {
      store.commit('updateUser', res.result);
      user.value = res.result;

      if (res.result.moneypassword === 0) {
        showFailToast('まずファンドのパスワードを設定してください');
        setTimeout(() => {
          router.push('/pages/mine/resetLegalPwd');
        }, 1000);
        return;
      }

      // ✅ 使用 route.query.id 获取 URL 参数
      const id = route.query.id;
      if (id) {
        getbankbyid(id)
          .then(res2 => {
            if (res2.result) {
              isBinded.value = true;
              formData.value = res2.result;
            }
          })
          .catch(() => {});
      }
    }
  }).catch(err => {
    console.error(err);
  });
});

const onFailed = (errorInfo) => {
  showFailToast(errorInfo.errors?.[0]?.message || 'Validation failed');
};

const onSubmit = (values) => {
  //showLoadingToast(t('common_loading'));
  if (isBinded.value && formData.value.id) {
    values.id = formData.value.id;
  }
  bindWalletBank(values)
    .then(() => {
      showSuccessToast(t('common_success'));
      router.back();
    })
    .catch(err => {
      showFailToast(err.message);
    });
};
</script>
  
<style lang="scss" scoped>
.page-content {
    background: #fff;
    padding: 16px;

    :deep(.van-cell) {
        --van-cell-line-height: 40px;
        --van-cell-border-color: #E5E7EB;

        .van-field__label {
            white-space: nowrap !important
        }
        .van-field__value input {
            white-space: pre-wrap; /* 允许换行 */
            overflow: hidden; /* 隐藏溢出内容 */
        }
    }

    .van-button {
        margin-top: 20px;
        border-radius: 30px !important;
    }
}
</style>