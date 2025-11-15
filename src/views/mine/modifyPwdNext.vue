<template>
    <TopBar :title="t('mine_reset_password')"></TopBar>
    <div class="register-page">

        <van-form :validate-first="true" :show-error-message="false" @submit="onSubmit" @failed="onFailed">

            <van-field v-model="formData.oldPassword" type="password" name="old_password" :placeholder="t('mine_input_old_password')"
                :rules="[{ required: true, message: t('mine_input_old_password') }]" />

            <van-field v-model="formData.password" type="password" name="new_password" :placeholder="t('toast_input_password')"
                :rules="[{ required: true, message: t('toast_input_password') }]" />

            <van-field v-model="formData.confirmPassword" type="password" :placeholder="t('mine_input_password_confirm')"
                :rules="[{ required: true, message: t('mine_input_password_confirm') }]" />

            <div class="submit-btn">
                <van-button block type="primary" native-type="submit">
                    {{ t('mine_reset_password') }}
                </van-button>
            </div>
        </van-form>

    </div>
</template>

<script setup>
import { onBeforeMount, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { useStore } from 'vuex'
import { modifyLoginPassword } from '@/api';

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const store = useStore()
const userData = ref(store.state.user)


const formData = ref({
    oldPassword: '',
    password: '',
    confirmPassword: ''
});

onBeforeMount(() => {
    if (route.query?.refcode) {
        formData.value.refCode = route.query.refcode
    }
})

const onFailed = (errorInfo) => {
    showFailToast(errorInfo.errors[0].message);
}

const onSubmit = (values) => {
    if(formData.value.password != formData.value.confirmPassword){
        showFailToast(t('toast_input_repeat_password_nosame'))
        return;
    }
    modifyLoginPassword(values).then(res => {
        showSuccessToast(t('common_success'));
        router.back();
    }).catch(err => {
        showFailToast(err.message);
    })
}

</script>

<style scoped>
.van-nav-bar {
    --van-nav-bar-background: #fff;
    --van-nav-bar-title-text-color: #000;
    --van-nav-bar-icon-color: #000 !important;
}

.register-page {
    padding: 20px;
}

.van-form {
    margin-top: 50px;

    .van-cell {
        --van-cell-background: transparent;
        --van-cell-border-color: #ccc;
        --van-cell-line-height: 50px;
        --van-field-placeholder-text-color: grey;
    }

    .reg-agree {
        margin: 20px;
        display: flex;
        flex-direction: row;

        span {
            color: var(--color-theme);
        }
    }

    .submit-btn {
        margin-top: 50px;

        .van-button {
            margin-top: 20px;
        }
    }
}
</style>