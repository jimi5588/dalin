<template>
    <div class="page-wrap">
        <TopBar :title="$t('mine_fiat_money_collecte_method')"></TopBar>
        <van-cell-group :border="false">
            <van-cell :title="$t('mine_bank_card')" is-link @click="toPage('pages/mine/collect_money')">
                <template #icon>
                    <img src="../../assets/images/icon_bank_card.png"/>
                </template>
            </van-cell>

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

.van-cell{
    align-items: center;
    --van-cell-line-height: 40px;

    img {
        width: 20px;
        height: 20px;
        margin-right: 10px;
    }
}

</style>