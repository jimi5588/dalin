<template>
  <TopBar :title="t('user_sign_up')">
    <template #right><span></span></template>
  </TopBar>
  <div class="register-page">

    <van-form :validate-first="true" :show-error-message="false" @submit="onSubmit" @failed="onFailed">
      <van-field v-model="formData.area" name="area" type="text" style="display: none;" />

      <van-field
        v-model="formData.username"
        name="username"
        clearable
        :placeholder="$t('user_full_name')"
        :rules="[
          { required: true, message: $t('toast_input_full_name') },
          {
            validator: usernameValidator,
            message: $t('toast_invalid_username'),   
            trigger: 'onBlur'
          }
        ]"
      />

      <van-field v-model="formData.password" type="password" name="password" :placeholder="$t('user_password')"
        :rules="[{ required: true, message: $t('toast_input_password') }]"/>

      <van-field v-model="formData.invite_code" clearable name="invite_code" :placeholder="$t('user_ref_code')" />
      
      <div class="reg-agree">
        <van-checkbox v-model="checked" shape="square" checked-color="var(--color-theme)">{{ $t('user_i_agree') }}</van-checkbox>
        <span @click="toUserAgreement">{{ $t('user_agreement') }}</span>
      </div>

      <div class="submit-btn">
        <van-button block type="primary" native-type="submit">
          {{ $t('common_continue') }}
        </van-button>
      </div>
    </van-form>

  </div>
</template>

<script setup>
import { onBeforeMount, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute, useRouter } from 'vue-router';
import { useStore } from 'vuex';
import { userRegister,sendemail,getUserDetail } from '@/api';

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const store = useStore();
const user = ref(store.state.user)

const emailBtnDisabled = ref(false); // 控制按钮是否禁用
const emailBtnText = ref(t('send_email_code')); // 按钮的文本


const checked = ref(false)

const formData = ref({
  username: '',
  phonenumber: '',
  password: '',
  moneyPassword: '',
  invite_code: '',
  email: '', // 邮箱
  code: '' ,// 验证码
  area: 1,
});

const usernameValidator = (val) => {
  // 允许的字符：英文字母、数字、下划线
  const validRegex = /^[a-zA-Z0-9_]+$/;

  // 匹配中日文字符（汉字 + 日文假名）
  const cnJaRegex = /[\u4E00-\u9FFF\u3040-\u30FF]/;

  if (!val) return false;

  // 禁止中日文字符
  if (cnJaRegex.test(val)) {
    return false;
  }

  // 禁止特殊符号（只允许字母、数字、下划线）
  if (!validRegex.test(val)) {
    return false;
  }

  return true;
};
// 发送邮件验证码
const sendEmailCode = () => {
  if (!formData.value.email) {
    showFailToast(t('toast_input_email')); // 检查邮箱是否为空
    return;
  }

  emailBtnDisabled.value = true; // 禁用按钮
  let countdown = 60;
  emailBtnText.value = `${countdown}s`; // 初始化倒计时文本

  const timer = setInterval(() => {
    countdown -= 1;
    if (countdown <= 0) {
      clearInterval(timer);
      emailBtnDisabled.value = false; // 倒计时结束，启用按钮
      emailBtnText.value = t('send_email_code'); // 恢复默认文本
    } else {
      emailBtnText.value = `${countdown}s`; // 更新倒计时文本
    }
  }, 1000);

  sendemail({ email: formData.value.email })
    .then(() => {
      showSuccessToast(t('email_sent_success'));
    })
    .catch((err) => {
      emailBtnDisabled.value = false; // 发送失败，启用按钮
      clearInterval(timer); // 停止倒计时
      emailBtnText.value = t('send_email_code'); // 恢复默认文本
      showFailToast(err.message || t('common_error'));
    });
};

// ....
onBeforeMount(() => {
  if (route.query?.refCode) {
    formData.value.inviteCode = route.query.refCode
  }
})

const goToLogin = () => {
  router.push('/pages/mine/login');
}

const toUserAgreement = () => {
  router.push('/pages/user/agreement')
}

const onFailed = (errorInfo) => {
  showFailToast(errorInfo.errors[0].message);
}

// const sendCode = () => {
//   getSmsCode(formData.value.phone).then(res => {
//     formData.value.refCode = res.data
//   }).catch(err => {
//     showFailToast(err.message);
//   })
// }

const onSubmit = (values) => {
  showLoadingToast(t('common_loading'))
  userRegister(values).then(res => {
    showSuccessToast(t('common_success'));
    localStorage.setItem("token", res.token)
    localStorage.setItem("username", values["username"])  
    getUserInfo()
    router.push('/');
  }).catch(err => {
    showFailToast(err.message);
  })
}
const getUserInfo = () => {
  getUserDetail().then(res => {
    if (res.result) {
      localStorage.setItem("username", res.result.username)
      store.commit('updateUser', res.result)
    }
  }).catch(err => { })
}

</script>

<style scoped>

.van-nav-bar {
  --van-nav-bar-background: #fff;
  --van-nav-bar-title-text-color: #000;
  --van-nav-bar-icon-color: #000 !important;
}

.register-page {
  padding: 20px;
}

.van-form {
  .van-cell {
    --van-cell-background: transparent;
    --van-cell-border-color: #ccc;
    --van-cell-line-height: 50px;
    --van-field-placeholder-text-color: grey;
  }

  .reg-agree {
    margin: 20px;
    display: flex;
    flex-direction: row;

    span {
      color: var(--color-theme);
      cursor: pointer;
    }
  }

  .submit-btn {
    margin-top: 50px;

    .van-button {
      margin-top: 20px;
    }
  }
}

</style>