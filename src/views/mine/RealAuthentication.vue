<template>
    <div class="verify-page">
        <TopBar :title="t('mine_id_authente')"></TopBar>

        <div v-if="user.verifiedstatus == 'verified'" class="verified">
            <h1>{{ t('mine_verified') }}</h1>
        </div>
        <van-form @submit="onSubmit" v-else>
            <van-cell-group inset>
                <van-field v-model="formData.name" :label="t('currency_name')+':'" :placeholder="t('mine_input_real_name')"
                    :rules="[{ required: true, message: t('mine_input_real_name') }]" />

                <van-field v-model="formData.idNumber" :label="t('mine_id_num')+':'" :placeholder="t('mine_input_id_num')"
                    :rules="[{ required: true, message: t('mine_input_id_num') }]" />
            </van-cell-group>

            <div class="upload-section">
                <div class="upload-title">{{ t('mine_upload_id_photo') }}</div>

                <van-uploader v-model="formData.frontImage" :max-count="1" @oversize="onOversize">
                    <div class="uploader-box">
                        <van-icon name="plus" />
                        <div class="upload-text">{{ t('mine_upload_id_photo_front') }}</div>
                    </div>
                </van-uploader>

                <van-uploader v-model="formData.backImage" :max-count="1" @oversize="onOversize">
                    <div class="uploader-box">
                        <van-icon name="plus" />
                        <div class="upload-text">{{ t('mine_upload_id_photo_back') }}</div>
                    </div>
                </van-uploader>
            </div>

            <div class="submit-btn">
                <van-button round block type="primary" native-type="submit">
                    {{ t('common_confirm') }}
                </van-button>
            </div>
        </van-form>
    </div>
</template>

<script setup>
import TopBar from '@/components/common/TopBar.vue'
import { ref } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { uploadFile, authverify } from '@/api'

const { t } = useI18n()
const store = useStore()
const router = useRouter()

const user = ref(store.state.user)
const frontImageUrl = ref(null)
const backImageUrl = ref(null)
const formData = ref({
    name: '',
    idNumber: '',
    frontImage: [],
    backImage: []
})


const onOversize = () => {
    showToast('File size cannot exceed 2MB')
}

const onSubmit = (values) => {
    if(formData.value.frontImage.length == 0){
        showToast(t('mine_upload_id_photo_front_toast'))
        return
    }
    if(formData.value.backImage.length == 0){
        showToast(t('mine_upload_id_photo_back_toast'))
        return
    }
    //showLoadingToast(t('common_loading'))
    let uploadFormData = new FormData();
    uploadFormData.append('file', formData.value.frontImage[0].file);
    uploadFile(uploadFormData).then(res => {
        frontImageUrl.value = res.data.image
        uploadFormData = new FormData();
        uploadFormData.append('file', formData.value.backImage[0].file);
        uploadFile(uploadFormData).then(res => {
            backImageUrl.value = res.data.image
            let params = {
                fullname: formData.value.name,
                cardid: formData.value.idNumber,
                type: 'idcard',
                front_img: frontImageUrl.value,
                back_img: backImageUrl.value
            }
            authverify(params).then(res => {
                showSuccessToast(t('common_success'));
                router.back()
            }).catch(err => {
                showFailToast(err.message)
            })
        }).catch(err => {
            showFailToast(err.message)
        })
    }).catch(err => {
        showFailToast(err.message)
    })
}
</script>

<style lang="scss" scoped>
.verify-page {
    min-height: 100vh;
    background: #f7f8fa;
}

.upload-section {
    padding: 16px;
    background: #fff;
    margin: 12px 0;
    display: flex;
    flex-direction: column;

    .upload-title {
        margin-bottom: 16px;
        font-size: 14px;
        color: #323233;
    }

    :deep(.van-uploader) {
        display: flex;
        justify-content: center;
    }
}

.uploader-box {
    width: 200px;
    height: 160px;
    background: #f7f8fa;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    margin-bottom: 12px;
    border: 1px dashed #dcdee0;
    border-radius: 8px;

    .van-icon {
        font-size: 24px;
        color: #969799;
    }

    .upload-text {
        margin-top: 8px;
        color: #969799;
        font-size: 12px;
    }
}

.submit-btn {
    margin: 24px 16px;

    :deep(.van-button) {
        height: 44px;
        background: linear-gradient(to right, #67e1ab, #28c2c8);
        border: none;
    }
}

:deep(.van-cell-group) {
    margin-top: 12px;
}

:deep(.van-field__label) {
    width: 90px;
}

.verified {
    display: flex;
    justify-content: center;
    align-items: center;
    padding-top: 300px;

    h1 {
        font-size: 24px;
        color: #333;
    }
}
</style>