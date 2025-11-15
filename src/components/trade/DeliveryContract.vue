<template>
    <div class="trade-container" 
         ref="containerRef"
         @touchstart="handleTouchStart"
         @touchmove="handleTouchMove"
         @touchend="handleTouchEnd">

        <div class="price-info">
            <div class="current-price">
                <span v-if="currency?.status === -1" class="price">{{ t('currency_closed') }}</span>
                <span v-else :class="['value', currency?.change >= 0 ? 'up' : 'down']">{{ currency?.price }}</span>
            </div>
            <div class="price-info-right">
                <div class="right-item">
                    <span>{{ t('common_high') }}</span>
                    <span class="value">{{ currency?.market?.high_price }}</span>
                </div>
                <div class="right-item">
                    <span>{{ t('common_low') }}</span>
                    <span class="value">{{ currency?.market?.low_price }}</span>
                </div>
                <div class="right-item">
                    <span>24H</span>
                    <span class="value">{{ currency?.market?.volume * 1000 }}</span>
                </div>
            </div>
        </div>


        <!-- 时间周期选择 -->
        <div class="time-selector">
            <span>{{ t('common_time') }}</span>
            <van-tabs v-model:active="timeActive" @click-tab="onTimeSwitch">
                <van-tab v-for="period in timePeriods" :key="period" :title="period"></van-tab>
            </van-tabs>
        </div>

        <!-- K线图区域 -->
        <div class="chart-container" ref="chartContainerRef">
            <Chart :currencyName="currencySymbol" :period="period" @klineData="onKlineDataChange" />
        </div>

        <!-- 交易选项区域 -->
        <div class="trade-options">
            <!-- 时间选择 -->
            <div class="time-grid">
                <div v-for="(time, index) in timeOptions" :key="time.seconds"
                    :type="selectedTime === index ? 'primary' : 'default'" 
                    :class="['time-button', selectedTimes.includes(index) ? 'selected' : '']"
                    @click.stop="toggleTimeSelection(index)">
                    <div>{{ time.trade_time }}{{ t('common_second') }}</div>
                    <div class="profit-rate">{{ t('trade_profit_rate') + time.profit_loss_ratio }}%</div>
                    <img v-if="selectedTimes.includes(index)" src="../../assets/images/icon_select.png" />
                </div>
            </div>

            <!-- 货币选择 -->
            <div class="currency-section">
                <div class="section-title">{{ t('common_currency') }}</div>
                <div class="currency-grid">
                    <div v-for="(currency, index) in currencies" :key="currency"
                        :class="['currency-button', { 'selected': selectedCurrency === index }]"
                        @click.stop="changeCurrency(index)">
                    {{ currency }}
                    <img v-if="selectedCurrency === index" src="../../assets/images/icon_select.png" />
                    </div>
                </div>
            </div>

            <!-- 开仓金额 -->
            <div class="amount-section">
                <div class="section-title">{{ t('trade_opening_amount') }}</div>
                <van-field v-model="amount" type="number" :placeholder="t('trade_minimum_amount') + ' ' + minAmount"
                    class="amount-input" />
            </div>

            <!-- 账户信息 -->
            <div class="account-info">
                <van-icon name="balance-o" />
                <span>{{ t('trade_second_contract_account') }}</span>
                <span class="balance">{{ getBalanceText(selectedCurrency) }}</span>
            </div>

            <!-- 交易按钮 -->
            <div class="trade-buttons">
                <van-button block color="#4CAF50" class="buy-btn" @click.stop="toTrade(1)">{{ t('common_buyup') }}</van-button>
                <van-button block color="#FF4B5C" class="sell-btn" @click.stop="toTrade(2)">{{ t('common_buydown')
                    }}</van-button>
            </div>

            <!-- 交易状态标签 -->

        </div>
    </div>

    <van-dialog v-model:show="showPreOrderDialog" :show-confirm-button="false" :show-cancel-button="false" v-if="showPreOrderDialog">
        <div class="dialog-content">
            <div class="dialog-title">
                <span>{{ order.symbol }}</span>
                <van-icon name="cross" size="20" @click="showPreOrderDialog = false" />
            </div>
            <div class="dialog-header" v-if="countDownTime > 0">
                <van-count-down :time="countDownTime" format="ss" @finish="onCountDownFinish" /><span>{{
                    t('common_second') }}</span>
            </div>

            <div class="dialog-item">
                <span class="label">{{ t('common_type') }}</span>
                <span class="value" v-if="order.direction == 1">{{ t('trade_buy_up') }}</span>
                <span class="value" v-else>{{ t('trade_buy_fall') }}</span>
            </div>

            <div class="dialog-item">
                <span class="label">{{ t('common_number') }}</span>
                <span class="value">{{ order.amount }}</span>
            </div>

            <div class="dialog-item">
                <span class="label">{{ t('trade_current_price') }}</span>
                <span class="value">{{ order.open_price }}</span>
            </div>

            <div class="dialog-item">
                <span class="label">{{ t('trade_estimated_profit_and_loss') }}</span>
                <span class="value" :class="{ green: profit > 0 }">{{ order.expectedprofit }} </span>
            </div>
        </div>
    </van-dialog>

    <van-dialog v-model:show="showOrderDialog" :show-confirm-button="false" :show-cancel-button="false">
        <div class="dialog-content">
            <div class="dialog-title">
                <span>{{ order.product_name }}</span>
                <van-icon name="cross" size="20" @click="showOrderDialog = false" />
            </div>

            <div class="dialog-price" :class="{ green: profit > 0 }">
                {{ order.profitloss }}
            </div>

            <div class="dialog-item">
                <span class="label">{{ t('common_type') }}</span>
                <span class="value" v-if="order.direction == 1">{{ t('trade_buy_up') }}</span>
                <span class="value" v-else>{{ t('trade_buy_fall') }}</span>
            </div>

            <div class="dialog-item">
                <span class="label">{{ t('buy_currency') }}</span>
                <span class="value">{{ displayCurrency(order.currency) }}</span>
            </div>

            <div class="dialog-item">
                <span class="label">{{ t('common_number') }}</span>
                <span class="value">{{ order.amount }}</span>
            </div>

            <div class="dialog-item">
                <span class="label">{{ t('trade_opening_price') }}</span>
                <span class="value">{{ order.open_price }}</span>
            </div>

            <div class="dialog-item">
                <span class="label">{{ t('trade_actual_deal') }}</span>
                <span class="value">{{ order.close_price }}</span>
            </div>

            <div class="dialog-item">
                <span class="label">{{ t('common_second') }}</span>
                <span class="value">{{ order.trade_time }}S</span>
            </div>

            <div class="dialog-item">
                <span class="label">{{ t('trade_profit_rate') }}</span>
                <span class="value">{{ order.profitrate }}</span>
            </div>

            <div class="dialog-item">
                <span class="label">{{ t('trade_estimated_profit_and_loss') }}</span>
                <span class="value" :class="{ green: order.profitloss > 0 }">{{ order.profitloss }}</span>
            </div>

            <div class="dialog-item">
                <span class="label">{{ t('trade_position_opening_time') }}</span>
                <span class="value">{{ order.create_time }}</span>
            </div>

            <div class="dialog-item">
                <span class="label">{{ t('trade_close_time') }}</span>
                <span class="value">{{ order.pincang_time }}</span>
            </div>
        </div>
    </van-dialog>
