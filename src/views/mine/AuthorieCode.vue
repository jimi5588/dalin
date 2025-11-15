<template>
    <div class="auth-code-page">
        <TopBar :title="t('mine_authorie_code')"></TopBar>

        <!-- 授权码展示卡片 -->
        <div class="auth-code-card">
            <div class="auth-code-container">
                <div class="auth-code-label">{{ t('mine_authorie_code') }}:</div>
                <div class="auth-code-value">{{ authCode }}</div>
            </div>
        </div>

        <!-- 提示文本 -->
        <div class="tip-text">
            {{ t('mine_authorie_code_tip') }}
        </div>

        <!-- 复制按钮 -->
        <div class="action-buttons" v-if="false">
            <van-button block type="primary" color="#4cd964" @click="copyAuthCode">
                {{ t('mine_copy_authorie_code') }}
            </van-button>
        </div>
    </div>
</template>

<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import TopBar from '@/components/common/TopBar.vue'

const { t } = useI18n()
const router = useRouter()
const authCode = ref('dpAy7K')


const copyAuthCode = async () => {
    try {
        await navigator.clipboard.writeText(authCode.value)
        showToast(t('common_copy_success'))
    } catch (err) {
        showToast('Copy failed, please try again')
    }
}
</script>

<style lang="scss" scoped>
.auth-code-page {
    background: #f5f5f5;
    min-height: 100vh;

    .auth-code-card {
        background: #fff;
        border-radius: 8px;
        padding: 20px;

        .auth-code-container {
            display: flex;
            align-items: center;
            justify-content: center;
            border: 1px solid #E3E5E7;
            padding: 10px 0;
            gap: 12px;

            .auth-code-label {
                color: #333;
                font-size: 16px;
            }

            .auth-code-value {
                font-size: 20px;
                font-weight: bold;
                color: #000;
                letter-spacing: 1px;
            }
        }
    }

    .tip-text {
        background: #fff;
        text-align: center;
        color: #999;
        font-size: 14px;
        line-height: 1.5;
        padding: 0 20px 50px;
        margin-bottom: 32px;
    }

    .action-buttons {
        padding: 0 16px;

        .van-button {
            height: 44px;
            font-size: 16px;
            border-radius: 22px;
        }
    }
}
</style>