import { createI18n } from "vue-i18n";
import en from "./en";
import zh from "./zh";
import ja from "./ja";
import ko from "./ko";
import ta from "./ta";
import ma from "./ma";
import fr from "./fr";
import id from "./id";
import zh_h from "./zh_h";

const i18n = createI18n({
    locale:localStorage.getItem('language') || 'ja', // 默认是中文
    globalInjection:true,//全局配置$t
    legacy:false,
    messages:{en,zh,ja,ko,ta,ma,fr,id,zh_h}// 需要做国际化的语种
})

export default i18n