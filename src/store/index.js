import createPersistedState from "vuex-persistedstate";
import { createStore } from "vuex";

export default createStore({
    plugins: [createPersistedState()],
    state(){
        return{
            baseUrl: process.env.VUE_APP_API_URL,
            appLogo: '',
            symbol: '¥',
            user: null,
            homeData: {},
            currencyMap: {},
            currencyTypes: [],
            currencySymbol: '',
        } 
    },

    mutations: {
        updateAppLogo(state, appLogo){
            state.appLogo = appLogo
        },
        updateUser(state, user){
            state.user = user
        },
        updateCurrencyMap(state, currencyMap){
            state.currencyMap = currencyMap
        },
        updateCurrencyTypes(state, types){
            state.currencyTypes = types
        },
        updateCurrencySymbol(state, currency){
            state.currencySymbol = currency
        },
        updateHomeData(state, data){
            state.homeData = data
        }
    },

    //为异步操作准备的
    actions: {
        updateAppLogo({ commit }, appLogo) {
            commit('updateAppLogo', appLogo);
        },
        updateUser({ commit }, user) {
            commit('updateUser', user);
        },
        updateCurrencyMap({ commit }, currencyMap) {
            commit('updateCurrencyMap', currencyMap);
        },
        updateCurrencyTypes({ commit }, types) {
            commit('updateCurrencyTypes', types);
        },
        updateCurrencySymbol({ commit }, currency) {
            commit('updateCurrencySymbol', currency);
        },
        updateHomeData({ commit }, data) {
            commit('updateHomeData', data);
        },
    }

})