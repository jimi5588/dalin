<template>
    <!-- <div class="currency-header">
        <span>USDT</span>
    </div> -->
    <div class="currency-wrap">
        <Currency :showSort="true" />
    </div>
</template>

<script setup>

</script>

<style lang="scss" scoped>
.currency-header {
    display: flex;
    justify-content: space-between;
    padding: 15px;
    align-items: center;

    span {
        color: var(--color-theme);
        font-size: 18px;
        font-weight: bold;
        padding-bottom: 3px;
        border-bottom: 5px solid var(--color-theme);
    }
}
.currency-wrap {
    background: #fff;
    border-top-left-radius: 20px;
    border-top-right-radius: 20px;
}
</style>
