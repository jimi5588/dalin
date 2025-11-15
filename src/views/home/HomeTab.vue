<template>
  <van-list>
    <div class="home-container">
      <!-- 轮播图 -->
      <van-swipe :autoplay="3000" :show-indicators="false" lazy-render v-if="homeData.banner">
        <van-swipe-item v-for="item in homeData.banner" :key="item.id">
          <img :src="baseUrl + item.image" @click="toBannerPage(item.url)" />
        </van-swipe-item>
      </van-swipe>

      <!-- 公告栏 -->
      <van-notice-bar
        color="#333"
        background="#fff"
        :scrollable="false"
        mode="link"
        @click="toPage('pages/message/notifyrecords?type=2')"
      >
        <template #left-icon>
          <img src="../../assets/images/ljl.png" width="25px" />
        </template>

        <div class="notice-marquee">
          <div
            class="notice-marquee-content"
            v-if="noticeList.length > 0"
            :class="{ 'single-item': noticeList.length === 1 }"
          >
            <span v-for="(item, index) in noticeList" :key="item.id" class="notice-item">
              {{ item.title }}
              <span v-if="index !== noticeList.length - 1"> ｜ </span>
            </span>
          </div>
          <div v-else class="notice-empty">{{ t('no_notice')}}</div>
        </div>


        <template #right-icon>
          <img src="../../assets/images/notify.7457eaf5.svg" width="20px" />
        </template>
      </van-notice-bar>

      <!-- 功能区 -->
      <van-grid :border="false" :column-num="4">
        <van-grid-item :text="t('home_ico')" @click="toPage('pages/subscription/index')">
          <template #icon><img src="@/assets/images/kuang.png" width="50" height="50" /></template>
        </van-grid-item>
        <van-grid-item :text="t('home_service')" @click="toPage('pages/user/kefu')">
          <template #icon><img src="@/assets/images/kefu.png" width="50" height="50" /></template>
        </van-grid-item>
        <van-grid-item :text="t('home_verify')" @click="toPage('pages/user/auth')">
          <template #icon><img src="@/assets/images/kyc.png" width="50" height="50" /></template>
        </van-grid-item>
        <van-grid-item :text="t('home_cloud_dig')" @click="toPage('pages/staking/index')">
          <template #icon><img src="@/assets/images/lc.png" width="50" height="50" /></template>
        </van-grid-item>
      </van-grid>

      <!-- 行情区 -->
      <div class="currency-hor-wrap" v-if="currencyMap">
        <HScroll>
          <div class="currency-hor-item" v-for="(item, key) in currencyList" :key="key">
            <span class="symbol">{{ item.name }}</span>
            <span v-if="item.status === -1" class="price">{{ t('currency_closed') }}</span>
            <span v-else class="close" :class="['change', item.change >= 0 ? 'up' : 'down']">
              {{ item.price }}
            </span>
            <span v-if="item.status === -1" class="change">--</span>
            <span v-else class="change" :class="['change', item.change >= 0 ? 'up' : 'down']">
              {{ item.change > 0 ? '+' : '-' }}{{ Math.abs(item.change).toFixed(2) }}%
            </span>
          </div>
        </HScroll>
      </div>

      <!-- 快捷充值 -->
      <div class="quick-buy" @click="toPage('pages/home/recharge')">
        <img src="../../assets/images/consumeOne.0b8000f1.svg" />
        <div class="text">
          <span class="title">{{ $t('home_rapid_topup') }}</span>
          <span class="desc">{{ $t('withdraw_error') }}</span>
        </div>
      </div>

      <div class="currency-wrapper">
        <Currency />
      </div>

      <!-- 弹窗部分模板 -->
      <van-popup v-model:show="showDialog" position="center" class="popup-mess" v-if="dialogMess">
        <div class="popup-inner">
          <!-- 标题 + 右上角关闭 -->
          <div class="popup-header">
            <h2 class="popup-title">{{ dialogMess?.title || '' }}</h2>
            <span class="popup-close" @click="showDialog = false">✕</span>
          </div>

          <!-- 内容 -->
          <div class="popup-content" v-html="dialogMess?.content || ''"></div>

          <!-- 底部按钮 -->
          <div class="popup-btns">
            <van-button
              type="primary"
              plain
              size="small"
              @click="prevMessage"
              :disabled="currentIndex === 0"
              style="color: #000;"
            >
              {{ $t('prevmessage') }}
            </van-button>

            <van-button
              type="primary"
              plain
              size="small"
              @click="nextMessage"
              :disabled="currentIndex === messages.length - 1"
              style="color: #000;"
            >
              {{ $t('nextmessage') }}
            </van-button>
          </div>
        </div>
      </van-popup>


    </div>
  </van-list>
