import request from "../utils/request"

const baseApi = 'api/'

//用户登录
export const userLogin = (params) => {
    return request.post(baseApi+"login", params)
}

//模拟用户登录
export const demoLogin  = (params) => {
    return request.post(baseApi+"demoaccount")
}

//邮件验证码
export const sendemail  = (params) => {
    return request.post(baseApi+"register/sendemail", params)
}

//隐私协议
export const getUserAgreement  = () => {
    return request.get(baseApi+"register/agreement?id=1")
}

//用户注册
export const userRegister = (params) => {
    return request.post(baseApi+"register", params)
}

//用户详情
export const getUserDetail = () => {
    return request.get(baseApi+"userdetail")
}

//首页
export const getHomeData = () => {
    return request.get(baseApi+"home")
}

//修改登录密码
export const modifyLoginPassword = (params) => {
    return request.put(baseApi+"password", params)
}

//修改提现密码
export const modifyWithdrawPassword = (params) => {
    return request.put(baseApi+"withdrawpassword", params)
}

//提币绑定地址协议表
export const getCurrencyProtocols = () => {
    return request.get(baseApi+"getcurrencyprotocols")
}

//修改钱包地址
export const bindWalletAddress = (params) => {
    return request.post(baseApi+"wallet/blindaddress", params)
}

//修改钱包银行（法币绑定方式）
export const bindWalletBank = (params) => {
    return request.post(baseApi+"wallet/blindbank", params)
}

//提交工单
export const submitWorkOrder = (params) => {
    return request.post(baseApi+"wallet/postworkorder", params)
}

//提交工单
export const getWorkOrderList = (params) => {
    return request.get(baseApi+"wallet/workorderlist", { params: params })
}

//充值通道列表
export const getDepositTypeList = () => {
    return request.get(baseApi+"deposittype")
}

//充值通道详情
export const getDepositTypeDetail = (id) => {
    return request.get(baseApi+"deposittypedetail/" + id)
}

//充值
export const deposit = (params) => {
    return request.post(baseApi+"deposit", params)
}

export const bankdeposit = (params) => {
    return request.post(baseApi+"bankdeposit", params)
}

//充值记录
export const getdepositRecords = (params) => {
    return request.get(baseApi+"depositrecord", { params: params })
}

//提现通道列表
export const getWithdrawTypeList = () => {
    return request.get(baseApi+"withdrawtype")
}

//提现通道详情
export const getWithdrawTypeDetail = (id) => {
    return request.get(baseApi+"withdrawway", {
        params: { id: id }
    })
}

// 充值通道列表（默认 type 为 1）
export const getBanks = (type = 1) => {
    return request.get(baseApi + "getbank", {
        params: { type }
    });
}

//充值通道列表
export const getKrws = () => {
    return request.get(baseApi+"getKrws")
}
//获取已绑定的地址
export const getBindedAddress = (currency) => {
    return request.get(baseApi+"withdwayid", {
        params: { currency: currency }
    })
}

//提现
export const withdraw = (params) => {
    return request.post(baseApi+"withdraw", params)
}

//提现记录
export const getWithdrawRecords = (params) => {
    return request.get(baseApi+"withdrawrecord", { params: params })
}

//上传图片
export const uploadFile = (params) => {
    return request.post(baseApi+"uploadfile", params, {
        transformRequest: (data, headers) => {
            // 删除手动设置的 Content-Type，让 Axios 自动处理
            delete headers['Content-Type'];
            return data;
        },
    })
}

//实名认证
export const authverify = (type, params) => {
    return request.post(baseApi+`authverify/${type}`, params)
}

//矿机商城
export const getFundList = (params) => {
    return request.get(baseApi+"fundlist", { params: params })
}

//矿机详情
export const getFundDetail = (id) => {
    return request.get(baseApi+"fundinfo?id="+id)
}

//矿机申购
export const buyFund = (params) => {
    return request.post(baseApi+"fundbuy", params)
}

//矿机购买列表
export const getFundBuyList = (params) => {
    return request.get(baseApi+"fundbuylist", { params: params })
}

//违约赎回
export const applyRefund = (id) => {
    return request.get(baseApi+"fund/applyrefund?sub_id="+id)
}

//收益列表
export const getFundInList = (params) => {
    return request.get(baseApi+"fund/inslist", { params: params })
}

//首页货币列表
export const getCurrencyList = () => {
    return request.get(baseApi+"tradesymbol")
}

//ICO新币列表
export const getICOList = (params) => {
    return request.get(baseApi+"subscription", { params: params })
}