</template>

<script setup>
import { ref, computed, nextTick, onMounted, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useStore } from 'vuex'
import { getOrderInfo, getOrderList, getUserDetail, createbatchOrder } from '@/api'

const { t } = useI18n()
const store = useStore()
const user = ref(store.state.user)

const currencySymbol = computed(() => store.state.currencySymbol || '')
const currency = computed(() => {
  const map = store.state.currencyMap || {}
  const sym = store.state.currencySymbol
  return map[sym] || {}
})

//console.log("currencySymbol", currencySymbol)
//console.log("currency", currencySymbol)

const timeActive = ref(0)
const timePeriods = ref([`1${t('time_min')}`, `5${t('time_min')}`, `30${t('time_min')}`, `1${t('time_hour')}`, `1${t('time_day')}`, `1${t('time_week')}`, `1${t('time_mon')}`])
const periodParams = ref(['1min', '5min', '30min', '1hour', '1day', '1week', '1month'])
const period = ref(periodParams.value[timeActive.value])

const selectedTime = ref(0)
const selectedCurrency = ref(0); 
const minAmount = ref(0)
const amount = ref('')

const selectedTimes = ref([])
const timeOptions = ref([])

const showPreOrderDialog = ref(false)
const direction = ref(1)
const orderPrice = ref(10)
const profit = ref(0.5)
const countDownTime = ref(0)
const showOrderDialog = ref(false)
const order = ref({})

