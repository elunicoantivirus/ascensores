// ============================================================================
//  CINE 2.0 · núcleo reutilizable
//  Overlay a pantalla completa con escena real, ficha lateral / hoja inferior,
//  reproductor por tomas, capítulos, velocidad, pausa real, narración opcional
//  (con la voz activa, cada toma espera a que la locución termine antes de
//  avanzar), modo «Explorar» con los controles reales de la web y resumen final.
//
//  Contrato:
//    createCine({ project, brand, shots, adapter, theme, summary, css, label })
//    shots[i] = { chapter, title, lede, text, idea, source, control, duration,
//                 focus:[], captions:[], apply(ctx) }
//    adapter  = { ready?, mount(host), unmount(), apply(shot, ctx),
//                 setFrozen?(bool), resize?(), exploreScroll?(), onClose?() }
//
//  Todos los textos y cifras salen del guion de cada proyecto. El núcleo no
//  conoce ningún dato técnico: solo presenta y dirige lo que el adaptador aplica
//  sobre la escena y los controles reales.
// ============================================================================

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const SPEEDS = [0.75, 1, 1.5];
const SPEED_LABEL = { 0.75: '0,75×', 1: '1×', 1.5: '1,5×' };

export const nextFrames = (n = 2) => new Promise(res => {
  let i = 0;
  const step = () => { i += 1; if (i >= n) res(); else requestAnimationFrame(step); };
  requestAnimationFrame(step);
});

const fmtTime = (s) => {
  const t = Math.max(0, Math.round(s));
  const m = Math.floor(t / 60);
  const r = t % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
};

const sentenceSplit = (text) => {
  const out = String(text || '').replace(/\s+/g, ' ').trim().match(/[^.!?…]+[.!?…]+(?:\s|$)|[^.!?…]+$/g);
  return (out || [text]).map(s => s.trim()).filter(Boolean);
};

const ICON = {
  film: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M7 5v14M17 5v14M3 9.5h4M3 14.5h4M17 9.5h4M17 14.5h4"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none"/><rect x="13.5" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none"/></svg>',
  prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5v14"/><path d="M19 5.5v13L9 12z" fill="currentColor" stroke="none"/></svg>',
  next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 5v14"/><path d="M5 5.5v13L15 12z" fill="currentColor" stroke="none"/></svg>',
  replay: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4.5V9h4.5"/></svg>',
  voice: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.2L12 18V6L7.2 9.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.6 7.6 0 0 1 0 11"/></svg>',
  voiceOff: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.2L12 18V6L7.2 9.5z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>',
  explore: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg>',
  expand: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/></svg>',
  shrink: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h5V4M20 9h-5V4M4 15h5v5M20 15h-5v5"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  doc: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5h7l4 4v13H7z"/><path d="M14 3.5v4h4M9.5 12h5M9.5 15.5h5"/></svg>',
  key: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.3 4.8 5.2.7-3.8 3.6.9 5.2-4.6-2.5-4.6 2.5.9-5.2L4.5 9l5.2-.7z"/></svg>',
  sliders: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg>',
  exit: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4H5v16h5M14 8l4 4-4 4M8 12h10"/></svg>',
};

