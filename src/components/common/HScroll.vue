<template>
  <div
    class="horizontal-scroll-container"
    ref="container"
    @mousedown="startDrag"
    @mousemove="onDrag"
    @mouseup="stopDrag"
    @mouseleave="stopDrag"
    @touchstart="startDrag"
    @touchmove="onDrag"
    @touchend="stopDrag"
  >
    <div class="scroll-content" :style="{ transform: `translateX(${offsetX}px)` }">
      <slot></slot>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted } from 'vue';

export default {
  setup() {
    const container = ref(null);
    const isDragging = ref(false);
    const startX = ref(0);
    const offsetX = ref(0);
    const startScrollLeft = ref(0);
    const velocity = ref(0);
    const animationFrame = ref(null);

    // 边界检测
    const minOffset = ref(0);
    const maxOffset = ref(0);

    // 初始化边界
    const initBounds = () => {
      const containerWidth = container.value.offsetWidth;
      const contentWidth = container.value.scrollWidth;
      minOffset.value = containerWidth - contentWidth;
      maxOffset.value = 0;
    };

    // 惯性滑动
    const inertiaScroll = () => {
      if (!isDragging.value) {
        offsetX.value += velocity.value;
        velocity.value *= 0.95; // 减速

        // 边界检测
        if (offsetX.value > maxOffset.value) {
          offsetX.value = maxOffset.value;
          velocity.value = 0;
        } else if (offsetX.value < minOffset.value) {
          offsetX.value = minOffset.value;
          velocity.value = 0;
        }

        if (Math.abs(velocity.value) > 0.5) {
          animationFrame.value = requestAnimationFrame(inertiaScroll);
        } else {
          velocity.value = 0;
        }
      }
    };

    // 开始拖动
    const startDrag = (event) => {
      isDragging.value = true;
      const clientX = event.touches ? event.touches[0].clientX : event.clientX;
      startX.value = clientX - offsetX.value;
      startScrollLeft.value = offsetX.value;
      velocity.value = 0;
      cancelAnimationFrame(animationFrame.value);
    };

    // 拖动中
    const onDrag = (event) => {
      if (!isDragging.value) return;
      event.preventDefault();
      const clientX = event.touches ? event.touches[0].clientX : event.clientX;
      const x = clientX - startX.value;

      // 计算速度
      const now = Date.now();
      if (typeof onDrag.lastTime !== 'undefined') {
        const deltaTime = now - onDrag.lastTime;
        const deltaX = x - offsetX.value;
        velocity.value = deltaX / deltaTime;
      }
      onDrag.lastTime = now;

      // 更新偏移量
      offsetX.value = x;

      // 边界检测
      if (offsetX.value > maxOffset.value) {
        offsetX.value = maxOffset.value;
      } else if (offsetX.value < minOffset.value) {
        offsetX.value = minOffset.value;
      }
    };

    // 停止拖动
    const stopDrag = () => {
      if (isDragging.value) {
        isDragging.value = false;
        onDrag.lastTime = undefined;
        if (Math.abs(velocity.value) > 0.5) {
          animationFrame.value = requestAnimationFrame(inertiaScroll);
        }
      }
    };

    // 初始化
    onMounted(() => {
      initBounds();
      window.addEventListener('resize', initBounds);
    });

    // 清理
    onUnmounted(() => {
      window.removeEventListener('resize', initBounds);
      cancelAnimationFrame(animationFrame.value);
    });

    return {
      container,
      offsetX,
      startDrag,
      onDrag,
      stopDrag,
    };
  },
};
</script>

<style scoped>
.horizontal-scroll-container {
  width: 100%;
  overflow: hidden;
  cursor: grab;
  user-select: none;
}

.scroll-content {
  display: flex;
  transition: transform 0.2s ease;
}

.horizontal-scroll-container:active {
  cursor: grabbing;
}
</style>