//ICO新币详情
export const getICODetail = (id) => {
    return request.get(baseApi+"details?id="+id)
}

//ICO新币种申购购买
export const buyICO = (params) => {
    return request.post(baseApi+"buysub", params)
}

//ICO申购订单列表
export const getICOBuyList = (params) => {
    return request.get(baseApi+"subbuylist", { params: params })
}

//客服
export const getKefu = () => {
    return request.get(baseApi+"customerservice")
}


/*****交割下单*******/
//获取下单配置
export const getOrderInfo = () => {
    return request.get(baseApi+"orderinfo")
}

//合约下单
export const createOrder = (params) => {
    return request.post(baseApi+"order", params)
}

//合约订单列表
export const getOrderList = (symbol, status, params) => {
    return request.get(baseApi+"orderlist?symbol="+symbol+"&status="+status, { params: params })
}

//合约订单详情
export const getOrderDetail = (orderNo) => {
    return request.get(baseApi+"orderdetail/"+orderNo)
}

/*****永续下单*******/
//获取永续下单配置【杠杆倍数】
export const getContractInfo = () => {
    return request.get(baseApi+"trade/Contractinfo")
}

//永续下单
export const createContractOrder = (params) => {
    return request.post(baseApi+"trade/createPerpetualContract", params)
}

//設置止盈止損
export const setContract = (params) => {
    return request.post(baseApi+"trade/setContract", params)
}

//平仓
export const closeContract = (params) => {
    return request.post(baseApi+"trade/Contractclose", params)
}

//一键平仓
export const batchCloseContract = (params) => {
    return request.post(baseApi+"trade/batchClose", params)
}

//挂单撤单
export const cancelContractOrder = (params) => {
    return request.post(baseApi+"trade/Contractordercancel", params)
}

//永续订单列表（单个币种）
export const getContractOrderList = (params) => {
    return request.get(baseApi+"trade/Contractorderlist", { params: params })
}

//永续订单列表（全部币种）
export const getAllContractOrderList = (params) => {
    return request.get(baseApi+"trade/Contractorderalllist", { params: params })
}

//获取盲盒个人信息
export const getBlindBoxinfo = (params) => {
    return request.get(baseApi+"getBlindBoxinfo")
}

//开盲盒
export const getBlindBox = (params) => {
    return request.get(baseApi+"getBlindBox")
}

//获取抽奖滚动列表
export const BlindBoxnotice = (params) => {
    return request.get(baseApi+"BlindBoxnotice")
}

//银行充值列表
export const Bankpaylist = (params) => {
    return request.get(baseApi+"bankpaylist")
}

//银行充值
export const Paybankbyid = (params) => {
    return request.post(baseApi+"paybankbyid",params)
}


//APP下载
export const appdownload = (params) => {
    return request.get(baseApi+"download")
}

//汇率
export const exchange = (from, to) => { 
    return request.get(`/api/exchange`, {
        params: { from, to }
    })
}

//银行充值
export const coinexchange = (params) => {
    return request.post(baseApi+"coinexchange",params)
}


//银行提现
export const bankwithdraw = (params) => {
    return request.post(baseApi+"bankwithdraw",params)
}

//获取银行列表
export const getbankbyid = (id) => {
    return request.get(baseApi+"getbankbyid/" + id)
}

//合约下单
export const createbatchOrder = (params) => {
    return request.post(baseApi+"batchorder", params)
}

//获取币种K线数据
export const getKlineData = (currency, period) => {
    return request.get("https://kor-bns.com/kline/query/history", {
        params: { coinName: currency, type: period }
    })
}

//公告消息
export const getNoticeList = (params) => {
    return request.get(baseApi+"getnoticelist")
}

//公告列表
export const getAnnouncementlist = (params) => {
    return request.get(baseApi+"announcementlist", { params: params })
}

//公告详情
export const getAnnounceMsgDetail = (id) => {
    return request.get(baseApi+"announcementbyid?id="+id)
}

//系统消息详情
export const getSystemMsgDetail = (id) => {
    return request.get("wallet/messagecontent?id="+id)
}

//公告消息
export const getPopNotice = () => {
    return request.get(baseApi+"getpopnotice")
}

//站内信
export const getUnreadMessageCount = () => {
    return request.get(baseApi+"messageCount")
}

//站内信列表
export const getMessageList = () => {
    return request.get(baseApi+"user/messagelist")
}

//站内信已读
export const markMessageRead  = (params) => {
    return request.post(baseApi+"user/readmessage", params)
}


//用户提示信息
export const getUserMessage = () => {
    return request.get(baseApi+"usermessage")
}
