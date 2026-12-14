const $ = (id) => document.getElementById(id);
async function request(action, code) {
  if (action !== 'status') $('resultCheck').disabled = $('retry').disabled = $('accountCheck').disabled = $('link').disabled = $('pair').disabled = true;
  if (action === 'modelCheck') $('message').textContent = '正在检查账号、输入框和模型菜单，不会发送消息…';
  if (action === 'probe') {
    $('probe').disabled = true;
    $('message').textContent = '正在核对扩展、网页和 HIOS 的双向通信…';
  }
  try {
    const response = await chrome.runtime.sendMessage({ action, code });
    if (response.error) throw Error(response.error);
    if (action === 'resultCheck') {
      $('message').textContent = response.summary + ' · SHA-256: ' + response.sha256;
      return;
    }
    if (action === 'accountCheck' || action === 'modelCheck') {
      $('message').textContent = (response.site === 'studio' ? 'AI Studio' : 'Gemini') +
        (response.models ? '：账号与输入框检查通过。可用模型：' + response.models.join('、') : '：已识别唯一 Google 账号。');
      return;
    }
    if (action === 'preflight') {
      $('message').textContent = '';
      $('accountCheck').textContent = response.blocked ? '检测当前账号（无需配对码）' : '检测账号和模型（无需配对码）';
      $('blocked').hidden = !response.blocked;
      $('resultCheck').hidden = !(response.site === 'studio' && response.name && response.blocked?.startUrl);
      $('connect').hidden = !!response.blocked;
      if (response.blocked) {
        $('reason').textContent = response.blocked.reason;
        $('start').hidden = !response.blocked.startUrl;
        $('retry').hidden = !!response.blocked.startUrl;
        if (response.blocked.startUrl) $('newChat').href = response.blocked.startUrl;
      } else if (!response.name) $('code').focus();
    }
    $('accountCheck').hidden = !['gemini', 'studio'].includes(response.site);
    if (action === 'probe') {
      $('message').textContent = !response.ok
        ? '请先配对网页'
        : response.online
          ? '自检通过：网页和 HIOS 双向通信正常。未提交生成。'
          : '通信正常，等待网页心跳。请稍后再自检。';
      return;
    }
    $('link').hidden = !response.canLink;
    $('bound').hidden = !response.name;
    if (response.name) {
      $('bound').hidden = false;
      $('info').textContent =
        ({ flow: 'Flow', gemini: 'Gemini', studio: 'AI Studio' }[response.site] || '') +
        ' · ' +
        response.name +
        ' · ' +
        response.status;
      $('pair').textContent = '用当前网页重新配对';
    }
    if (action === 'pair' || action === 'link') {
      $('code').value = '';
      $('message').textContent = '已连接。保持网页打开，可以切到其他标签页。';
    }
  } catch (e) {
    $('message').textContent = e.message;
  } finally {
    if (action === 'probe') $('probe').disabled = false;
    if (action !== 'status') $('resultCheck').disabled = $('retry').disabled = $('accountCheck').disabled = $('link').disabled = $('pair').disabled = false;
  }
}
document.querySelector('form').onsubmit = (e) => {
  e.preventDefault();
  $('message').textContent = '正在读取可用模型，不会提交生成…';
  request('pair', $('code').value.trim().toLowerCase());
};
$('link').onclick = () => {
  $('message').textContent = '正在检测当前页面…';
  request('link');
};
$('open').onclick = () => request('open');
$('retry').onclick = () => request('preflight');
$('accountCheck').onclick = () => request($('connect').hidden ? 'accountCheck' : 'modelCheck');
$('probe').onclick = () => request('probe');
$('resultCheck').onclick = () => request('resultCheck');
document.querySelector('h1').textContent += ' · ' + chrome.runtime.getManifest().version;
request('preflight');
setInterval(() => {
  if (!$('bound').hidden && !$('pair').disabled) request('status');
}, 2500);
