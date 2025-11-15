<template>
    <div class="home-container">
        <TopBar v-if="isShowToolbar()" :showLanguage="true">
            <template #left>
                <span>{{ account }}</span>
            </template>
        </TopBar>
        <div :class="isShowToolbar() ? 'home-content-tab' : 'home-content'">
            <HomeTab v-if="props.tabIndex === 0" />
            <MarketTab v-if="props.tabIndex === 1" />
            <TradeTab v-if="props.tabIndex === 2" />
            <MineTab v-if="props.tabIndex === 3" />
        </div>
        <BottomBar :tabIndex="props.tabIndex"/>
    </div>
</template>

<script setup>
import TopBar from '@/components/common/TopBar.vue';
import BottomBar from '@/components/common/BottomBar.vue';
import HomeTab from './HomeTab.vue';
import MarketTab from './MarketTab.vue';
import TradeTab from './TradeTab.vue';
import MineTab from './MineTab.vue';
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useKlineSocket } from '@/service/KlinkSocket';

// const { t } = useI18n();
// useIMSocket();
useKlineSocket().initData();

const account = localStorage.getItem('username')

const props = defineProps({
    tabIndex: {
        type: Number,
        default: 0
    }
});


const isShowToolbar = () => {
    return props.tabIndex === 0 || props.tabIndex === 1
}


</script>

<style lang="scss" scoped>
.home-container {
    height: 100vh;
    overflow-y: hidden;
}

:deep(.van-nav-bar) {
    --van-nav-bar-background: var(--color-theme);
    --van-nav-bar-title-text-color: #fff;

    .van-nav-bar__left span{
        color: #fff;
    }

    .van-nav-bar__right span{
        color: #fff;
    }
}

.home-content-tab {
    margin-bottom: 60px;
    height: calc(100vh - 106px);
    overflow: auto;
}

.home-content {
    margin-bottom: 60px;
    height: calc(100vh - 60px);
    overflow: auto;
}

</style>
