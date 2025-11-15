<template>
    <div class="deposit-detail">
        <TopBar :title="t('deposit_coins')"></TopBar>

        <!-- 二维码区域 -->
        <div class="qr-section">
            <div class="qrcode" ref="qrcode"></div>    
            <div class="address-title">{{ t('deposit_currencyifno') }}</div>
            <div class="address-value">[{{ data?.currency }}] - [ {{ data?.protocol }}]</div>
            <div class="address-title">{{ t('deposit_currency_address') }}</div>
            <div class="address-value">{{ data?.address }}</div>
            <van-button block type="primary" class="copy-btn" color="#4cd964" @click="handleCopy">
                {{ t('deposit_copy_address') }}
            </van-button>
        </div>

        <!-- 表单区域 -->
        <div class="form-section">
            <div class="form-title">{{ t('deposit_wallet_address') }}</div>
            <van-field v-model="arrivalAddress" :placeholder="t('deposit_toast_wallet_address')" class="custom-field" />

            <div class="form-title">{{ t('deposit_number') }}</div>
            <van-field v-model="depositAmount" type="number" :placeholder="t('deposit_toast_number')"
                class="custom-field" />

            <div class="form-title">{{ t('deposit_upload_picture') }}</div>
            <van-uploader v-model="fileList" :max-count="1" :after-read="afterRead">
                <div class="upload-btn">
                    <van-icon name="plus" size="60" />
                    <div class="upload-text">{{ t('deposit_upload_picture_hint') }}</div>
                </div>
            </van-uploader>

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
import { getDepositTypeDetail, uploadFile, deposit } from '@/api'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const store = useStore()

const qrcode = ref(null)
const baseUrl = ref(store.state.baseUrl)
const id = ref(null)
const data = ref(null)
const arrivalAddress = ref('')
const depositAmount = ref('')
const fileList = ref([])
const selectedFile = ref(null)


onBeforeMount(() => {
    if(route.query){
        id.value = route.query.id
    }
    showLoadingToast(t('common_loading'))
    getDepositTypeDetail(id.value).then(res => {
        closeToast()
        data.value = res.result
        generateCode()
    }).catch(err => {
        showFailToast(err.message)
    })
})

const generateCode = () => {
    QRCode.toCanvas(data.value?.address, {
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

const handleCopy = async () => {
    let url = data.value?.address;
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

const afterRead = (file) => {
    // 处理文件上传逻辑
    selectedFile.value = file.file
}

const handleSubmit = () => {
    if (!arrivalAddress.value) {
        showToast(t('deposit_toast_wallet_address'))
        return
    }
    if (!depositAmount.value) {
        showToast(t('deposit_toast_number'))
        return
    }
    if (!selectedFile.value) {
        showToast(t('deposit_toast_upload_picture'))
        return
    }
    showLoadingToast(t('common_loading'))
    const formData = new FormData();
    formData.append('file', selectedFile.value);
    uploadFile(formData).then(res => {
        let params = {
            currency: data.value.currency,
            protocol: data.value.protocol,
            address_type: data.value.name,
            address: arrivalAddress.value,
            amount: depositAmount.value,
            tran_img: res.data.image
        }
        deposit(params).then(res => {
            showSuccessToast(t('common_success'));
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
</style>