// 触摸拖动相关
const containerRef = ref(null)
const chartContainerRef = ref(null)
const touchStartY = ref(0)
const currentScrollTop = ref(0)
const isDragging = ref(false)
const startTime = ref(0)
const isChartTouch = ref(false)

// 禁用页面缩放
onMounted(() => {
  // 禁止双指缩放和双击缩放
  let lastTouchEnd = 0
  
  document.addEventListener('touchstart', (e) => {
    if (e.touches.length > 1) {
      e.preventDefault()
    }
  }, { passive: false })
  
  document.addEventListener('touchend', (e) => {
    const now = Date.now()
    if (now - lastTouchEnd <= 300) {
      e.preventDefault()
    }
    lastTouchEnd = now
  }, { passive: false })
  
  // 添加 viewport meta 标签防止缩放
  const viewport = document.querySelector('meta[name="viewport"]')
  if (viewport) {
    viewport.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no')
  }
  
  // 为图表区域添加触摸事件监听（使用原生方式，确保能捕获）
  if (chartContainerRef.value) {
    const chartEl = chartContainerRef.value
    
    chartEl.addEventListener('touchstart', (e) => {
      isChartTouch.value = true
      touchStartY.value = e.touches[0].clientY
      currentScrollTop.value = window.pageYOffset || document.documentElement.scrollTop
      isDragging.value = false
      startTime.value = Date.now()
      console.log('图表 touchstart', touchStartY.value)
    }, { passive: false })
    
    chartEl.addEventListener('touchmove', (e) => {
      if (!isChartTouch.value || touchStartY.value === 0) return
      
      const touchY = e.touches[0].clientY
      const deltaY = touchY - touchStartY.value
      
      // 只要有移动就阻止图表的默认行为
      if (Math.abs(deltaY) > 3) {
        e.preventDefault()
        e.stopPropagation()
        isDragging.value = true
        
        // 计算新的滚动位置（手指向下，页面向上）
        const newScrollTop = currentScrollTop.value - deltaY
        
        // 尝试多种滚动方式
        // 1. 尝试滚动 window
        window.scrollTo(0, newScrollTop)
        
        // 2. 尝试滚动 document.documentElement
        document.documentElement.scrollTop = newScrollTop
        
        // 3. 尝试滚动 document.body
        document.body.scrollTop = newScrollTop
        
        // 4. 查找可滚动的父元素
        let parent = chartEl.parentElement
        while (parent) {
          const overflow = window.getComputedStyle(parent).overflow
          const overflowY = window.getComputedStyle(parent).overflowY
          
          if (overflow === 'auto' || overflow === 'scroll' || overflowY === 'auto' || overflowY === 'scroll') {
            parent.scrollTop = newScrollTop
            //console.log('找到可滚动父元素，滚动到', newScrollTop, parent)
            break
          }
          parent = parent.parentElement
        }
        
        console.log('滚动到', newScrollTop, 'window.pageYOffset=', window.pageYOffset, 'documentElement.scrollTop=', document.documentElement.scrollTop)
      }
    }, { passive: false })
    
    chartEl.addEventListener('touchend', (e) => {
      if (!isChartTouch.value) return
      
      console.log('图表 touchend')
      
      const endTime = Date.now()
      const duration = endTime - startTime.value
      
      // 如果是快速滑动，添加惯性
      if (isDragging.value && duration < 300) {
        const touchY = e.changedTouches[0].clientY
        const deltaY = touchY - touchStartY.value
        const velocity = deltaY / duration
        
        const extraScroll = velocity * 150
        const finalScrollTop = (window.pageYOffset || document.documentElement.scrollTop) - extraScroll
        
        window.scrollTo({
          top: Math.max(0, finalScrollTop),
          behavior: 'smooth'
        })
      }
      
      setTimeout(() => {
        isChartTouch.value = false
        touchStartY.value = 0
        isDragging.value = false
      }, 100)
    }, { passive: false })
  }
})

