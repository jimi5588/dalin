<template>
  <div class="wealth-box">
    <!-- 顶部 Header -->
    <header>
      <button class="back-button" @click="goBack">＜</button>
    </header>

    <!-- 抽奖信息部分 -->
    <section class="balance-section">
      <div class="assets">
        <span>{{ t('totalDrawLabel') }} :</span>
        <span class="total-draw">{{ totalDraw }} USDT</span>
      </div>
    </section>

    <!-- 抽奖记录部分 -->
    <section class="records-section">
      <div class="records-container">
        <div v-if="drawRecords.length === 0" class="no-records">
          {{ t('noRecords') }}
        </div>
        <div
          v-else
          class="record"
          v-for="record in drawRecords"
          :key="`${record.id}-${record.reward}`"
        >
          {{ record.username }} {{ t('getWinning') }} {{ record.reward }} USDT
        </div>
      </div>
    </section>

    <!-- 盲盒图片 -->
    <section class="prize-section">
      <img
        src="@/assets/images/gift.png"
        alt="Prize"
        class="prize-image floating"
      />
    </section>

    <!-- 抽奖按钮 -->
    <section class="actions-section">
      <button
        class="action-button draw-button"
        :disabled="remainingDraws <= 0"
        @click="handleDrawPrize"
      >
        🎉 {{ t('getWinning') }} {{ remainingDraws }}
      </button>
    </section>

    <!-- 抽奖说明 -->
    <section class="info-section">
      <div class="assets">
        <span>📖 {{ t('draw_instructions') }} </span>
      </div>
      <div class="assets">
        <span>
          {{ t('draw_instructionsinfo') }}
        </span>
      </div>
    </section>

    <!-- 抽奖成功弹窗 -->
    <div v-if="showPopup" class="popup">
      <div class="popup-content">
        <p>🎉 {{ t('congratulations') }} {{ rewardAmount }} USDT！</p>
        <button @click="closePopup" class="popup-button">{{ t('common_confirm') }}</button>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import { getBlindBoxinfo, getBlindBox, BlindBoxnotice } from '@/api';

export default {
  setup() {
    const { t } = useI18n();
    const router = useRouter();

    // 数据变量
    const totalDraw = ref(5325.2); // 累计抽奖金额
    const remainingDraws = ref(0); // 剩余抽奖次数
    const drawRecords = ref([]); // 抽奖记录
    const showPopup = ref(false); // 抽奖成功弹窗显示状态
    const rewardAmount = ref(0); // 抽中奖励金额
    const isFetchingRecords = ref(false); // 防止频繁更新抽奖记录

    // 返回上一页功能
    const goBack = () => {
      router.back();
    };

    // 获取用户抽奖信息
    const fetchBlindBoxInfo = async () => {
      try {
        const response = await getBlindBoxinfo();
        if (response.status === 200) {
          const info = response.result.data[0];
          remainingDraws.value = info.remaining_count;
        }
      } catch (error) {
        console.error('error:', error);
      }
    };

    // 获取抽奖记录
    const fetchBlindBoxNotice = async () => {
      try {
        if (isFetchingRecords.value) return;
        isFetchingRecords.value = true;

        const response = await BlindBoxnotice();
        if (response.status === 200) {
          totalDraw.value = response.result.allaword;
          if (Array.isArray(response.result.data)) {
            drawRecords.value = response.result.data.map((record) => ({
              id: record.id,
              username: record.username,
              reward: record.reward,
            }));
          } else {
            console.error('error:', response.result.data);
          }
        } else {
          console.error('error:', response.status);
        }
      } catch (error) {
        console.error('error:', error);
      } finally {
        isFetchingRecords.value = false;
      }
    };

    // 抽奖功能
    const handleDrawPrize = async () => {
      try {
        const response = await getBlindBox();
        if (response.status === 200) {
          const { reward } = response.result;

          rewardAmount.value = parseFloat(reward).toFixed(2); // 抽中奖励金额
          remainingDraws.value -= 1; // 更新剩余抽奖次数
          showPopup.value = true; // 显示弹窗
          await fetchBlindBoxNotice(); // 更新抽奖记录
        }
      } catch (error) {
        console.error('error:', error);
      }
    };

    // 关闭弹窗
    const closePopup = () => {
      showPopup.value = false;
    };

    // 生命周期
    onMounted(() => {
      fetchBlindBoxInfo();
      fetchBlindBoxNotice();
    });

    return {
      t,
      goBack,
      totalDraw,
      remainingDraws,
      drawRecords,
      showPopup,
      rewardAmount,
      handleDrawPrize,
      closePopup,
    };
  },
};
</script>

<style scoped>
.wealth-box {
  text-align: center;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  padding: 20px;
  background: url("@/assets/images/box.png") no-repeat center center / cover;
  color: white;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
}

header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  max-width: 500px;
  margin-bottom: 20px;
}

header h1 {
  font-size: 24px;
  font-weight: bold;
}

.back-button {
  background-color: rgba(255, 255, 255, 0.1);
  border: none;
  border-radius: 5px;
  padding: 2px 15px;
  color: white;
  font-size: 16px;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.back-button:hover {
  background-color: rgba(255, 255, 255, 0.2);
}

.balance-section {
  background: url("@/assets/images/box3.png") no-repeat;
  padding: 20px;
  border-radius: 10px;
  margin-bottom: 20px;
  width: 90%;
  max-width: 500px;
}

.balance, .assets {
  margin: 10px 0;
  font-size: 18px;
}

.balance-amount, .total-draw {
  font-weight: bold;
  color: #ffdd57;
}

.records-section {
  background: url("@/assets/images/box2.png") no-repeat;
  padding: 20px;
  border-radius: 10px;
  width: 90%;
  max-width: 500px;
  margin-bottom: 20px;
}

.records-container {
  height: 20px;
  overflow: hidden;
}

.record {
  animation: scroll 3s linear infinite;
  font-size: 16px;
  color: #00e676;
}

.prize-section {
  margin: 160px 0;
  position: relative;
}

.prize-image {
  width: 150px;
  height: auto;
  border-radius: 10px;
  position: relative;
}

.prize-image.floating {
  animation: float 3s ease-in-out infinite;
}

.actions-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 50%;
  max-width: 500px;
}

.action-button {
  background-color: rgba(255, 255, 255, 0.1);
  border: none;
  padding: 15px;
  font-size: 16px;
  color: white;
  cursor: pointer;
  border-radius: 10px;
  transition: background-color 0.3s ease;
}

.action-button:hover {
  background-color: rgba(255, 255, 255, 0.2);
}

.draw-button {
  background: url("@/assets/images/box1.png") no-repeat center center / cover;
}

.draw-button:hover {
  background: url("@/assets/images/box1.png") no-repeat center center / cover;
  opacity: 0.9;
}

.info-button {
  background-color: #00bcd4;
}

.info-button:hover {
  background-color: #0097a7;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-20px);
  }
}

@keyframes scroll {
  from {
    transform: translateY(0);
  }
  to {
    transform: translateY(-100%);
  }
}


.popup {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: white;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
  padding: 20px;
  border-radius: 8px;
  z-index: 1000;
}

.popup-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #9818cd;
}

.popup-text {
  font-size: 18px;
  font-weight: bold;
  color: #ffd700; /* 金黄色字体，提升可见性 */
  margin-bottom: 15px;
}

.popup-button {
  margin-top: 10px;
  padding: 8px 16px;
  background-color: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.popup-button:hover {
  background-color: #0056b3;
}
</style>
