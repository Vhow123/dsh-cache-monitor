window.__ModuleLoader__.load({
  id: '@local/dsh-cache-monitor',
  factory(require) {
    const React = require('react');
    const ReactDOM = require('react-dom');
    const h = React.createElement;
    const { useCallback, useEffect, useRef, useState, useSyncExternalStore } = React;
    const NS = 'dshCacheMonitor';
    const zh = {
      title: '缓存监控', subtitle: '当前对话 · 每次请求', collapse: '收起', expand: '展开', refresh: '刷新',
      currentConversation: '当前对话', requests: '次请求', noSession: '未选择对话',
      noUsage: '尚无 Token 用量记录', cacheHit: '缓存命中率', cacheRead: '缓存读取',
      cacheWrite: '缓存写入', uncachedInput: '未命中输入', output: '输出', reasoning: '推理',
      prompt: '输入合计', request: '请求', showDetails: '查看请求明细', hideDetails: '收起请求明细',
      running: '运行中', emptyHint: '发送消息后，这里会显示当前对话的缓存命中情况。',
      partialHistory: '请求明细保留最近 500 条；汇总包含全部历史。', loading: '正在读取缓存数据…',
      loadError: '读取失败，点刷新重试', lastUpdated: '更新于',
    };
    const en = {
      title: 'Cache Monitor', subtitle: 'Current conversation · Every request', collapse: 'Collapse', expand: 'Expand', refresh: 'Refresh',
      currentConversation: 'Current conversation', requests: 'requests', noSession: 'No conversation selected',
      noUsage: 'No token usage recorded', cacheHit: 'Cache hit rate', cacheRead: 'Cache read',
      cacheWrite: 'Cache write', uncachedInput: 'Uncached input', output: 'Output', reasoning: 'Reasoning',
      prompt: 'Prompt total', request: 'Request', showDetails: 'Show request details', hideDetails: 'Hide request details',
      running: 'Running', emptyHint: 'Send a message to see cache hits for the current conversation.',
      partialHistory: 'The latest 500 request details are retained; totals include all history.', loading: 'Loading cache data…',
      loadError: 'Read failed. Refresh to retry.', lastUpdated: 'Updated',
    };

    const css = `
      .dcm-layer{flex:none;align-items:center;width:calc(100% + 4px);height:42px;margin:4px -2px;display:flex;position:relative;font-size:12px}
      .dcm-layer.dcm-rail{width:36px;height:36px;margin:0}
      .dcm-badge{box-sizing:border-box;width:100%;height:42px;color:var(--dsw-alias-label-primary);cursor:pointer;background:transparent;border:0;border-radius:12px;align-items:center;gap:8px;padding:0 10px 0 8px;font-family:inherit;font-size:14px;display:inline-flex;overflow:hidden}
      .dcm-badge:hover,.dcm-badge[data-active]{background:var(--dsw-alias-interactive-bg-hover)}
      .dcm-rail .dcm-badge{border-radius:50%;justify-content:center;gap:0;width:36px;height:36px;padding:0}
      .dcm-badge:focus-visible,.dcm-icon:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
      .dcm-badge-label{text-overflow:ellipsis;white-space:nowrap;min-width:0;overflow:hidden}
      .dcm-badge-rate{color:var(--dsw-alias-state-success-primary);font-variant-numeric:tabular-nums;flex:none;font-size:12px;font-weight:600;line-height:16px}
      .dcm-badge-rate.dcm-zero{color:var(--dsw-alias-label-secondary)}
      .dcm-badge-count{color:var(--dsw-alias-label-tertiary);font-variant-numeric:tabular-nums;flex:none;margin-left:auto;font-size:12px;line-height:16px}
      .dcm-panel{z-index:10000;box-sizing:border-box;border:0;background:var(--dsw-specific-menu,var(--dsw-alias-bg-overlay,var(--dsw-alias-bg-base)));backdrop-filter:var(--dsw-menu-backdrop-filter);box-shadow:var(--dsw-elevation-prominent,var(--dsw-shadow-lv2));width:360px;max-width:calc(100vw - 24px);max-height:68vh;color:var(--dsw-alias-label-primary);border-radius:12px;flex-direction:column;display:flex;position:fixed;bottom:176px;left:12px;overflow:hidden;font-size:11px;pointer-events:auto}
      .dcm-head{display:flex;align-items:center;gap:8px;min-height:44px;padding:9px 12px;border-bottom:1px solid var(--dsw-alias-border-l2);flex:none}
      .dcm-heading{min-width:0;flex:1}.dcm-title{font-size:13px;font-weight:500;line-height:20px}.dcm-subtitle{font-size:9px;color:var(--dsw-alias-label-tertiary);margin-top:1px}
      .dcm-icon{border:0;background:transparent;color:var(--dsw-alias-label-tertiary);border-radius:6px;width:26px;height:26px;cursor:pointer;font-size:14px;padding:0}
      .dcm-icon:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
      .dcm-body{min-height:0;overflow:auto;overscroll-behavior:contain}.dcm-summary{padding:9px 12px;border-bottom:1px solid var(--dsw-alias-border-l2)}
      .dcm-summary-line{display:flex;justify-content:space-between;align-items:baseline;gap:7px}.dcm-big{font-size:22px;font-weight:600;line-height:1.3;color:var(--dsw-alias-state-success-primary)}
      .dcm-muted{color:var(--dsw-alias-label-tertiary)}.dcm-secondary{color:var(--dsw-alias-label-secondary)}
      .dcm-section-title{padding:9px 12px 5px;font-size:10px;font-weight:500;color:var(--dsw-alias-label-tertiary)}
      .dcm-session{margin:0 10px 8px;border:1px solid var(--dsw-alias-border-l2);border-radius:9px;overflow:hidden;background:transparent}
      .dcm-session-main{width:100%;border:0;background:transparent;color:inherit;text-align:left;padding:8px 9px;cursor:pointer;display:block}
      .dcm-session-main:hover{background:var(--dsw-alias-interactive-bg-hover)}
      .dcm-session-top{display:flex;align-items:center;gap:5px}.dcm-name{font-weight:550;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1}
      .dcm-rate{font-size:12px;font-weight:650;color:var(--dsw-alias-state-success-primary);white-space:nowrap}.dcm-rate.dcm-zero{color:var(--dsw-alias-label-tertiary)}
      .dcm-chevron{color:var(--dsw-alias-label-tertiary);width:9px}.dcm-session-stats{display:flex;gap:9px;margin-top:5px;color:var(--dsw-alias-label-secondary);font-size:10px}
      .dcm-running{color:var(--dsw-alias-brand-primary);font-size:9px;white-space:nowrap}.dcm-dot{width:5px;height:5px;background:var(--dsw-alias-brand-primary);border-radius:50%;display:inline-block;margin-right:3px}
      .dcm-details{border-top:1px solid var(--dsw-alias-border-l2);padding:9px;background:color-mix(in srgb,var(--dsw-alias-label-primary) 2%,transparent)}
      .dcm-metrics{display:grid;grid-template-columns:1fr 1fr;gap:5px 9px;margin-bottom:8px}.dcm-metric{display:flex;justify-content:space-between;gap:4px}.dcm-metric span:first-child{color:var(--dsw-alias-label-tertiary)}
      .dcm-request{padding:7px 0;border-top:1px solid var(--dsw-alias-border-l2)}.dcm-request:first-of-type{border-top:0}
      .dcm-request-head{display:flex;align-items:center;gap:5px;margin-bottom:5px}.dcm-request-id{font-weight:600;flex:1}.dcm-request-kind{color:var(--dsw-alias-label-tertiary);font-size:9px}
      .dcm-token-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}.dcm-token{padding:4px 5px;border-radius:5px;background:var(--dsw-alias-bg-layer-3);min-width:0}
      .dcm-token-label{font-size:9px;color:var(--dsw-alias-label-tertiary);white-space:nowrap}.dcm-token-value{font-size:10px;margin-top:2px;font-variant-numeric:tabular-nums;white-space:nowrap}
      .dcm-empty{padding:18px 12px;text-align:center;color:var(--dsw-alias-label-tertiary);line-height:1.6}.dcm-foot{padding:7px 12px;color:var(--dsw-alias-label-tertiary);font-size:9px;border-top:1px solid var(--dsw-alias-border-l2)}
      .dcm-error{padding:7px 12px;color:var(--dsw-alias-state-error-primary);border-bottom:1px solid var(--dsw-alias-border-l2)}
      @media(max-width:700px){.dcm-panel{left:8px;bottom:128px;max-height:62vh}}
    `;

    function number(value) { return (value ?? 0).toLocaleString(); }
    function compact(value) {
      const n = value ?? 0;
      if (n >= 1000000) return `${(n / 1000000).toFixed(n >= 10000000 ? 1 : 2)}M`;
      if (n >= 10000) return `${(n / 1000).toFixed(1)}K`;
      return number(n);
    }
    function hitRate(usage) {
      const prompt = (usage?.cacheReadTokens ?? 0) + (usage?.uncachedInputTokens ?? 0);
      return prompt > 0 ? (usage.cacheReadTokens / prompt) * 100 : 0;
    }
    function percent(usage) { return `${hitRate(usage).toFixed(1)}%`; }
    function emptyProjection() {
      return { totals: { uncachedInputTokens: 0, outputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0, reasoningTokens: 0 }, requestCount: 0, requests: [] };
    }
    function Metric({ label, value }) {
      return h('div', { className: 'dcm-metric' }, h('span', null, label), h('span', null, number(value)));
    }
    function Token({ label, value }) {
      return h('div', { className: 'dcm-token' }, h('div', { className: 'dcm-token-label' }, label), h('div', { className: 'dcm-token-value' }, compact(value)));
    }
    function RequestRow({ request, index, count, t }) {
      return h('div', { className: 'dcm-request' },
        h('div', { className: 'dcm-request-head' },
          h('span', { className: 'dcm-request-id' }, `${t('request')} #${count - index}`),
          h('span', { className: 'dcm-request-kind' }, `T${request.turn + 1} · S${request.step + 1}`),
          h('span', { className: `dcm-rate${hitRate(request) === 0 ? ' dcm-zero' : ''}` }, percent(request))),
        h('div', { className: 'dcm-token-grid' },
          h(Token, { label: t('cacheRead'), value: request.cacheReadTokens }),
          h(Token, { label: t('uncachedInput'), value: request.uncachedInputTokens }),
          h(Token, { label: t('cacheWrite'), value: request.cacheWriteTokens }),
          h(Token, { label: t('output'), value: request.outputTokens }),
          h(Token, { label: t('reasoning'), value: request.reasoningTokens }),
          h(Token, { label: t('prompt'), value: request.cacheReadTokens + request.uncachedInputTokens + request.cacheWriteTokens })));
    }
    function CurrentSession({ session, projection, expanded, onToggle, t }) {
      const totals = projection?.totals ?? emptyProjection().totals;
      const requests = projection?.requests ?? [];
      const title = session.displayTitle || session.title || session.id;
      return h('article', { className: 'dcm-session' },
        h('button', { className: 'dcm-session-main', type: 'button', onClick: onToggle,
          'aria-expanded': expanded, 'aria-label': `${title} · ${expanded ? t('hideDetails') : t('showDetails')}` },
          h('div', { className: 'dcm-session-top' },
            h('span', { className: 'dcm-chevron' }, expanded ? '▾' : '▸'),
            h('span', { className: 'dcm-name', title }, session.parentId ? `↳ ${title}` : title),
            session.running && h('span', { className: 'dcm-running', title: t('running') }, h('span', { className: 'dcm-dot' }), t('running')),
            h('span', { className: `dcm-rate${hitRate(totals) === 0 ? ' dcm-zero' : ''}` }, percent(totals))),
          h('div', { className: 'dcm-session-stats' },
            h('span', null, `${projection?.requestCount ?? requests.length} ${t('requests')}`),
            h('span', null, `${t('cacheRead')} ${compact(totals.cacheReadTokens)}`),
            h('span', null, `${t('output')} ${compact(totals.outputTokens)}`))),
        expanded && h('div', { className: 'dcm-details' },
          h('div', { className: 'dcm-metrics' },
            h(Metric, { label: t('cacheRead'), value: totals.cacheReadTokens }),
            h(Metric, { label: t('uncachedInput'), value: totals.uncachedInputTokens }),
            h(Metric, { label: t('cacheWrite'), value: totals.cacheWriteTokens }),
            h(Metric, { label: t('output'), value: totals.outputTokens }),
            h(Metric, { label: t('reasoning'), value: totals.reasoningTokens }),
            h(Metric, { label: t('prompt'), value: totals.cacheReadTokens + totals.uncachedInputTokens + totals.cacheWriteTokens })),
          requests.length === 0 ? h('div', { className: 'dcm-empty' }, t('noUsage'))
            : [...requests].reverse().map((request, index) => h(RequestRow, { key: `${request.seq}-${request.turn}-${request.step}`, request, index, count: requests.length, t }))));
    }

    return {
      inject: ['slots', 'locale', 'remote', 'remote.session'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'cache-monitor: dictionaries');
        const t = ctx.locale.bind(NS);
        function CacheMonitor({ useSessions, wide }) {
          useSyncExternalStore(useCallback((listener) => ctx.locale.subscribe(listener), []), () => ctx.locale.getSnapshot().revision);
          const list = useSessions((state) => state);
          const currentSession = Object.values(list.byId).find((session) => (session.retainedBy?.mainView ?? 0) > 0 && !session.blank);
          const sessionId = currentSession?.id;
          const [open, setOpen] = useState(false);
          const [expanded, setExpanded] = useState(false);
          const [projection, setProjection] = useState(null);
          const [loading, setLoading] = useState(false);
          const [failed, setFailed] = useState(false);
          const [updatedAt, setUpdatedAt] = useState(null);
          const requestSerial = useRef(0);
          const layerRef = useRef(null);
          const panelRef = useRef(null);

          useEffect(() => {
            if (!open) return undefined;
            const onPointerDown = (event) => {
              if (!layerRef.current?.contains(event.target) && !panelRef.current?.contains(event.target)) setOpen(false);
            };
            const onKeyDown = (event) => { if (event.key === 'Escape') setOpen(false); };
            document.addEventListener('pointerdown', onPointerDown);
            document.addEventListener('keydown', onKeyDown);
            return () => {
              document.removeEventListener('pointerdown', onPointerDown);
              document.removeEventListener('keydown', onKeyDown);
            };
          }, [open]);

          useEffect(() => { setProjection(null); setExpanded(false); setFailed(false); }, [sessionId]);
          const refresh = useCallback(async () => {
            if (!sessionId) { setProjection(null); setUpdatedAt(Date.now()); return; }
            const serial = ++requestSerial.current;
            setLoading(true);
            try {
              const result = await ctx.remote.session.projections({ sessionId });
              if (!result.ok) throw result.error;
              if (serial !== requestSerial.current) return;
              setProjection(result.value?.values?.cacheMonitor ?? emptyProjection());
              setFailed(false);
            } catch { if (serial === requestSerial.current) setFailed(true); }
            if (serial === requestSerial.current) { setUpdatedAt(Date.now()); setLoading(false); }
          }, [sessionId]);
          useEffect(() => { void refresh(); }, [refresh]);
          useEffect(() => {
            const timer = window.setInterval(() => { void refresh(); }, 8000);
            return () => { window.clearInterval(timer); requestSerial.current += 1; };
          }, [refresh]);
          useEffect(() => {
            const live = currentSession?.projectionValues?.cacheMonitor ?? list.projectionsBySession?.[sessionId]?.values?.cacheMonitor;
            if (live) setProjection(live);
          }, [currentSession?.projectionValues?.cacheMonitor, list.projectionsBySession, sessionId]);

          const totals = projection?.totals ?? emptyProjection().totals;
          const icon = h('svg', { viewBox: '0 0 16 16', width: wide ? 16 : 18, height: wide ? 16 : 18, fill: 'none', stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
            h('path', { d: 'M2.5 13.5h11M4.5 13.5V8.5m4 5V4.5m4 9v-3' }));
          return h('div', { ref: layerRef, className: `dcm-layer${wide ? '' : ' dcm-rail'}` },
            h('style', null, css),
            open && ReactDOM.createPortal(h('section', { ref: panelRef, className: 'dcm-panel', 'data-cache-monitor-panel': true, 'aria-label': t('title') },
              h('header', { className: 'dcm-head' },
                icon,
                h('div', { className: 'dcm-heading' }, h('div', { className: 'dcm-title' }, t('title')), h('div', { className: 'dcm-subtitle' }, t('subtitle'))),
                h('button', { className: 'dcm-icon', type: 'button', title: t('refresh'), 'aria-label': t('refresh'), onClick: () => void refresh() }, loading ? '⋯' : '↻'),
                h('button', { className: 'dcm-icon', type: 'button', title: t('collapse'), 'aria-label': t('collapse'), onClick: () => setOpen(false) }, '×')),
              h('div', { className: 'dcm-body' },
                h('section', { className: 'dcm-summary' },
                  h('div', { className: 'dcm-summary-line' }, h('span', { className: 'dcm-secondary' }, t('cacheHit')), h('strong', { className: 'dcm-big' }, percent(totals))),
                  h('div', { className: 'dcm-summary-line' },
                    h('span', { className: 'dcm-muted' }, `${projection?.requestCount ?? 0} ${t('requests')}`),
                    h('span', { className: 'dcm-secondary' }, `${t('cacheRead')} ${compact(totals.cacheReadTokens)}`))),
                failed && h('div', { className: 'dcm-error' }, t('loadError')),
                h('div', { className: 'dcm-section-title' }, t('currentConversation')),
                !currentSession ? h('div', { className: 'dcm-empty' }, t('noSession'), h('br'), t('emptyHint'))
                  : h(CurrentSession, { session: currentSession, projection, expanded, onToggle: () => setExpanded((value) => !value), t })),
              h('footer', { className: 'dcm-foot' }, t('partialHistory'), updatedAt && h('div', null, `${t('lastUpdated')} ${new Date(updatedAt).toLocaleTimeString()}`))), document.body),
            h('button', {
              type: 'button', className: 'dcm-badge', 'data-cache-monitor-badge': true, 'data-active': open || undefined,
              'aria-label': `${t('title')} ${percent(totals)}`, 'aria-expanded': open, onClick: () => setOpen((value) => !value),
            },
              icon,
              wide && h(React.Fragment, null,
                h('span', { className: 'dcm-badge-label' }, t('title')),
                h('span', { className: `dcm-badge-rate${hitRate(totals) === 0 ? ' dcm-zero' : ''}` }, percent(totals)),
                h('span', { className: 'dcm-badge-count' }, `${projection?.requestCount ?? 0} ${t('requests')}`))));
        }
        ctx.slots.inject('sidebar.footer.action', () => ctx.slots.register({
          name: 'sidebar.footer.action', id: 'dsh-cache-monitor', locale: NS, order: 20,
        }, CacheMonitor));
      },
    };
  },
});
