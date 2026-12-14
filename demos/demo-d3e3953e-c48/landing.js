import {resetDemo} from './store.js';

const button = document.querySelector('#reset');
const status = document.querySelector('#reset-status');

button.addEventListener('click', async () => {
  if (!window.confirm('要清除本次演示并恢复起始数据吗？')) return;
  button.disabled = true;
  status.textContent = '';
  try {
    await resetDemo();
    status.textContent = '演示数据已重置，可以重新开始。';
  } catch {
    status.textContent = '未能重置，请刷新页面后重试。';
  } finally {
    button.disabled = false;
  }
});
