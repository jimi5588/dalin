<template>
  <div class="login-page">
    
    <!-- 顶部视频区域 -->
    <div class="top-video-section">
      <video autoplay muted loop playsinline class="top-video">
        <source src="https://tttababimages.s3.ap-east-1.amazonaws.com/298817_tiny.mp4" type="video/mp4" />
        您的浏览器不支持视频播放。
      </video>

      <!-- 顶部语言选择 -->
      <van-nav-bar class="nav-bar-transparent">
        <template #right>
          <div class="language-btn" @click="showLanguagePopup = true">
            {{ languageText }}
            <van-icon name="arrow" size="16" />
          </div>
        </template>
      </van-nav-bar>

      <!-- 可以在视频上加 logo 或标题 -->
      <div class="logo-container">
        <img src="@/assets/images/Wlogo.png" class="logo" alt="logo" />
      </div>
    </div>

    <!-- 下方登录表单部分 -->
    <van-form
      :validate-first="true"
      :show-error-message="false"
      @submit="onSubmit"
      @failed="onFailed"
      class="login-form"
    >
      <div class="logo-title" style="text-align: center; color: #000;">
        <H1 style="font-size: 30px;">Consensys</H1>
      </div>
      <van-field
        v-model="formData.username"
        name="username"
        :placeholder="$t('user_email')"
        clearable
        :rules="[{ required: true, message: $t('toast_input_email') }]"
      >
        <template #left-icon>
          <img src="../../assets/images/icon_email.png" />
        </template>
      </van-field>

      <van-field
        v-model="formData.password"
        :type="passwordType"
        name="password"
        :placeholder="$t('user_password')"
        @click-right-icon="toggleEyeVisible"
        :rules="[{ required: true, message: $t('toast_input_password') }]"
      >
        <template #left-icon>
          <img src="../../assets/images/icon_password.png" />
        </template>
        <template #right-icon v-if="formData.password?.length > 0">
          <van-icon :name="passwordVisible ? 'eye-o' : 'closed-eye'" />
        </template>
      </van-field>

      <div class="forget-password">
        <van-checkbox v-model="savePassword" shape="square" checked-color="var(--color-theme)">
          {{ $t('user_remember_password') }}
        </van-checkbox>
      </div>

      <div class="submit-btn">
        <van-button block type="primary" native-type="submit">
          {{ $t('user_sign_in') }}
        </van-button>
      </div>

      <div class="signup-link">
        <p>
          {{ $t('login_no_account') }}
          <span class="sign-up" @click="goToRegister">{{ $t('user_sign_up') }}</span>
        </p>
      </div>
    </van-form>
  </div>

      <!-- 语言选择弹窗 -->
    <van-popup v-model:show="showLanguagePopup" position="right" :style="{ width: '240px', height: '100%' }">
      <van-cell-group>
        <van-cell
          v-for="(item, index) in languages"
          :key="index"
          :title="item.name"
          @click="selectLanguage(item)"
        />
      </van-cell-group>
    </van-popup>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useStore } from 'vuex';
import { useI18n } from 'vue-i18n';
import { userLogin, getUserDetail, demoLogin, getHomeData } from '@/api';
import { showLoadingToast, closeToast, showFailToast } from 'vant';

const { t, locale } = useI18n();
const store = useStore();
const router = useRouter();

// 多语言选择弹窗
const showLanguagePopup = ref(false);
const languageText = computed(() => getLanguageText());

// 登录表单数据
const formData = ref({
  username: '',
  password: '',
});

// 是否记住密码
const savePassword = ref(false);

// 页面加载时读取保存信息
onMounted(() => {
  const savedUsername = localStorage.getItem('username') || '';
  const savedPassword = localStorage.getItem('password') || '';
  const savedSavePassword = localStorage.getItem('savePassword') === 'true';

  formData.value.username = savedUsername;
  formData.value.password = savedPassword;
  savePassword.value = savedSavePassword;
});

const baseUrl = ref(store.state.baseUrl);
const homeData = ref({
  logo: '',
});
const passwordType = ref('password');
const passwordVisible = ref(false);

// 切换密码可见性
const toggleEyeVisible = () => {
  passwordVisible.value = !passwordVisible.value;
  passwordType.value = passwordVisible.value ? 'text' : 'password';
};

// 支持语言
const languages = ref([
  { name: '日本語', value: 'ja' },
  { name: 'English', value: 'en' },
  { name: '한국인', value: 'ko' },
  { name: 'Indonesia', value: 'id' },
  { name: 'แบบไทย', value: 'ta' },
  { name: 'Melayu', value: 'ma' },
  { name: 'Français', value: 'fr' },
  { name: '繁體中文', value: 'zh_h' },
  { name: '简体中文', value: 'zh' },
]);

// 切换语言
const selectLanguage = (item) => {
  showLanguagePopup.value = false;
  localStorage.setItem('language', item.value);
  locale.value = item.value;
};

// 当前语言文本
const getLanguageText = () => {
  return languages.value.find(item => item.value == locale.value)?.name || 'Français';
};

// 注册、忘记密码跳转
const goToRegister = () => {
  router.push('/pages/mine/register');
};
const onForgetPassword = () => {
  router.push('/pages/user/findpassword');
};

