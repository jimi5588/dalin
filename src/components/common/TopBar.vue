<template>
    <van-nav-bar>
        <template #left>
            <slot name="left">
                <van-icon name="arrow-left" size="24" @click="onBack" />
            </slot>
        </template>
        <template #title>
            <slot name="title">
                <span>{{ props.title }}</span>
            </slot>
        </template>
        <template #right>
            <slot name="right">
                <span v-if="showLanguage" @click="showLanguagePopup = true">{{ languageText }}</span>
            </slot>
        </template>
    </van-nav-bar>

    <van-popup v-model:show="showLanguagePopup" position="right" :style="{ width: '240px', height: '100%' }" >
        <van-cell-group>
            <van-cell v-for="(item, index) in languages" :key="index" :title="item.name" @click="selectLanguage(item)"></van-cell>
        </van-cell-group>
    </van-popup>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';

const { t, locale } = useI18n()
const router = useRouter()
const languageText = computed(() => getLanguageText())
const showLanguagePopup = ref(false)

const props = defineProps({
    title: {
        type: String,
        default: ''
    },
    showLanguage: {
        type: Boolean,
        default: false
    },
});

const languages = ref([    
    { name: '日本語', value: 'ja' },  
    { name: 'English', value: 'en' },
    { name: '한국인', value: 'ko' },
    { name: 'Indonesia', value: 'id' },
    { name: 'แบบไทย', value: 'ta' },
    { name: 'Melayu', value: 'ma' },
    { name: 'Français', value: 'fr' },
    { name: '繁體中文', value: 'zh_h' },
    { name: '简体中文', value: 'zh' },
])

const selectLanguage = (item) => {
    showLanguagePopup.value = false
    localStorage.setItem('language', item.value)
    locale.value = item.value;
}

const getLanguageText = () => {
    return languages.value.find(item => item.value == locale.value)?.name || 'Français'
}

const onBack = () => {
    router.back();
}

</script>

<style lang="scss" scoped>
.van-nav-bar {
    --van-nav-bar-icon-color: #000;
    --van-border-width: 0;
    background: #276dff;

    :deep(.van-nav-bar__right span) {
        color: #000;
        
    }
}

.van-popup {
    :deep(.van-cell__title) {
        display: flex;
        justify-content: center;
        align-items: center;
        cursor: pointer;
    }
}

.van-popup--right {
    right: calc((100% - 450px) / 2) !important;
}
</style>
