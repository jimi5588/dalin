import { Toast } from 'vant';

export const showLoadingToast = (message = '加载中...') => {
  return Toast.loading({
    message,
    forbidClick: true,
    duration: 0,
  });
};

export const closeToast = () => {
  Toast.clear();
};

export const showFailToast = (message = '操作失败') => {
  Toast.fail(message);
};
