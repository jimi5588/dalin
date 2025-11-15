const { defineConfig } = require('@vue/cli-service')
const { VantResolver } = require('@vant/auto-import-resolver');
const AutoImport = require('unplugin-auto-import/webpack');
const Components = require('unplugin-vue-components/webpack');

module.exports = defineConfig({
  transpileDependencies: true,
  lintOnSave: false,
  productionSourceMap: false,
  //publicPath: '/m/',
  devServer: {
    open: true,
    proxy: {
      '/api': {
        target: process.env.VUE_APP_API_URL+'/api', //设置调用的接口域名和端口
        changeOrigin: true,       //是否跨域
        ws: true,               //是否代理 websockets
        secure: true,          //是否https接口
        pathRewrite: {
          '^/api': ''//这里理解成用‘/api’代替target里面的地址，后面组件中我们掉接口时直接用api代替
        }
      },
      '/kline': {
        target: "https://kor-bns.com"+'/kline',
        changeOrigin: true,       //是否跨域
        secure: true,          //是否https接口
        pathRewrite: {
          '^/kline': ''//这里理解成用‘/api’代替target里面的地址，后面组件中我们掉接口时直接用api代替
        }
      },  
    }
  },

  configureWebpack: {
    plugins: [
      AutoImport.default({ resolvers: [VantResolver()], }),
      Components.default({ resolvers: [VantResolver()] }),
    ]
  },

})
