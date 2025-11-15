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
          v-model="formData.realname"
          name="realname"
          :label="t('mine_real_name') + '：'"
          :placeholder="t('mine_input_real_name')"
          input-align="right"
          :rules="[{ required: true, message: t('mine_input_real_name') }]"
        />

        <van-field
          v-model="formData.bankname"
          name="bankname"
          :label="t('myr_bank_name') + '：'"
          :placeholder="t('mine_input_bank_name')"
          input-align="right"
          :rules="[{ required: true, message: t('mine_input_bank_name') }]"
        />

        <van-field
          v-model="formData.cardno"
          name="cardno"
          :label="t('cardno') + '：'"
          :placeholder="t('mine_input_cardnumber')"
          input-align="right"
          :rules="[{ required: true, message: t('mine_input_cardnumber') }]"
        />


      </van-cell-group>

      <van-button block type="primary" native-type="submit" :loading="isSubmitting">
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
import { bindWalletBank, getUserDetail } from '@/api';
import { showFailToast, showLoadingToast, showSuccessToast } from 'vant';

const { t } = useI18n();
const router = useRouter();
const store = useStore();

const formData = ref({
  id: '',
  bankname: '',
  bankzhiname: '',
  ifsc: '',
  cardno: '',
  realname: '',
  type: 3 // 强制提交时为 type = 2
});

const isSubmitting = ref(false);
const isBinded = ref(false);

// 获取用户详情，检查资金密码
onMounted(() => {
  getUserDetail().then(res => {
    if (res.result) {
      store.commit('updateUser', res.result);
      if (res.result.moneypassword === 0) {
        showFailToast('まずファンドのパスワードを設定してください');
        setTimeout(() => router.push('/pages/mine/resetLegalPwd'), 1000);
      }
    }
  }).catch(err => {
    console.error(err);
  });
});

// 返回上一页
const onBack = () => router.back();

// 返回主页
const goHome = () => router.push({ name: 'home' });

// 提交失败提示
const onFailed = (errorInfo) => {
  showFailToast(errorInfo.errors?.[0]?.message || 'Validation failed');
};

// 提交表单
const onSubmit = (values) => {
  if (isSubmitting.value) return; // 防止重复提交

  isSubmitting.value = true;
  //showLoadingToast(t('common_loading'));

  // 确保 type 为 2
  values.type = 3;
  if (isBinded.value && formData.value.id) {
    values.id = formData.value.id;
  }

  bindWalletBank(values)
    .then(() => {
      showSuccessToast(t('common_success'));
      router.back();
    })
    .catch(() => {
      showFailToast('ネットワーク異常です。しばらくしてからもう一度お試しください。');
    })
    .finally(() => {
      isSubmitting.value = false;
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