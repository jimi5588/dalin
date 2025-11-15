<template>
  <TopBar :title="t('mine_payment_method')">
    <template #left>
      <!-- 原返回按钮 -->
      <van-icon name="arrow-left" size="24" @click="onBack" />
      <!-- 返回主页按钮 -->
      <van-icon name="home-o" size="24" style="margin-left: 10px;" @click="goHome" />
    </template>
  </TopBar>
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
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { useStore } from 'vuex';
import { bindWalletBank ,getUserDetail} from '@/api';

const { t } = useI18n();
const router = useRouter();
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
    console.log(res.result.moneypassword);
    if (res.result.moneypassword === 0) {
      showFailToast('まずファンドのパスワードを設定してください');
      setTimeout(() => {
        router.push('/pages/mine/resetLegalPwd');
      }, 1000);
      return;
    }
  }
}).catch(err => {
  console.error(err);
});
});

// 返回上一页
const onBack = () => {
router.back()
}

// 返回主页
const goHome = () => {
router.push({ name: 'home' }) 
}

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
    showFailToast('ネットワーク異常です。しばらくしてからもう一度お試しください。');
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