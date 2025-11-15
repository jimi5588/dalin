<template>
    <div id="chart" style="height:300px" />
</template>

<script setup>
import { ref, defineProps, onMounted, onUnmounted, computed, watch } from 'vue'
import { useStore } from 'vuex'
import { useI18n } from 'vue-i18n'
import { init, dispose } from 'klinecharts'
import { config } from '@/utils/klineConfig.js'
import { useKlineSocket } from '@/service/KlinkSocket'
import { getKlineData } from '@/api';

const { t } = useI18n()
const store = useStore()

const props = defineProps({
    currencyName: String,
    period: String
});

const { klineList } = useKlineSocket()

const currencySymbol = computed(() => store.state.currencySymbol)
const currency = computed(() => store.state.currencyMap[store.state.currencySymbol])

const emit = defineEmits(['klineData'])

const chartIsInited = ref(false)

const chart = ref(null)

// const klineDatas = ref([])

// const lastKineData = ref({
//     timestamp: 0,
// })

const klineData = ref({
    close: 0,
    high: 0,
    low: 0,
    open: 0,
    timestamp: 0,
    volume: 0
})

watch(currencySymbol, (newVal, oldVal) => {
    getKlineDatas()
})

watch(() => props.period, (newVal, oldVal) => {
    getKlineDatas()
})

watch(klineList, (newVal, oldVal) => {
    if (!chartIsInited.value) return
    if (!newVal) return
    let data = {
        close: newVal.close_price,
        high: newVal.high_price,
        low: newVal.low_price,
        open: newVal.open_price,
        volume: newVal.volume * 1000,
        timestamp: newVal.timestamp * 1000
    }
    chart.value?.updateData(data)
}, { immediate: true, deep: true })

// watch(currency, (newVal, oldVal) => {
//     if(!chartIsInited.value) return
//     if(newVal.dataType != 'kline') return
//     let market = newVal.market
//     let data = {
//         close:market.close,
//         high: Math.max(market.high, lastKineData.value.high),
//         low: Math.min(market.low, lastKineData.value.low),
//         open: market.open,
//         volume: market.vol,
//         timestamp: Math.max(market.timestamp, lastKineData.value.timestamp+60000),
//     }
//     chart.value?.updateData(data)
//     if(market.timestamp - 60000 > lastKineData.value.timestamp){
//         lastKineData.value = data
//     }
// }, { immediate: true, deep: true })

onMounted(() => {
    getKlineDatas()
    chart.value = init('chart')
    chart.value.setZoomEnabled(false)
    // chart.value.setScrollEnabled(false)
    chart.value.setStyles(config)
    chart.value.createIndicator({
        name: 'VOL',
        calcParams: [5, 10]
    })

    // const data = generateRandomKLineData(300);
    // chart.value.applyNewData(data);

})

const getKlineDatas = () => {
    chartIsInited.value = false
    showLoadingToast(t('common_loading'))
    getKlineData(currencySymbol.value, props.period).then(res => {
        closeToast()
        // klineDatas.value = JSON.parse(JSON.parse(res.data))
        const data = [];
        res.kline_list.forEach(item => {
            let timestamp = item.timestamp * 1000
            let open = item.open_price
            let close = item.close_price
            let high = item.high_price
            let low = item.low_price
            let volume = item.volume * 1000
            data.push({timestamp, open, high, low, close, volume,});
        })
        chart.value.applyNewData(data)
        chartIsInited.value = true
    }).catch(err => {
        closeToast()
        chartIsInited.value = true
    })
}

onUnmounted(() => {
    dispose('chart')
})

// 生成随机K线数据
const generateRandomKLineData = (count) => {
    const data = [];
    let timestamp = new Date().getTime();
    let open = Math.random() * 100 + 100;
    for (let i = 0; i < count; i++) {
        const close = open + (Math.random() - 0.5) * 10;
        const high = Math.max(open, close) + Math.random() * 5;
        const low = Math.min(open, close) - Math.random() * 5;
        const volume = Math.random() * 1000;

        data.push({
            timestamp,
            open,
            high,
            low,
            close,
            volume,
        });

        timestamp += 60 * 1000; // 每分钟一个数据点
        open = close;
    }
    console.log(data)
    return data;
};

</script>

<style scoped></style>
