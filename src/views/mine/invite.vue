<template>
    <TopBar :title="t('mine_promotion_code')"></TopBar>
    <div class="promotion-page">
        <!-- 二维码区域 -->
        <div class="qr-section">
            <div class="qrcode" ref="qrcode"></div>
        </div>

        <!-- 推广链接 -->
        <div class="promotion-link">
            <span>{{ qrCodeUrl }}</span>
            <van-button type="success" size="small" @click="copyLink">{{ t('common_copy') }}</van-button>
        </div>

        <!-- 推广码展示 -->
        <div class="promotion-code-box">
            <div class="code-container">
                <van-button type="default">{{ t('mine_promotion_code') }}: {{ inviteCode }}</van-button>
            </div>
        </div>

        <!-- 提示文本 -->
        <div class="tip-text">
            {{ t('mine_promotion_code_tip') }}
        </div>
    </div>
</template>

<script setup>
import TopBar from '@/components/common/TopBar.vue'
import QRCode from 'qrcode';
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex';

const { t } = useI18n()
const store = useStore()
const router = useRouter()
const qrcode = ref(null)
const inviteCode = ref(store.state.user.invite_code)
const qrCodeUrl = ref('')

onMounted(() => {
    qrCodeUrl.value = window.location.origin + "/#/pages/mine/register?refCode=" + inviteCode.value
    generateCode()
})

const generateCode = () => {
    QRCode.toCanvas(qrCodeUrl.value, {
        width: 200,
        margin: 2,
        errorCorrectionLevel: 'H'
    }, (error, canvas) => {
        if (error) {
            console.error(error);
            return
        }
        qrcode.value.appendChild(canvas);
    });
}

const copyLink = async () => {
    let url = qrCodeUrl.value;
    if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
        showSuccessToast(t('common_copy_success'));
    } else {
        // 回退方案：创建一个临时的文本输入元素来复制文本
        const textArea = document.createElement('textarea');
        textArea.value = url;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        showSuccessToast(t('common_copy_success'));
    }

}
</script>

<style lang="scss" scoped>
.promotion-page {
    background: #fff;
    min-height: calc(100vh - 50px);
    display: flex;
    flex-direction: column;
    align-items: center;

    .qr-section {
        margin: 40px 0;

        .qr-code {
            background: #fff;
            padding: 16px;
            border-radius: 8px;
        }
    }

    .promotion-link {
        width: calc(100% - 64px);
        margin: 0 20px 24px;
        padding: 8px 12px;
        border-radius: 6px;
        background: #F3F4F6;
        display: flex;
        align-items: center;

        span:first-child {
            padding-right: 5px;
        }
    }

    .promotion-code-box {
        width: 100%;
        margin-bottom: 24px;

        .code-container {
            background: #fff;
            padding: 16px;
            border-radius: 8px;
            text-align: center;
            font-size: 16px;
        }
    }

    .tip-text {
        color: #999;
        font-size: 14px;
        text-align: center;
        line-height: 1.5;
        padding: 0 20px;
    }
}
</style>