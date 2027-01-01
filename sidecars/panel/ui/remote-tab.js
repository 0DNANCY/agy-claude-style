// Tab 3: SSH Remote Telemetry & TUN-Free Proxy module for AGY Claude Style Aux Pane.
(function (root) {
  const REMOTE_I18N = {
    'zh-CN': {
      sshSectionTitle: 'SSH 远程会话统计',
      badgeOn: '已开启',
      badgeOff: '关闭',
      sshEnableTitle: '启用 SSH 远端用量合并',
      sshEnableDesc: '无远端落盘：通过本机 ssh 只读拉取远端会话统计并入看板',
      sshHostLabel: 'SSH 主机名（支持 ~/.ssh/config 别名）',
      sshHostPlaceholder: '例如：my-dev-server 或 user@10.0.0.2',
      btnSshSave: '保存主机',
      btnSshSync: '同步远端统计',
      sshIdle: '未同步',
      sshInvalidHost: '同步失败：SSH 主机格式无效',
      sshSyncing: '正在通过 SSH 拉取远端统计…',
      sshEmptyResp: '服务端返回空响应（面板可能正在重启，请重试）',
      sshSyncOk: (host, count) => `同步成功：${host}（共 ${count} 条请求已并入看板）`,
      sshSaveFail: (err) => `（未能保存到本地，重启后需重新同步：${err}）`,
      sshSyncFail: (err) => `同步失败：${err || '未知错误'}`,
      sshSyncErr: (msg) => `同步异常：${msg}`,
      proxySectionTitle: '免 TUN 独立代理',
      proxyEnableTitle: '启用独立代理',
      proxyEnableDesc: '仅注入 Antigravity 进程，不改系统代理；插件加载后自动接管（macOS 无 TUN 首次登录需临时开 TUN 或带参启动，接管后可关 TUN）',
      proxyUrlLabel: '代理地址（http / https / socks5）',
      proxyUrlPlaceholder: '例如：http://127.0.0.1:7897',
      btnProxyTest: '测试连通性',
      btnProxyRelaunch: '保存并重启生效',
      proxyIdle: '未测试',
      proxyAdvanced: '高级选项',
      proxyBypassLabel: '绕过列表（始终保留 localhost,127.0.0.1,::1）',
      proxyH1Title: '强制 HTTP/1.1（默认开启）',
      proxyH1Desc: '为 Go 后端注入 GODEBUG=http2client=0，避免混合代理端口断连',
      proxyColdWarn: (reason) => `⚠ ${reason}。请点击下方「保存并重启生效」。`,
      proxyRuntimeActive: (masked, h1) => `✓ 当前进程已生效独立代理：${masked}${h1 ? ' · HTTP/1.1' : ''}`,
      proxyTesting: '正在测试代理连通性…',
      proxyTestOk: (host, port, ms) => `✓ 连通成功 (${host}:${port} · ${ms}ms)`,
      proxyTestFail: (err) => `✕ 连通失败：${err || '无法连接'}`,
      proxyTestErr: (msg) => `✕ 测试异常：${msg}`,
      proxyInvalidUrl: '✕ 请填写合法的代理地址（例如 http://127.0.0.1:7890）后再重启',
      proxyValidationFail: '✕ 代理配置校验未通过，未触发重启',
      proxyReasonNoArg: '当前 Antigravity 进程冷启动未携带独立代理参数',
      proxyReasonMismatch: (active, cfg) => `当前生效代理 (${active}) 与配置 (${cfg}) 不一致`,
      proxyReasonHttp1: '已勾选强制 HTTP/1.1，但当前进程尚未注入 GODEBUG=http2client=0',
      proxyErrEmpty: '请先填写代理地址',
      proxyErrInvalidFormat: '代理地址格式无效（仅支持 http / https / socks5 / socks5h）',
      proxyErrTimeout: '连接超时',
      sshErrEmptyHost: '请先填写 SSH 主机名',
    },
    en: {
      sshSectionTitle: 'SSH Remote Session Stats',
      badgeOn: 'On',
      badgeOff: 'Off',
      sshEnableTitle: 'Enable SSH Remote Usage Merge',
      sshEnableDesc: 'Zero remote writes: read-only fetch via local ssh and merge into dashboard',
      sshHostLabel: 'SSH Host (supports ~/.ssh/config aliases)',
      sshHostPlaceholder: 'e.g. my-dev-server or user@10.0.0.2',
      btnSshSave: 'Save Host',
      btnSshSync: 'Sync Remote Stats',
      sshIdle: 'Not synced',
      sshInvalidHost: 'Sync failed: invalid SSH host format',
      sshSyncing: 'Fetching remote stats over SSH…',
      sshEmptyResp: 'Empty response from server (panel may be restarting, please retry)',
      sshSyncOk: (host, count) => `Synced: ${host} (${count} requests merged into dashboard)`,
      sshSaveFail: (err) => ` (not saved locally; sync again after a restart: ${err})`,
      sshSyncFail: (err) => `Sync failed: ${err || 'Unknown error'}`,
      sshSyncErr: (msg) => `Sync error: ${msg}`,
      proxySectionTitle: 'TUN-Free Standalone Proxy',
      proxyEnableTitle: 'Enable Standalone Proxy',
      proxyEnableDesc: 'Injected into Antigravity processes without modifying system proxy; takes over on plugin load (first sign-in without TUN on macOS may require temporary TUN or launch flags)',
      proxyUrlLabel: 'Proxy URL (http / https / socks5)',
      proxyUrlPlaceholder: 'e.g. http://127.0.0.1:7897',
      btnProxyTest: 'Test Connectivity',
      btnProxyRelaunch: 'Save & Relaunch',
      proxyIdle: 'Not tested',
      proxyAdvanced: 'Advanced Options',
      proxyBypassLabel: 'Bypass List (always preserves localhost,127.0.0.1,::1)',
      proxyH1Title: 'Force HTTP/1.1 (Default On)',
      proxyH1Desc: 'Inject GODEBUG=http2client=0 for the Go backend to prevent HTTP/2 drops on mixed proxies',
      proxyColdWarn: (reason) => `⚠ ${reason}. Click "Save & Relaunch" below.`,
      proxyRuntimeActive: (masked, h1) => `✓ Active process proxy: ${masked}${h1 ? ' · HTTP/1.1' : ''}`,
      proxyTesting: 'Testing proxy connectivity…',
      proxyTestOk: (host, port, ms) => `✓ Connected (${host}:${port} · ${ms}ms)`,
      proxyTestFail: (err) => `✕ Connection failed: ${err || 'Unable to connect'}`,
      proxyTestErr: (msg) => `✕ Test error: ${msg}`,
      proxyInvalidUrl: '✕ Enter a valid proxy URL (e.g. http://127.0.0.1:7890) before relaunching',
      proxyValidationFail: '✕ Proxy validation failed; relaunch aborted',
      proxyReasonNoArg: 'Cold-started Antigravity process does not have standalone proxy env flags',
      proxyReasonMismatch: (active, cfg) => `Active process proxy (${active}) differs from configured (${cfg})`,
      proxyReasonHttp1: 'Force HTTP/1.1 is enabled, but GODEBUG=http2client=0 is not injected in this process yet',
      proxyErrEmpty: 'Please enter a proxy URL first',
      proxyErrInvalidFormat: 'Invalid proxy URL format (supports http://, https://, socks5://, socks5h://)',
      proxyErrTimeout: 'Connection timed out',
      sshErrEmptyHost: 'Please enter an SSH host first',
    },
  };

  root.AGYPanelRemoteI18N = REMOTE_I18N;

  function localizeProxyReason(raw, t) {
    const s = String(raw || '');
    if (!s) return '';
    if (s === REMOTE_I18N['zh-CN'].proxyReasonNoArg) return t.proxyReasonNoArg;
    if (s === REMOTE_I18N['zh-CN'].proxyReasonHttp1) return t.proxyReasonHttp1;
    const m = /^当前生效代理 \(([^)]+)\) 与配置 \(([^)]+)\) 不一致$/.exec(s);
    if (m) return t.proxyReasonMismatch(m[1], m[2]);
    return s;
  }

  function localizeBackendError(raw, t) {
    const s = String(raw || '');
    if (!s) return '';
    if (s === '请先填写代理地址') return t.proxyErrEmpty;
    if (s === '连接超时') return t.proxyErrTimeout;
    if (s === '请先填写 SSH 主机名') return t.sshErrEmptyHost;
    if (s.startsWith('代理地址格式无效')) return t.proxyErrInvalidFormat;
    return s;
  }

  root.AGYPanelRemote = function initRemoteTab(app) {
    let lastSynced = { sshHost: '', proxyUrl: '', proxyBypass: 'localhost,127.0.0.1,::1' };
    let sshNoteState = { kind: 'idle' };
    let proxyNoteState = { kind: 'idle' };

    function getT() {
      const lang = app.getConfig?.()?.language || 'zh-CN';
      return lang === 'en' ? REMOTE_I18N.en : REMOTE_I18N['zh-CN'];
    }

    function renderNotes(t) {
      const sshNote = document.getElementById('ssh-note');
      if (sshNote) {
        if (sshNoteState.kind === 'idle') sshNote.textContent = t.sshIdle;
        else if (sshNoteState.kind === 'invalidHost') sshNote.textContent = t.sshInvalidHost;
        else if (sshNoteState.kind === 'syncing') sshNote.textContent = t.sshSyncing;
        else if (sshNoteState.kind === 'syncOk') {
          sshNote.textContent = t.sshSyncOk(sshNoteState.host, sshNoteState.count) +
            (sshNoteState.saveError ? t.sshSaveFail(sshNoteState.saveError) : '');
        }
        else if (sshNoteState.kind === 'syncFail') sshNote.textContent = t.sshSyncFail(localizeBackendError(sshNoteState.error, t));
        else if (sshNoteState.kind === 'syncEx') sshNote.textContent = t.sshSyncErr(localizeBackendError(sshNoteState.error, t));
      }
      const proxyNote = document.getElementById('proxy-note');
      if (proxyNote) {
        if (proxyNoteState.kind === 'idle') proxyNote.textContent = t.proxyIdle;
        else if (proxyNoteState.kind === 'testing') proxyNote.textContent = t.proxyTesting;
        else if (proxyNoteState.kind === 'testOk') proxyNote.textContent = t.proxyTestOk(proxyNoteState.host, proxyNoteState.port, proxyNoteState.ms);
        else if (proxyNoteState.kind === 'testFail') proxyNote.textContent = t.proxyTestFail(localizeBackendError(proxyNoteState.error, t));
        else if (proxyNoteState.kind === 'testEx') proxyNote.textContent = t.proxyTestErr(localizeBackendError(proxyNoteState.error, t));
        else if (proxyNoteState.kind === 'invalidUrl') proxyNote.textContent = t.proxyInvalidUrl;
        else if (proxyNoteState.kind === 'validationFail') proxyNote.textContent = t.proxyValidationFail;
      }
    }

    function syncLocale(cfg = app.getConfig?.() || {}) {
      const t = getT();
      const paneEl = document.getElementById('pane-remote');
      if (!paneEl) return;
      const sections = paneEl.querySelectorAll('.section');
      const sshSec = sections[0];
      const proxySec = sections[1];

      if (sshSec) {
        const titleEl = sshSec.querySelector('.section-title');
        if (titleEl) titleEl.textContent = t.sshSectionTitle;
        const rowName = sshSec.querySelector('.row-name');
        const rowDesc = sshSec.querySelector('.row-desc');
        if (rowName) rowName.textContent = t.sshEnableTitle;
        if (rowDesc) rowDesc.textContent = t.sshEnableDesc;
        const fieldLabel = sshSec.querySelector('.field-label');
        if (fieldLabel) fieldLabel.textContent = t.sshHostLabel;
        const inpSsh = document.getElementById('inp-ssh-host');
        if (inpSsh) inpSsh.placeholder = t.sshHostPlaceholder;
        const btnSave = document.getElementById('btn-ssh-save');
        const btnSync = document.getElementById('btn-ssh-sync');
        if (btnSave) btnSave.textContent = t.btnSshSave;
        if (btnSync) btnSync.textContent = t.btnSshSync;
      }

      if (proxySec) {
        const titleEl = proxySec.querySelector('.section-title');
        if (titleEl) titleEl.textContent = t.proxySectionTitle;
        const rowNames = proxySec.querySelectorAll('.row-name');
        const rowDescs = proxySec.querySelectorAll('.row-desc');
        if (rowNames[0]) rowNames[0].textContent = t.proxyEnableTitle;
        if (rowDescs[0]) rowDescs[0].textContent = t.proxyEnableDesc;
        if (rowNames[1]) rowNames[1].textContent = t.proxyH1Title;
        if (rowDescs[1]) rowDescs[1].textContent = t.proxyH1Desc;
        const fieldLabels = proxySec.querySelectorAll('.field-label');
        if (fieldLabels[0]) fieldLabels[0].textContent = t.proxyUrlLabel;
        if (fieldLabels[1]) fieldLabels[1].textContent = t.proxyBypassLabel;
        const inpProxy = document.getElementById('inp-proxy-url');
        if (inpProxy) inpProxy.placeholder = t.proxyUrlPlaceholder;
        const btnTest = document.getElementById('btn-proxy-test');
        const btnRelaunch = document.getElementById('btn-proxy-relaunch');
        if (btnTest) btnTest.textContent = t.btnProxyTest;
        if (btnRelaunch) btnRelaunch.textContent = t.btnProxyRelaunch;
        const summary = proxySec.querySelector('details summary');
        if (summary) summary.textContent = t.proxyAdvanced;
      }

      renderNotes(t);
      const sshBadge = document.getElementById('ssh-badge');
      if (sshBadge) sshBadge.textContent = cfg.sshRemoteStats ? t.badgeOn : t.badgeOff;
      const proxyBadge = document.getElementById('proxy-badge');
      if (proxyBadge) proxyBadge.textContent = cfg.proxyEnabled ? t.badgeOn : t.badgeOff;
    }

    function syncForm(cfg, { force = false, preserveDirty = false } = {}) {
      const t = getT();
      const paneEl = document.getElementById('pane-remote');
      const hasFocus = Boolean(paneEl && document.activeElement && paneEl.contains(document.activeElement));
      const inpSsh = document.getElementById('inp-ssh-host');
      const inpProxy = document.getElementById('inp-proxy-url');
      const inpBypass = document.getElementById('inp-proxy-bypass');

      const nextSsh = cfg.sshHost || '';
      const nextProxy = cfg.proxyUrl || '';
      const nextBypass = cfg.proxyBypass || 'localhost,127.0.0.1,::1';

      document.getElementById('sw-ssh-enabled').checked = Boolean(cfg.sshRemoteStats);
      if (force || !preserveDirty || (!hasFocus && inpSsh.value === lastSynced.sshHost)) {
        inpSsh.value = nextSsh;
        lastSynced.sshHost = nextSsh;
      }
      document.getElementById('ssh-badge').textContent = cfg.sshRemoteStats ? t.badgeOn : t.badgeOff;

      document.getElementById('sw-proxy-enabled').checked = Boolean(cfg.proxyEnabled);
      if (force || !preserveDirty || (!hasFocus && inpProxy.value === lastSynced.proxyUrl)) {
        inpProxy.value = nextProxy;
        lastSynced.proxyUrl = nextProxy;
      }
      if (inpBypass && (force || !preserveDirty || (!hasFocus && inpBypass.value === lastSynced.proxyBypass))) {
        inpBypass.value = nextBypass;
        lastSynced.proxyBypass = nextBypass;
      }
      const h1El = document.getElementById('sw-proxy-h1');
      if (h1El) h1El.checked = cfg.proxyForceHttp1 !== false;
      document.getElementById('proxy-badge').textContent = cfg.proxyEnabled ? t.badgeOn : t.badgeOff;

      const box = document.getElementById('proxy-runtime-box');
      const pr = app.getLastStatus?.()?.proxyRuntime;
      if (box) {
        if (!pr || !pr.inspected || (!pr.configured && !pr.active)) {
          box.style.display = 'none';
        } else if (pr.coldStartMismatch) {
          box.style.display = 'block';
          box.className = 'proxy-runtime-box is-warn';
          box.textContent = t.proxyColdWarn(localizeProxyReason(pr.reason, t));
        } else if (pr.active) {
          box.style.display = 'block';
          box.className = 'proxy-runtime-box is-ok';
          box.textContent = t.proxyRuntimeActive(pr.activeProxyMasked, pr.forceHttp1Active);
        } else {
          box.style.display = 'none';
        }
      }
      syncLocale(cfg);
    }

    async function loadSshHosts() {
      syncLocale(app.getConfig?.() || {});
      try {
        const res = await app.apiFetch('/api/ssh/hosts', { method: 'GET' });
        const d = await res.json();
        const dl = document.getElementById('ssh-host-list');
        dl.innerHTML = '';
        for (const h of d.hosts || []) {
          const o = document.createElement('option');
          o.value = h;
          dl.appendChild(o);
        }
      } catch {}
    }

    document.getElementById('sw-ssh-enabled').addEventListener('change', (ev) => app.saveOne('sshRemoteStats', ev.target.checked));
    document.getElementById('btn-ssh-save').addEventListener('click', () => app.saveOne('sshHost', document.getElementById('inp-ssh-host').value.trim()));
    document.getElementById('btn-ssh-sync').addEventListener('click', async () => {
      const t = getT();
      const host = document.getElementById('inp-ssh-host').value.trim();
      const saved = await app.saveUpdates({ sshHost: host, sshRemoteStats: true });
      if (!saved) {
        sshNoteState = { kind: 'invalidHost' };
        renderNotes(getT());
        return;
      }
      sshNoteState = { kind: 'syncing' };
      renderNotes(t);
      try {
        const res = await app.apiFetch('/api/ssh/sync', { method: 'POST', body: JSON.stringify({ host }) });
        const rawText = await res.text();
        let d = null;
        if (rawText) {
          try { d = JSON.parse(rawText); } catch {}
        }
        if (!d) throw new Error(res.ok ? getT().sshEmptyResp : `HTTP ${res.status}`);
        sshNoteState = d.ok
          ? { kind: 'syncOk', host: d.host, count: d.count, saveError: d.saveError || '' }
          : { kind: 'syncFail', error: d.error || '' };
      } catch (err) {
        sshNoteState = { kind: 'syncEx', error: err.message };
      }
      renderNotes(getT());
    });

    const saveProxyFields = async () => {
      const ok = await app.saveUpdates({
        proxyUrl: document.getElementById('inp-proxy-url').value.trim(),
        proxyBypass: document.getElementById('inp-proxy-bypass')?.value.trim() || 'localhost,127.0.0.1,::1',
      });
      if (ok && typeof app.refreshStatus === 'function') await app.refreshStatus();
      return ok;
    };

    document.getElementById('sw-proxy-enabled').addEventListener('change', async (ev) => {
      const ok = await app.saveUpdates({
        proxyEnabled: ev.target.checked,
        proxyUrl: document.getElementById('inp-proxy-url').value.trim(),
      });
      if (ok && typeof app.refreshStatus === 'function') await app.refreshStatus();
    });
    const inpProxyUrl = document.getElementById('inp-proxy-url');
    inpProxyUrl.addEventListener('change', saveProxyFields);
    inpProxyUrl.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter') saveProxyFields();
    });
    const inpProxyBypass = document.getElementById('inp-proxy-bypass');
    if (inpProxyBypass) inpProxyBypass.addEventListener('change', saveProxyFields);
    const swProxyH1 = document.getElementById('sw-proxy-h1');
    if (swProxyH1) {
      swProxyH1.addEventListener('change', async (ev) => {
        const ok = await app.saveOne('proxyForceHttp1', ev.target.checked);
        if (ok && typeof app.refreshStatus === 'function') await app.refreshStatus();
      });
    }
    document.getElementById('btn-proxy-test').addEventListener('click', async () => {
      const proxyUrl = document.getElementById('inp-proxy-url').value.trim();
      proxyNoteState = { kind: 'testing' };
      renderNotes(getT());
      try {
        const res = await app.apiFetch('/api/proxy/test', { method: 'POST', body: JSON.stringify({ proxyUrl }) });
        const rawText = await res.text();
        let d = null;
        if (rawText) {
          try { d = JSON.parse(rawText); } catch {}
        }
        if (!d) throw new Error(res.ok ? getT().sshEmptyResp : `HTTP ${res.status}`);
        proxyNoteState = d.ok
          ? { kind: 'testOk', host: d.host, port: d.port, ms: d.latencyMs }
          : { kind: 'testFail', error: d.error || '' };
      } catch (err) {
        proxyNoteState = { kind: 'testEx', error: err.message };
      }
      renderNotes(getT());
    });
    let proxyRelaunchBusy = false;
    const btnProxyRelaunch = document.getElementById('btn-proxy-relaunch');
    btnProxyRelaunch.addEventListener('click', async () => {
      if (proxyRelaunchBusy) return;
      const proxyUrl = document.getElementById('inp-proxy-url').value.trim();
      if (!proxyUrl || !/^(?:https?|socks5h?):\/\/.+/i.test(proxyUrl)) {
        proxyNoteState = { kind: 'invalidUrl' };
        renderNotes(getT());
        return;
      }
      proxyRelaunchBusy = true;
      btnProxyRelaunch.disabled = true;
      try {
        const saved = await app.saveUpdates({
          proxyEnabled: true,
          proxyUrl,
          proxyBypass: document.getElementById('inp-proxy-bypass')?.value.trim() || 'localhost,127.0.0.1,::1',
          proxyForceHttp1: swProxyH1 ? swProxyH1.checked : true,
        });
        if (!saved) {
          proxyNoteState = { kind: 'validationFail' };
          renderNotes(getT());
          return;
        }
        await app.postAction('/api/relaunch', 'btnRelaunch');
      } finally {
        setTimeout(() => {
          proxyRelaunchBusy = false;
          btnProxyRelaunch.disabled = false;
        }, 3000);
      }
    });

    return { syncForm, syncLocale, onActivate: loadSshHosts };
  };
})(typeof window !== 'undefined' ? window : globalThis);