onUnmounted(() => {
  // 恢复 viewport
  const viewport = document.querySelector('meta[name="viewport"]')
  if (viewport) {
    viewport.setAttribute('content', 'width=device-width, initial-scale=1.0')
  }
})

// 进入页面时请求最新的用户数据
const fetchUserDetail = () => {
  getUserDetail().then(res => {
    if (res.result) {
      store.commit('updateUser', res.result)
      user.value = res.result; 
    }
  }).catch(err => { })
}

// 货币符号映射
const currencies = ["JPY", "KRW",  "MYR", "USDT", "ETH", "BTC"];  
const currencySymbols = { JPY: "¥", KRW: "₩" , MYR: "¢" , USDT: "$" , ETH: "Ξ", BTC: "₿"};

const currencyMap = {
    jpy: "jpy",
    usdt: "usdt",
    eth: "eth",
    btc: "btc",
    krw: "krw",
    myr: "myr",
};

// 图表区域的触摸事件处理（这些函数现在在 onMounted 中直接使用原生监听器）
// 保留这些函数以防需要，但实际使用 onMounted 中的实现

// 其他区域触摸事件处理 - 不做任何处理，让浏览器原生滚动
const handleTouchStart = (e) => {
  // 如果是图表区域，不在这里处理
  if (e.target.closest('.chart-container')) {
    return
  }
  
  // 记录触摸开始位置，用于判断是否为拖动
  touchStartY.value = e.touches[0].clientY
  isDragging.value = false
  startTime.value = Date.now()
}

const handleTouchMove = (e) => {
  // 如果是图表区域，不在这里处理
  if (e.target.closest('.chart-container')) {
    return
  }
  
  if (touchStartY.value === 0) return
  
  const touchY = e.touches[0].clientY
  const deltaY = Math.abs(touchY - touchStartY.value)
  
  // 如果移动距离超过10px，认为是拖动
  if (deltaY > 10) {
    isDragging.value = true
  }
}

const handleTouchEnd = (e) => {
  // 如果是图表区域，不在这里处理
  if (e.target.closest('.chart-container')) {
    return
  }
  
  // 延迟重置拖动状态，确保点击事件能正确判断
  setTimeout(() => {
    touchStartY.value = 0
    isDragging.value = false
  }, 100)
}

// 获取余额文本
const getBalanceText = (currencyIndex) => {
  if (!user.value || !user.value.balance) return "数据错误";  

  const currencyRaw = currencies[currencyIndex];

  if (!currencyRaw || typeof currencyRaw !== 'string') {
    console.warn(`无效币种索引: ${currencyIndex}`);
    return "0.00";
  }

  let currency = currencyRaw.toLowerCase();
  currency = currencyMap[currency] || currency;

  if (!(currency in user.value.balance)) {
    console.warn(`coin  ${currency} no have balance`);
    return "0.00";
  }

  const balance = user.value.balance[currency] - user.value.froze[currency] ;
  const symbol = currencySymbols[currencies[currencyIndex].toUpperCase()] || '';  
  return `${symbol} ${formatAmount(balance)}`;

};

const displayCurrency = (currency) => {
    return currency === 'BANK' ? 'JPY' : currency;
};

// 格式化金额
const formatAmount = (amount) => parseFloat(amount).toFixed(2);

// 选择币种
const changeCurrency = (index) => {
  if (isDragging.value) return // 拖动时不触发点击
  selectedCurrency.value = index;
};

const activeTab = ref(0)
const listRefresh = ref(false)

const onKlineDataChange = () => { }

const getConfig = () => {
    getOrderInfo().then(res => {
        closeToast()
        timeOptions.value = res.result
        minAmount.value = timeOptions.value[selectedTime.value].min_amount
        countDownTime.value = timeOptions.value[selectedTime.value].trade_time * 1000
    }).catch(err => {
        showFailToast(err.message)
    })
}