const CSS = String.raw`
.cine2{--c2-accent:#ffb703;--c2-accent2:#4fd1ff;--c2-on-accent:#12100a;--c2-sheet-bg:#0e1522;--c2-sheet-fg:#f3f6fb;--c2-sheet-mut:#9fb0c5;--c2-sheet-line:rgba(255,255,255,.13);--c2-sheet-soft:rgba(255,255,255,.055);--c2-foot-bg:rgba(255,255,255,.035);--c2-font:"Segoe UI",system-ui,-apple-system,sans-serif;--c2-mono:ui-monospace,SFMono-Regular,Consolas,monospace;
  position:fixed;inset:0;z-index:2147483000;height:100vh;height:100dvh;width:100%;display:grid;grid-template-columns:minmax(0,1fr) clamp(350px,34vw,450px);background:#05080e;color:var(--c2-sheet-fg);font-family:var(--c2-font);-webkit-font-smoothing:antialiased;text-align:left;line-height:1.45;font-size:15px;isolation:isolate}
.cine2[hidden]{display:none!important}
.cine2 *,.cine2 *::before,.cine2 *::after{box-sizing:border-box}
.cine2 [hidden]{display:none!important}
.cine2 button{font-family:inherit}
.cine2 svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
.cine2 :focus-visible{outline:2px solid var(--c2-accent);outline-offset:2px}
@supports (height:100dvh){.cine2{height:100dvh}}

/* ---------- escena ---------- */
.c2-stage{position:relative;min-width:0;min-height:0;overflow:hidden;background:radial-gradient(120% 90% at 50% 8%,#172741 0%,#080d16 62%,#04060a 100%)}
.c2-host{position:absolute;inset:0;overflow:hidden}
.c2-host>*{max-width:none}
.c2-host::after{content:"";position:absolute;inset:0;z-index:3;pointer-events:none;background:radial-gradient(120% 95% at 50% 46%,transparent 56%,rgba(3,6,11,.36) 100%)}
.c2-top{position:absolute;left:0;right:0;top:0;z-index:8;display:flex;align-items:flex-start;justify-content:space-between;gap:10px;padding:14px 16px;pointer-events:none}
.c2-top>*{pointer-events:auto}
.c2-brandpill{display:inline-flex;align-items:center;gap:8px;height:32px;padding:0 12px;border-radius:999px;background:rgba(7,11,19,.62);border:1px solid rgba(255,255,255,.15);color:#f5f8fd;font:700 11px/1 var(--c2-font);letter-spacing:.12em;text-transform:uppercase;white-space:nowrap;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}
.c2-brandpill svg{width:15px;height:15px;color:var(--c2-accent)}
.c2-brandpill i{width:6px;height:6px;border-radius:50%;background:var(--c2-accent);box-shadow:0 0 0 3px rgba(255,255,255,.12);flex:none}
.c2-brandpill b{font-weight:800;color:#fff}
.c2-top-actions{display:flex;align-items:center;gap:7px}
.c2-glass{display:inline-flex;align-items:center;justify-content:center;gap:7px;height:32px;padding:0 11px;border-radius:10px;border:1px solid rgba(255,255,255,.16);background:rgba(7,11,19,.6);color:#f2f6fc;font:650 11.5px/1 var(--c2-font);cursor:pointer;white-space:nowrap;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);transition:background .16s ease,border-color .16s ease}
.c2-glass:hover{background:rgba(16,25,40,.82);border-color:rgba(255,255,255,.3)}
.c2-glass.icon{width:32px;padding:0}
.c2-glass[aria-pressed="true"]{border-color:var(--c2-accent);color:#fff;background:rgba(10,16,27,.82)}
.c2-glass[aria-pressed="true"] svg{color:var(--c2-accent)}
.c2-focus{position:absolute;z-index:7;left:16px;top:58px;display:flex;flex-direction:column;align-items:flex-start;gap:6px;max-width:min(290px,46%);pointer-events:none}
.c2-focus:empty{display:none}
.c2-fchip{display:inline-flex;align-items:center;gap:8px;max-width:100%;padding:6px 11px 6px 9px;border-radius:11px;background:rgba(7,11,19,.66);border:1px solid rgba(255,255,255,.14);color:#f4f7fc;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 8px 22px -12px rgba(0,0,0,.7)}
.c2-fchip i{width:8px;height:8px;border-radius:50%;background:var(--c2-accent);box-shadow:0 0 0 3px rgba(255,255,255,.12);flex:none}
.c2-fchip span{display:flex;flex-direction:column;min-width:0}
.c2-fchip b{font:650 11.5px/1.25 var(--c2-font);letter-spacing:.005em}
.c2-fchip small{font:500 10px/1.3 var(--c2-font);color:#b8c6da}
.c2-fchip.tone-2 i{background:var(--c2-accent2)}
.c2-fchip.tone-3 i{background:#62d99f}
.c2-caption{position:absolute;z-index:9;left:50%;bottom:16px;transform:translateX(-50%);width:max-content;max-width:min(760px,calc(100% - 32px));padding:9px 16px 10px;border-radius:13px;background:rgba(4,8,14,.74);border:1px solid rgba(255,255,255,.13);color:#f7f9fd;font:500 clamp(13px,1.02vw,15.5px)/1.45 var(--c2-font);text-align:center;text-wrap:balance;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 14px 34px -18px rgba(0,0,0,.8);opacity:1;transition:opacity .22s ease}
.c2-caption:empty{opacity:0;padding:0;border:0;background:transparent}
.c2-caption b{display:block;font:700 9px/1 var(--c2-mono);letter-spacing:.16em;color:var(--c2-accent);margin-bottom:5px;text-transform:uppercase}
.c2-pausechip{position:absolute;z-index:10;left:50%;top:14px;transform:translateX(-50%);display:none;align-items:center;gap:8px;height:34px;padding:0 15px 0 11px;border-radius:999px;border:1px solid rgba(255,255,255,.2);background:rgba(7,11,19,.8);color:#fff;font:650 12px/1 var(--c2-font);cursor:pointer;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 10px 26px -14px rgba(0,0,0,.8);white-space:nowrap}
.c2-pausechip:hover{border-color:var(--c2-accent)}
.c2-pausechip svg{width:15px;height:15px;color:var(--c2-accent)}
.cine2[data-playing="false"]:not([data-exploring="true"]):not([data-finished="true"]):not([data-open="false"]):not([data-loading="true"]) .c2-pausechip{display:inline-flex}
.c2-loading{position:absolute;z-index:11;left:50%;top:14px;transform:translateX(-50%);display:none;align-items:center;gap:8px;height:32px;padding:0 13px;border-radius:999px;background:rgba(7,11,19,.78);border:1px solid rgba(255,255,255,.16);color:#e9f0fb;font:600 11px/1 var(--c2-font);letter-spacing:.02em;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
.c2-loading i{width:11px;height:11px;border-radius:50%;border:2px solid rgba(255,255,255,.25);border-top-color:var(--c2-accent);animation:c2spin .8s linear infinite}
.cine2[data-loading="true"] .c2-loading{display:inline-flex}
.cine2[data-loading="true"] .c2-pausechip{display:none!important}
@keyframes c2spin{to{transform:rotate(360deg)}}
.c2-notice{position:absolute;z-index:12;left:50%;top:56px;transform:translateX(-50%);max-width:min(560px,calc(100% - 32px));padding:8px 14px;border-radius:11px;background:rgba(7,11,19,.88);border:1px solid rgba(255,255,255,.18);color:#eef4fc;font:600 12px/1.4 var(--c2-font);text-align:center;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 12px 30px -16px rgba(0,0,0,.8)}
.c2-notice:empty{display:none}
.c2-vignette{position:absolute;inset:0;z-index:2;pointer-events:none;box-shadow:inset 0 0 140px 20px rgba(2,5,10,.45)}

/* ---------- ficha lateral ---------- */
.c2-sheet{position:relative;z-index:12;display:flex;flex-direction:column;min-width:0;min-height:0;background:var(--c2-sheet-bg);color:var(--c2-sheet-fg);border-left:1px solid var(--c2-sheet-line);box-shadow:-30px 0 60px -40px rgba(0,0,0,.7)}
.c2-sheet::before{content:"";position:absolute;left:0;right:0;top:0;height:3px;background:linear-gradient(90deg,var(--c2-accent),var(--c2-accent2));z-index:2}
.c2-main{display:flex;flex-direction:column;min-height:0;flex:1}
.c2-shotview{display:flex;flex-direction:column;min-height:0;flex:1}
.c2-head{padding:22px 24px 10px;flex:none}
.c2-meta{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:10px}
.c2-chapter{display:inline-flex;align-items:center;gap:8px;min-width:0;font:700 10.5px/1 var(--c2-font);letter-spacing:.13em;text-transform:uppercase;color:var(--c2-accent)}
.c2-chapter em{display:inline-flex;align-items:center;justify-content:center;height:20px;min-width:24px;padding:0 6px;border-radius:6px;background:var(--c2-sheet-fg);color:var(--c2-sheet-bg);font:800 10.5px/1 var(--c2-mono);letter-spacing:.04em;font-style:normal}
.c2-chapter span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--c2-sheet-fg);opacity:.86}
.c2-counter{font:600 10.5px/1 var(--c2-mono);letter-spacing:.06em;color:var(--c2-sheet-mut);white-space:nowrap;flex:none}
.c2-title{margin:0 0 8px;font:800 clamp(22px,2.05vw,31px)/1.12 var(--c2-font);letter-spacing:-.022em;color:var(--c2-sheet-fg);text-wrap:balance}
.c2-lede{margin:0;font:500 14.5px/1.5 var(--c2-font);color:var(--c2-sheet-mut);text-wrap:pretty}
.c2-error{margin:10px 0 0;padding:9px 12px;border-radius:10px;background:rgba(215,25,45,.12);border:1px solid rgba(215,25,45,.38);color:var(--c2-sheet-fg);font:600 12px/1.45 var(--c2-font)}
.c2-body{padding:8px 24px 16px;overflow-y:auto;flex:1;min-height:0;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:var(--c2-sheet-line) transparent}
.c2-body::-webkit-scrollbar{width:7px}
.c2-body::-webkit-scrollbar-thumb{background:var(--c2-sheet-line);border-radius:8px}
.c2-text{margin:0 0 14px;font:450 15px/1.62 var(--c2-font);color:var(--c2-sheet-fg);opacity:.94;text-wrap:pretty}
.c2-idea{margin:0 0 12px;padding:12px 14px 12px 15px;border-radius:13px;background:var(--c2-sheet-soft);border-left:3px solid var(--c2-accent)}
.c2-kicker{display:flex;align-items:center;gap:6px;font:750 9.5px/1 var(--c2-mono);letter-spacing:.14em;text-transform:uppercase;color:var(--c2-accent);margin-bottom:7px}
.c2-kicker svg{width:13px;height:13px}
.c2-idea p{margin:0;font:600 13.5px/1.5 var(--c2-font);color:var(--c2-sheet-fg)}
.c2-real{display:flex;align-items:flex-start;gap:9px;margin:0 0 12px;padding:10px 12px;border-radius:12px;border:1px dashed var(--c2-sheet-line);color:var(--c2-sheet-mut);font:550 12.5px/1.45 var(--c2-font)}
.c2-real svg{width:15px;height:15px;margin-top:1px;color:var(--c2-accent2);flex:none}
.c2-real b{color:var(--c2-sheet-fg);font-weight:700}
.c2-source{display:flex;align-items:flex-start;gap:9px;margin:2px 0 0;padding-top:12px;border-top:1px dashed var(--c2-sheet-line)}
.c2-source>svg{width:15px;height:15px;margin-top:1px;color:var(--c2-sheet-mut);flex:none}
.c2-source div{min-width:0}
.c2-source span{display:block;font:750 9px/1 var(--c2-mono);letter-spacing:.14em;text-transform:uppercase;color:var(--c2-sheet-mut);margin-bottom:4px}
.c2-source p{margin:0;font:550 12px/1.45 var(--c2-font);color:var(--c2-sheet-mut)}

/* ---------- resumen ---------- */
.c2-summary{display:flex;flex-direction:column;flex:1;min-height:0;overflow-y:auto;padding:12px 24px 8px;scrollbar-width:thin}
.c2-summary .c2-kicker{margin-bottom:4px}
.c2-summary h2{margin:0 0 5px;font:800 clamp(24px,2.2vw,31px)/1.06 var(--c2-font);letter-spacing:-.025em;text-wrap:balance}
.c2-summary>p{margin:0 0 9px;font:500 13.5px/1.48 var(--c2-font);color:var(--c2-sheet-mut)}
.c2-ideas{list-style:none;margin:0 0 9px;padding:0;display:flex;flex-direction:column;gap:4px}
.c2-ideas li{display:flex;gap:10px;padding:5px 11px;border-radius:11px;background:var(--c2-sheet-soft);border:1px solid transparent}
.c2-ideas li button{all:unset;display:flex;gap:10px;width:100%;cursor:pointer;border-radius:8px}
.c2-ideas li button:focus-visible{outline:2px solid var(--c2-accent);outline-offset:4px}
.c2-ideas em{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:7px;background:var(--c2-accent);color:var(--c2-on-accent);font:800 9.5px/1 var(--c2-mono);font-style:normal;flex:none;align-self:center}
.c2-ideas b{display:block;font:700 10.5px/1.3 var(--c2-font);letter-spacing:.02em;text-transform:uppercase;color:var(--c2-sheet-mut);margin-bottom:1px}
.c2-ideas span{display:block;font:600 12.5px/1.4 var(--c2-font);color:var(--c2-sheet-fg)}
.c2-sum-actions{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 6px}
.c2-sum-actions .c2-btn{height:40px}
.c2-sum-actions .c2-btn.primary{background:var(--c2-accent);border-color:var(--c2-accent);color:var(--c2-on-accent);font-weight:750}
.c2-sum-actions .c2-btn.primary:hover{filter:brightness(1.07)}
.c2-sum-src{margin:0;font:500 11px/1.45 var(--c2-font);color:var(--c2-sheet-mut)}

/* ---------- reproductor ---------- */
.c2-player{flex:none;padding:10px 20px 13px;border-top:1px solid var(--c2-sheet-line);background:var(--c2-foot-bg)}
.c2-chapters{display:flex;gap:6px;overflow-x:auto;padding:0 0 9px;scrollbar-width:none}
.c2-chapters::-webkit-scrollbar{display:none}
.c2-ch{display:inline-flex;align-items:center;gap:6px;height:25px;padding:0 10px;border-radius:999px;border:1px solid var(--c2-sheet-line);background:transparent;color:var(--c2-sheet-mut);font:650 10.5px/1 var(--c2-font);white-space:nowrap;cursor:pointer;flex:none;transition:background .16s ease,color .16s ease,border-color .16s ease}
.c2-ch em{font:800 9.5px/1 var(--c2-mono);font-style:normal;opacity:.7}
.c2-ch:hover{color:var(--c2-sheet-fg);border-color:var(--c2-sheet-fg)}
.c2-ch[aria-current="true"]{background:var(--c2-sheet-fg);border-color:var(--c2-sheet-fg);color:var(--c2-sheet-bg)}
.c2-prog{position:relative;height:16px;display:flex;align-items:center;cursor:pointer;touch-action:none;border-radius:6px}
.c2-prog-track{position:relative;height:5px;width:100%;border-radius:99px;background:var(--c2-sheet-line);overflow:hidden}
.c2-prog-fill{position:absolute;left:0;top:0;bottom:0;width:0%;border-radius:99px;background:linear-gradient(90deg,var(--c2-accent),var(--c2-accent2));transition:width .12s linear}
.c2-prog:hover .c2-prog-track{height:7px}
.c2-prog-track{transition:height .15s ease}
.c2-time{display:flex;justify-content:space-between;align-items:center;gap:10px;margin:1px 0 8px;font:600 10.5px/1.2 var(--c2-mono);letter-spacing:.02em;color:var(--c2-sheet-mut);font-variant-numeric:tabular-nums}
.c2-time b{color:var(--c2-sheet-fg);font-weight:700}
.c2-transport{display:flex;align-items:center;gap:6px}
.c2-spacer{flex:1}
.c2-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:38px;padding:0 10px;border-radius:11px;border:1px solid var(--c2-sheet-line);background:transparent;color:var(--c2-sheet-fg);font:650 12px/1 var(--c2-font);cursor:pointer;white-space:nowrap;flex:none;transition:background .16s ease,border-color .16s ease,color .16s ease,filter .16s ease}
.c2-btn:hover{background:var(--c2-sheet-soft)}
.c2-btn:active{transform:translateY(1px)}
.c2-btn.icon{width:38px;padding:0}
.c2-btn.small{height:34px;padding:0 9px;font-size:11.5px}
.c2-btn.play{width:46px;height:46px;border-radius:50%;background:var(--c2-accent);border-color:var(--c2-accent);color:var(--c2-on-accent);box-shadow:0 10px 24px -12px rgba(0,0,0,.65)}
.c2-btn.play:hover{background:var(--c2-accent);filter:brightness(1.08)}
.c2-btn.play svg{width:19px;height:19px}
.c2-btn.speed{min-width:46px;font-family:var(--c2-mono);font-size:11.5px;font-variant-numeric:tabular-nums}
.c2-btn.voice[aria-pressed="true"]{border-color:var(--c2-accent);color:var(--c2-accent);background:var(--c2-sheet-soft)}
.c2-btn.voice:disabled{opacity:.38;cursor:not-allowed}
.c2-btn.explore{border-color:var(--c2-accent);color:var(--c2-accent);padding:0 11px}
.c2-btn.explore:hover{background:var(--c2-accent);color:var(--c2-on-accent)}
.c2-btn.explore .lbl-long{display:none}
.c2-keys{margin:7px 0 0;font:500 10px/1.35 var(--c2-mono);color:var(--c2-sheet-mut);opacity:.78;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.c2-keys kbd{font:inherit;padding:1px 4px;border-radius:4px;border:1px solid var(--c2-sheet-line);background:var(--c2-sheet-soft);color:var(--c2-sheet-fg)}

/* ---------- modo explorar ---------- */
.cine2.is-exploring{display:block;background:transparent;pointer-events:none;z-index:2147482900}
.cine2.is-exploring .c2-stage,.cine2.is-exploring .c2-sheet{display:none!important}
.c2-explorebar{display:none}
.cine2.is-exploring .c2-explorebar{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:2147483000;display:flex;align-items:center;gap:12px;max-width:calc(100vw - 24px);padding:8px 10px 8px 14px;border-radius:999px;background:rgba(8,12,20,.92);border:1px solid rgba(255,255,255,.18);color:#f3f7fd;box-shadow:0 22px 50px -18px rgba(0,0,0,.85);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);pointer-events:auto;font-family:var(--c2-font)}
.c2-explorebar .eb-dot{width:8px;height:8px;border-radius:50%;background:var(--c2-accent);box-shadow:0 0 0 4px rgba(255,255,255,.1);flex:none}
.c2-explorebar .eb-txt{display:flex;flex-direction:column;min-width:0;line-height:1.25;padding-right:4px}
.c2-explorebar .eb-txt b{font:700 10px/1.2 var(--c2-mono);letter-spacing:.1em;text-transform:uppercase;color:var(--c2-accent);white-space:nowrap}
.c2-explorebar .eb-txt span{font:600 12px/1.3 var(--c2-font);color:#eef4fc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:34vw}
.c2-explorebar button{display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 14px;border-radius:999px;border:1px solid rgba(255,255,255,.2);background:transparent;color:#fff;font:700 12px/1 var(--c2-font);cursor:pointer;white-space:nowrap}
.c2-explorebar button.resume{background:var(--c2-accent);border-color:var(--c2-accent);color:var(--c2-on-accent)}
.c2-explorebar button:hover{filter:brightness(1.08)}
.c2-explorebar button svg{width:14px;height:14px}

/* ---------- lanzador ---------- */
.cine2-launch{display:inline-flex!important;align-items:center;justify-content:center;gap:7px;height:36px;padding:0 13px;border-radius:999px;border:1px solid var(--cine-launch-line,rgba(255,255,255,.22))!important;background:var(--cine-launch-bg,rgba(255,255,255,.07))!important;color:var(--cine-launch-fg,#f2f6ff)!important;font:700 12.5px/1 var(--font-body,var(--font,var(--c2-font,"Segoe UI",sans-serif)))!important;letter-spacing:.01em;cursor:pointer;white-space:nowrap;flex:none;transition:background .16s ease,border-color .16s ease,transform .1s ease;box-shadow:none}
.cine2-launch:hover{background:var(--cine-launch-bg-hover,rgba(56,225,255,.18))!important;border-color:var(--cine-launch-line-hover,rgba(56,225,255,.6))!important}
.cine2-launch:active{transform:translateY(1px)}
.cine2-launch svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.cine2-launch .c2l-dot{width:6px;height:6px;border-radius:50%;background:currentColor;opacity:.85;flex:none}
@media (max-width:379px){.cine2-launch{width:34px!important;padding:0!important;gap:0}.cine2-launch .c2l-dot,.cine2-launch>span:last-child{display:none}}

@media (min-width:1240px){
  .c2-btn.explore .lbl-short{display:none}
  .c2-btn.explore .lbl-long{display:inline}
}

@media (max-width:760px){
  .cine2{grid-template-columns:minmax(0,1fr);grid-template-rows:45vh minmax(0,1fr);background:#04070d}
  @supports (height:100dvh){.cine2{grid-template-rows:45dvh minmax(0,1fr)}}
  .c2-stage{min-height:0}
  .c2-sheet{margin-top:-16px;height:calc(100% + 16px);border-left:0;border-top:1px solid var(--c2-sheet-line);border-radius:20px 20px 0 0;box-shadow:0 -20px 44px -18px rgba(0,0,0,.7);overflow:hidden}
  .c2-sheet::before{border-radius:20px 20px 0 0;left:0;right:0}
  .c2-head{padding:15px 18px 6px}
  .c2-meta{margin-bottom:7px}
  .c2-title{font-size:clamp(20px,5.6vw,25px);margin-bottom:5px}
  .c2-lede{font-size:13px;line-height:1.42}
  .c2-body{padding:7px 18px 10px}
  .c2-text{font-size:13.5px;line-height:1.55;margin-bottom:10px}
  .c2-idea{padding:9px 11px 9px 12px;margin-bottom:9px;border-radius:11px}
  .c2-idea p{font-size:12.5px;line-height:1.45}
  .c2-real{padding:8px 10px;font-size:11.5px;margin-bottom:9px}
  .c2-source{padding-top:9px}
  .c2-source p{font-size:11px}
  .c2-summary{padding:18px 18px 12px}
  .c2-summary h2{font-size:25px}
  .c2-summary>p{font-size:13px;margin-bottom:12px}
  .c2-ideas li{padding:9px 10px}
  .c2-ideas span{font-size:12px}
  .c2-player{padding:8px 14px 10px}
  .c2-chapters{padding-bottom:6px}
  .c2-time{margin:0 0 5px}
  .c2-keys{display:none}
  .c2-top{padding:10px 12px}
  .c2-top-actions .lbl{display:none}
  .c2-glass{padding:0;width:32px}
  .c2-brandpill{height:30px;padding:0 10px;font-size:10px}
  .c2-focus{left:12px;right:12px;top:50px;max-width:none;flex-direction:row;overflow-x:auto;scrollbar-width:none;padding-bottom:4px;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain;scroll-snap-type:x proximity}
  .c2-focus::-webkit-scrollbar{display:none}
  .c2-fchip{padding:5px 10px 5px 8px;flex:none;pointer-events:auto;scroll-snap-align:start}
  .c2-fchip small{display:none}
  .c2-caption{bottom:26px;max-width:calc(100% - 20px);padding:7px 12px 8px;font-size:12.5px;line-height:1.4;border-radius:11px}
  .c2-caption b{display:none}
  .cine2.is-exploring .c2-explorebar{left:10px;right:10px;bottom:10px;transform:none;max-width:none;flex-wrap:wrap;border-radius:20px;padding:10px 11px 11px;gap:8px;align-items:center}
  .c2-explorebar .eb-txt{flex:1 1 calc(100% - 22px);padding-right:0}
  .c2-explorebar .eb-txt span{max-width:none;white-space:normal;overflow:visible;text-overflow:clip;font-size:12.5px}
  .c2-explorebar button{flex:1 1 0;justify-content:center;height:38px;padding:0 11px;font-size:12px}
  .c2-explorebar button.resume{flex:2 1 0}
}
@media (max-width:380px){
  .c2-btn{height:36px;padding:0 9px}
  .c2-btn.icon{width:34px}
  .c2-btn.play{width:42px;height:42px}
  .c2-btn.speed{min-width:42px;font-size:11px}
  .c2-transport{gap:5px}
  .c2-head{padding-left:15px;padding-right:15px}
  .c2-body{padding-left:15px;padding-right:15px}
  .c2-player{padding-left:12px;padding-right:12px}
}
@media (max-height:560px) and (min-width:761px){
  .c2-head{padding-top:16px}
  .c2-title{font-size:22px}
  .c2-keys{display:none}
  .c2-player{padding-top:7px;padding-bottom:8px}
}
@media (prefers-reduced-motion:reduce){
  .cine2 *,.cine2 *::before,.cine2 *::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}
}
.cine2.is-reduced *,.cine2.is-reduced *::before,.cine2.is-reduced *::after{transition:none!important;animation:none!important}
`;

