<template>
    <div class="page">
        <TopBar title="APP Download"></TopBar>
        <div class="page-content">
            <div class="top">
                <span class="title">Open transactions anytime, anywhere</span>
                <span class="desc">Product ecological transformation and innovation, focusing on the layout of the global market</span>
            </div>
            <div class="item">
                <span class="item-title">Safety</span>
                <span class="item-desc">Digital asset storage multi-signature cold wallet</span>
                <img src="../../assets/images/img_1.png" />
            </div>
            <div class="item">
                <span class="item-title">major</span>
                <span class="item-desc">More than 10 years of financial risk control team, supporting API transactions</span>
                <img src="../../assets/images/img_2.png" />
            </div>
            <div class="item">
                <span class="item-title">Stablize</span>
                <span class="item-desc">Global technical team, distributed parallel technology, high-speed transaction matching</span>
                <img src="../../assets/images/img_3.png" />
            </div>
        </div>

        <div class="bottom-btn" v-if="iosUrl && androidUrl">
            <div class="android" @click="openUrl(androidUrl)">
                <img src="../../assets/images/android.svg">
                <span>Download</span>
            </div>
            <div class="ios" @click="openUrl(iosUrl)">
                <img src="../../assets/images/ios.svg">
                <span>Download</span>
            </div>
        </div>

        <div v-else class="loading-state">
            <span>Loading download links...</span>
        </div>
    </div>
</template>

<script setup>
import TopBar from '@/components/common/TopBar.vue'
import { ref } from 'vue'
import { appdownload } from '@/api'

const iosUrl = ref("")
const androidUrl = ref("")

// Load download URLs
appdownload().then(res => {
    iosUrl.value = res.result.iosurl
    androidUrl.value = res.result.andriodurl
}).catch(err => {
    showFailToast(err.message || 'Failed to load download links')
})

// Open URL in a new tab
const openUrl = (url) => {
    if (url && isValidUrl(url)) {
        window.open(url, '_blank')
    } else {
        showFailToast('Invalid URL')
    }
}

// Simple URL validation function
const isValidUrl = (url) => {
    const regex = /^(http|https):\/\/[^ "]+$/
    return regex.test(url)
}
</script>

<style lang="scss" scoped>
.page {
    overflow: hidden;
    background: #fff;
}

:deep(.van-nav-bar) {
    .van-icon {
        color: #333 !important;
    }
    span {
        color: #333 !important;
    }
}
.page-content {
    padding-bottom: 80px;
    height: calc(100vh - 120px);
    overflow: auto;

    .top {
        background: url(../../assets/images/bg_1.png) no-repeat 50% / 100%;
        overflow: hidden;
        padding: 20px;
        min-height: 150px;
        display: flex;
        flex-direction: column;
        justify-content: center;
        padding-right: 150px;
        color: #fff;

        .title {
            font-size: 18px;
            font-weight: bold;
            margin-bottom: 20px;
        }

        .desc {
            font-size: 13px;
        }
    }

    .item {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 0 20px;
        gap: 20px;

        .item-title {
            font-size: 17px;
            font-weight: 500;
            margin-top: 20px;
            color: #333;
        }

        .item-desc {
            font-size: 12px;
            font-weight: 500;
            color: #333;
        }

        img {
            width: 208px;
            height: 208px;
            max-width: 208px;
        }
    }
}

.bottom-btn {
    position: fixed;
    max-width: 450px;
    width: 100%;
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    background: #fff;

    .android {
        flex: 1;
        margin: 15px;
        height: 40px;
        background: var(--color-theme);
        border-radius: 10px;
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 10px;
        color: #fff;
        cursor: pointer;
    }

    .ios {
        flex: 1;
        margin: 15px;
        margin-left: 0;
        height: 40px;
        border: 1px solid var(--color-theme);
        border-radius: 10px;
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 10px;
        color: #333;
        cursor: pointer;
    }
}
</style>