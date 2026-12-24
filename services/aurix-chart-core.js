(function(){"use strict";const THEME=Object.freeze({bg:"transparent",text:"rgba(220, 230, 250, 0.42)",textHi:"rgba(225, 233, 255, 0.92)",line:"rgba(138, 166, 255, 0.92)",lineUp:"rgba(63, 191, 127, 0.94)",lineDown:"rgba(224, 90, 90, 0.94)",lineFlat:"rgba(180, 196, 224, 0.78)",areaTop:"rgba(138, 166, 255, 0.22)",areaBot:"rgba(138, 166, 255, 0.00)",areaTopUp:"rgba(63, 191, 127, 0.18)",areaTopDn:"rgba(224, 90, 90, 0.16)",areaTopFlat:"rgba(180, 196, 224, 0.10)",grid:"rgba(255, 255, 255, 0.035)",crosshair:"rgba(138, 166, 255, 0.42)",border:"rgba(255, 255, 255, 0.06)"}),_instances=new Set;let _stylesInjected=!1,_libLoadWarned=!1;function _isLangEs(){try{return typeof lang<"u"&&lang==="es"||String(document.documentElement.lang||"").toLowerCase().startsWith("es")}catch{return!1}}function _isReady(){return typeof window<"u"&&typeof window.LightweightCharts=="object"&&typeof window.LightweightCharts.createChart=="function"}function _injectStyles(){if(_stylesInjected)return;_stylesInjected=!0;const css=`
      .aurix-chart-host { position: relative; width: 100%; min-height: 0; overflow: hidden; }
      .aurix-chart-host[data-variant="sparkline"] { min-height: 0; }
      .aurix-chart-canvas { position: absolute; inset: 0; }
      .aurix-chart-state {
        position: absolute; inset: 0;
        display: none;
        align-items: center; justify-content: center;
        pointer-events: none;
        font-family: inherit;
        font-size: 12.5px;
        color: rgba(220,230,250,0.55);
        letter-spacing: 0.005em;
        text-align: center;
        padding: 12px;
      }
      /* AURIX-CHART-RELIABILITY-GATE-1 \xB7 PARTE C \u2014 premium "building history"
         surface. Stacked, centered, calm. Reads as reassurance, not error. */
      .aurix-chart-state--rich {
        flex-direction: column;
        gap: 6px;
        padding: 16px 22px;
        max-width: 340px;
        margin: 0 auto;
      }
      .aurix-chart-state--rich .aurix-empty-title {
        font-size: 14px;
        font-weight: 600;
        letter-spacing: -0.01em;
        color: rgba(228,235,255,0.90);
      }
      .aurix-chart-state--rich .aurix-empty-body {
        font-size: 12px;
        line-height: 1.45;
        color: rgba(214,225,248,0.62);
      }
      .aurix-chart-state--rich .aurix-empty-note {
        font-size: 11px;
        line-height: 1.4;
        color: rgba(200,212,238,0.40);
      }
      /* AURIX-CHART-PREMIUM-POLISH-WEB-MOBILE \u2014 discreet building microcopy. Pinned
         to the bottom-left, low-contrast, single line. Sits over the calm ghost
         grid (loading skin) so the 'building' state reads as a quiet financial
         placeholder, never a dominant text block in the middle of the chart. */
      .aurix-chart-state--note {
        align-items: flex-end;
        justify-content: flex-start;
        padding: 0 14px 12px;
      }
      .aurix-coverage-note {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        font-size: 11.5px;
        letter-spacing: 0.01em;
        color: rgba(210,222,245,0.52);
      }
      .aurix-coverage-note::before {
        content: '';
        width: 5px; height: 5px;
        border-radius: 50%;
        background: rgba(138,166,255,0.6);
        box-shadow: 0 0 6px rgba(138,166,255,0.45);
      }
      .aurix-chart-host[data-state="loading"] .aurix-chart-state--loading,
      .aurix-chart-host[data-state="empty"]   .aurix-chart-state--empty,
      .aurix-chart-host[data-state="error"]   .aurix-chart-state--error {
        display: flex;
      }
      .aurix-chart-host[data-state="loading"] .aurix-chart-canvas,
      .aurix-chart-host[data-state="empty"]   .aurix-chart-canvas,
      .aurix-chart-host[data-state="error"]   .aurix-chart-canvas {
        opacity: 0.0;
      }
      /* AURIX-CHART-FINAL-UX-MICROFIX \u2014 the loading state must NOT show a central
         rectangle/box. Full-bleed, borderless, ULTRA-subtle shimmer integrated
         into the chart background instead. (The caller shows the per-range
         last-good line when one exists, so this only ever appears on the very
         first paint of a session \u2014 never as a flash on refresh.) Visual only:
         the loading LOGIC is unchanged. */
      .aurix-chart-skeleton {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        border-radius: inherit;
        background: linear-gradient(
          90deg,
          rgba(255,255,255,0.010) 0%,
          rgba(138,166,255,0.020) 50%,
          rgba(255,255,255,0.010) 100%
        );
        background-size: 200% 100%;
        animation: aurix-chart-shimmer 2.2s linear infinite;
      }
      /* AURIX-CHART-VISIBLE-ENGINE-CLOSEOUT \u2014 custom DOM X-axis for the portfolio
         surface. LWC's native time scale offers too few/uneven ticks on the
         densified series (often a single label), so we suppress the native labels
         and paint our own evenly-spaced, range-aware marks (real dates/times). */
      .aurix-xaxis {
        position: absolute; left: 0; right: 0; bottom: 0; height: 18px;
        pointer-events: none; z-index: 2;
      }
      .aurix-xaxis-label {
        position: absolute; bottom: 1px;
        font-size: 10px; line-height: 1;
        color: rgba(220,230,250,0.42);
        white-space: nowrap; font-variant-numeric: tabular-nums;
        transform: translateX(-50%);
      }
      .aurix-xaxis-label.edge-l { transform: none; }
      .aurix-xaxis-label.edge-r { transform: none; }
      /* AURIX-CHART-LINE-PREMIUM-DETAIL-PASS \u2014 live end-dot. Colour + halo are set
         inline (matched to the line); this owns size, centring and stacking. It is
         pointer-events:none so it never intercepts touch / swipe. */
      .aurix-chart-endpoint {
        position: absolute;
        width: 7px; height: 7px;
        margin-left: -3.5px; margin-top: -3.5px;
        border-radius: 50%;
        pointer-events: none;
        z-index: 3;
        will-change: left, top;
      }
      @keyframes aurix-chart-shimmer {
        from { background-position: 200% 0; }
        to   { background-position: -200% 0; }
      }
      .aurix-chart-badge {
        position: absolute;
        top: 8px; right: 8px;
        padding: 3px 8px;
        border-radius: 999px;
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: rgba(225,233,255,0.78);
        background: rgba(138,166,255,0.10);
        border: 1px solid rgba(138,166,255,0.22);
        pointer-events: none;
      }
      .aurix-chart-badge[hidden] { display: none; }
      /* AURIX-CHARTS \u2014 the permanent mobile value chip was removed.
         Per spec the current value must surface only via the touch /
         long-press tooltip path, never as an always-on overlay. The
         tooltip styles below carry that responsibility. */
      .aurix-chart-tooltip {
        position: absolute;
        pointer-events: none;
        z-index: 4;
        min-width: 100px;
        padding: 8px 10px;
        border-radius: 10px;
        background: rgba(14,18,28,0.92);
        border: 1px solid rgba(255,255,255,0.07);
        box-shadow: 0 12px 28px -16px rgba(4,8,16,0.85);
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        font-family: inherit;
        font-size: 12px;
        color: rgba(225,233,255,0.92);
        opacity: 0;
        transform: translate(-50%, -100%) translateY(-8px);
        transition: opacity 0.12s ease;
      }
      .aurix-chart-tooltip[data-visible="true"] { opacity: 1; }
      .aurix-chart-tooltip-time {
        font-size: 10.5px;
        color: rgba(220,230,250,0.55);
        letter-spacing: 0.04em;
        text-transform: uppercase;
        margin-bottom: 2px;
      }
      .aurix-chart-tooltip-value {
        font-size: 14px;
        font-weight: 700;
        letter-spacing: -0.005em;
        font-variant-numeric: tabular-nums;
      }
      .aurix-chart-tooltip-value.is-up   { color: #3FBF7F; }
      .aurix-chart-tooltip-value.is-down { color: #E05A5A; }
      .aurix-chart-tooltip-pct {
        margin-top: 2px;
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 0.01em;
        font-variant-numeric: tabular-nums;
        color: rgba(220,230,250,0.55);
      }
      .aurix-chart-tooltip-pct.is-up   { color: #3FBF7F; }
      .aurix-chart-tooltip-pct.is-down { color: #E05A5A; }
      /* CHART-CORE: subtle "smoothed point" indicator, only when the
         active crosshair sits over a visually normalized point. */
      .aurix-chart-tooltip-note {
        margin-top: 4px;
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: rgba(220,230,250,0.50);
      }
      .aurix-chart-tooltip-note[hidden] { display: none; }
      /* CHART-4B: belt-and-braces watermark suppression. The 4.x
         attributionLogo:false option is the primary defence; this
         covers any LWC build that ignores it or any DOM element the
         library injects with a recognisable id/href. Scoped strictly
         inside .aurix-chart-host so no global selector is touched. */
      .aurix-chart-host a[href*="tradingview"],
      .aurix-chart-host #tv-attr-logo,
      .aurix-chart-host [id^="tv-attr"] {
        display: none !important;
        pointer-events: none !important;
      }
      /* CHART-4C hotfix: hard touch lock on the dashboard slider while
         the chart is in inspection mode. stopPropagation in the state
         machine already prevents the slider's listeners from running,
         but touch-action:none is the browser-level guarantee that no
         native gesture (pull-to-refresh, scroll, pinch) reclaims the
         finger. Scoped to the explicit attribute we set on enter. */
      [data-chart-inspecting="1"],
      [data-chart-inspecting="1"] * {
        touch-action: none !important;
      }
      .aurix-chart-ranges {
        display: flex;
        gap: 6px;
        margin-bottom: 8px;
      }
      .aurix-chart-range {
        padding: 5px 10px;
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 0.04em;
        color: rgba(220,230,250,0.6);
        background: rgba(255,255,255,0.04);
        border: 1px solid rgba(255,255,255,0.07);
        border-radius: 999px;
        cursor: pointer;
        font-family: inherit;
        transition: color 0.15s ease, background 0.15s ease, border-color 0.15s ease;
      }
      .aurix-chart-range:hover {
        color: rgba(225,233,255,0.92);
        border-color: rgba(138,166,255,0.22);
        background: rgba(138,166,255,0.06);
      }
      .aurix-chart-range[aria-pressed="true"] {
        color: #fff;
        border-color: rgba(138,166,255,0.45);
        background: rgba(138,166,255,0.14);
      }
      .aurix-chart-sandbox {
        display: grid;
        grid-template-columns: 1fr;
        gap: 22px;
        padding: 22px;
        background: rgba(8,12,20,0.92);
        border: 1px solid rgba(255,255,255,0.06);
        border-radius: 18px;
        color: rgba(225,233,255,0.92);
      }
      .aurix-chart-sandbox h4 {
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        color: rgba(220,230,250,0.55);
        margin-bottom: 10px;
      }
      .aurix-chart-sandbox .demo-card {
        padding: 16px;
        border-radius: 14px;
        background: rgba(255,255,255,0.02);
        border: 1px solid rgba(255,255,255,0.05);
      }
      .aurix-chart-sandbox .demo-row {
        display: flex;
        align-items: center;
        gap: 14px;
      }
      .aurix-chart-sandbox .demo-row .demo-card { flex: 1; }
    `,style=document.createElement("style");style.dataset.aurixChartCore="1",style.textContent=css,document.head.appendChild(style)}function createMockSeries(opts){const o=opts||{},range=o.range||"7d",trend=typeof o.trend=="number"?o.trend:8e-4,base=typeof o.base=="number"?o.base:18450,points={"24h":96,"7d":168,"30d":180,"3m":180,"1y":220,all:250}[range]||168,spanMs={"24h":24*36e5,"7d":7*864e5,"30d":30*864e5,"3m":90*864e5,"1y":365*864e5,all:730*864e5}[range]||7*864e5,now=Date.now(),step=spanMs/points;let v=base;const series=[];for(let i=0;i<points;i++){const t=now-spanMs+i*step,drift=(Math.random()-.48)*base*.006,trendy=base*trend*i;v=Math.max(1,v+drift+trendy*.02),series.push({time:t,value:+v.toFixed(2)})}return{series,meta:{source:"mock",currency:"USD",asOf:now,granularity:range==="24h"?"15m":"1h",isSynthetic:!0,completeness:1}}}const _SMOOTH_WIN_BY_RANGE=Object.freeze({"24h":0,"7d":1,"30d":1,"3m":2,"1y":3,all:3});function _normalizeSeries(rawPoints,cfg,range){const summary={outliers:0,smoothed:0},normalizedTimes=new Set;if(!Array.isArray(rawPoints)||rawPoints.length<6||!cfg)return{visual:rawPoints||[],normalizedTimes,summary};let visual=rawPoints.map(p=>({time:p.time,value:p.value}));const N=visual.length;if(cfg.outlierFilter!==!1){const vals=visual.map(p=>p.value);for(let i=1;i<N-1;i++){const lo=Math.max(0,i-4),hi=Math.min(N,i+4+1),window2=[];for(let k=lo;k<hi;k++)k!==i&&window2.push(vals[k]);if(window2.length<4)continue;const sorted=window2.slice().sort((a,b)=>a-b),median=sorted[Math.floor(sorted.length/2)];if(!Number.isFinite(median)||median<=0)continue;const devs=sorted.map(v2=>Math.abs(v2-median)).sort((a,b)=>a-b),mad=devs[Math.floor(devs.length/2)]||0,threshold=Math.max(mad*6,median*.08),v=vals[i];if(Math.abs(v-median)<=threshold)continue;const prev=vals[i-1],next=vals[i+1],prevDev=Math.abs(prev-median),nextDev=Math.abs(next-median);if(prevDev>=threshold*.7||nextDev>=threshold*.7)continue;const interpolated=(prev+next)/2;visual[i]={time:visual[i].time,value:interpolated},normalizedTimes.add(visual[i].time),vals[i]=interpolated,summary.outliers++}}if(cfg.smoothing!==!1){const win=_SMOOTH_WIN_BY_RANGE[range||"7d"]||0;if(win>0&&visual.length>=win*2+3){const smoothed=visual.map((p,i)=>{if(i===0||i===visual.length-1)return p;const lo=Math.max(0,i-win),hi=Math.min(visual.length,i+win+1);let sum=0,count=0;for(let k=lo;k<hi;k++)sum+=visual[k].value,count++;return{time:p.time,value:count?sum/count:p.value}});summary.smoothed=visual.length-2,visual=smoothed}}return{visual,normalizedTimes,summary}}function _msToSec(ms){return Math.floor(ms/1e3)}function _formatAxisTick(time,range,locale){try{let ms;if(typeof time=="number"?ms=time*1e3:time&&typeof time=="object"&&time.year?ms=new Date(time.year,(time.month||1)-1,time.day||1).getTime():ms=Date.parse(time),!Number.isFinite(ms))return"";const d=new Date(ms),loc=_isLangEs()?"es-ES":locale||"en-US",r=String(range||"").toLowerCase();if(r==="24h"){const h=new Date(ms);return h.getMinutes()>=30&&h.setHours(h.getHours()+1),h.setMinutes(0,0,0),h.toLocaleTimeString(loc,{hour:"2-digit",minute:"2-digit"})}return r==="7d"||r==="30d"||r==="3m"?d.toLocaleDateString(loc,{day:"numeric",month:"short"}):r==="1y"?d.toLocaleDateString(loc,{month:"short"}):d.toLocaleDateString(loc,{month:"short",year:"2-digit"})}catch{return""}}function _axisBucketKey(ms,r){const d=new Date(ms);if(r==="24h"){const localMs=ms-d.getTimezoneOffset()*6e4;return Math.floor(localMs/(4*36e5))}return r==="7d"?d.toDateString():r==="30d"||r==="3m"?Math.floor(ms/(7*864e5)):r==="1y"?d.getFullYear()*6+Math.floor(d.getMonth()/2):d.getFullYear()*12+d.getMonth()}function _formatTooltipTime(ms,range,variant){try{const d=new Date(ms),loc=_isLangEs()?"es-ES":"en-US",r=String(range||"").toLowerCase();if(variant!=="portfolio")return r==="24h"?d.toLocaleTimeString(loc,{hour:"2-digit",minute:"2-digit"}):r==="7d"?d.toLocaleDateString(loc,{weekday:"short",day:"2-digit"}):d.toLocaleDateString(loc,{day:"2-digit",month:"short"});const hm=d.toLocaleTimeString(loc,{hour:"2-digit",minute:"2-digit"});if(r==="24h"){const now=new Date;return d.getFullYear()===now.getFullYear()&&d.getMonth()===now.getMonth()&&d.getDate()===now.getDate()?(_isLangEs()?"Hoy, ":"Today, ")+hm:d.toLocaleDateString(loc,{day:"numeric",month:"short"})+", "+hm}return r==="7d"||r==="30d"||r==="3m"?d.toLocaleDateString(loc,{day:"numeric",month:"short"})+", "+hm:d.toLocaleDateString(loc,{day:"numeric",month:"short",year:"numeric"})}catch{return""}}function _formatTooltipValue(value,currency){try{const cur=(currency||"USD").toUpperCase()==="EUR"?"EUR":"USD",locale=cur==="EUR"?"es-ES":"en-US";return new Intl.NumberFormat(locale,{style:"currency",currency:cur,useGrouping:"always",minimumFractionDigits:2,maximumFractionDigits:2}).format(value)}catch{return String(value)}}function createChart(container,options){_injectStyles();const opts=Object.assign({variant:"portfolio",height:null,currency:"USD",showTooltip:!0,showCrosshair:!0,showTimeScale:!0,showPriceScale:!0,colorMode:"auto",compact:!1,range:"7d",mobileInspection:!1,visualNormalization:null},options||{});if(!container||!(container instanceof HTMLElement))throw new Error("AurixCharts.createChart: container element required");(opts.variant==="sparkline"||opts.variant==="mini")&&(opts.showTooltip=!!options?.showTooltip,opts.showCrosshair=!!options?.showCrosshair,opts.showTimeScale=!1,opts.showPriceScale=!1);const _isMobilePortfolio=opts.variant==="portfolio"&&!!opts.mobileInspection,host=document.createElement("div");host.className="aurix-chart-host",host.dataset.variant=opts.variant,host.dataset.state="loading",opts.height?host.style.height=opts.height+"px":opts.variant==="sparkline"?host.style.height="32px":opts.variant==="mini"?host.style.height="64px":host.style.height="240px";const canvasHolder=document.createElement("div");canvasHolder.className="aurix-chart-canvas",host.appendChild(canvasHolder);const tooltip=document.createElement("div");tooltip.className="aurix-chart-tooltip",tooltip.innerHTML='<div class="aurix-chart-tooltip-time"></div><div class="aurix-chart-tooltip-value"></div>',opts.showTooltip&&host.appendChild(tooltip);const badge=document.createElement("div");badge.className="aurix-chart-badge",badge.hidden=!0,host.appendChild(badge);const xaxis=opts.variant==="portfolio"&&opts.showTimeScale?document.createElement("div"):null;xaxis&&(xaxis.className="aurix-xaxis",host.appendChild(xaxis));const endpoint=null,valchip=null,_shouldShowValChip=!1,loading=document.createElement("div");loading.className="aurix-chart-state aurix-chart-state--loading",loading.innerHTML='<div class="aurix-chart-skeleton"></div>',host.appendChild(loading);const empty=document.createElement("div");empty.className="aurix-chart-state aurix-chart-state--empty",opts.variant==="portfolio"?empty.textContent=_isLangEs()?"Tu evoluci\xF3n aparecer\xE1 aqu\xED cuando a\xF1adas activos.":"Your evolution will appear here when you add assets.":empty.textContent=_isLangEs()?"Sin datos disponibles":"No data available",host.appendChild(empty);function _applyEmptyCopy(reason){if(opts.variant!=="portfolio")return;const es=_isLangEs();if(empty.textContent="",empty.classList.remove("aurix-chart-state--rich"),reason==="low_data"){empty.classList.add("aurix-chart-state--note");const note=document.createElement("div");note.className="aurix-coverage-note",note.textContent=es?"Generando hist\xF3rico fiable":"Building reliable history",empty.appendChild(note)}else empty.classList.remove("aurix-chart-state--note"),empty.textContent=es?"Tu evoluci\xF3n aparecer\xE1 aqu\xED cuando a\xF1adas activos.":"Your evolution will appear here when you add assets."}const errorEl=document.createElement("div");if(errorEl.className="aurix-chart-state aurix-chart-state--error",errorEl.textContent=_isLangEs()?"No se pudo cargar el gr\xE1fico":"Chart could not be loaded",host.appendChild(errorEl),container.appendChild(host),!_isReady()){_libLoadWarned||(_libLoadWarned=!0,console.warn("[AurixCharts] LightweightCharts not loaded \u2014 engine running in fallback (state=error).")),host.dataset.state="error";const controller2={host,setData:()=>{},setRange:()=>{},setCurrency:()=>{},setState:s=>{s&&(host.dataset.state=s)},resize:()=>{},destroy:()=>{host.parentNode&&host.parentNode.removeChild(host),_instances.delete(controller2)}};return _instances.add(controller2),controller2}const LWC=window.LightweightCharts;let _formatterCurrency=(opts.currency||"USD").toUpperCase();const _compactCurrency=(value,currency)=>{const cur=(currency||_formatterCurrency)==="EUR"?"EUR":"USD";if(!Number.isFinite(value))return"";const locale=cur==="EUR"?"es-ES":"en-US",abs=Math.abs(value);try{return abs>=1e6?new Intl.NumberFormat(locale,{style:"currency",currency:cur,notation:"compact",compactDisplay:"short",minimumFractionDigits:0,maximumFractionDigits:1}).format(value):new Intl.NumberFormat(locale,{style:"currency",currency:cur,useGrouping:"always",minimumFractionDigits:0,maximumFractionDigits:abs>=1e3?0:2}).format(value)}catch{return(cur==="EUR"?"\u20AC":"$")+value.toFixed(2)}},_priceFormatter=v=>_compactCurrency(v,_formatterCurrency);let _axisLastMs=-1,_axisSeenBuckets=null,_axisSeenLabels=null;const chart=LWC.createChart(canvasHolder,{width:canvasHolder.clientWidth||320,height:canvasHolder.clientHeight||240,layout:{background:{type:"solid",color:"rgba(0,0,0,0)"},textColor:THEME.text,fontFamily:"inherit",fontSize:opts.variant==="portfolio"?10:11,attributionLogo:!1},localization:{priceFormatter:_priceFormatter},grid:{vertLines:{color:opts.showPriceScale?typeof opts.gridColor=="string"?opts.gridColor:THEME.grid:"rgba(0,0,0,0)"},horzLines:{color:opts.showPriceScale?typeof opts.gridColor=="string"?opts.gridColor:THEME.grid:"rgba(0,0,0,0)"}},rightPriceScale:{visible:!!opts.showPriceScale,borderVisible:!1,scaleMargins:opts.visualNormalization&&opts.visualNormalization.robustScale?{top:.16,bottom:.08}:{top:.1,bottom:.04}},leftPriceScale:{visible:!1},timeScale:{visible:!!opts.showTimeScale,borderVisible:!1,timeVisible:!0,secondsVisible:!1,...opts.variant==="portfolio"?{fixLeftEdge:!1,fixRightEdge:!1,lockVisibleTimeRangeOnResize:!1,tickMarkFormatter:function(){return""}}:{}},crosshair:opts.showCrosshair?{mode:LWC.CrosshairMode?LWC.CrosshairMode.Magnet:1,vertLine:{color:THEME.crosshair,style:2,width:1,labelVisible:!1},horzLine:{color:THEME.crosshair,style:2,width:1,labelVisible:!1}}:{mode:0},handleScroll:opts.variant!=="sparkline",handleScale:opts.variant!=="sparkline"}),_portfolioLineWidth=typeof opts.lineWidth=="number"&&opts.lineWidth>0?opts.lineWidth:opts.variant==="portfolio"?2.25:opts.variant==="asset"?2:1.5,_portfolioMarkerR=opts.variant==="portfolio"?4:(opts.variant==="asset",3),_shouldUseMinPadding=!!(opts.visualNormalization&&opts.visualNormalization.robustScale),_PAD_FRAC_OF_RANGE=.07,_PAD_MIN_FRAC_ANCHOR=.006;let _scaleHints=null,_barCount=0,_renderTimesSec=null,_fitModeApplied="none";function _fitView(){try{chart.timeScale().fitContent(),_fitModeApplied="fitContent"}catch{}try{_renderXAxis()}catch{}try{_renderEndpoint()}catch{}}function _rgbaAlpha(color,a){const m=String(color||"").match(/rgba?\(([^)]+)\)/);if(m){const p=m[1].split(",").map(s=>s.trim());return`rgba(${p[0]},${p[1]},${p[2]},${a})`}return color}function _renderEndpoint(){if(endpoint)try{const real=_state&&Array.isArray(_state.data)?_state.data:[],N=Array.isArray(_renderTimesSec)?_renderTimesSec.length:0,last=real.length?real[real.length-1]:null;if(host.dataset.state!=="ready"||!N||!last||!Number.isFinite(last.value)){endpoint.style.display="none";return}const x=chart.timeScale().timeToCoordinate(_renderTimesSec[N-1]),y=series.priceToCoordinate(last.value);if(x==null||y==null){endpoint.style.display="none";return}endpoint.style.left=x+"px",endpoint.style.top=y+"px",endpoint.style.background=_lineColorNow,endpoint.style.boxShadow=`0 0 0 3px ${_rgbaAlpha(_lineColorNow,.18)}, 0 0 11px 1px ${_rgbaAlpha(_lineColorNow,.45)}`,endpoint.style.display=""}catch{endpoint.style.display="none"}}function _densifyForDisplay(arr){if(!Array.isArray(arr)||arr.length<2||arr.length>=24)return arr;const t0=arr[0].time,t1=arr[arr.length-1].time,span=t1-t0;if(!(span>0))return arr;const out=[];let j=0;for(let s=0;s<48;s++){const t=t0+span*s/47;for(;j<arr.length-1&&arr[j+1].time<t;)j++;const a=arr[j],b=arr[Math.min(j+1,arr.length-1)],f=b.time>a.time?Math.max(0,Math.min(1,(t-a.time)/(b.time-a.time))):0;out.push({time:Math.round(t),value:a.value+(b.value-a.value)*f})}for(let i=1;i<out.length;i++)out[i].time<=out[i-1].time&&(out[i].time=out[i-1].time+1);return out}function _nearestRealPoint(ms){const d=_state&&Array.isArray(_state.data)?_state.data:[];let near=null,best=1/0;for(const p of d){if(!p||typeof p.time!="number"||typeof p.value!="number")continue;const diff=Math.abs(p.time-ms);diff<best&&(best=diff,near=p)}return near}function _axisTimeTicks(r,t0,t1){const loc=_isLangEs()?"es-ES":"en-US",span=t1-t0,spanDays=span/864e5,fH=ms=>{try{return new Date(ms).toLocaleTimeString(loc,{hour:"2-digit",minute:"2-digit"})}catch{return""}},fD=ms=>{try{return new Date(ms).toLocaleDateString(loc,{day:"numeric",month:"short"})}catch{return""}},fM=ms=>{try{return new Date(ms).toLocaleDateString(loc,{month:"short"})}catch{return""}},fMY=ms=>{try{return new Date(ms).toLocaleDateString(loc,{month:"short",year:"2-digit"})}catch{return""}},out=[],add=(ms,label)=>{label&&ms>=t0-1e3&&ms<=t1+1e3&&out.push({ms,label})};if(r==="24h"){const spanH=span/36e5,stepH=spanH<=4?1:spanH<=9?2:spanH<=15?3:6,d=new Date(t0);for(d.setMinutes(0,0,0),d.setHours(Math.ceil(d.getHours()/stepH)*stepH,0,0,0);d.getTime()<t0;)d.setHours(d.getHours()+stepH);for(let ms=d.getTime();ms<=t1;){add(ms,fH(ms));const n=new Date(ms);n.setHours(n.getHours()+stepH),ms=n.getTime()}}else if(r==="7d"||r==="30d"||r==="3m"){const K=Math.max(2,Math.min(r==="7d"?5:6,Math.round(spanDays)+1));for(let k=0;k<K;k++){const ms=t0+span*k/(K-1);add(ms,fD(ms))}}else{const fmtM=(r==="all"||r==="total")&&spanDays>=584?fMY:fM,stepMo=spanDays>=365*4?12:spanDays>=365*1.6?3:spanDays>=250?2:1;add(t0,fmtM(t0));const d=new Date(t0);d.setDate(1),d.setHours(0,0,0,0);do d.setMonth(d.getMonth()+stepMo);while(d.getTime()<=t0);for(;d.getTime()<=t1;d.setMonth(d.getMonth()+stepMo))add(d.getTime(),fmtM(d.getTime()))}if(out.length<2){const f=r==="24h"?fH:r==="1y"||r==="all"||r==="total"?(r==="all"||r==="total")&&spanDays>=365*1.6?fMY:fM:fD,a=f(t0),b=f(t1);out.length=0,add(t0,a),b!==a&&add(t1,b)}return out}function _renderXAxis(){if(!xaxis)return;const real=_state&&Array.isArray(_state.data)?_state.data.filter(p=>p&&Number.isFinite(p.time)&&Number.isFinite(p.value)&&p.value>0):[];if(real.length<2||host.dataset.state!=="ready"){xaxis.textContent="";return}let rightW=0;try{rightW=chart.priceScale&&chart.priceScale("right").width()||0}catch{}const plotW=Math.max(0,host.clientWidth-rightW);if(plotW<40){xaxis.textContent="";return}const r=String(_state&&_state.range||"").toLowerCase(),t0=real[0].time,t1=real[real.length-1].time;if(!(t1>t0)){xaxis.textContent="";return}const ticks=_axisTimeTicks(r,t0,t1),t0s=Math.floor(t0/1e3),t1s=Math.floor(t1/1e3);let leftX=null,rightX=null;try{leftX=chart.timeScale().timeToCoordinate(t0s)}catch{}try{rightX=chart.timeScale().timeToCoordinate(t1s)}catch{}(leftX==null||!Number.isFinite(leftX))&&(leftX=0),(rightX==null||!Number.isFinite(rightX))&&(rightX=plotW);const denom=t1-t0||1,placed=[];for(let i=0;i<ticks.length;i++){const frac=(ticks[i].ms-t0)/denom;let x=leftX+frac*(rightX-leftX);Number.isFinite(x)&&(x=Math.max(0,Math.min(plotW,x)),placed.push({x,label:ticks[i].label}))}xaxis.textContent="";let lastX=-1e9,lastLabel=null;for(let i=0;i<placed.length;i++){const x=placed[i].x,label=placed[i].label;if(label===lastLabel||x-lastX<44&&i!==placed.length-1)continue;lastX=x,lastLabel=label;const span=document.createElement("span");span.className="aurix-xaxis-label",span.textContent=label,x<=6?(span.classList.add("edge-l"),span.style.left="2px"):x>=plotW-6?(span.classList.add("edge-r"),span.style.left=Math.max(0,plotW-2)+"px",span.style.transform="translateX(-100%)"):span.style.left=x+"px",xaxis.appendChild(span)}}function _scalePaddingProvider(baseImpl){const original=typeof baseImpl=="function"?baseImpl()||null:baseImpl;if(!original||!original.priceRange)return original||null;if(!_scaleHints)return original;const{firstValue,lastValue,anchor}=_scaleHints;if(!Number.isFinite(anchor)||anchor<=0||!Number.isFinite(firstValue)||firstValue<=0||!Number.isFinite(lastValue))return original;let lo=Number(original.priceRange.minValue),hi=Number(original.priceRange.maxValue);if(!Number.isFinite(lo)||!Number.isFinite(hi)||hi<lo)return original;const range=hi-lo,pad=Math.max(range*_PAD_FRAC_OF_RANGE,anchor*_PAD_MIN_FRAC_ANCHOR);lo-=pad,hi+=pad;const movePct=Math.abs((lastValue-firstValue)/firstValue*100);let minWidth=0;if(movePct<.5?minWidth=anchor*.01:movePct<1.5&&(minWidth=anchor*.02),minWidth>0&&hi-lo<minWidth){const grow=(minWidth-(hi-lo))/2;lo-=grow,hi+=grow}const span=hi-lo;if(span>0){const rawStep=span/4,mag=Math.pow(10,Math.floor(Math.log10(rawStep))),norm=rawStep/mag,step=(norm<=1?1:norm<=2?2:norm<=2.5?2.5:norm<=5?5:10)*mag;Number.isFinite(step)&&step>0&&(lo=Math.floor(lo/step)*step,hi=Math.ceil(hi/step)*step)}return{priceRange:{minValue:lo,maxValue:hi},margins:{above:_isMobilePortfolio?14:34,below:_isMobilePortfolio?12:8}}}const _isPortfolio=opts.variant==="portfolio",_ac=opts.areaColors&&typeof opts.areaColors=="object"?opts.areaColors:null,_area=_ac?{base:_ac.base,up:_ac.up,down:_ac.down,flat:_ac.flat,bot:_ac.bot!=null?_ac.bot:THEME.areaBot}:_isPortfolio?{base:"rgba(138, 166, 255, 0.15)",up:"rgba(63, 191, 127, 0.13)",down:"rgba(224, 90, 90, 0.12)",flat:"rgba(180, 196, 224, 0.07)",bot:THEME.areaBot}:{base:THEME.areaTop,up:THEME.areaTopUp,down:THEME.areaTopDn,flat:THEME.areaTopFlat,bot:THEME.areaBot},_LC=opts.lineColors&&typeof opts.lineColors=="object"?opts.lineColors:{},_lcBase=_LC.base||THEME.line,_lcUp=_LC.up||THEME.lineUp,_lcDown=_LC.down||THEME.lineDown,_lcFlat=_LC.flat||THEME.lineFlat;let _lineColorNow=_lcBase;const series=chart.addAreaSeries({lineColor:_lcBase,lineWidth:_portfolioLineWidth,lineType:LWC.LineType&&LWC.LineType.Curved!=null?LWC.LineType.Curved:0,topColor:_area.base,bottomColor:_area.bot,priceLineVisible:!1,lastValueVisible:opts.variant!=="sparkline"&&opts.variant!=="portfolio",crosshairMarkerVisible:opts.variant!=="sparkline",crosshairMarkerRadius:_portfolioMarkerR,crosshairMarkerBorderWidth:2,crosshairMarkerBorderColor:"rgba(14,18,28,0.92)",priceFormat:{type:"custom",formatter:_priceFormatter,minMove:.01}});if(_shouldUseMinPadding)try{series.applyOptions({autoscaleInfoProvider:_scalePaddingProvider})}catch{}if(_isMobilePortfolio)try{chart.priceScale("right").applyOptions({visible:!1})}catch{}function _applyColor(mode){let lc,top;mode==="positive"?(lc=_lcUp,top=_area.up):mode==="negative"?(lc=_lcDown,top=_area.down):mode==="neutral"?(lc=_lcFlat,top=_area.flat):(lc=_lcBase,top=_area.base),_lineColorNow=lc,series.applyOptions({lineColor:lc,topColor:top,bottomColor:_area.bot});try{_renderEndpoint()}catch{}}opts.colorMode&&opts.colorMode!=="auto"&&_applyColor(opts.colorMode);let _state={currency:opts.currency,range:opts.range,data:[],meta:null};const _ttTimeEl=opts.showTooltip?(tooltip.innerHTML='<div class="aurix-chart-tooltip-time"></div><div class="aurix-chart-tooltip-value"></div><div class="aurix-chart-tooltip-pct"></div><div class="aurix-chart-tooltip-note" hidden></div>',tooltip.querySelector(".aurix-chart-tooltip-time")):null,_ttValEl=opts.showTooltip?tooltip.querySelector(".aurix-chart-tooltip-value"):null,_ttPctEl=opts.showTooltip?tooltip.querySelector(".aurix-chart-tooltip-pct"):null,_ttNoteEl=opts.showTooltip?tooltip.querySelector(".aurix-chart-tooltip-note"):null;function _renderTooltip(value,timeMs,xClient,yClient){if(!opts.showTooltip||!_ttTimeEl||!_ttValEl)return;_ttTimeEl.textContent=_formatTooltipTime(timeMs,_state.range,opts.variant),_ttValEl.textContent=_formatTooltipValue(value,_state.currency),_ttNoteEl&&(_state.normalizedTimes&&_state.normalizedTimes.has(timeMs)?(_ttNoteEl.textContent=_isLangEs()?"Dato suavizado":"Smoothed data",_ttNoteEl.hidden=!1):_ttNoteEl.hidden=!0);const first=_state.data[0]?.value,dir=first==null?"flat":value>first?"up":value<first?"down":"flat";if(_ttValEl.classList.toggle("is-up",dir==="up"),_ttValEl.classList.toggle("is-down",dir==="down"),_ttPctEl)if(first!=null&&first>0){const pct=(value-first)/first*100,_abs=Math.abs(pct).toFixed(2),_neg=pct<0&&Number(_abs)>0;_ttPctEl.textContent=_isLangEs()?`${_neg?"\u2212":"+"}${_abs.replace(".",",")}\u202F%`:`${_neg?"\u2212":"+"}${_abs}%`,_ttPctEl.classList.toggle("is-up",pct>.005),_ttPctEl.classList.toggle("is-down",pct<-.005)}else _ttPctEl.textContent="";const hostRect=host.getBoundingClientRect(),ttW=tooltip.offsetWidth||120,ttH=tooltip.offsetHeight||56,localX=typeof xClient=="number"?xClient-hostRect.left:hostRect.width/2,localY=typeof yClient=="number"?Math.max(ttH+14,yClient-hostRect.top):ttH+18,left=Math.max(ttW/2+6,Math.min(hostRect.width-ttW/2-6,localX));tooltip.style.left=left+"px",tooltip.style.top=localY+"px",tooltip.dataset.visible="true"}function _hideTooltip(){tooltip&&(tooltip.dataset.visible="false")}let _inspectionActive=!1;opts.showTooltip&&opts.showCrosshair&&chart.subscribeCrosshairMove(param=>{if(_inspectionActive)return;if(!param||!param.time||!param.point||!param.seriesData?.size){_hideTooltip();return}const data=param.seriesData.get(series);if(!data||typeof data.value!="number"){_hideTooltip();return}const rawMs=typeof param.time=="number"?param.time*1e3:Date.parse(param.time),near=opts.variant==="portfolio"?_nearestRealPoint(rawMs):null,val=near?near.value:data.value,ms=near?near.time:rawMs;_renderTooltip(val,ms,void 0,void 0);const hostRect=host.getBoundingClientRect();tooltip.style.left=Math.max(60,Math.min(hostRect.width-60,param.point.x))+"px",tooltip.style.top=Math.max((tooltip.offsetHeight||56)+14,param.point.y)+"px"});let _onHostLeave=null;opts.showTooltip&&(_onHostLeave=()=>{if(!_inspectionActive){_hideTooltip();try{typeof chart.clearCrosshairPosition=="function"&&chart.clearCrosshairPosition()}catch{}}},host.addEventListener("pointerleave",_onHostLeave),host.addEventListener("mouseleave",_onHostLeave));let _mInsCleanup=null;if(opts.mobileInspection){let TARGET=host.parentNode;try{let cur=host.parentNode;const docView=cur&&cur.ownerDocument&&cur.ownerDocument.defaultView||window;for(;cur&&cur instanceof Element;){const cs=docView.getComputedStyle(cur);if(cs&&cs.pointerEvents!=="none"){TARGET=cur;break}cur=cur.parentNode}}catch{}if(TARGET){let pressTimer=0,startX=0,startY=0,curX=0,curY=0,inspecting=!1,suppressNextClick=!1;const _canvasEl=()=>canvasHolder.querySelector("canvas"),sliderRoot=(()=>{let cur=host;for(;cur&&cur instanceof Element;){if(cur.id==="portfolioMobileSlider"||cur.classList?.contains("portfolio-mobile-slider")||cur.classList?.contains("mobile-slider-track"))return cur;cur=cur.parentNode}return null})(),_crosshairAt=clientX=>{if(!Array.isArray(_state.data)||!_state.data.length)return;const c=_canvasEl();if(!c)return;const rect=c.getBoundingClientRect(),x=clientX-rect.left;if(x<0||x>rect.width)return;let tAtX;try{tAtX=chart.timeScale().coordinateToTime(x)}catch{return}if(tAtX==null)return;const tSec=typeof tAtX=="number"?tAtX:Math.floor(Date.parse(tAtX)/1e3);let nearest=null,bestDiff=1/0;for(const p of _state.data){if(!p||typeof p.time!="number"||typeof p.value!="number")continue;const pSec=Math.floor(p.time/1e3),diff=Math.abs(pSec-tSec);diff<bestDiff&&(bestDiff=diff,nearest=p)}if(nearest){try{chart.setCrosshairPosition(nearest.value,Math.floor(nearest.time/1e3),series)}catch{}_renderTooltip(nearest.value,nearest.time,clientX,void 0)}},_clearCrosshair=()=>{try{chart.clearCrosshairPosition()}catch{}_hideTooltip()},enter=x=>{inspecting=!0,_inspectionActive=!0,host.dataset.inspecting="true",sliderRoot&&sliderRoot.setAttribute("data-chart-inspecting","1"),_crosshairAt(x)},exit=()=>{inspecting&&(inspecting=!1,_inspectionActive=!1,delete host.dataset.inspecting,sliderRoot&&sliderRoot.removeAttribute("data-chart-inspecting"),_clearCrosshair())},onTouchStart=e=>{if(inspecting||!e.touches||e.touches.length!==1)return;const t=e.touches[0],r=host.getBoundingClientRect();t.clientX<r.left||t.clientX>r.right||t.clientY<r.top||t.clientY>r.bottom||(startX=curX=t.clientX,startY=curY=t.clientY,clearTimeout(pressTimer),pressTimer=setTimeout(()=>{pressTimer=0,enter(curX)},180))},onTouchMove=e=>{if(!e.touches||e.touches.length===0)return;const t=e.touches[0];if(curX=t.clientX,curY=t.clientY,inspecting){try{e.preventDefault()}catch{}try{e.stopPropagation()}catch{}_crosshairAt(curX);return}pressTimer&&(Math.abs(curX-startX)>10||Math.abs(curY-startY)>10)&&(clearTimeout(pressTimer),pressTimer=0)},onTouchEnd=e=>{if(pressTimer&&(clearTimeout(pressTimer),pressTimer=0),inspecting){try{e&&e.stopPropagation&&e.stopPropagation()}catch{}suppressNextClick=!0,setTimeout(()=>{suppressNextClick=!1},350),exit()}},onClickCapture=e=>{if(suppressNextClick)try{e.stopPropagation(),e.preventDefault()}catch{}};TARGET.addEventListener("touchstart",onTouchStart,{passive:!0}),TARGET.addEventListener("touchmove",onTouchMove,{passive:!1}),TARGET.addEventListener("touchend",onTouchEnd,{passive:!0}),TARGET.addEventListener("touchcancel",onTouchEnd,{passive:!0}),TARGET.addEventListener("click",onClickCapture,!0),_mInsCleanup=()=>{try{clearTimeout(pressTimer)}catch{}try{exit()}catch{}TARGET.removeEventListener("touchstart",onTouchStart),TARGET.removeEventListener("touchmove",onTouchMove),TARGET.removeEventListener("touchend",onTouchEnd),TARGET.removeEventListener("touchcancel",onTouchEnd),TARGET.removeEventListener("click",onClickCapture,!0)}}}let _ro=null,_resizeRafId=0;const _doResize=()=>{_resizeRafId=0;const w=canvasHolder.clientWidth||0,h=canvasHolder.clientHeight||0;if(!(!w||!h)){try{chart.applyOptions({width:w,height:h})}catch{}_fitView()}};typeof ResizeObserver=="function"&&(_ro=new ResizeObserver(()=>{_resizeRafId||(_resizeRafId=requestAnimationFrame(_doResize))}),_ro.observe(canvasHolder));function _resolveDirection(hint){if(!hint)return null;const h=String(hint).toLowerCase();return h==="up"||h==="positive"||h==="+"?"positive":h==="down"||h==="negative"||h==="-"?"negative":h==="flat"||h==="neutral"||h==="0"?"neutral":null}const controller={host,setData(seriesData,meta){const arr=Array.isArray(seriesData)?seriesData:[];if(!arr.length){host.dataset.state="empty",_applyEmptyCopy(meta&&meta.emptyReason),_scaleHints=null,_barCount=0,_renderTimesSec=null,series.setData([]);try{_renderEndpoint()}catch{}_shouldShowValChip&&(valchip.hidden=!0);return}const formatted=arr.filter(p=>p&&typeof p.value=="number"&&Number.isFinite(p.value)).map(p=>({time:_msToSec(p.time),value:p.value})).sort((a,b)=>a.time-b.time);if(!formatted.length){host.dataset.state="empty",_applyEmptyCopy(meta&&meta.emptyReason),_scaleHints=null,_barCount=0,_renderTimesSec=null,series.setData([]);try{_renderEndpoint()}catch{}_shouldShowValChip&&(valchip.hidden=!0);return}const deduped=[];let lastT=-1;for(const p of formatted)p.time!==lastT&&(deduped.push(p),lastT=p.time);const useNorm=opts.visualNormalization&&opts.visualNormalization.enabled;let visualSeries=deduped,normTimes=null,normSummary={outliers:0,smoothed:0};if(useNorm)try{const result=_normalizeSeries(deduped,opts.visualNormalization,_state.range);visualSeries=result.visual,normTimes=result.normalizedTimes,normSummary=result.summary}catch(err){console.warn("[aurix-chart] normalization fail:",err&&err.message),visualSeries=deduped,normTimes=null}if(_shouldUseMinPadding){const fv=visualSeries[0].value,lv=visualSeries[visualSeries.length-1].value;Number.isFinite(fv)&&Number.isFinite(lv)?_scaleHints={firstValue:fv,lastValue:lv,anchor:lv}:_scaleHints=null}if(opts.variant==="portfolio"&&LWC.LineType&&meta)try{const wantStraight=meta.straight&&!_isMobilePortfolio;series.applyOptions({lineType:wantStraight?LWC.LineType.Simple!=null?LWC.LineType.Simple:0:LWC.LineType.Curved!=null?LWC.LineType.Curved:0})}catch{}const renderSeries=opts.variant==="portfolio"?_densifyForDisplay(visualSeries):visualSeries;series.setData(renderSeries),_barCount=renderSeries.length,_renderTimesSec=renderSeries.map(p=>p.time);const hinted=meta&&(meta.direction||meta.directionHint),resolved=_resolveDirection(hinted);if(resolved)_applyColor(resolved==="neutral"?"neutral":resolved);else if(opts.colorMode==="auto"){const first=visualSeries[0].value,last=visualSeries[visualSeries.length-1].value;_applyColor(last>=first?"positive":"negative")}_state.data=arr,_state.meta=meta||null,_state.normalizedTimes=normTimes,_state.normalizationSummary=normSummary,_state.rawSnapshot=deduped;let _isDebug=!1;try{_isDebug=window.localStorage&&window.localStorage.getItem("aurix_debug")==="1"}catch{}if(_isDebug&&meta&&meta.isSynthetic?(badge.hidden=!1,badge.textContent=_isLangEs()?"Estimaci\xF3n":"Estimate"):_isDebug&&useNorm&&normSummary.outliers>0?(badge.hidden=!1,badge.textContent=_isLangEs()?"Vista optimizada":"Optimized view"):badge.hidden=!0,_shouldShowValChip){const lastVal=visualSeries[visualSeries.length-1].value;valchip.textContent=_compactCurrency(lastVal,_formatterCurrency),valchip.classList.toggle("is-up",resolved==="positive"),valchip.classList.toggle("is-down",resolved==="negative"),valchip.hidden=!1}host.dataset.state="ready",_fitView();try{requestAnimationFrame(_fitView)}catch{}try{setTimeout(_fitView,0)}catch{}},setRange(range){_state.range=String(range||"7d")},setCurrency(currency){const next=String(currency||"USD").toUpperCase();_state.currency=next,_formatterCurrency=next;try{chart.applyOptions({localization:{priceFormatter:_priceFormatter}})}catch{}},setDirection(direction){const resolved=_resolveDirection(direction);resolved&&_applyColor(resolved==="neutral"?"neutral":resolved)},getDebugInfo(){return{variant:opts.variant,range:_state.range,originalPoints:Array.isArray(_state.rawSnapshot)?_state.rawSnapshot.length:0,visualPoints:Array.isArray(_state.data)?_state.data.length:0,outliersDetected:_state.normalizationSummary?_state.normalizationSummary.outliers:0,smoothingApplied:!!(_state.normalizationSummary&&_state.normalizationSummary.smoothed>0),isSynthetic:!!(_state.meta&&_state.meta.isSynthetic)}},getViewDebug(){let vlr=null;try{const r=chart.timeScale().getVisibleLogicalRange();r&&(vlr={from:+Number(r.from).toFixed(2),to:+Number(r.to).toFixed(2)})}catch{}return{fitMode:_fitModeApplied,visibleLogicalRange:vlr,barCount:_barCount,yMargins:_shouldUseMinPadding?{above:34,below:_isMobilePortfolio?22:8}:"default",xTickMode:xaxis?"dom-overlay":"native",xLabels:xaxis?xaxis.childElementCount:0,densifiedBars:_barCount,hostSize:{w:Math.round(host.clientWidth),h:Math.round(host.clientHeight)},canvasSize:{w:Math.round(canvasHolder.clientWidth),h:Math.round(canvasHolder.clientHeight)},state:host.dataset.state}},setState(state){new Set(["loading","empty","error","ready"]).has(state)&&(host.dataset.state=state);try{_renderEndpoint()}catch{}},resize(){const w=canvasHolder.clientWidth||0,h=canvasHolder.clientHeight||0;if(!(!w||!h)){try{chart.applyOptions({width:w,height:h})}catch{}_fitView()}},destroy(){try{_hideTooltip()}catch{}try{typeof chart.clearCrosshairPosition=="function"&&chart.clearCrosshairPosition()}catch{}try{_onHostLeave&&(host.removeEventListener("pointerleave",_onHostLeave),host.removeEventListener("mouseleave",_onHostLeave))}catch{}try{_mInsCleanup&&_mInsCleanup()}catch{}try{_resizeRafId&&cancelAnimationFrame(_resizeRafId)}catch{}try{_ro&&_ro.disconnect()}catch{}try{chart.remove()}catch{}host.parentNode&&host.parentNode.removeChild(host),_instances.delete(controller)}};return _instances.add(controller),controller}function createSparkline(container,options){return createChart(container,Object.assign({},options||{},{variant:"sparkline",showTimeScale:!1,showPriceScale:!1,showTooltip:!!(options&&options.showTooltip),showCrosshair:!!(options&&options.showCrosshair),height:options&&options.height||32}))}function createRangePills(container,opts){_injectStyles();const o=Object.assign({ranges:["1D","1W","1M","3M","1Y","ALL"],initial:"1W",onChange:()=>{}},opts||{}),wrap=document.createElement("div");wrap.className="aurix-chart-ranges",wrap.setAttribute("role","tablist");const buttons=o.ranges.map(label=>{const b=document.createElement("button");return b.type="button",b.className="aurix-chart-range",b.textContent=label,b.setAttribute("aria-pressed",label===o.initial?"true":"false"),b.addEventListener("click",()=>{buttons.forEach(x=>x.setAttribute("aria-pressed",x===b?"true":"false"));try{o.onChange(label)}catch{}}),wrap.appendChild(b),b});return container.appendChild(wrap),{destroy(){wrap.parentNode&&wrap.parentNode.removeChild(wrap)}}}let _demo=null;function mountDemo(){if(_demo)return _demo;_injectStyles();let sandbox=document.getElementById("aurixChartSandbox");sandbox||(sandbox=document.createElement("div"),sandbox.id="aurixChartSandbox",sandbox.className="aurix-chart-sandbox",sandbox.style.position="fixed",sandbox.style.right="16px",sandbox.style.top="16px",sandbox.style.width="min(420px, calc(100vw - 32px))",sandbox.style.maxHeight="calc(100vh - 32px)",sandbox.style.overflowY="auto",sandbox.style.zIndex="99999",sandbox.style.boxShadow="0 24px 48px -24px rgba(4,8,16,0.95)",document.body.appendChild(sandbox)),sandbox.style.display="grid",sandbox.innerHTML=`
      <div>
        <button type="button" id="aurixDemoClose"
          style="float:right;padding:6px 10px;border-radius:8px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);color:rgba(225,233,255,0.85);cursor:pointer;font-family:inherit;font-size:12px;">
          Close
        </button>
        <h4 style="margin-right:60px;">Aurix Chart Sandbox</h4>
      </div>
      <div class="demo-card">
        <h4>Portfolio variant</h4>
        <div id="aurixDemoRangesHost"></div>
        <div id="aurixDemoPortfolio" style="height: 240px;"></div>
      </div>
      <div class="demo-card">
        <h4>Asset variant</h4>
        <div id="aurixDemoAsset" style="height: 220px;"></div>
      </div>
      <div class="demo-row">
        <div class="demo-card">
          <h4>Sparkline</h4>
          <div id="aurixDemoSparkline" style="height: 32px;"></div>
        </div>
        <div class="demo-card">
          <h4>Mini</h4>
          <div id="aurixDemoMini" style="height: 64px;"></div>
        </div>
      </div>
      <div class="demo-row">
        <div class="demo-card">
          <h4>Loading state</h4>
          <div id="aurixDemoLoading" style="height: 120px;"></div>
        </div>
        <div class="demo-card">
          <h4>Empty state</h4>
          <div id="aurixDemoEmpty" style="height: 120px;"></div>
        </div>
      </div>
      <div class="demo-card">
        <h4>Error state</h4>
        <div id="aurixDemoError" style="height: 120px;"></div>
      </div>
    `;const portfolioMock=createMockSeries({range:"7d",trend:.001}),assetMock=createMockSeries({range:"30d",base:218,trend:-6e-4}),sparkMock=createMockSeries({range:"24h",base:100,trend:3e-4}),miniMock=createMockSeries({range:"7d",base:64.5}),portfolio=createChart(document.getElementById("aurixDemoPortfolio"),{variant:"portfolio",height:240,colorMode:"auto",range:"1W"});portfolio.setData(portfolioMock.series,portfolioMock.meta);const asset=createChart(document.getElementById("aurixDemoAsset"),{variant:"asset",height:220,colorMode:"auto",range:"1M"});asset.setData(assetMock.series,assetMock.meta);const ranges=createRangePills(document.getElementById("aurixDemoRangesHost"),{initial:"1W",onChange(label){const r={"1D":"24h","1W":"7d","1M":"30d","3M":"3m","1Y":"1y",ALL:"all"}[label]||"7d",fresh=createMockSeries({range:r});portfolio.setRange(r),portfolio.setData(fresh.series,fresh.meta)}}),sparkline=createSparkline(document.getElementById("aurixDemoSparkline"),{colorMode:"positive"});sparkline.setData(sparkMock.series,sparkMock.meta);const mini=createChart(document.getElementById("aurixDemoMini"),{variant:"mini",height:64,colorMode:"auto"});mini.setData(miniMock.series,miniMock.meta);const loading=createChart(document.getElementById("aurixDemoLoading"),{variant:"asset",height:120,showTimeScale:!1,showPriceScale:!1});loading.setState("loading");const emptyChart=createChart(document.getElementById("aurixDemoEmpty"),{variant:"asset",height:120,showTimeScale:!1,showPriceScale:!1});emptyChart.setData([]);const errorChart=createChart(document.getElementById("aurixDemoError"),{variant:"asset",height:120,showTimeScale:!1,showPriceScale:!1});errorChart.setState("error");const closeBtn=document.getElementById("aurixDemoClose");return closeBtn&&closeBtn.addEventListener("click",destroyDemo),_demo={sandbox,controllers:[portfolio,asset,sparkline,mini,loading,emptyChart,errorChart],ranges},_demo}function destroyDemo(){if(_demo){try{_demo.controllers.forEach(c=>{try{c.destroy()}catch{}})}catch{}try{_demo.ranges&&_demo.ranges.destroy()}catch{}_demo.sandbox&&_demo.sandbox.parentNode&&_demo.sandbox.parentNode.removeChild(_demo.sandbox),_demo=null}}function destroyAll(){_instances.forEach(c=>{try{c.destroy()}catch{}}),_instances.clear(),destroyDemo()}window.AurixCharts=Object.freeze({isReady:_isReady,createChart,createSparkline,createRangePills,createMockSeries,mountDemo,destroyDemo,destroyAll,THEME}),window.__aurixChartDebug={instances(){const out=[];return _instances.forEach(c=>{if(typeof c.getDebugInfo=="function")try{out.push(c.getDebugInfo())}catch{}}),out},get lastNormalization(){let last=null;return _instances.forEach(c=>{if(typeof c.getDebugInfo=="function")try{const info=c.getDebugInfo();info&&(info.outliersDetected||info.smoothingApplied)&&(last=info)}catch{}}),last}}})();
