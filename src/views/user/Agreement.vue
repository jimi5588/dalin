<template>
    <TopBar :title="$t('user_agreement_title')"/>
    <div class="content" v-html="content"></div>
</template>

<script setup>
import TopBar from '@/components/common/TopBar.vue';
import { ref } from 'vue'
import { getUserAgreement } from '@/api';

const content = ref(null)

getUserAgreement().then(res => {
    content.value = res.result.data.content
}).catch(err => {})

</script>

<style lang="scss" scoped>

.content {
    background: #f8f8f7;
    padding: 10px 10px 0;

    :deep(img) {
        width: 100%;
        max-width: 100%;
        height: auto;
    }

    :deep(*) {
        white-space: pre-wrap;  /* 保留空白符，同时允许换行 */
        word-wrap: break-word;  /* 允许长单词或 URL 换行 */
        overflow-wrap: break-word;  /* 更现代的属性，效果与 word-wrap 相同 */
    }
}

</style>