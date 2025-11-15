// socketService.js 组合式函数中
import WebSocketService from './WebSocketService';
import { ref, onMounted, onUnmounted } from 'vue';
import { useStore } from 'vuex';
import { getCurrencyList } from '@/api';

let socketInstance = null;
const listeners = new Set();
const baseUrl = "wss://kor-bns.com/ws";

const currencyMap = ref({});
const currencyTypes = ref([]);

function createSocket(url) {
    if (!socketInstance) {
        socketInstance = new WebSocketService(url);
        socketInstance.connect();
    }
    return socketInstance;
}

let intervalCheck = null;

export const useKlineSocket = () => {
    const klineList = ref([]);
    const depthData = ref({});
    const store = useStore();
    const currencyName = ref('btcusdt');
    const period = ref('1min');
    let socket = null;

    const initData = () => {
        //if (!localStorage.getItem('token')) return;
        getCurrencyList().then(res => {
            currencyMap.value = {};
            currencyTypes.value = [];

            let currencySymbol = null;
            let storeCurrencyMap = store.state.currencyMap;

            for (const type in res.result) {
                const currencys = res.result[type];
                if (!currencys || currencys.length === 0) continue;
                currencyTypes.value.push(type);
                currencys.forEach(item => {
                    const currency = item.jiaoyidui.toLowerCase();
                    if (!currencySymbol) currencySymbol = currency;

                    const old = storeCurrencyMap[currency] || {};
                    currencyMap.value[currency] = {
                        ...item,                  // 新接口数据（name, image 等）
                        type,                     // 币种类型
                        status: old.status ?? -1, // 保留旧状态
                        lastUpdate: old.lastUpdate ?? null,
                        price: old.price ?? 0,
                        market: old.market ?? null,
                        change: old.change ?? 0,
                        updatedAt: Date.now()
                    };
                });
            }

            if (!store.state.currencySymbol) {
                updateStoreCurrencySymbol(currencySymbol);
            }

            updateStoreCurrencyMap();
            updateStoreCurrencyTypes();
            initSocket();
        }).catch(console.error);
    };

    const initSocket = () => {
        const map = store.state.currencyMap;
        if (!map || Object.keys(map).length === 0) {
            initData();
            return;
        }

        if (!currencyMap.value || Object.keys(currencyMap.value).length === 0) {
            currencyMap.value = map;
        }

        socket = localStorage.getItem("token") ? createSocket(baseUrl) :  createSocket(baseUrl); //null;

        socket?.setConnectListener((isConnect) => {
            if (isConnect) {
                sendMessage('sub:real.market_ti');
                sendMessage('stock_market');
                sendMessage('sub:market_ti');
                sendMessage('sub:market_depth');
            }
        });

        socket?.setMessageListener((data) => {
            if (!data || data === 'ping') return;
            try {
                let content = JSON.parse(data);

                if (typeof content === 'object') {
                    if (content.cmd_id === 22998) {
                        // 实时成交价
                        const key = content.data.code.toLowerCase();
                        if (!currencyMap.value[key]) return;

                        const price = currencyMap.value[key].price;
                        currencyMap.value[key].status = 1; // 正常
                        currencyMap.value[key].lastUpdate = Date.now();
                        currencyMap.value[key].dataType = 'market';
                        currencyMap.value[key].price = content.data.price;
                        let diffPrice = content.data.price - price;
                        // 在1到3之间生成一个随机数
                        let randomNumber = Math.random() * (3 - 1) + 1;
                        currencyMap.value[key].price = content.data.price;
                        if(diffPrice != null){
                            currencyMap.value[key].change = diffPrice > 0 ? randomNumber : -randomNumber;
                        }else{
                            currencyMap.value[key].change = 0;
                        }                    
                    } else if (content.cmd_id === 22999) {
                        // 深度数据
                        const key = content.data.code.toLowerCase();
                        if (key === store.state.currencySymbol) {
                            for (const listener of listeners) {
                                listener(null, content.data);
                            }
                        }
                        if (currencyMap.value[key]) {
                            currencyMap.value[key].status = 1;
                            currencyMap.value[key].lastUpdate = Date.now();
                        }
                    } else if (content.kline_type === 1) {
                        const key = content.code.toLowerCase();
                        if (currencyMap.value[key]) {
                            const klineListData = content.kline_list;
                            const market = klineListData[klineListData.length - 1];
                            let diffPrice = market.close_price - currencyMap.value[key].price;
                            let randomNumber = Math.random() * (3 - 1) + 1;
                            currencyMap.value[key].status = 1;
                            currencyMap.value[key].lastUpdate = Date.now();
                            currencyMap.value[key].market = market;
                            currencyMap.value[key].price = market.close_price;
                            currencyMap.value[key].change = diffPrice > 0 ? randomNumber : -randomNumber;

                            if (key === store.state.currencySymbol) {
                                for (const listener of listeners) {
                                    listener(klineListData, null);
                                }
                            }
                        }
                    }
                }

                updateStoreCurrencyMap();
            } catch (e) {
                console.log("parse error:", e);
            }
        });

        // 定时器：每 10 秒检查是否 20 秒没更新，自动标记为休市
        if (!intervalCheck) {
            intervalCheck = setInterval(() => {
                const now = Date.now();
                for (const key in currencyMap.value) {
                    const item = currencyMap.value[key];
                    if (!item.lastUpdate || now - item.lastUpdate > 20000) {
                        item.status = -1;
                    }
                }
                updateStoreCurrencyMap();
            }, 10000);
        }
    };

    // 刷新币种数据（主要是图片等信息）
    const refreshCurrencyMap = async () => {
        //if (!localStorage.getItem('token')) return;
        try {
            const res = await tradesymbol();
            if (!res.result) return;
            const storeCurrencyMap = store.state.currencyMap;
            let newMap = {};
            for (const type in res.result) {
                const currencys = res.result[type];
                if (!currencys) continue;
                currencys.forEach(item => {
                    const currency = item.jiaoyidui.toLowerCase();
                    const old = storeCurrencyMap[currency] || {};
                    newMap[currency] = {
                        ...item,             // 保留接口最新 name / image / etc
                        status: old.status ?? -1,
                        price: old.price ?? 0,
                        market: old.market ?? null,
                        change: old.change ?? 0,
                        updatedAt: Date.now()
                    };
                });

            }
            currencyMap.value = newMap;
            updateStoreCurrencyMap();
        } catch (error) {
            console.log('refreshCurrencyMap error = ', error);
        }
    };

    const sendMessage = (data, callback) => {
        socket?.sendMessage(data, callback);
    };

    const updateStoreCurrencyMap = () => {
        store.commit("updateCurrencyMap", currencyMap.value);
    };

    const updateStoreCurrencyTypes = () => {
        store.commit("updateCurrencyTypes", currencyTypes.value);
    };

    const updateStoreCurrencySymbol = (currency) => {
        store.commit("updateCurrencySymbol", currency);
    };

    const close = () => {
        if (intervalCheck) {
            clearInterval(intervalCheck);
            intervalCheck = null;
        }
        socket?.close();
        socket = null;
        socketInstance = null;
    };

    onMounted(() => {
        const handler = (kData, dData) => {
            if (kData) klineList.value = kData;
            if (dData) depthData.value = dData;
        };
        listeners.add(handler);
    });

    onUnmounted(() => {
        listeners.clear();
    });

    return {
        initData,
        initSocket,
        klineList,
        depthData,
        close,
        refreshCurrencyMap // 新增
    };
};
