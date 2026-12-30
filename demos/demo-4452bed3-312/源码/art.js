/* 内嵌线性图标与店铺插画 */
const paths={
 grid:'M4 3h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM15 3h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM4 14h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1Zm11 0h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1Z',
 monitor:'M4 3.5h16a1.8 1.8 0 0 1 1.8 1.8v10A1.8 1.8 0 0 1 20 17H4a1.8 1.8 0 0 1-1.8-1.7v-10A1.8 1.8 0 0 1 4 3.5ZM12 17v4m-5 0h10M9.5 7l2.5 3 2.5-3M12 10v4m-2.5-2h5',
 orders:'M5 5h-1v15a1.3 1.3 0 0 0 1.3 1.3h13.4A1.3 1.3 0 0 0 20 20V5h-3M9 2.5h6a1 1 0 0 1 1 1V6H8V3.5a1 1 0 0 1 1-1ZM8 11h8m-8 5h5',
 box:'m12 2 9 5v10l-9 5-9-5V7l9-5Zm0 10L3 7m9 15V12l9-5M7.5 4.5l9 5v3.8',
 warehouse:'M2 21h20M3 21V8l9-5 9 5v13M7 21V11h10v10M7 14.5h10M7 18h10',
 members:'M14.5 20.5v-1.2A5.3 5.3 0 0 0 9.2 14H7.3A5.3 5.3 0 0 0 2 19.3v1.2M8.2 11a3.9 3.9 0 1 0 0-7.8 3.9 3.9 0 0 0 0 7.8ZM15 3.4a3.9 3.9 0 0 1 0 7.5M17.4 14a5.2 5.2 0 0 1 4.6 5.2v1.3',
 report:'M3 3v16a2 2 0 0 0 2 2h16M8 16V9m5 7V4m5 12v-5',
 gears:'m9.7 3 .5-1h3.6l.6 2.5 2.2 1.3 2.6-.7L21 8.2l-1.8 1.9v3.7l1.8 1.9-1.8 3.2-2.6-.8-2.2 1.3-.6 2.6h-3.6l-.6-2.6-2.3-1.3-2.5.8L3 15.7l1.7-1.9v-3.7L3 8.2l1.8-3.1 2.5.7 2.3-1.3L9.7 3ZM12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z',
 store:'M4 11v9.5h16V11M2 9l2-6h16l2 6a3.3 3.3 0 0 1-6.7 0 3.3 3.3 0 0 1-6.6 0A3.35 3.35 0 0 1 2 9Zm6.7 0 .8-6m5 0 .8 6M9 20v-5h6v5',
 scan:'M3 8V5a2 2 0 0 1 2-2h3m8 0h3a2 2 0 0 1 2 2v3m0 8v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3M2 12h20M8 7v2m4-2v2m4-2v2M8 15v2m4-2v2m4-2v2',
 panel:'M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm5 0v16m7-11-3 3 3 3',
 menu:'M3 5h18M3 12h18M3 19h18', down:'m6 9 6 6 6-6',right:'m9 6 6 6-6 6',left:'m15 6-6 6 6 6',arrow:'M4 12h16m-6-6 6 6-6 6',
 bell:'M4 16.5h16l-1.6-3V10a6.4 6.4 0 0 0-12.8 0v3.5l-1.6 3ZM10 20a2.3 2.3 0 0 0 4 0M12 2v1.6',
 search:'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM16 16l5 5',
 calendar:'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm2-3v5m10-5v5M3 10h18m-13 5h.1m3.9 0h.1m3.9 0h.1',
 wallet:'M20 7V4.5A1.5 1.5 0 0 0 18.5 3H6a3 3 0 0 0 0 6h15v11H5a2 2 0 0 1-2-2V6m18 6.2h-4a2.3 2.3 0 0 0 0 4.6h4m-3.6-2.3h.2',
 yen:'M4 6h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Zm.5 0V4h14M9 9l3 3 3-3m-5.5 3h5M9.5 15h5M12 12v5',
 receipt:'M5 2.7h14a1 1 0 0 1 1 1v17.6l-4-2-4 2-4-2-4 2V3.7a1 1 0 0 1 1-1ZM8 8h8m-8 4.5h5',
 bag:'M5 7h14l1.5 12a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2L5 7ZM9 8V6a3 3 0 1 1 6 0v2M9 12a3 3 0 1 0 6 0',
 userplus:'M13 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM2 20v-.7a4.7 4.7 0 0 1 4.7-4.7h4.6a4.7 4.7 0 0 1 4.7 4.7v.7M19 7v6m-3-3h6',
 up:'M12 20V4M6 10l6-6 6 6', drop:'M12 4v16m-6-6 6 6 6-6',
 plus:'M12 5v14M5 12h14',minus:'M5 12h14', close:'M6 6l12 12M18 6 6 18', check:'m4 13 5 5L20 6',
 download:'M12 3v12l-5-5m5 5 5-5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4',
 upload:'M12 16V3L7 8m5-5 5 5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4',
 info:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0ZM12 11v5m0-9v.2',
 help:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0ZM9 9a3 3 0 1 1 4.6 2.5C12.4 12.2 12 12.5 12 14m0 3v.1',
 database:'M3 6a9 3.5 0 0 1 18 0A9 3.5 0 0 1 3 6Zm0 0v12a9 3.5 0 0 0 18 0V6M3 12a9 3.5 0 0 0 18 0',
 clock:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0ZM12 6v6l4 2',
 warning:'M10.4 4a1.8 1.8 0 0 1 3.2 0l8 14a1.8 1.8 0 0 1-1.6 2.7H4A1.8 1.8 0 0 1 2.4 18ZM12 9v4m0 3.5v.1',
 cart:'M2 3h3l3 13h11l2.2-9H6.5M10 20.5a.8.8 0 1 1-1.6 0 .8.8 0 1 1 1.6 0Zm9 0a.8.8 0 1 1-1.6 0 .8.8 0 1 1 1.6 0Z',
 trash:'M3 6h18M9 6V3h6v3M5 6l1 14h12l1-14m-9 4v6m4-6v6',print:'M6 9V3h12v6M6 17H3V9h18v8h-3m-12-3h12v7H6v-7Zm11-2h.3',
 refund:'m8 4-6 6 6 6m-6-6h12a6 6 0 0 1 6 6v3',card:'M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1ZM3 10h18M7 15h4',
 edit:'m4 15 12-12 5 5L9 20l-6 1 1-6Zm9-9 5 5',swap:'M4 7h16l-4-4m4 14H4l4 4',
 empty:'M4 6h16l2 8v6H2v-6l2-8Zm-2 8h6l2 2h4l2-2h6',
 sliders:'M3 7h5m4 0h9M3 17h10m4 0h4M8 5h4v4H8zM13 15h4v4h-4z',
 phone:'M7 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM11 17h2',
 hold:'M7 5v14M17 5v14'
};
function icon(name,size=18,extra=''){
 return `<svg class="icon ${extra}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]||paths.grid}"/></svg>`;
}
const logo=`<svg viewBox="0 0 44 44" width="39" height="39" aria-hidden="true"><defs>
<linearGradient id="brandpaint" x1=".1" y1="0" x2=".85" y2=".95"><stop stop-color="#4a97ff"/><stop offset="1" stop-color="#254cf4"/></linearGradient></defs>
<path fill="url(#brandpaint)" d="M5 14Q5.6 9 11 9H33Q38.4 9 39 14L41.1 34Q41.8 41.5 34.2 41.5H9.8Q2.2 41.5 2.9 34Z"/>
<path d="M13.5 11.5C13.5.3 30.5.3 30.5 11.5" stroke="#3872ff" stroke-width="4" fill="none"/>
<path fill="#fff" d="M14 17.8q0-1.5 1.5-1.5H33l-5 5.2h-8.9l9.3 7.2v3.2q0 1.4-1.4 1.4H9.6l5-5.3h8.6L14 21z"/>
<path fill="#b6e3ff" d="M19.1 21.5H14l9.2 6.5h4.3z"/></svg>`;
const avatar=`<svg viewBox="0 0 64 64" width="36" height="36" aria-hidden="true"><defs><clipPath id="port"><circle cx="32" cy="32" r="32"/></clipPath></defs>
<g clip-path="url(#port)"><circle cx="32" cy="32" r="32" fill="#d6e7ff"/>
<path fill="#2d55ad" d="M3 67q4-15 22-17h14q17 2 22 17"/><path fill="#fff" d="m22 51 10 16 10-16-5-3H27z"/><path fill="#f5b48c" d="M25 42h14v10l-7 6-7-6z"/>
<path fill="#23273a" d="M15 35Q5 12 22 11C23 6 40 3 43 9l6-1-2 5q11 4 2 23z"/>
<path fill="#ffcca3" d="M18 27C9 24 12 38 18 37q1 12 14 13 13-1 14-13c7 1 9-13 0-10l-1-10H20Z"/>
<path fill="#202337" d="M16 31Q7 8 32 11q20-5 16 20h-2q-2-11-6-13-7 7-20 5l-2 8"/>
<path d="m20 28 6-1m10 0 5 1M28 41q4 3 8 0" fill="none" stroke="#542f26" stroke-width="1.8" stroke-linecap="round"/>
<g fill="#232135"><ellipse cx="24" cy="32.5" rx="1.55" ry="2.2"/><ellipse cx="39" cy="32.5" rx="1.55" ry="2.2"/></g>
<path d="M31 33l-1 4 3 .6" fill="none" stroke="#df8666" stroke-width="1.2"/><path d="m23 50-7 4 5 2-1 4 10 6zm18 0 7 4-5 2 1 4-10 6z" fill="#4675d6"/></g></svg>`;
