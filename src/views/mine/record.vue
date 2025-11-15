<template>
    <TopBar :title="$t('common_record')"></TopBar>
    <List @load-data="loadData" v-slot:default="slotProps">
        <div class="record-item" v-for="item in slotProps.list" :key="item.id">
            <span>{{ item.content }}</span>
            <span v-if="item.reply_content">{{ $t('mine_reply') }}: {{ item.reply_content }}</span>
            <span v-else class="no-reply">{{ $t('mine_no_reply') }}</span>
            <span>{{ item.created_at }}</span>
        </div>
    </List>

</template>

<script setup>
import TopBar from '@/components/common/TopBar.vue';
import { ref } from 'vue'
import { useI18n } from 'vue-i18n';
import { getWorkOrderList } from '@/api';

const loadData = (params, successCallback, errCallback) => {
    getWorkOrderList(params).then(res => {
        successCallback(res.result.data)
    }).catch(err => {
        errCallback(err)
    })
}

</script>

<style lang="scss" scoped>

.record-item {
    margin: 0 16px;
    padding: 16px 0;
    border-bottom: 1px solid #E5E7EB;
    display: flex;
    flex-direction: column;
    gap: 10px;

    span {
        white-space: pre-line;
        &:last-child {
            align-self: flex-end;
        }
        &.no-reply {
            color: #F6465D;
        }
    }
}

</style>