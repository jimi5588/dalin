<template>
  <div class="deposit-detail">
    <TopBar :title="t('deposit_coins')">
      <template #right>
        <div style="display: flex; align-items: center;">
          <span @click="onClickRecord">{{ t('assets_deposit_record') }}</span>
        </div>
      </template>
    </TopBar>

    <div class="form-section">
      <div class="form-title">{{ t('deposit_number') }}</div>
      <van-field v-model="amount" type="number" :placeholder="t('deposit_toast_number')" class="custom-field" />

      <div class="section-title">{{ t('deposit_recommend_amount') }}</div>
      <div class="amount-grid">
        <van-button
          v-for="amt in recommendedAmounts"
          :key="amt"
          :type="selectedAmount === amt ? 'primary' : 'default'"
          class="amount-button"
          @click="selectAmount(amt)"
        >
          {{ symbol + amt }}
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
      <van-field v-model="remark" type="text" :placeholder="t('fuyan_input')" class="custom-field" />

      <van-button block type="primary" class="submit-btn" color="#4cd964" @click="handleSubmit">
        {{ t('deposit_upload_transfer_screenshot') }}
      </van-button>
    </div>
  </div>
</template>

<script setup>
import TopBar from '@/components/common/TopBar.vue'
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { useI18n } from 'vue-i18n'
import { uploadFile, bankdeposit } from '@/api'
import { showToast, showFailToast, showSuccessToast, showLoadingToast, closeToast } from 'vant'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const store = useStore()

const symbol = ref(store.state.symbol)
const amount = ref('')
const fileList = ref([])
const selectedFile = ref(null)
const selectedAmount = ref(null)
const recommendedAmounts = ref([5000, 10000, 20000, 50000, 100000, 200000])
const remark = ref('')
const uploading = ref(false)

const selectAmount = (value) => {
  selectedAmount.value = value
  amount.value = value.toString()
}

const onClickRecord = () => {
  router.push('/pages/mine/depositrecord?currency=jpy')
}

/**
 * 核心：Android Chrome 上传兼容处理
 * - 某些 Android Chrome 只返回 Blob，没有文件名
 * - 我们手动补充 name 和 type，重新构造一个 File
 */
const fixAndroidFile = (rawFile) => {
  if (!rawFile) return null

  const isAndroid = /Android/i.test(navigator.userAgent)
  const hasNoName = !rawFile.name || rawFile.name === 'blob' || rawFile.name === ''
  const notFileInstance = !(rawFile instanceof File)

  if (isAndroid && (hasNoName || notFileInstance)) {
    const ext = rawFile.type?.split('/')[1] || 'jpg'
    const fixedFile = new File([rawFile], `upload.${ext}`, { type: rawFile.type || 'image/jpeg' })
    console.log('🔧 修正 Android 文件对象:', fixedFile)
    return fixedFile
  }

  return rawFile
}

/**
 * 选择图片后的处理
 */
const afterRead = (file) => {
  console.log('📸 原始选择文件:', file)

  const fixedFile = fixAndroidFile(file.file)
  selectedFile.value = fixedFile
  fileList.value = [{ url: file.content || '', file: fixedFile }]
}

/**
 * 提交逻辑
 */
const handleSubmit = async () => {
  if (!amount.value) {
    showToast(t('deposit_toast_number'))
    return
  }
  if (!selectedFile.value) {
    showToast(t('deposit_toast_upload_picture'))
    return
  }

  const formData = new FormData()
  formData.append('file', selectedFile.value)

  uploading.value = true
  showLoadingToast({ message: t('common_loading'), forbidClick: true })

  try {
    // === 上传文件 ===
    const res = await uploadFile(formData)
    console.log('📤 uploadFile result:', res)

    if (!res || typeof res !== 'object') {
      throw new Error(t('upload_failed'))
    }

    const { status, data, message } = res
    if (status !== 200 || !data?.image) {
      throw new Error(message || t('upload_failed'))
    }

    // === 提交存款请求 ===
    const params = {
      currency: 'BANK',
      protocol: 'JPY',
      amount: amount.value,
      tran_img: data.image,
      remark: remark.value,
    }

    const depositRes = await bankdeposit(params)
    console.log('💰 bankdeposit result:', depositRes)

    if (depositRes.status !== 200) {
      throw new Error(depositRes.message || t('deposit_failed'))
    }

    closeToast()
    showSuccessToast(t('common_success'))

    setTimeout(() => {
      router.back()
    }, 1000)
  } catch (err) {
    console.error('❌ handleSubmit error:', err)
    closeToast()
    showFailToast(err.message || t('common_error'))
  } finally {
    uploading.value = false
  }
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