getConfig()

const onTimeSwitch = () => {
    period.value = periodParams.value[timeActive.value]
}

const onSelectTime = (index) => {
    selectedTime.value = index
    minAmount.value = timeOptions.value[selectedTime.value].min_amount
    countDownTime.value = timeOptions.value[selectedTime.value].trade_time * 1000
}

const showOrderDetail = (item) => {
    order.value = item
    showOrderDialog.value = true
}

const toTrade = (type) => {
    if (isDragging.value) return // 拖动时不触发点击

    direction.value = type;

    const amt = Number(amount.value);
    const minAmt = getMinAmount();
    const option = timeOptions.value[selectedTime.value];

    if (!option || !option.trade_time) {
        showToast(t('toast_invalid_time_option'));
        return;
    }
    if (selectedCurrency.value === null || selectedCurrency.value === undefined) {
        showToast(t('toast_select_currency'));
        return;
    }
    if (!amt) {
        showToast(t('toast_input_amount'));
        return;
    }

    if (amt < minAmt) {
        showToast(`${t('toast_input_mini_amount_is')} ${minAmt}`);
        return;
    }
    countDownTime.value = option.trade_time * 1000;
    trandOrder();
};

const toggleTimeSelection = (index) => {
  if (isDragging.value) return // 拖动时不触发点击
  
  const pos = selectedTimes.value.indexOf(index);

  if (pos > -1) {
    selectedTimes.value.splice(pos, 1);
  } else {
    selectedTimes.value.push(index);
  }

  if (selectedTimes.value.length > 0) {
    const firstSelectedIndex = selectedTimes.value[0];
    const firstTime = timeOptions.value[firstSelectedIndex];

    if (firstTime) {
      minAmount.value = firstTime.min_amount ?? 0;
      countDownTime.value = (firstTime.trade_time ?? 0) * 1000;
    }
  } else {
    minAmount.value = 0;
    countDownTime.value = 0;
  }
};

const onCountDownFinish = () => {
    showPreOrderDialog.value = false
    updateUserDetail()
    fetchUserDetail(); 
    listRefresh.value = true
}

const getMinAmount = () => {
  return Math.min(...selectedTimes.value.map(i => timeOptions.value[i].min_amount));
};

const trandOrder = () => {
  let selectedCurr = currencies[selectedCurrency.value].toUpperCase();
  selectedCurr = currencyMap[selectedCurr] || selectedCurr.toUpperCase();
  console.log("货币类型:", selectedCurr);

  if (selectedTimes.value.length === 0) {
    showToast(t('toast_select_time'));
    return;
  }
  
  let symbol = currency.value.jiaoyidui || '';
  let params = {
    symbol,
    amount: amount.value,
    currency: selectedCurr,
    direction: direction.value,
    trade_time: selectedTimes.value.map(i => timeOptions.value[i].trade_time)
  };

  showPreOrderDialog.value = false;
  showLoadingToast(t('common_success'));

  createbatchOrder(params).then(res => {
    order.value = res.result;
    fetchUserDetail();
    selectedTimes.value = [];
    amount.value = '';
    selectedCurrency.value = null;
    
    if (countDownTime.value > 0) {
      listRefresh.value = false;
      nextTick(() => {
        listRefresh.value = true;
      });
    } else {
      onCountDownFinish();
    }
  }).catch(err => {
    showFailToast(err.message);
  });
};

const loadData = (params, successCallback, errCallback) => {
    listRefresh.value = false
    getOrderList(currencySymbol.value, activeTab.value, params).then(res => {
        successCallback(res.result)
    }).catch(err => {
        errCallback(err)
    })
}

const updateUserDetail = () => {
    getUserDetail().then(res => {
        if (res.result) {
            store.commit('updateUser', res.result)
        }
    }).catch(err => { })
}
</script>