/** Inyecta el CSS del núcleo + el CSS propio del proyecto una sola vez. */
function ensureStyles(css) {
  const id = 'cine2-styles';
  let el = document.getElementById(id);
  if (!el) {
    el = document.createElement('style');
    el.id = id;
    (document.head || document.documentElement).appendChild(el);
  }
  el.textContent = CSS + (css ? `\n/* proyecto */\n${css}` : '');
}

const VAR_KEYS = {
  accent: '--c2-accent', accent2: '--c2-accent2', onAccent: '--c2-on-accent',
  sheetBg: '--c2-sheet-bg', sheetFg: '--c2-sheet-fg', sheetMut: '--c2-sheet-mut',
  sheetLine: '--c2-sheet-line', sheetSoft: '--c2-sheet-soft', footBg: '--c2-foot-bg',
  font: '--c2-font', mono: '--c2-mono',
};

export function createCine(options = {}) {
  const shots = Array.isArray(options.shots) ? options.shots.filter(Boolean) : [];
  const adapter = options.adapter || {};
  const project = options.project || 'CINE';
  const brand = options.brand || project;
  const theme = options.theme || {};
  const summaryCfg = options.summary || {};
  const label = options.label || 'Cine';
  const reducedMQ = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  ensureStyles(options.css || '');

  /* ---------------------------------------------------------------- estado */
  const st = {
    open: false, exploring: false, playing: false, loading: false, finished: false,
    index: 0, shotElapsed: 0, speed: 1, narration: false, error: null, reduced: !!(reducedMQ && reducedMQ.matches),
    fs: 'off', fauxFs: false, mounted: false,
  };
  let raf = 0, lastNow = 0, gen = 0, freezeAt = 0, noticeTimer = 0, speakTimer = 0;
  let lastFocus = null, prevOverflow = '', narrVoice = null, narr = null;
  const launchers = [];
  const synth = (typeof window !== 'undefined' && 'speechSynthesis' in window) ? window.speechSynthesis : null;
  const speechOK = !!(synth && typeof window.SpeechSynthesisUtterance !== 'undefined');

  const chapters = [];
  shots.forEach((s, i) => {
    const name = s.chapter || 'Recorrido';
    let ch = chapters.find(c => c.name === name);
    if (!ch) { ch = { name, start: i, shots: [] }; chapters.push(ch); }
    ch.shots.push(i);
  });
  const durationOf = (i) => Math.max(3, Number((shots[i] && shots[i].duration) || 12));
  const totalDuration = shots.reduce((a, _, i) => a + durationOf(i), 0);
  const chapterOfShot = (i) => chapters.find(c => c.shots.includes(i)) || chapters[0];

  /* ---------------------------------------------------------------- DOM */
  const root = document.createElement('div');
  root.className = 'cine2';
  root.id = 'cine2';
  root.hidden = true;
  root.tabIndex = -1;
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', `Cine ${brand}: recorrido guiado`);
  root.dataset.open = 'false';
  root.dataset.playing = 'false';
  root.dataset.exploring = 'false';
  root.dataset.finished = 'false';
  root.dataset.loading = 'false';
  for (const [k, cvar] of Object.entries(VAR_KEYS)) {
    if (theme[k] != null) root.style.setProperty(cvar, String(theme[k]));
  }

  root.innerHTML = `
    <div class="c2-stage" id="c2Stage">
      <div class="c2-host" id="c2Host"></div>
      <div class="c2-vignette" aria-hidden="true"></div>
      <div class="c2-top">
        <span class="c2-brandpill"><i></i>${ICON.film}<b>${escapeHTML(brand)}</b>&nbsp;· Cine</span>
        <div class="c2-top-actions">
          <button type="button" class="c2-glass" data-c2="fs" title="Pantalla completa (F)" aria-label="Pantalla completa">${ICON.expand}<span class="lbl">Pantalla completa</span></button>
          <button type="button" class="c2-glass icon" data-c2="close" title="Cerrar Cine (Esc)" aria-label="Cerrar Cine">${ICON.close}</button>
        </div>
      </div>
      <div class="c2-focus" id="c2Focus" aria-label="Piezas en foco"></div>
      <button type="button" class="c2-pausechip" data-c2="pausechip" aria-label="Reanudar reproducción">${ICON.play}<span id="c2PauseTxt">En pausa · Reanudar</span></button>
      <div class="c2-loading" role="status"><i></i><span>Preparando la escena…</span></div>
      <div class="c2-caption" id="c2Caption" aria-live="off"></div>
      <div class="c2-notice" id="c2Notice" role="status" aria-live="polite"></div>
    </div>

    <aside class="c2-sheet" id="c2Sheet" tabindex="-1" aria-label="Ficha de la toma">
      <div class="c2-main">
        <div class="c2-shotview" id="c2ShotView">
          <header class="c2-head">
            <div class="c2-meta">
              <span class="c2-chapter"><em id="c2ChapNum">01</em><span id="c2ChapName"></span></span>
              <span class="c2-counter" id="c2Counter"></span>
            </div>
            <h1 class="c2-title" id="c2Title"></h1>
            <p class="c2-lede" id="c2Lede"></p>
            <p class="c2-error" id="c2Error" hidden></p>
          </header>
          <div class="c2-body" id="c2Body">
            <p class="c2-text" id="c2Text"></p>
            <div class="c2-idea">
              <div class="c2-kicker">${ICON.key}Idea clave</div>
              <p id="c2Idea"></p>
            </div>
            <div class="c2-real" id="c2Real" hidden>${ICON.sliders}<span id="c2RealTxt"></span></div>
            <div class="c2-source">
              ${ICON.doc}
              <div><span>Fuente</span><p id="c2Source"></p></div>
            </div>
          </div>
        </div>

        <div class="c2-summary" id="c2Summary" hidden></div>
      </div>

      <footer class="c2-player">
        <div class="c2-chapters" id="c2Chapters" role="group" aria-label="Capítulos del recorrido"></div>
        <div class="c2-prog" id="c2Prog" role="slider" tabindex="0" aria-label="Progreso del recorrido" aria-valuemin="0" aria-valuemax="${Math.round(totalDuration)}" aria-valuenow="0">
          <div class="c2-prog-track"><div class="c2-prog-fill" id="c2ProgFill"></div></div>
        </div>
        <div class="c2-time"><span id="c2TimeLeft"></span><span id="c2TimeRight"></span></div>
        <div class="c2-transport">
          <button type="button" class="c2-btn icon" data-c2="prev" title="Toma anterior (←)" aria-label="Toma anterior">${ICON.prev}</button>
          <button type="button" class="c2-btn play" data-c2="play" title="Reproducir (Espacio)" aria-label="Reproducir">${ICON.play}</button>
          <button type="button" class="c2-btn icon" data-c2="next" title="Toma siguiente (→)" aria-label="Toma siguiente">${ICON.next}</button>
          <button type="button" class="c2-btn small speed" data-c2="speed" title="Velocidad de reproducción" aria-label="Velocidad de reproducción">1×</button>
          <span class="c2-spacer"></span>
          <button type="button" class="c2-btn small voice icon" data-c2="voice" title="Narración por voz (N)" aria-label="Narración por voz" aria-pressed="false">${ICON.voiceOff}</button>
          <button type="button" class="c2-btn small explore" data-c2="explore" title="Tomar el control: explorar la escena real con los controles de la web"><span class="lbl-short">Explorar</span><span class="lbl-long">Tomar el control</span></button>
        </div>
        <p class="c2-keys"><kbd>Espacio</kbd> pausa · <kbd>←</kbd><kbd>→</kbd> tomas · <kbd>N</kbd> voz · <kbd>F</kbd> pantalla · <kbd>E</kbd> explorar</p>
      </footer>
    </aside>

    <div class="c2-explorebar" id="c2ExploreBar" role="status" aria-live="polite">
      <span class="eb-dot"></span>
      <span class="eb-txt"><b>Cine en pausa · exploración libre</b><span id="c2EbTxt"></span></span>
      <button type="button" class="resume" data-c2="resume">${ICON.play}<span>Reanudar Cine</span></button>
      <button type="button" data-c2="close" aria-label="Salir del Cine">${ICON.exit}<span>Salir</span></button>
    </div>
  `;
  document.body.appendChild(root);

  const $ = (sel) => root.querySelector(sel);
  const ui = {
    stage: $('#c2Stage'), host: $('#c2Host'), focus: $('#c2Focus'), caption: $('#c2Caption'),
    pauseChip: $('.c2-pausechip'), pauseTxt: $('#c2PauseTxt'), loading: $('.c2-loading'), notice: $('#c2Notice'),
    sheet: $('#c2Sheet'), shotView: $('#c2ShotView'), summary: $('#c2Summary'),
    chapNum: $('#c2ChapNum'), chapName: $('#c2ChapName'), counter: $('#c2Counter'),
    title: $('#c2Title'), lede: $('#c2Lede'), error: $('#c2Error'), body: $('#c2Body'),
    text: $('#c2Text'), idea: $('#c2Idea'), real: $('#c2Real'), realTxt: $('#c2RealTxt'), source: $('#c2Source'),
    chapters: $('#c2Chapters'), prog: $('#c2Prog'), progFill: $('#c2ProgFill'),
    timeLeft: $('#c2TimeLeft'), timeRight: $('#c2TimeRight'),
    playBtn: $('[data-c2="play"]'), prevBtn: $('[data-c2="prev"]'), nextBtn: $('[data-c2="next"]'),
    speedBtn: $('[data-c2="speed"]'), voiceBtn: $('[data-c2="voice"]'), exploreBtn: $('[data-c2="explore"]'),
    fsBtn: $('[data-c2="fs"]'), ebTxt: $('#c2EbTxt'),
  };

  function escapeHTML(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  /* ---------------------------------------------------------------- capítulos */
  chapters.forEach((ch, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'c2-ch';
    b.dataset.chapter = String(i);
    b.innerHTML = `<em>${String(i + 1).padStart(2, '0')}</em>${escapeHTML(ch.name)}`;
    b.title = `Ir al capítulo ${i + 1}: ${ch.name}`;
    b.addEventListener('click', () => { if (!st.exploring) goTo(ch.start); });
    ui.chapters.appendChild(b);
  });

  function renderSummary() {
    const ideas = (summaryCfg.ideas && summaryCfg.ideas.length)
      ? summaryCfg.ideas.map((it, i) => ({ n: i + 1, chapter: it.chapter || (chapters[i] && chapters[i].name) || 'Idea clave', text: it.text || it, start: it.start != null ? it.start : (chapters[i] ? chapters[i].start : 0) }))
      : chapters.map((ch, i) => ({ n: i + 1, chapter: ch.name, text: shots[ch.start].idea || shots[ch.start].lede || shots[ch.start].title, start: ch.start }));
    const sTitle = summaryCfg.title || 'Lo esencial del recorrido';
    const sLede = summaryCfg.lede || `Has visto ${shots.length} tomas en ${chapters.length} capítulos. Puedes repetir el Cine, volver a un capítulo o pasar a explorar la escena con tus propios controles.`;
    ui.summary.innerHTML = `
      <div class="c2-kicker">${ICON.film}Resumen del Cine</div>
      <h2>${escapeHTML(sTitle)}</h2>
      <p>${escapeHTML(sLede)}</p>
      <ul class="c2-ideas">
        ${ideas.map(it => `<li><button type="button" data-idea-start="${it.start}"><em>${String(it.n).padStart(2, '0')}</em><span><b>${escapeHTML(it.chapter)}</b><span>${escapeHTML(it.text)}</span></span></button></li>`).join('')}
      </ul>
      <div class="c2-sum-actions">
        <button type="button" class="c2-btn primary" data-c2="replay">${ICON.replay}<span>Repetir el Cine</span></button>
        <button type="button" class="c2-btn" data-c2="summary-explore">${ICON.explore}<span>Explorar libre</span></button>
        <button type="button" class="c2-btn" data-c2="close">${ICON.close}<span>Cerrar</span></button>
      </div>
      <p class="c2-sum-src">${escapeHTML(summaryCfg.source || 'Cada toma del Cine indica su fuente documental en la ficha lateral. Los modelos 3D son reconstrucciones didácticas de la web.')}</p>`;
    ui.summary.querySelectorAll('[data-idea-start]').forEach(b => b.addEventListener('click', () => {
      const i = clamp(parseInt(b.dataset.ideaStart, 10) || 0, 0, shots.length - 1);
      goTo(i); if (!st.reduced) play();
    }));
  }

  /* ---------------------------------------------------------------- render de toma */
  function setText(el, text) { el.textContent = text == null ? '' : String(text); }

  function renderShotUI() {
    const s = shots[st.index];
    if (!s) return;
    const ch = chapterOfShot(st.index);
    const chIdx = Math.max(0, chapters.indexOf(ch));
    ui.chapNum.textContent = String(chIdx + 1).padStart(2, '0');
    setText(ui.chapName, ch.name);
    setText(ui.counter, `Toma ${st.index + 1} / ${shots.length}`);
    setText(ui.title, s.title || '');
    setText(ui.lede, s.lede || '');
    setText(ui.text, s.text || '');
    setText(ui.idea, s.idea || '');
    setText(ui.source, s.source || 'Fuente no indicada');
    if (s.control) { ui.real.hidden = false; ui.realTxt.innerHTML = `<b>En la escena:</b> ${escapeHTML(s.control)}`; }
    else { ui.real.hidden = true; ui.realTxt.textContent = ''; }
    ui.error.hidden = !st.error;
    if (st.error) setText(ui.error, `No se pudo preparar esta toma: ${st.error}`);
    ui.body.scrollTop = 0;

    // foco / llamadas
    ui.focus.innerHTML = '';
    (s.focus || []).forEach((f, i) => {
      const item = typeof f === 'string' ? { label: f } : f;
      const chip = document.createElement('span');
      chip.className = `c2-fchip tone-${(i % 3) + 1}`;
      chip.innerHTML = `<i></i><span><b>${escapeHTML(item.label || '')}</b>${item.sub ? `<small>${escapeHTML(item.sub)}</small>` : ''}</span>`;
      ui.focus.appendChild(chip);
    });

    let activeChBtn = null;
    ui.chapters.querySelectorAll('.c2-ch').forEach((b, i) => {
      if (i === chIdx) { b.setAttribute('aria-current', 'true'); activeChBtn = b; } else b.removeAttribute('aria-current');
    });
    if (activeChBtn && !root.hidden) {
      const cont = ui.chapters;
      if (cont.scrollWidth > cont.clientWidth + 2) {
        const left = activeChBtn.offsetLeft - (cont.clientWidth - activeChBtn.offsetWidth) / 2;
        const max = cont.scrollWidth - cont.clientWidth;
        try { cont.scrollTo({ left: Math.max(0, Math.min(max, left)), behavior: st.reduced ? 'auto' : 'smooth' }); } catch (e) { cont.scrollLeft = Math.max(0, Math.min(max, left)); }
      }
    }
    ui.caption.innerHTML = '';
    st._captions = s.captions && s.captions.length ? s.captions.slice() : sentenceSplit(s.text).map(t => t);
    st._capIdx = -1;
    st._capWeights = (() => { const arr = st._captions; const total = arr.reduce((a, c) => a + c.length + 8, 0) || 1; let acc = 0; return arr.map(c => { const w = (c.length + 8) / total; const o = [acc, acc + w]; acc += w; return o; }); })();
  }

  function updateCaption(force) {
    if (!st._captions || !st._captions.length) return;
    const d = durationOf(st.index) || 1;
    const p = st.finished ? 1 : clamp(st.shotElapsed / d, 0, 0.9999);
    let idx = 0;
    for (let i = 0; i < st._capWeights.length; i++) { if (p >= st._capWeights[i][0]) idx = i; }
    if (!force && idx === st._capIdx) return;
    st._capIdx = idx;
    ui.caption.innerHTML = `<b>Subtítulo</b>${escapeHTML(st._captions[idx])}`;
  }

  /* ---------------------------------------------------------------- sincronización UI */
  function sync() {
    root.dataset.open = st.open ? 'true' : 'false';
    root.dataset.playing = st.playing ? 'true' : 'false';
    root.dataset.exploring = st.exploring ? 'true' : 'false';
    root.dataset.finished = st.finished ? 'true' : 'false';
    root.dataset.loading = st.loading ? 'true' : 'false';
    root.dataset.speed = String(st.speed);
    root.dataset.shot = String(st.index);
    root.dataset.reduced = st.reduced ? 'true' : 'false';
    root.dataset.narration = st.narration ? 'true' : 'false';
    root.dataset.fs = st.fs;
    root.classList.toggle('is-reduced', st.reduced);
    root.classList.toggle('is-open', st.open && !st.exploring);
    root.classList.toggle('is-exploring', st.open && st.exploring);
    root.classList.toggle('is-faux-fs', !!st.fauxFs);

    // botón reproducir / pausar / repetir
    if (st.finished) {
      ui.playBtn.innerHTML = ICON.replay;
      ui.playBtn.title = 'Repetir el Cine';
      ui.playBtn.setAttribute('aria-label', 'Repetir el Cine');
    } else if (st.playing) {
      ui.playBtn.innerHTML = ICON.pause;
      ui.playBtn.title = 'Pausar (Espacio)';
      ui.playBtn.setAttribute('aria-label', 'Pausar');
    } else {
      ui.playBtn.innerHTML = ICON.play;
      ui.playBtn.title = st.reduced ? 'Reproducir (movimiento reducido activo)' : 'Reproducir (Espacio)';
      ui.playBtn.setAttribute('aria-label', 'Reproducir');
    }
    ui.speedBtn.textContent = SPEED_LABEL[st.speed] || `${st.speed}×`;
    ui.speedBtn.setAttribute('aria-label', `Velocidad de reproducción: ${SPEED_LABEL[st.speed] || st.speed + '×'}`);
    ui.voiceBtn.innerHTML = st.narration ? ICON.voice : ICON.voiceOff;
    ui.voiceBtn.setAttribute('aria-pressed', st.narration ? 'true' : 'false');
    ui.voiceBtn.setAttribute('aria-label', st.narration ? 'Narración por voz activada' : 'Narración por voz desactivada');
    ui.voiceBtn.title = speechOK ? `${st.narration ? 'Narración activada' : 'Narración por voz'} (N)` : 'Narración por voz no disponible en este navegador';
    ui.voiceBtn.disabled = !speechOK;
    ui.fsBtn.innerHTML = (st.fs === 'api' ? `${ICON.shrink}<span class="lbl">Salir de pantalla completa</span>` : `${ICON.expand}<span class="lbl">Pantalla completa</span>`);
    ui.fsBtn.setAttribute('aria-label', st.fs === 'api' ? 'Salir de pantalla completa' : 'Pantalla completa');
    ui.fsBtn.title = st.fs === 'api' ? 'Salir de pantalla completa (F)' : 'Pantalla completa (F)';
    ui.pauseTxt.textContent = st.reduced ? 'Movimiento reducido · pulsa para iniciar' : 'En pausa · Reanudar';
    ui.shotView.hidden = st.finished;
    ui.summary.hidden = !st.finished;
    if (st.open) {
      const ch = chapterOfShot(st.index);
      const chIdx = chapters.indexOf(ch) + 1;
      setText(ui.ebTxt, `Toma ${st.index + 1} de ${shots.length} · ${ch ? ch.name : ''} — usa los controles reales de la web`);
    }
    updateProgress();
    updateCaption(false);
  }

  function elapsedTotal() {
    let t = 0;
    for (let i = 0; i < st.index; i++) t += durationOf(i);
    return t + (st.finished ? durationOf(st.index) : clamp(st.shotElapsed, 0, durationOf(st.index)));
  }

  function updateProgress() {
    const elapsed = elapsedTotal();
    const ratio = totalDuration > 0 ? clamp(elapsed / totalDuration, 0, 1) : 0;
    ui.progFill.style.width = `${(ratio * 100).toFixed(3)}%`;
    ui.prog.setAttribute('aria-valuenow', String(Math.round(elapsed)));
    ui.prog.setAttribute('aria-valuetext', `${fmtTime(elapsed)} de ${fmtTime(totalDuration)}`);
    ui.timeLeft.innerHTML = `<b>${fmtTime(elapsed)}</b> / ${fmtTime(totalDuration)}`;
    const remain = Math.max(0, totalDuration - elapsed);
    const voiceWait = !st.finished && st.playing && narrIsHolding() && st.shotElapsed >= durationOf(st.index);
    ui.timeRight.textContent = st.finished ? 'Recorrido completado'
      : voiceWait ? 'Narrando la toma…'
      : `${fmtTime(remain / st.speed)} restantes · ${SPEED_LABEL[st.speed] || st.speed + '×'}`;
  }

  /* ---------------------------------------------------------------- narración */
  function pickVoice() {
    if (!speechOK) return null;
    const voices = synth.getVoices() || [];
    if (!voices.length) return null;
    const norm = (v) => String(v.lang || '').toLowerCase().replace('_', '-');
    return voices.find(v => norm(v).startsWith('es-es') && /google|microsoft|natural|premium/i.test(v.name || ''))
      || voices.find(v => norm(v).startsWith('es-es'))
      || voices.find(v => norm(v).startsWith('es'))
      || null;
  }

  // Trocea la locución en frases cortas: algunos motores cortan las locuciones
  // largas (~15 s) sin avisar; con trozos encolados la voz llega siempre al final.
  const NARR_MAX_CHARS = 120;
  const NARR_START_TIMEOUT = 6000; // si el motor no arranca en este tiempo, no bloquea el Cine

  function splitNarration(text) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (!clean) return [];
    const SENT_END = /[.!?…]["»”’)\]]*(?= )/g;
    const CLAUSE_END = /[,;:]["»”’)\]]*(?= )/g;
    const chunks = [];
    let rest = clean;
    while (rest.length > NARR_MAX_CHARS) {
      const head = rest.slice(0, NARR_MAX_CHARS + 1);
      const lastEnd = (re) => {
        let best = -1, m;
        re.lastIndex = 0;
        while ((m = re.exec(head))) {
          const end = m.index + m[0].length;
          if (end <= NARR_MAX_CHARS) best = end;
          re.lastIndex = m.index + 1;
        }
        return best;
      };
      // Preferir fin de frase o de inciso dentro del límite; si no, el último
      // espacio (o corte duro si hay un único token más largo que el máximo).
      let cut = lastEnd(SENT_END);
      if (cut <= 0) cut = lastEnd(CLAUSE_END);
      if (cut <= 0) cut = rest.lastIndexOf(' ', NARR_MAX_CHARS);
      if (cut <= 0) cut = NARR_MAX_CHARS;
      chunks.push(rest.slice(0, cut).trim());
      rest = rest.slice(cut).trim();
    }
    if (rest) chunks.push(rest);
    return chunks.filter(Boolean);
  }

  function cancelSpeech() {
    clearTimeout(speakTimer);
    if (narr) narr.cancelled = true;
    narr = null;
    if (!synth) return;
    try { synth.cancel(); } catch (e) { /* noop */ }
  }

  // Hay una locución en curso para la toma actual: el Cine espera a que acabe.
  function narrIsHolding() {
    return !!(st.narration && narr && !narr.done && narr.gen === gen && narr.index === st.index);
  }

  function finishNarration(run, failed) {
    if (!run || run.done) return;
    run.done = true;
    run.failed = !!failed;
    if (narr !== run) return;
    // Voz terminada (o motor caído): si el reloj ya estaba al final, se avanza.
    maybeAdvance();
  }

  function dispatchNarration(run) {
    if (!run || run.done || run.dispatched || !synth) return;
    run.dispatched = true;
    run.lastEvent = performance.now();
    try { for (const u of run.chunks) synth.speak(u); } catch (e) { /* noop */ }
  }

  function speakCurrent() {
    if (!speechOK || !st.narration || st.exploring || st.finished) return;
    const s = shots[st.index];
    if (!s) return;
    cancelSpeech();
    const myGen = gen;
    const full = [s.title, s.text, s.idea ? `Idea clave: ${s.idea}` : ''].filter(Boolean).join(' ');
    const parts = splitNarration(full);
    if (!parts.length) return;
    const rate = clamp(st.speed * 0.96, 0.6, 1.6);
    narrVoice = narrVoice || pickVoice();
    const run = {
      gen: myGen, index: st.index, rate, total: parts.length, ended: 0, chunks: [],
      dispatched: false, started: false, done: false, failed: false, cancelled: false,
      waitMs: 0, lastEvent: performance.now(), chars: full.length,
      // Tope de seguridad: una voz mucho más lenta que 10 car/s es un motor colgado.
      maxWaitMs: (full.length / (10 * rate)) * 1000 + 15000,
    };
    narr = run;
    for (const part of parts) {
      const u = new window.SpeechSynthesisUtterance(part);
      u.lang = 'es-ES';
      if (narrVoice) u.voice = narrVoice;
      u.rate = rate;
      u.pitch = 1;
      u.onstart = () => { if (narr !== run) return; run.started = true; run.lastEvent = performance.now(); };
      u.onboundary = () => { if (narr !== run) return; run.started = true; run.lastEvent = performance.now(); };
      u.onend = () => {
        if (narr !== run) return;
        run.started = true;
        run.ended++;
        run.lastEvent = performance.now();
        if (run.ended >= run.total) finishNarration(run, false);
      };
      u.onerror = () => { if (narr !== run) return; finishNarration(run, true); };
      run.chunks.push(u);
    }
    speakTimer = setTimeout(() => {
      if (myGen !== gen || narr !== run || !st.narration || !st.open || st.exploring) return;
      if (st.playing) dispatchNarration(run);
    }, 70);
  }

  function setNarration(on) {
    if (!speechOK) {
      notice('Este navegador no ofrece narración por voz (Web Speech API).');
      return;
    }
    st.narration = !!on;
    if (st.narration) {
      if (!narrVoice) narrVoice = pickVoice();
      if (st.open && !st.exploring && !st.finished) {
        if (st.playing) speakCurrent();
        else notice('Narración activada · se oirá al reproducir.');
      }
    } else {
      cancelSpeech();
      maybeAdvance(); // si el Cine esperaba a la voz, sigue su curso
    }
    sync();
  }

  /* ---------------------------------------------------------------- avisos */
  function notice(text, ms = 3200) {
    clearTimeout(noticeTimer);
    ui.notice.textContent = text || '';
    if (text) noticeTimer = setTimeout(() => { ui.notice.textContent = ''; }, ms);
  }

  /* ---------------------------------------------------------------- montaje del escenario */
  async function mountStage() {
    if (st.mounted) return;
    try {
      await adapter.mount?.(ui.host);
      st.mounted = true;
    } catch (err) {
      console.warn('[Cine] no se pudo montar la escena:', err);
      notice('No se pudo montar la escena real en el Cine.');
      st.mounted = true; // evita reintentos infinitos; unmount debe ser tolerante
    }
    // Si cerraron o pasaron a explorar mientras se montaba, devuelve la escena ya mismo.
    if (!st.open || st.exploring) await unmountStage();
  }

  async function unmountStage() {
    if (!st.mounted) return;
    try { adapter.setFrozen?.(false); } catch (e) { /* noop */ }
    try { await adapter.unmount?.(); } catch (err) { console.warn('[Cine] no se pudo devolver la escena:', err); }
    st.mounted = false;
  }

  /* ---------------------------------------------------------------- ciclo de tomas */
  async function goTo(index, opts = {}) {
    if (!st.open) return;
    const n = shots.length;
    if (!n) return;
    const target = clamp(Math.round(index), 0, n - 1);
    st.finished = false;
    st.error = null;
    st.index = target;
    st.shotElapsed = 0;
    freezeAt = 0;
    loadingUpdate(true);
    // Mientras se prepara la toma la escena debe poder moverse (aunque el Cine esté en pausa).
    try { adapter.setFrozen?.(false); } catch (e) { /* noop */ }
    renderShotUI();
    sync();
    cancelSpeech();
    const myGen = ++gen;
    const shot = shots[target];
    const ctx = {
      index: target, cine: api, reduced: st.reduced,
      isCurrent: () => myGen === gen && st.open && !st.exploring,
      notice,
    };
    try {
      await adapter.apply?.(shot, ctx);
    } catch (err) {
      console.warn('[Cine] error al aplicar la toma', target + 1, err);
      if (myGen === gen) st.error = (err && err.message) ? err.message : String(err);
    }
    if (myGen !== gen || !st.open) return;
    loadingUpdate(false);
    if (st.error) { ui.error.hidden = false; setText(ui.error, `No se pudo preparar esta toma: ${st.error}`); }
    if (st.narration && !st.exploring) speakCurrent();
    if (st.exploring) return;
    const settle = Number.isFinite(shot && shot.settleMs) ? Math.max(0, shot.settleMs) : 950;
    if (st.playing) { try { adapter.setFrozen?.(false); } catch (e) { /* noop */ } }
    else freezeAt = performance.now() + settle;
    if (opts.playAfter) play();
    sync();
  }

  function loadingUpdate(on) {
    st.loading = !!on;
    root.dataset.loading = st.loading ? 'true' : 'false';
  }

  // Pasa a la toma siguiente (o al resumen) solo si el reloj ya llegó al final
  // y, con narración activa, la locución de la toma actual ha terminado entera.
  function maybeAdvance() {
    if (!st.open || st.exploring || st.finished || st.loading || !st.playing) return;
    const d = durationOf(st.index);
    if (st.shotElapsed < d) return;
    if (narrIsHolding()) return;
    st.shotElapsed = d;
    if (st.index >= shots.length - 1) finish();
    else goTo(st.index + 1);
  }

  function next() {
    if (!st.open || st.exploring) return;
    if (st.finished) { restart(true); return; }
    if (st.index >= shots.length - 1) { finish(); return; }
    goTo(st.index + 1);
  }

  function prev() {
    if (!st.open || st.exploring) return;
    if (st.finished) { goTo(shots.length - 1); return; }
    if (st.index === 0) { if (st.shotElapsed > 1.2) goTo(0); return; }
    if (st.shotElapsed > 2.5) goTo(st.index); else goTo(st.index - 1);
  }

  function play() {
    if (!st.open || st.exploring) return;
    if (st.finished) { restart(true); return; }
    st.playing = true;
    freezeAt = 0;
    try { adapter.setFrozen?.(false); } catch (e) { /* noop */ }
    if (st.narration && !st.loading) {
      if (narr && !narr.done && !narr.dispatched) {
        clearTimeout(speakTimer);
        dispatchNarration(narr);
        if (synth && synth.paused) { try { synth.resume(); } catch (e) { /* noop */ } }
      } else if (narr && !narr.done && synth && synth.paused) {
        try { synth.resume(); } catch (e) { /* noop */ }
      } else speakCurrent();
    }
    sync();
  }

  function pause() {
    if (!st.open || st.exploring) return;
    st.playing = false;
    freezeAt = 0;
    try { adapter.setFrozen?.(true); } catch (e) { /* noop */ }
    if (synth && st.narration && narr && !narr.done && narr.dispatched) { try { synth.pause(); } catch (e) { /* noop */ } }
    sync();
  }

  function togglePlay() {
    if (st.loading && !st.playing) { play(); return; }
    if (st.playing) pause(); else play();
  }

  function finish() {
    if (!st.open) return;
    gen++;
    st.finished = true;
    st.playing = false;
    st.loading = false;
    loadingUpdate(false);
    freezeAt = 0;
    cancelSpeech();
    try { adapter.setFrozen?.(true); } catch (e) { /* noop */ }
    try { adapter.applyFinal?.(); } catch (e) { /* noop */ }
    // El resumen sustituye a la ficha: retira subtítulo y piezas en foco de la toma anterior.
    ui.caption.innerHTML = '';
    ui.focus.innerHTML = '';
    sync();
    const btn = ui.summary.querySelector('[data-c2="replay"]');
    if (btn) btn.focus({ preventScroll: true });
  }

  async function restart(autoplay = true) {
    if (!st.open) return;
    st.finished = false;
    await goTo(0);
    if (!st.open) return;
    if (autoplay) play(); else if (st.reduced) { /* permanece en pausa */ }
  }

  function setSpeed(nextSpeed) {
    const idx = SPEEDS.indexOf(st.speed);
    const v = nextSpeed != null ? nextSpeed : SPEEDS[(idx + 1) % SPEEDS.length];
    st.speed = SPEEDS.includes(v) ? v : 1;
    if (st.narration && st.open && !st.exploring && !st.finished && st.playing) speakCurrent();
    sync();
  }

  /* ---------------------------------------------------------------- explorar */
  async function enterExplore() {
    if (!st.open || st.exploring) return;
    st.exploring = true;
    st.playing = false;
    freezeAt = 0;
    cancelSpeech();
    if (synth && st.narration) { try { synth.cancel(); } catch (e) { /* noop */ } }
    await unmountStage();
    document.documentElement.style.overflow = prevOverflow || '';
    root.classList.remove('is-open');
    root.classList.add('is-exploring');
    sync();
    try { adapter.exploreScroll?.(); } catch (err) { console.warn('[Cine] exploreScroll', err); }
    if (root.contains(document.activeElement)) {
      const first = root.querySelector('.c2-explorebar .resume');
      if (first) first.focus({ preventScroll: true });
    }
  }

  async function resumeFromExplore() {
    if (!st.open || !st.exploring) return;
    st.exploring = false;
    root.classList.remove('is-exploring');
    document.documentElement.style.overflow = 'hidden';
    await mountStage();
    try { await adapter.ready?.(); } catch (err) { console.warn('[Cine] ready', err); }
    if (!st.open || st.exploring) return;
    await goTo(st.index);
    if (!st.open || st.exploring) return;
    if (!st.reduced) play(); else { pause(); }
    try { ui.sheet.focus({ preventScroll: true }); } catch (e) { /* noop */ }
  }

  /* ---------------------------------------------------------------- pantalla completa */
  async function toggleFullscreen() {
    if (!st.open || st.exploring) return;
    if (document.fullscreenElement === root) {
      try { await document.exitFullscreen(); } catch (e) { /* noop */ }
      return;
    }
    if (typeof root.requestFullscreen === 'function') {
      try {
        await root.requestFullscreen({ navigationUI: 'hide' });
        return;
      } catch (err) { /* fallback a viewport completo */ }
    }
    st.fauxFs = true;
    st.fs = 'faux';
    sync();
    notice('Pantalla completa del navegador no disponible: el Cine ya ocupa toda la ventana.', 3600);
  }

  function onFsChange() {
    const active = document.fullscreenElement === root;
    st.fs = active ? 'api' : (st.fauxFs ? 'faux' : 'off');
    if (!active && !st.fauxFs) st.fs = 'off';
    sync();
    scheduleResize();
  }

  function scheduleResize() {
    if (!st.open) return;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!st.open) return;
      try { adapter.resize?.(); } catch (e) { /* noop */ }
    }));
  }

  /* ---------------------------------------------------------------- abrir / cerrar */
  async function open(opts = {}) {
    if (st.open) return;
    if (!shots.length) { console.warn('[Cine] no hay tomas definidas'); return; }
    st.open = true;
    st.exploring = false;
    st.playing = false;
    st.finished = false;
    st.loading = true;
    st.shotElapsed = 0;
    st.speed = 1;
    st.narration = false;
    st.error = null;
    st.fauxFs = false;
    st.fs = document.fullscreenElement === root ? 'api' : 'off';
    st.reduced = !!(reducedMQ && reducedMQ.matches);
    gen++;
    lastFocus = document.activeElement;
    prevOverflow = document.documentElement.style.overflow || '';
    document.documentElement.style.overflow = 'hidden';
    root.hidden = false;
    root.dataset.open = 'true';
    root.classList.add('is-open');
    root.classList.remove('is-exploring');
    renderShotUI();
    sync();

    window.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('visibilitychange', onVisibility);
    document.addEventListener('fullscreenchange', onFsChange);
    window.addEventListener('resize', scheduleResize);
    if (reducedMQ && reducedMQ.addEventListener) reducedMQ.addEventListener('change', onReducedChange);
    lastNow = 0;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(tick);

    // Foco inicial en el panel (evita activar controles por accidente)
    try { ui.sheet.focus({ preventScroll: true }); } catch (e) { /* noop */ }

    try { await adapter.ready?.(); } catch (err) { console.warn('[Cine] ready', err); }
    if (!st.open) return;
    await mountStage();
    if (!st.open) return;
    sync();
    await goTo(opts.index != null ? opts.index : 0);
    if (!st.open) return;
    if (opts.autoplay === false || st.reduced) {
      // Movimiento reducido: se queda en pausa con la primera toma preparada y la escena ya congelada.
      st.playing = false;
      freezeAt = 0;
      try { adapter.setFrozen?.(true); } catch (e) { /* noop */ }
      sync();
    } else {
      play();
    }
  }

  async function close() {
    if (!st.open) return;
    st.open = false;
    st.playing = false;
    st.exploring = false;
    st.finished = false;
    gen++;
    cancelAnimationFrame(raf);
    raf = 0;
    clearTimeout(noticeTimer);
    ui.notice.textContent = '';
    cancelSpeech();
    window.removeEventListener('keydown', onKeyDown, true);
    document.removeEventListener('visibilitychange', onVisibility);
    document.removeEventListener('fullscreenchange', onFsChange);
    window.removeEventListener('resize', scheduleResize);
    if (reducedMQ && reducedMQ.removeEventListener) reducedMQ.removeEventListener('change', onReducedChange);
    if (document.fullscreenElement === root) { try { await document.exitFullscreen(); } catch (e) { /* noop */ } }
    st.fauxFs = false;
    st.fs = 'off';
    await unmountStage();
    document.documentElement.style.overflow = prevOverflow || '';
    root.hidden = true;
    root.classList.remove('is-open', 'is-exploring', 'is-faux-fs', 'is-reduced');
    root.dataset.open = 'false';
    root.dataset.playing = 'false';
    root.dataset.exploring = 'false';
    root.dataset.finished = 'false';
    try { adapter.onClose?.(); } catch (err) { console.warn('[Cine] onClose', err); }
    try { if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); } catch (e) { /* noop */ }
    lastFocus = null;
  }

  /* ---------------------------------------------------------------- eventos */
  function onVisibility() {
    if (document.hidden) {
      if (st.open && st.playing && !st.exploring) {
        pause();
        notice('Pestaña oculta: Cine en pausa.', 2600);
      }
    } else if (st.open && st.mounted) {
      scheduleResize();
    }
  }

  function onReducedChange(e) {
    st.reduced = !!e.matches;
    if (st.reduced) sync();
  }

  function tick(now) {
    if (!st.open) return;
    raf = requestAnimationFrame(tick);
    if (!lastNow) lastNow = now;
    let dt = (now - lastNow) / 1000;
    lastNow = now;
    if (dt < 0 || dt > 0.5) dt = Math.min(Math.max(dt, 0), 0.1);

    if (st.playing && !st.loading && !st.finished && !st.exploring) {
      const d = durationOf(st.index);
      if (st.shotElapsed < d) st.shotElapsed = Math.min(d, st.shotElapsed + dt * st.speed);
      if (st.shotElapsed >= d) {
        st.shotElapsed = d;
        // Con narración activa la toma no avanza hasta que la voz termina de leerla completa.
        if (narrIsHolding()) {
          const run = narr;
          if (run.dispatched) {
            run.waitMs += dt * 1000;
            const dead = !run.started && run.waitMs > NARR_START_TIMEOUT && !(synth && synth.speaking);
            if (dead || run.waitMs > run.maxWaitMs) {
              // Motor de voz mudo o colgado: se libera la espera para no congelar el Cine.
              try { if (synth) synth.cancel(); } catch (e) { /* noop */ }
              finishNarration(run, true);
              return;
            }
          }
          updateProgress();
          return;
        }
        maybeAdvance();
        return;
      }
      updateProgress();
      updateCaption(false);
    } else if (!st.playing && !st.loading && !st.finished && !st.exploring && freezeAt && now >= freezeAt) {
      freezeAt = 0;
      try { adapter.setFrozen?.(true); } catch (e) { /* noop */ }
    }
  }

  function onClick(e) {
    const btn = e.target.closest ? e.target.closest('[data-c2]') : null;
    if (!btn || !root.contains(btn)) return;
    const act = btn.dataset.c2;
    switch (act) {
      case 'play': togglePlay(); break;
      case 'prev': prev(); break;
      case 'next': next(); break;
      case 'speed': setSpeed(); break;
      case 'voice': setNarration(!st.narration); break;
      case 'explore': enterExplore(); break;
      case 'resume': resumeFromExplore(); break;
      case 'close': close(); break;
      case 'fs': toggleFullscreen(); break;
      case 'pausechip': play(); break;
      case 'replay': restart(true); break;
      case 'summary-explore': enterExplore(); break;
      default: break;
    }
  }
  root.addEventListener('click', onClick);

  // Tocar/arrastrar la escena durante la reproducción pausa el Cine para poder orbitar.
  ui.host.addEventListener('pointerdown', () => {
    if (st.open && st.playing && !st.exploring) {
      pause();
      notice('Escena en pausa · puedes girarla con el ratón o el dedo. Pulsa Reproducir para continuar.', 3600);
    }
  }, true);

  // Progreso: clic o arrastre para saltar a una toma y punto.
  const seekFromEvent = (e) => {
    if (!st.open || st.exploring || st.finished) return;
    const r = ui.prog.getBoundingClientRect();
    if (r.width <= 0) return;
    const ratio = clamp((e.clientX - r.left) / r.width, 0, 1);
    const t = ratio * totalDuration;
    let acc = 0, idx = shots.length - 1, within = 0;
    for (let i = 0; i < shots.length; i++) {
      const d = durationOf(i);
      if (t <= acc + d || i === shots.length - 1) { idx = i; within = clamp(t - acc, 0, d); break; }
      acc += d;
    }
    const jump = () => {
      goTo(idx).then(() => {
        if (!st.open || st.exploring) return;
        st.shotElapsed = within;
        updateProgress(); updateCaption(true);
        // recoloca la narración si estaba activa
        if (st.narration && st.playing) speakCurrent();
      });
    };
    jump();
  };
  let seeking = false;
  ui.prog.addEventListener('pointerdown', (e) => {
    seeking = true;
    try { ui.prog.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
    seekFromEvent(e);
  });
  ui.prog.addEventListener('pointermove', (e) => { if (seeking) seekFromEvent(e); });
  const endSeek = () => { seeking = false; };
  ui.prog.addEventListener('pointerup', endSeek);
  ui.prog.addEventListener('pointercancel', endSeek);
  ui.prog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault(); e.stopPropagation();
      if (e.key === 'ArrowRight') next(); else prev();
    }
  });

  function onKeyDown(e) {
    if (!st.open) return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target;
    const tag = t && t.tagName ? t.tagName.toLowerCase() : '';
    const editing = tag === 'input' || tag === 'textarea' || tag === 'select' || (t && t.isContentEditable);

    if (st.exploring) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); resumeFromExplore(); }
      return;
    }
    if (editing) return;
    if (e.key === 'Tab') { trapFocus(e); return; }
    const isButtonLike = t && (tag === 'button' || tag === 'a' || tag === 'summary');
    switch (e.key) {
      case ' ':
        if (isButtonLike) return;
        e.preventDefault(); togglePlay(); break;
      case 'k': case 'K': e.preventDefault(); togglePlay(); break;
      case 'ArrowRight': case 'PageDown': e.preventDefault(); next(); break;
      case 'ArrowLeft': case 'PageUp': e.preventDefault(); prev(); break;
      case 'Home': e.preventDefault(); goTo(0); break;
      case 'End': e.preventDefault(); goTo(shots.length - 1); break;
      case 'f': case 'F': e.preventDefault(); toggleFullscreen(); break;
      case 'n': case 'N': case 'm': case 'M': e.preventDefault(); setNarration(!st.narration); break;
      case 'e': case 'E': e.preventDefault(); enterExplore(); break;
      case 'Escape':
        e.preventDefault();
        if (document.fullscreenElement === root) { document.exitFullscreen().catch(() => {}); }
        else close();
        break;
      default: break;
    }
  }

  function trapFocus(e) {
    const nodes = Array.from(root.querySelectorAll('button:not([disabled]), [tabindex="0"], a[href]'))
      .filter(n => !n.hidden && n.offsetParent !== null && !n.closest('[hidden]'));
    if (!nodes.length) return;
    const first = nodes[0], last = nodes[nodes.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === root || document.activeElement === ui.sheet)) {
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault(); first.focus();
    }
  }

  /* ---------------------------------------------------------------- lanzador */
  function inject(container, opts = {}) {
    if (!container) return null;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cine2-launch cine-launch';
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.title = `Abrir Cine ${brand}: recorrido guiado por la escena 3D`;
    btn.setAttribute('aria-label', `Abrir Cine ${brand}`);
    btn.innerHTML = `<span class="c2l-dot" aria-hidden="true"></span>${ICON.film}<span>${escapeHTML(label)}</span>`;
    btn.addEventListener('click', () => { open(); });
    const mode = opts.mode || 'append';
    if (mode === 'prepend') container.insertBefore(btn, container.firstChild);
    else if (mode === 'before' && opts.anchor && opts.anchor.parentNode) opts.anchor.parentNode.insertBefore(btn, opts.anchor);
    else if (mode === 'after' && opts.anchor && opts.anchor.parentNode) opts.anchor.parentNode.insertBefore(btn, opts.anchor.nextSibling);
    else container.appendChild(btn);
    launchers.push(btn);
    return btn;
  }

  const api = {
    open, close, inject, play, pause, togglePlay, next, prev, goTo, restart, setSpeed,
    toggleFullscreen, enterExplore, resumeFromExplore,
    setNarration, toggleNarration: () => setNarration(!st.narration),
    get root() { return root; },
    get shots() { return shots.slice(); },
    get chapters() { return chapters.map(c => ({ ...c })); },
    getState: () => ({
      open: st.open, exploring: st.exploring, playing: st.playing, loading: st.loading, finished: st.finished,
      index: st.index, shotElapsed: st.shotElapsed, duration: durationOf(st.index), elapsedTotal: elapsedTotal(),
      totalDuration, speed: st.speed, narration: st.narration, reduced: st.reduced, error: st.error,
      fs: st.fs, fauxFs: st.fauxFs, mounted: st.mounted,
      narrationSupported: speechOK, narrationSpeaking: !!(synth && synth.speaking),
      narrationWaiting: !!(st.open && !st.finished && st.playing && narrIsHolding() && st.shotElapsed >= durationOf(st.index)),
    }),
    _adapter: adapter,
  };
  window.__CINE = api;

  // Mantiene el estado de movimiento reducido al día si el usuario cambia la preferencia.
  if (reducedMQ && reducedMQ.addEventListener) {
    reducedMQ.addEventListener('change', (e) => { st.reduced = !!e.matches; root.classList.toggle('is-reduced', st.reduced); });
  }
  renderSummary();
  return api;
}