// 表单验证失败
const onFailed = (errorInfo) => {
  showFailToast(errorInfo.errors[0].message);
};

// 获取首页数据
getHomeData()
  .then(res => {
    homeData.value = res.result;
    baseUrl.value = store.state.baseUrl || '';
  })
  .catch(() => {});

// 登录提交
const onSubmit = (values) => {
  values.type = 'username';
  showLoadingToast(t('common_loading'));

  userLogin(values)
    .then(res => {
      closeToast();

      localStorage.setItem("token", res.result.token);
      localStorage.setItem("username", values.username);

      // ✅ 根据勾选状态决定是否保存密码
      if (savePassword.value) {
        localStorage.setItem("password", values.password);
      } else {
        localStorage.removeItem("password");
      }

      // ✅ 保存勾选状态
      localStorage.setItem("savePassword", savePassword.value);

      router.push('/pages/mine/mine');
      getUserInfo();
    })
    .catch(err => {
      closeToast();
      showFailToast(err.message);
    });
};

// 获取用户信息
const getUserInfo = () => {
  getUserDetail()
    .then(res => {
      if (res.result) {
        localStorage.setItem("username", res.result.username);
        store.commit('updateUser', res.result);
      }
    })
    .catch(() => {});
};

// 模拟账户登录
const onDemoAccount = () => {
  demoLogin()
    .then(response => {
      if (response.status === 200) {
        const token = response.token;
        localStorage.setItem('token', token);
        router.push('/');
        getUserInfo();
      } else {
        showFailToast(response.msg || t('common_error'));
      }
    })
    .catch(error => {
      showFailToast(error.message || t('common_error'));
    });
};
</script>


<style lang="scss" scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: rgba(255, 255, 255, 0.85);
  overflow: hidden;
}

/* 顶部视频部分 */
.top-video-section {
  position: relative;
  width: 100%;
  height: 300px;
  overflow: hidden;

  .top-video {
    position: absolute;
    width: 100%;
    height: 100%;
    object-fit: cover;
    filter: brightness(0.65);
    top: 0;
    left: 0;
  }

  /* 渐变遮罩衔接底部表单 */
  &::after {
    content: "";
    position: absolute;
    bottom: 0;
    width: 100%;
    height: 120px;
    background: linear-gradient(to bottom, rgba(0,0,0,0) 0%, #f5f7fb 100%);
    z-index: 1;
  }

  .nav-bar-transparent {
    background: transparent;
    color: #fff;
    z-index: 3;
  }

  .language-btn {
    color: #fff;
    display: flex;
    align-items: center;
    font-weight: 500;
    text-shadow: 0 1px 3px rgba(0,0,0,0.4);
  }

  .logo-container {
    position: absolute;
    top: 70px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 2;

    .logo {
      width: 80px;
      filter: drop-shadow(0 2px 5px rgba(0,0,0,0.4));
    }
  }
}

/* 表单部分 */
.login-form {
  position: relative;
  z-index: 2;
  width: 90%;
  max-width: 420px;
  margin: -60px auto 0 auto;
  padding: 30px 25px 40px;
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(10px);
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.5);

  .logo-title {
    text-align: center;
    margin-bottom: 20px;
    h1 {
      font-size: 26px;
      font-weight: 700;
      color: #222;
      letter-spacing: 1px;
    }
  }

  /* 输入框轻量风格 */
  .van-cell {
    background: rgba(255,255,255,0.6) !important;
    border-radius: 10px;
    margin-bottom: 15px;
    padding: 8px 12px;
    transition: all 0.3s ease;
    border: 1px solid rgba(200,200,200,0.4);

    &:focus-within {
      border-color: var(--color-theme);
      background: rgba(255,255,255,0.85);
    }

    :deep(.van-field__control) {
      color: #222;
      font-size: 15px;
    }

    :deep(.van-field__left-icon img) {
      width: 22px;
      height: 22px;
      opacity: 0.8;
    }
  }

  .forget-password {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    margin-top: 5px;
    font-size: 14px;
    color: #555;
  }

  /* 登录按钮 */
  .submit-btn {
    margin-top: 25px;

    .van-button {
      height: 48px;
      border-radius: 10px;
      font-size: 16px;
      font-weight: 600;
      color: #fff;
      border: none;
      background: linear-gradient(135deg, #0059ff 0%, #00c3ff 100%);
      transition: all 0.25s ease;

      &:active {
        transform: scale(0.98);
        box-shadow: 0 4px 10px rgba(0,98,255,0.25);
      }
    }
  }

  .signup-link {
    text-align: center;
    margin-top: 25px;
    font-size: 14px;
    color: #666;

    .sign-up {
      color: var(--color-theme);
      font-weight: 600;
      cursor: pointer;

      &:hover {
        opacity: 0.8;
      }
    }
  }
}

/* 弹窗 */
.van-popup {
    :deep(.van-cell__title) {
        display: flex;
        justify-content: center;
        align-items: center;
        cursor: pointer;
    }
}

.van-popup--right {
    right: calc((100% - 450px) / 2) !important;
}
/* 移动端适配 */
@media (max-width: 480px) {
  .login-form {
    width: 92%;
    padding: 25px 18px 35px;
    margin-top: -50px;
  }
  .logo-container .logo {
    width: 90px;
  }
}
</style>
