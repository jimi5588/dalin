<template>
    <div class="light">
        <RouterView></RouterView>
    </div>
</template>

<script setup>
import { useKlineSocket } from '@/service/KlinkSocket'
import { onUnmounted } from 'vue';

useKlineSocket().initSocket()

onUnmounted(() => {
    useKlineSocket().close()
})
</script>

<style scoped>

</style>
