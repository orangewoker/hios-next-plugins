const $ = (id) => document.getElementById(id);
async function request(action, code) {
  if (action !== 'status') $('pair').disabled = true;
  if (action === 'probe') {
    $('probe').disabled = true;
    $('message').textContent = '正在核对扩展、项目页和 HIOS 的双向通信…';
  }
  try {
    const response = await chrome.runtime.sendMessage({ action, code });
    if (response.error) throw Error(response.error);
    if (action === 'probe') {
      $('message').textContent = !response.ok ? '请先配对项目' : response.online
        ? '自检通过：项目页和 HIOS 双向通信正常。未提交生成。'
        : '通信正常，等待项目心跳。请稍后再自检。';
      return;
    }
    if (response.name) {
      $('bound').hidden = false;
      $('info').textContent = response.name + ' · ' + response.status;
      $('pair').textContent = '用当前项目重新配对';
    }
    if (action === 'pair') {
      $('code').value = '';
      $('message').textContent = '已连接。保持项目打开，可以切到其他标签页。';
    }
  } catch (e) {
    $('message').textContent = e.message;
  } finally {
    if (action === 'probe') $('probe').disabled = false;
    if (action !== 'status') $('pair').disabled = false;
  }
}
document.querySelector('form').onsubmit = (e) => {
  e.preventDefault();
  $('message').textContent = '正在读取可用模型，不会提交生成…';
  request('pair', $('code').value.trim().toLowerCase());
};
$('open').onclick = () => request('open');
$('probe').onclick = () => request('probe');
document.querySelector('h1').textContent += ' · ' + chrome.runtime.getManifest().version;
request('status');
setInterval(() => {
  if (!$('bound').hidden && !$('pair').disabled) request('status');
}, 2500);
