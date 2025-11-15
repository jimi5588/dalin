<template>
    <div class="page-wrap">
        <TopBar :title="$t('mine_security_center')"></TopBar>
        <van-cell-group :border="false">
            <van-cell :title="$t('mine_login_password')" :value="$t('common_modify')" is-link @click="toPage('pages/mine/modifyPwdNext')"/>
            <van-cell :title="$t('mine_funding_password')" :value="$t('common_modify')" is-link @click="toPage('pages/mine/resetLegalPwd')"/>
        </van-cell-group>

    </div>
</template>

<script setup>
import TopBar from '@/components/common/TopBar.vue';
import { useRouter } from 'vue-router';

const router = useRouter()

const toPage = (path) => {
    router.push(`/${path}`);
}

</script>

<style lang="scss" scoped>

</style>