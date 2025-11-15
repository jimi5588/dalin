<template>
    <div class="submit-ticket">
        <TopBar :title="t('mine_submit_tickets')">
            <template #right>
                <span @click="toPage('pages/mine/record')">{{ t('common_record') }}</span>
            </template>
        </TopBar>

        <div class="ticket-form">
            <!-- 反馈类型选择 -->
            <div class="form-item">
                <van-field v-model="feedbackType" is-link readonly arrow-direction="down" :label="t('mine_feedback_type')" />
            </div>

            <!-- 标题输入 -->
            <div class="form-item">
                <div class="form-label">{{ t('common_title') }}</div>
                <van-field v-model="title" type="text" :placeholder="t('mine_input_title')" />
            </div>

            <!-- 反馈内容 -->
            <div class="form-item">
                <div class="form-label">{{ t('mine_feedback_content') }}</div>
                <van-field v-model="content" type="textarea"
                    :placeholder="t('mine_input_feedback_content')" :rows="6" autosize />
            </div>

            <!-- 图片上传 -->
            <div class="form-item" v-if="false">
                <van-uploader v-model="fileList" :max-count="4" :after-read="afterRead" />
            </div>

            <!-- 提交按钮 -->
            <div class="submit-button">
                <van-button block type="primary" color="linear-gradient(to right, #4cd964, #1989fa)"
                    @click="handleSubmit">
                    {{ t('common_confirm') }}
                </van-button>
            </div>
        </div>

        <!-- 反馈类型选择弹窗 -->
        <van-popup v-model:show="showTypePicker" position="bottom">
            <van-picker :columns="feedbackTypes" @confirm="onTypeConfirm" @cancel="showTypePicker = false"
                show-toolbar />
        </van-popup>
    </div>
</template>

<script setup>
import TopBar from '@/components/common/TopBar.vue'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { submitWorkOrder } from '@/api'

const { t } = useI18n()
const router = useRouter()
const feedbackType = ref('')
const title = ref('')
const content = ref('')
const fileList = ref([])
const showTypePicker = ref(false)

const feedbackTypes = [
    'Account Issue',
    'Deposit Problem',
    'Withdrawal Problem',
    'Trading Issue',
    'Other'
]

const toPage = (path) => {
  router.push(`/${path}`);
}

const onTypeConfirm = (value) => {
    feedbackType.value = value
    showTypePicker.value = false
}

const afterRead = (file) => {
    // 处理文件上传
    console.log('File uploaded:', file)
}

const handleSubmit = () => {
    // if (!feedbackType.value) {
    //     showToast('Please select feedback type')
    //     return
    // }
    if (!title.value) {
        showToast(t('mine_input_title'))
        return
    }
    if (!content.value.length) {
        showToast(t('mine_input_feedback_content'))
        return
    }
    let params = {
        type: '1',
        title: title.value,
        content: content.value
    }
    //showLoadingToast(t('common_loading'))
    submitWorkOrder(params).then(res => {
        showSuccessToast(t('common_success'));
    }).catch(err => {
        showFailToast(err.message)
    })
}
</script>

<style lang="scss" scoped>
.submit-ticket {
    background: #f5f5f5;
    min-height: 100vh;

    .ticket-form {
        padding: 16px;

        :deep(.van-cell) {
            border-radius: 8px;

            .van-field__label {
                white-space: nowrap !important
            }
        }

        .form-item {
            margin-bottom: 16px;
            overflow: hidden;

            .form-label {
                padding: 10px 5px;
                span {
                    font-size: 16px;
                    color: #333;
                }
            }

            .van-uploader {
                padding: 16px;
            }
        }

        :deep(.van-field__control) {
            min-height: 20px;
        }

        .submit-button {
            margin-top: 32px;

            .van-button {
                height: 44px;
                font-size: 16px;
                border-radius: 22px;
            }
        }
    }
}
</style>