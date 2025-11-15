<template>
    <div class="page-container">
        <TopBar :title="$t('staking_earnings_list')" />
        <van-row class="list-header">
            <van-col span="12">{{ $t('staking_interest') }}</van-col>
            <van-col span="12">{{ $t('common_time') }}</van-col>
        </van-row>
        <List @load-data="loadData" v-slot:default="slotProps" class="list-container">
            <van-row class="list-item" v-for="(item, index) in slotProps.list" :key="index">
                <van-col span="12">{{ item.profit }}</van-col>
                <van-col span="12">{{ item.created_at }}</van-col>
            </van-row>
        </List>
    </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router';
import { getFundInList } from '@/api';

const route = useRoute()
const id = ref(route.query.id)


const loadData = (params, successCallback, errCallback) => {
    params.sub_id = id.value
    getFundInList(params).then(res => {
        successCallback(res.result.data)
    }).catch(err => {
        errCallback(err)
    })
}

</script>

<style lang="scss" scoped>
.page-container {
    background: #f5f5f5;
    min-height: 100vh;

    .van-col {
        text-align: center;
        padding: 10px 0;
    }

    .list-header {
        background: #eee;
    }

    .list-item {
        background: #fff;
        border-bottom: 1px solid #f0f0f0;
    }
}
</style>