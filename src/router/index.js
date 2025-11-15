import { createRouter, createWebHashHistory } from "vue-router";

const router = createRouter({
    history: createWebHashHistory(),
    routes: [
        {
            path: "/pages/mine/login",
            name: 'login',
            component: () => import('../views/user/Login'),
            meta: { requiresAuth: false },
        },
        {
            path: "/pages/mine/register",
            name: 'reg',
            component: () => import('../views/user/Register'),
            meta: { requiresAuth: false },
        },
        {
            path: "/pages/user/agreement",
            name: 'agreement',
            component: () => import('../views/user/Agreement'),
            meta: { requiresAuth: false },
        },
        // {
        //     path: "/pages/user/findpassword",
        //     name: 'findpassword',
        //     component: () => import('../views/user/FindPassword'),
        //     meta: { requiresAuth: false },
        // },
        {
            path: "/",
            name: 'home',
            component: () => import('../views/home'),
            props: { tabIndex: 0 },
            //meta: { requiresAuth: false }   // 👈 加上这个
        },
        {
            path: "/pages/market/market",
            name: 'home/market',
            component: () => import('../views/home'),
            props: { tabIndex: 1 },
        },
        {
            path: "/pages/contract/lever",
            name: 'home/msgs',
            component: () => import('../views/home'),
            props: { tabIndex: 2 },
        },
        {
            path: "/pages/mine/mine",
            name: 'home/me',
            component: () => import('../views/home'),
            props: { tabIndex: 3 },
            meta: { requiresAuth: false }   // 👈 加上这个
        },

        {
            path: "/pages/subscription/index",
            name: 'ico',
            component: () => import('../views/subscription/index'),
        },
        {
            path: "/pages/subscription/orders",
            name: 'sub/orders',
            component: () => import('../views/subscription/orders'),
        },
        {
            path: "/pages/subscription/details",
            name: 'sub/details',
            component: () => import('../views/subscription/details'),
        },
        {
            path: "/pages/mine/real_authentication",
            name: 'realAuthentication',
            component: () => import('../views/mine/RealAuthentication'),
        },
        {
            path: "/pages/staking/index",
            name: 'staking',
            component: () => import('../views/staking/index'),
        },
        {
            path: "/pages/staking/details",
            name: 'staking/details',
            component: () => import('../views/staking/details'),
        },
        {
            path: "/pages/staking/orders",
            name: 'staking/orders',
            component: () => import('../views/staking/orders'),
        },
        {
            path: "/pages/staking/income",
            name: 'staking/income',
            component: () => import('../views/staking/income'),
        },
        {
            path: "/pages/legal/legal",
            name: 'fiatCurrency',
            component: () => import('../views/legal/legal'),
        },
        {
            path: "/pages/assets/assets",
            name: 'assets',
            component: () => import('../views/assets/assets'),
        },
        {
            path: "/pages/home/recharge",
            name: 'recharge',
            component: () => import('../views/home/recharge'),
        },
        {
            path: "/pages/home/rechargeOpen",
            name: 'rechargeOpen',
            component: () => import('../views/home/rechargeOpen'),
        },
        {
            path: "/pages/mine/withdraw",
            name: 'mentionMoney',
            component: () => import('../views/mine/withdraw'),
        },
        {
            path: "/pages/assets/mention",
            name: 'mention',
            component: () => import('../views/assets/mention'),
        },
        {
            path: "/pages/mine/transfer",
            name: 'transfer',
            component: () => import('../views/mine/transfer'),
        },
        {
            path: "/pages/mine/exchange",
            name: 'exchange',
            component: () => import('../views/mine/exchange'),
        },
        {
            path: "/pages/mine/invite",
            name: 'share',
            component: () => import('../views/mine/invite'),
        },
        {
            path: "/pages/mine/authoriecode",
            name: 'authorieCode',
            component: () => import('../views/mine/AuthorieCode'),
        },
        {
            path: "/pages/mine/security",
            name: 'security',
            component: () => import('../views/mine/security'),
        },
        {
            path: "/pages/mine/modifyPwdNext",
            name: 'modifyPwdNext',
            component: () => import('../views/mine/modifyPwdNext'),
        },
        {
            path: "/pages/mine/resetLegalPwd",
            name: 'resetLegalPwd',
            component: () => import('../views/mine/resetLegalPwd'),
        },
        {
            path: "/pages/assets/bindMentionAddress",
            name: 'bindWithdrawAddress',
            component: () => import('../views/assets/bindMentionAddress'),
        },
        {
            path: "/pages/mine/collect_money",
            name: 'collectMoney',
            component: () => import('../views/mine/CollectMoney'),
        },
        {
            path: "/pages/mine/collect_krw",
            name: 'CollectKrw',
            component: () => import('../views/mine/CollectKrw'),
        },
        {
            path: "/pages/mine/collect_myr",
            name: 'CollectMyr',
            component: () => import('../views/mine/CollectMyr'),
        },
        {
            path: "/pages/mine/collect",
            name: 'collect',
            component: () => import('../views/mine/collect'),
        },
        {
            path: "/pages/mine/workOrder",
            name: 'submitTicket',
            component: () => import('../views/mine/WorkOrder'),
        },
        {
            path: "/pages/mine/record",
            name: 'record',
            component: () => import('../views/mine/record'),
        },
        {
            path: "/pages/user/kefu",
            name: 'kefu',
            component: () => import('../views/user/Kefu'),
        },
        {
            path: "/pages/lever/leverList",
            name: 'leverList',
            component: () => import('../views/lever/leverList'),
        },
        {
            path: "/pages/market/order",
            name: 'market/order',
            component: () => import('../views/market/order'),
        },
        {
            path: "/pages/lever/orderList",
            name: 'lever/orderList',
            component: () => import('../views/lever/orderList'),
        },
        {
            path: "/pages/home/wealthbox",
            name: 'wealthbox',
            component: () => import('../views/home/WealthBox'),
        },
        {
            path: "/pages/recharge/bank",
            name: 'bank',
            component: () => import('../views/subscription/deposit'),
        },
        {
            path: "/pages/recharge/krw",
            name: 'krw',
            component: () => import('../views/subscription/krw'),
        },
        {
            path: "/pages/recharge/myr",
            name: 'myr',
            component: () => import('../views/subscription/myr'),
        },
        {
            path: "/pages/mine/appdown",
            name: 'appdown',
            component: () => import('../views/mine/AppDownload'),
        },
        {
            path: "/pages/mine/wallet",
            name: 'wallet',
            component: () => import('../views/subscription/wallet'),
        },
        {
            path: "/pages/mine/bankdraw",
            name: 'bankdraw',
            component: () => import('../views/mine/bankdraw'),
        },
        {
            path: "/pages/mine/krwdraw",
            name: 'krwdraw',
            component: () => import('../views/mine/krwdraw'),
        },
        {
            path: "/pages/mine/myrdraw",
            name: 'myrdraw',
            component: () => import('../views/mine/myrdraw'),
        },
        {
            path: "/pages/mine/editbank",
            name: 'editBank',
            component: () => import('../views/mine/ChangeMoney'),
        },
        {
            path: "/pages/mine/editkrw",
            name: 'editKrw',
            component: () => import('../views/mine/ChangeKrw'),
        },
        {
            path: "/pages/mine/editmyr",
            name: 'editmyr',
            component: () => import('../views/mine/ChangeMyr'),
        },
        {
            path: "/pages/mine/withrecords",
            name: 'Txrecord',
            component: () => import('../views/mine/Txrecord'),
        },
        {
            path: "/pages/message/notifyrecords",
            name: 'message/notifyrecords',
            component: () => import('../views/market/NotifyRecords'),
        },
        {
            path: "/pages/message/detail",
            name: 'message/detail',
            component: () => import('../views/market/MessageDetail'),
        },
        {
            path: "/pages/mine/depositrecord",
            name: 'depositrecords',
            component: () => import('../views/subscription/depositrecord'),
        },
        {
            path: "/pages/user/auth",
            name: 'auth',
            component: () => import('../views/user/Auth'),
        },
        {
            path: "/pages/auth/authstepsecond",
            name: 'autuhstepsecond',
            component: () => import('../views/user/Authstepsecond'),
        },
        {
            path: "/pages/user/messagelist",
            name: 'autuhstepsecond',
            component: () => import('../views/market/MessageList'),
        },

    ]
});

//路由守卫
router.beforeEach((to, from, next) => {
    // 检查是否需要认证
    if (to.matched.some(record => {
        var requiresAuth  = record.meta.requiresAuth
        if(requiresAuth === undefined){
            return true
        }else{
            return requiresAuth
        }
    })) {
        // 假设我们有一个函数或者属性来检查用户是否已经登录
        if (!isAuthenticated()) {
            // 如果用户没有登录，则重定向到登录页面
            next({ path: '/pages/mine/login' });
        } else {
            // 如果用户已登录，允许继续前往目标页面
            next();
            window.scrollTo(0, 0);
        }
    } else {
        // 不需要认证，直接放行
        next();
        window.scrollTo(0, 0);
    }
});

function isAuthenticated() {
    // 这里可以是实际的逻辑，例如检查 localStorage 或者 Vuex store 中是否有 token
    return !!localStorage.getItem('token');
}

export default router;