<style lang="scss" scoped>
.trade-container {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    user-select: none; /* 防止文字选择 */
    -webkit-user-select: none;
    -webkit-touch-callout: none; /* 禁用长按弹出菜单 */

    .price-info {
        padding: 16px;
        display: flex;
        flex-direction: row;
        justify-content: space-between;
        align-items: center;

        .current-price span {
            font-size: 24px;

            &.up {
                color: var(--color-theme);
            }

            &.down {
                color: #f44336;
            }
        }

        .price-info-right {
            .right-item {
                display: flex;
                justify-content: space-between;

                span {
                    font-size: 12px;

                    &:first-child {
                        margin-right: 10px;
                    }
                }
            }
        }
    }

    :deep(.time-selector) {
        display: flex;
        flex-direction: row;
        align-items: center;
        padding: 0 15px;

        .van-tabs {
            --van-tabs-line-height: 36px;
            --van-tabs-bottom-bar-color: #FFCE1C;
            --van-tabs-bottom-bar-height: 1px;
        }

        span {
            font-size: 12px;
        }
    }

    .chart-container {
        height: 300px;
        background: #fff;
        margin: 8px;
        position: relative;
        touch-action: none; /* 禁用图表区域的默认触摸行为 */
        
        * {
            touch-action: none; /* 禁用图表内所有元素的默认触摸 */
        }
    }

    .trade-options {
        padding: 16px;

        .time-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 8px;
            margin-bottom: 20px;

            .time-button {
                position: relative;
                height: auto;
                background: #f5f5f5;
                border-radius: 6px;
                padding: 10px;
                text-align: center;
                cursor: pointer;

                .profit-rate {
                    font-size: 12px;
                    color: #ff6b6b;
                }

                img {
                    width: 20px;
                    height: 20px;
                    position: absolute;
                    right: 0;
                    bottom: 0;
                }
            }
        }

        .section-title {
            font-size: 16px;
            margin-bottom: 12px;
        }

        .currency-grid {
            display: grid;
            grid-template-columns: repeat(5, 1fr);
            gap: 8px;
            margin-bottom: 20px;

            .currency-button {
                position: relative;
                background: #f5f5f5;
                border-radius: 6px;
                padding: 10px;
                text-align: center;

                img {
                    width: 20px;
                    height: 20px;
                    position: absolute;
                    right: 0;
                    bottom: 0;
                }
            }
        }

        .amount-input {
            margin-bottom: 20px;
            border-radius: 6px;
            border: 1px solid #E5E5E5;
        }

        .account-info {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-bottom: 20px;
            color: #666;

            .balance {
                margin-left: auto;
            }

            span {
                font-size: 13px;
            }
        }

        .trade-buttons {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 12px;
            margin-bottom: 20px;
        }
    }

    .trade-records {
        .trade-item {
            padding: 12px;
            border-bottom: 1px solid #E5E7EB;
        }

        .item-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-top: 5px;

            &:first-child {
                justify-self: start;
            }

            .item {
                display: flex;
                flex-direction: column;
                align-items: center;
            }
        }

        .direction {
            font-weight: bold;
            margin: 0 5px;
        }

        .green {
            color: #00b578;
        }

        .red {
            color: #ff3141;
        }

        .label {
            font-size: 12px;
            color: #999;
            margin-bottom: 4px;
        }

        .value {
            font-size: 14px;
            color: #333;
        }
    }

}

.time-button.selected {
  border: 1px solid #4CAF50;
  background-color: #e6ffe6;
  img {
    display: block;
  }
}


.dialog-content {
    padding-bottom: 10px;

    .dialog-title {
        height: 48px;
        display: flex;
        align-items: center;
        border-bottom: 1px solid #E5E7EB;
        margin-bottom: 16px;

        span {
            flex: 1;
            text-align: center;
            font-size: 20px;
            font-weight: bold;
        }

        .van-icon {
            margin-right: 12px;
            cursor: pointer;
        }
    }

    .dialog-header {
        margin: 16px auto;
        display: flex;
        flex-direction: row;
        justify-content: center;
        align-items: center;

        .van-count-down,
        span {
            font-size: 24px;
            font-weight: bold;
            margin-left: 5px;
        }
    }

    .dialog-price {
        text-align: center;
        color: #4CAF50;
        font-size: 24px;
        font-weight: bold;
    }

    .dialog-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin: 0 16px 10px;

        .label {
            color: #666;
        }

        .value {
            font-weight: 500;

            &.green {
                color: #4CAF50;
            }
        }
    }

}
</style>