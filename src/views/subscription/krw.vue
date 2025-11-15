<template>
    <div class="deposit-detail">
        <TopBar :title="t('deposit_coins')">
          <template #right>
            <div style="display: flex; align-items: center;">
              <span @click="onClickRecord">{{ t('assets_deposit_record') }}</span>
            </div>
          </template>
        </TopBar>
        <!-- 表单区域 -->
        <div class="form-section">

            <div class="form-title">{{ t('deposit_number') }}</div>
            <van-field v-model="amount" type="number" :placeholder="t('deposit_toast_number')"
                class="custom-field" />

           <!-- 推荐金额按钮组 -->
            <div class="section-title">{{ t('deposit_recommend_amount') }}</div>
            <div class="amount-grid">
                <van-button
                    v-for="amount in recommendedAmounts"
                    :key="amount"
                    :type="selectedAmount === amount ? 'primary' : 'default'"
                    class="amount-button"
                    @click="selectAmount(amount)"
                    >
                {{ symbol + amount }}
                </van-button>
            </div>
            <div class="form-title">{{ t('deposit_upload_picture') }}</div>
            <van-uploader v-model="fileList" :max-count="1" :after-read="afterRead">
                <div class="upload-btn">
                    <van-icon name="plus" size="60" />
                    <div class="upload-text">{{ t('deposit_upload_picture_hint') }}</div>
                </div>
            </van-uploader>

            <div class="form-title">{{ t('fuyan') }}</div>
            <van-field v-model="remark" type="text" :placeholder="t('fuyan_input')"
                class="custom-field" />

            <van-button block type="primary" class="submit-btn" color="#4cd964" @click="handleSubmit">
                {{ t('deposit_upload_transfer_screenshot') }}
            </van-button>
        </div>
    </div>
</template>

<script setup>
import TopBar from '@/components/common/TopBar.vue'
import QRCode from 'qrcode';
import { onBeforeMount, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { useI18n } from 'vue-i18n'
import { getDepositTypeDetail, uploadFile, bankdeposit } from '@/api'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const store = useStore()
const symbol = ref('₩')
const qrcode = ref(null)
const baseUrl = ref(store.state.baseUrl)
const id = ref(null)
const data = ref(null)

const amount = ref('')
const fileList = ref([])
const selectedFile = ref(null)
const selectedAmount = ref(null)
const recommendedAmounts = ref([5000, 10000, 20000, 50000, 100000, 200000])
const minAmount = ref('0')
const loading = ref(false)
const remark = ref('')

const selectAmount = (value) => {
    selectedAmount.value = value
    amount.value = value.toString()
}


const afterRead = (file) => {
    // 处理文件上传逻辑
    selectedFile.value = file.file
}

const onClickRecord = () => {
  router.push('/pages/mine/depositrecord?currency=krw')
}

const handleSubmit = () => {
    if (!amount.value) {
        showToast(t('deposit_toast_number'))
        return
    }
    if (!selectedFile.value) {
        showToast(t('deposit_toast_upload_picture'))
        return
    }
    //showLoadingToast(t('common_loading'))
    const formData = new FormData();
    formData.append('file', selectedFile.value);
    uploadFile(formData).then(res => {
        let params = {
            currency: 'BANK',
            protocol: 'KRW',
            amount: amount.value,
            tran_img: res.data.image,
            remark: remark.value,
        }
        bankdeposit(params).then(res => {
            showSuccessToast(t('common_success'));
            setTimeout(() => {
                router.back()  // 返回上一页
            }, 1000)  // 延迟 1 秒等提示完成
        }).catch(err => {
            showFailToast(err.message)

        })
    }).catch(err => {
        showFailToast(err.message)
    })
}

</script>

<style lang="scss" scoped>
.deposit-detail {
    min-height: 100vh;
    background: #f5f5f5;

    .qr-section {
        padding: 24px;
        display: flex;
        flex-direction: column;
        align-items: center;
        background: #fff;

        .address-title {
            margin-top: 16px;
            font-size: 16px;
            color: #333;
        }

        .address-value {
            margin: 8px 0 16px;
            color: #666;
        }

        .copy-btn {
            width: 100%;
        }
    }

    .form-section {
        margin-top: 12px;
        padding: 16px;
        background: #fff;

        .form-title {
            margin: 16px 0 8px;
            font-size: 16px;
            color: #333;
        }

        .custom-field {
            background: #f8f8f8;
            border-radius: 4px;

            :deep(.van-field__control) {
                padding: 10px;
            }
        }

        .upload-btn {

            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            
            .van-icon {
                background: #f8f8f8;
                border-radius: 4px;
                padding: 20px 30px;
                margin: 5px 0;
            }

            .upload-text {
                margin-top: 8px;
                font-size: 14px;
                color: #999;
                text-align: center;
            }
        }

        .submit-btn {
            margin-top: 24px;
        }
    }
}

.amount-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
    margin-bottom: 40px;
}
</style>