<template>
    <van-list v-if="list != null && list.length > 0" v-model:loading="loading" :finished="finished" :immediate-check="false" finished-text="" :loading-text="t('common_loading')" @load="onLoad"> 
        
        <slot :list="list"></slot>

    </van-list>
    <van-empty v-else-if="(list == null || list.length == 0) && !loading" :description="t('common_empty_data')" style="margin-top: 120px;"/>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n';

const { t } = useI18n()
const loading = ref(false)
const finished = ref(false)
const pageIndex = ref(0)
const pageSize = ref(20)
const list = ref([])

const props = defineProps({
    listRefresh: {
        type: Boolean,
        default: false
    }
})

const emit = defineEmits(['load-data']);

watch(() => props.listRefresh, (val) => {
    if(val) onRefresh()
})

const onLoad = () => {
    loading.value = true
    if(pageIndex.value == 0) showLoadingToast(t('common_loading'))
    let params = { 
        "page":pageIndex.value, 
        "limit": pageSize.value, 
        "perPage": pageSize.value 
    }
    triggerLoadData(params, data => {
        closeToast()
        loading.value = false
        if(data.length < pageSize.value){
            finished.value = true
        }
        pageIndex.value += 1
        list.value.push(...data)
    }, err => {
        closeToast()
        loading.value = false
        finished.value = true
    })
}

const triggerLoadData = (params, successCallback, errCallback) => {
    emit('load-data', params, successCallback, errCallback);
};

const onRefresh = () => {
    pageIndex.value = 0
    list.value = []
    onLoad()
};

onRefresh()

</script>