</template>

<script setup>
import { ref, computed } from "vue";
import { useStore } from "vuex";
import { useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { getHomeData, getNoticeList, getPopNotice,getUserMessage } from "@/api";
import HScroll from "@/components/common/HScroll.vue";

const { t } = useI18n();
const store = useStore();
const router = useRouter();

const baseUrl = ref(store.state.baseUrl);
const homeData = ref({});
const noticeList = ref([]);
const currencyMap = computed(() => store.state.currencyMap);
console.log("currencyMap", currencyMap);

const showDialog = ref(false);
const dialogMess = ref({});

const currencyList = computed(() => {
  const list = JSON.parse(JSON.stringify(store.state.currencyMap || {}));
  const merged = Object.values(list).flat();
  return merged
    .map((item) => ({
      ...item,
      sort: Number(item.sort) || 0,
    }))
    .sort((a, b) => b.sort - a.sort);
});

const messages = ref([])

let currentIndex = 0


const prevMessage = () => {
  if (currentIndex > 0 && messages.value[currentIndex - 1]) {
    currentIndex--;
    dialogMess.value = messages.value[currentIndex] || {};
  }
}

const nextMessage = () => {
  if (currentIndex < messages.value.length - 1 && messages.value[currentIndex + 1]) {
    currentIndex++;
    dialogMess.value = messages.value[currentIndex] || {};
  }
}

getHomeData()
  .then((res) => {
    homeData.value = res.result;
    store.commit("updateHomeData", res.result);
  }).catch(() => {});

getNoticeList()
  .then((res) => {
    noticeList.value = res.data;
  }).catch(() => {});

// 获取消息
getPopNotice()
  .then(res => {
    if (res.data) {
      messages.value.push(res.data);
      showFirstDialog();
    }
  })
  .catch(() => {});

getUserMessage()
  .then(res => {
    if (res.data && res.data.length > 0) {
      res.data.forEach(item => {
        messages.value.push({
          title: item.title || '',
          content: item.content || ''
        });
      });
      showFirstDialog();
    }
  })
  .catch(() => {});

// 弹窗逻辑优化 — 每天只弹一次
const showFirstDialog = () => {
  // 获取今天的日期字符串，例如 2025-10-27
  const today = new Date().toISOString().slice(0, 10);
  const lastShownDate = localStorage.getItem("popup_last_shown");

  // 如果今天已经弹过，就不再显示
  if (lastShownDate === today) return;

  if (!showDialog.value && messages.value.length > 0 && messages.value[0]) {
    currentIndex = 0;
    dialogMess.value = messages.value[currentIndex] || {};
    showDialog.value = true;

    // 记录今天已弹出
    localStorage.setItem("popup_last_shown", today);
  }
};

const toBannerPage = (url) => {
  if (!url || url === "#") return;
  const currentDomain = `${window.location.origin}`;
  if (url.startsWith(currentDomain)) {
    const internalPath = url.replace(currentDomain, "").replace("/#", "");
    router.push(internalPath);
  } else {
    window.location.href = url;
  }
};

const toPage = (path) => router.push(`/${path}`);
</script>


<style lang="scss" scoped>
.van-swipe img {
    width: 100%;
}

:deep(.van-grid) {
    --van-grid-item-text-font-size: 13px;
    --van-grid-item-content-padding: 10px 5px 0;

    .van-grid-item__content--center {
        justify-content: start;
    }
}

.currency-hor-wrap {
    background: #fff;
    padding: 20px;

    .currency-hor-item {
        background: #fff;
        padding: 0 30px;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;

        .symbol {
            color: #1A222B;
            font-size: 15px;
            font-weight: bold;
            white-space: nowrap;
        }

        .close {
            color: var(--color-theme);
            font-size: 24px;
            font-weight: bold;
            margin: 5px 0;
        }

        .change {
            color: rgba(233, 84, 99);
            font-size: 16px;
        }

        .up {
            color: #00b897;
        }

        .down {
            color: #f44336;
        }
    }
}

.home-recharge {
    height: 60px;
    margin: 15px;
    padding: 0 15px;
    background: linear-gradient(138deg, #67e1ab, #28c2c8);
    border-radius: 10px;

    display: flex;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;

    span {
        background: linear-gradient(157deg, #f6eb6f, #ffd248);
        background-clip: text;
        -webkit-background-clip: text;
        color: transparent;
        font-size: 18px;
        font-weight: bold;
    }

    img {
        width: 150px;
    }
}

.currency-wrapper {
    background: white;
    margin: 0 10px;
    padding: 10px;
    border-top-left-radius: 10px;
    border-top-right-radius: 10px;

    .currency-header {
        display: flex;
        justify-content: space-between;
        padding-left: 10px;
        padding-top: 10px;
        align-items: center;

        span {
            font-size: 18px;
            font-weight: bold;
            padding-bottom: 3px;
            border-bottom: 5px solid var(--color-theme);
        }
    }
}
   .quick-buy {
        height: 80px;
        background-image: url('../../assets/images/bg_home_buy.png');
        background-size: 100% 100%;

        color: var(--text-color);
        margin: 10px 15px;
        border-radius: 5px;
        display: flex;
        align-items: center;

        img {
            margin-left: 10px;
        }

        .text {
            display: flex;
            flex-direction: column;
            margin: 10px 50px 10px 20px;

            .title {
                font-size: 16px;
                font-weight: bold;
                color: #333;
            }

            .desc {
                font-size: 11px;
                color: #999;
            }

            .unit {
                font-size: 11px;
                color: #999;
            }
        }

        img {
            width: 70px;
            height: 70px;
        }
    }

.notice-marquee {
  overflow: hidden;
  white-space: nowrap;
  flex: 1;
}

.notice-marquee-content {
  display: inline-block;
  animation: marquee 15s linear infinite;

  &.single-item {
    animation: none;      /* 单条公告不滚动 */
    display: inline-block; /* 保持原有布局 */
  }
}

.notice-item {
  display: inline-block;
  font-size: 14px;
  color: #333;
  margin-right: 30px;
}

.notice-empty {
  font-size: 14px;
  color: #999;
}

@keyframes marquee {
  from {
    transform: translateX(100%);
  }
  to {
    transform: translateX(-100%);
  }
}

.popup-mess {
  width: 80%;
  max-width: 400px;
  border-radius: 12px;
  overflow: hidden;
}

.popup-inner {
  padding: 20px;
  position: relative;
}

.popup-header {
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
}

.popup-title {
  font-size: 18px;
  font-weight: bold;
}

.popup-close {
  position: absolute;
  right: 0;
  top: 0;
  font-size: 20px;
  cursor: pointer;
  color: #999;
  transition: color 0.2s;
}

.popup-close:hover {
  color: #333;
}

.popup-content {
  margin-top: 10px;
  font-size: 14px;
  color: #333;
  text-align: left;
  max-height: 300px;
  overflow-y: auto;
}

.popup-btns {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  margin-top: 16px;
}
</style>