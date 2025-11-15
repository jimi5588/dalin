<template>
    <van-tabbar v-model="active" @change="onChange">
        <van-tabbar-item>
            <span>{{ $t('tab_home') }}</span>
            <template #icon="props">
            <img
                :class="{ 'bounce-active': props.active }"
                v-if="props.active"
                src="../../assets/images/nav-1-active.svg"
            />
            <img v-else src="../../assets/images/nav-1.svg" />
            </template>
        </van-tabbar-item>
        <van-tabbar-item>
            <span>{{ $t('tab_quotes') }}</span>
        <template #icon="props">
          <img
            :class="{ 'bounce-active': props.active }"
            v-if="props.active"
            src="../../assets/images/nav-2-active.svg"
          />
          <img v-else src="../../assets/images/nav-2.svg" />
        </template>
        </van-tabbar-item>
        <van-tabbar-item>
            <span>{{ $t('tab_trading') }}</span>

            <template #icon="props">
              <img
                :class="{ 'bounce-active': props.active }"
                v-if="props.active"
                src="../../assets/images/nav-3-active.png"
              />
              <img v-else src="../../assets/images/nav-3.svg" />
            </template>
        </van-tabbar-item>
        <van-tabbar-item>
            <span>{{ $t('tab_mine') }}</span>
        <template #icon="props">
          <img
            :class="{ 'bounce-active': props.active }"
            v-if="props.active"
            src="../../assets/images/nav-5-active.svg"
          />
          <img v-else src="../../assets/images/nav-5.svg" />
        </template>
        </van-tabbar-item>
    </van-tabbar>
        <!-- 防遮挡 spacer -->
    <div class="bottom-spacer"></div>
</template>

<script setup>
import { ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();

const props = defineProps({
    tabIndex: {
        type: Number,
        default: 0
    }
});

watch(() => route.path,
    (newPath, oldPath) => {
        if (newPath === '/pages/market/market') {
            active.value = 1;
        } else if (newPath === '/pages/contract/lever') {
            active.value = 2;
        } else if (newPath === '/pages/mine/mine') {
            active.value = 3;
        }
    }
);

const active = ref(props.tabIndex);
const subPages = ref(['', 'pages/market/market', 'pages/contract/lever', 'pages/mine/mine']);

const onChange = (index) => {
    router.push(`/${subPages.value[index]}`);
}
</script>

<style scoped>
.van-tabbar {
    max-width: 450px;
    left: 50%;
    transform: translateX(-50%);
    box-shadow: 0 -10px 10px -10px rgba(27, 47, 84, .125490);
    backdrop-filter: blur(10px);
    --van-tabbar-height: 60px;
    --van-tabbar-item-active-color: #36d571;
    --van-tabbar-item-icon-margin-bottom: 2px;
}

:deep(.van-tabbar-item__icon img) {
    height: 30px;
}

:deep(.van-tabbar-item__text span) {
    font-size: 14px;
}

/* 弹跳动画：3次弹跳 */
@keyframes bounce3 {
  0%, 100% { transform: translateY(0); }
  10%  { transform: translateY(-10px); }
  20%  { transform: translateY(0); }
  30%  { transform: translateY(-8px); }
  40%  { transform: translateY(0); }
  50%  { transform: translateY(-6px); }
  60%  { transform: translateY(0); }
  100% { transform: translateY(0); }
}

.bounce-active {
  animation: bounce3 0.9s ease;
}

:deep(.van-tabbar-item__text span) {
  font-size: 14px;
}

.bottom-spacer {
  height: 60px;
}
</style>
