const shopArt=`<svg class="shop-art" viewBox="0 0 218 148" fill="none" aria-hidden="true">
<defs>
<linearGradient id="city" x2="0" y2="1"><stop stop-color="#f1f6ff"/><stop offset="1" stop-color="#e4efff"/></linearGradient>
<linearGradient id="roof" x2=".2" y2="1"><stop stop-color="#9ec7ff"/><stop offset="1" stop-color="#649fff"/></linearGradient>
<linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#c3ddff"/><stop offset="1" stop-color="#edf5ff"/></linearGradient>
</defs>
<path d="M0 129V85h15V63h16v28h5V48h23V34h16v54h36V57h23v21h22V26h19v57h8V48h15v19h11v11h9v51Z" fill="url(#city)"/>
<circle cx="45" cy="41" r="12" fill="#ffedc6"/><path d="M35 48q0-6 6-6 5-12 14 0 5-1 6 6M171 43q1-6 8-6 6-13 15 0 5 0 6 6" fill="#fff"/>
<path d="M85 25q4-1 7 3 2-5 7-5m12-10q3 0 5 3 1-3 4-3" stroke="#a4c8ff" stroke-width="1.8" stroke-linecap="round"/>
<ellipse cx="111" cy="129" rx="106" ry="6" fill="#e6f0ff"/>
<path fill="#c7dfff" d="M52 61h117v65H52z"/><path fill="#f9fcff" d="M55 61h108v65H55z"/>
<path fill="url(#glass)" stroke="#8cb9fb" stroke-width="2" d="M63 82h30v43H63zM101 82h54v36h-54z"/>
<path fill="#f8fcff" opacity=".78" d="M71 114l15-32h5l-19 41H67l4-9Zm35 0 15-32h8l-16 34h-7zM120 116l16-34h4l-16 34z"/>
<path d="M64 90h28m-5 12v6m41-25v34M99 118h59M54 126h114m-121 3h124" stroke="#91bcff" stroke-width="2.3" stroke-linecap="round"/>
<rect x="51" y="49" width="116" height="15" rx="3" fill="#8bb7fe"/><rect x="55" y="51" width="107" height="10" rx="1" fill="#f8fcff"/>
<path d="M49 62h119l10 16H39Z" fill="#f8fcff"/>
${Array.from({length:9},(_,i)=>`<path d="M${49+i*13.2} 62h13.2L${39+(i+1)*15.45} 78q-7.7 11-15.45 0Z" fill="${i%2?'#f5faff':'url(#roof)'}"/><path d="M${39+i*15.45} 77.4h15.45v2q-7.73 10-15.45 0Z" fill="${i%2?'#e6f2ff':'#679dfb'}"/>`).join('')}
<path fill="#99c1fe" d="M33 112q-20-1-10-16-3-19 11-24 10 0 10 18 12 21-11 22Z"/><path d="M34 128V91m0 16-7-6m7 0 7-8" stroke="#6a9ee9" stroke-width="2" stroke-linecap="round"/>
<path d="M169 125q-4-12 3-13-1-15 12-9 14-3 10 10 11 4 1 12" fill="#adcdff"/>
<path d="M141 128h17l-1-14h-14zm4-14q-10-3-6-13 6-2 9 6 2-13 9-10 2 10-5 17" fill="#7baefb"/>
<path d="M139 129h24M21 130h27m123-4h28" stroke="#bbd7ff" stroke-width="2" stroke-linecap="round"/>
<path fill="#f3f8ff" stroke="#85b2f8" stroke-width="2" d="m105 128 4-22h16l4 22h-24Z"/><path d="M111 113h10m-11 5h12" stroke="#9dc5ff" stroke-width="2"/>
</svg>`;
const tint=['#f3ede6','#eaf2ff','#fcf1df','#edf6e9','#faebe9','#e7f6fc','#e7f7ed','#fff2d8','#f1ebfd','#f3eeee','#ebf3fd','#f4f1ec','#f6ecdf','#f2f4fd','#fff1de','#ffebeb','#eef7fa','#eef6eb'];
function imageDefs(){
 const defs=`<defs>
 <linearGradient id="sheen"><stop stop-color="#252116" stop-opacity=".22"/><stop offset=".19" stop-color="white" stop-opacity=".22"/><stop offset=".37" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#000" stop-opacity=".1"/><stop offset=".91" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#3c2115" stop-opacity=".18"/></linearGradient>
 <linearGradient id="brew" x1=".45" y1="1" x2=".6" y2="0"><stop stop-color="#ffdfab"/><stop offset=".51" stop-color="#bc713e"/><stop offset=".77" stop-color="#713312"/><stop offset="1" stop-color="#311307"/></linearGradient>
 <radialGradient id="bread" cx=".34" cy=".22" r=".8"><stop stop-color="#ffd97e"/><stop offset=".4" stop-color="#ee9b2f"/><stop offset=".75" stop-color="#c46214"/><stop offset=".9" stop-color="#9a3906"/><stop offset="1" stop-color="#f4a541"/></radialGradient>
 <radialGradient id="apple" cx=".34" cy=".25" r=".78"><stop stop-color="#ffbc70"/><stop offset=".32" stop-color="#ef5333"/><stop offset=".8" stop-color="#b91411"/><stop offset="1" stop-color="#6e160d"/></radialGradient>
 <radialGradient id="egg" cx=".4" cy=".28" r=".7"><stop stop-color="#ffe9c8"/><stop offset="1" stop-color="#b87849"/></radialGradient></defs>`;
 const word=(s,y,c='#fff',z=10)=>`<text x="50" y="${y}" font-family="Arial,Microsoft YaHei,sans-serif" font-size="${z}" font-weight="900" text-anchor="middle" fill="${c}">${s}</text>`;
 const pack=(d,c,body)=>`<path d="${d}" fill="${c}"/>${body}<path d="${d}" fill="url(#sheen)"/>`;
 const cup=pack('M21 24H79L72 86Q50 93 28 86Z','url(#brew)',`<path d="M26 53Q48 60 76 52L72 76Q48 82 28 75" fill="#c0804a" opacity=".3"/><ellipse cx="50" cy="52" rx="16" ry="17" fill="#fff9eb"/><path d="M44 55q-5-13 9-12-6 4-9 12m2 2q2-8 10-13 3 10-10 13" fill="#522d1f"/>${word('COFFEE',63,'#51301e',6)}<path d="M28 31l4 48 5 2-4-50" fill="#ffebd1" opacity=".24"/>`);
 const bottle=(liquid,cap,label,txt)=>pack('M40 16H60V25Q70 31 70 39V84Q70 91 50 91T30 84V39Q30 31 40 25Z',liquid,`<path d="M30 42h40v28H30z" fill="${label}"/>${word(txt,58,'#fff',10)}${word('ORIGINAL',65,'#fff',4)}<path stroke="#fff" opacity=".5" stroke-width="3" d="M36 41Q36 32 44 29M33 77H67M33 82H67"/><rect x="38" y="8" width="24" height="12" rx="3" fill="${cap}"/>`);
 const carton=(color,txt)=>pack('M27 28L37 15V9H68V16L75 27V87L64 92H27Z','#fffefa',`<path fill="${color}" d="M37 9h31v7H37zM27 63q21 11 48-1v25l-11 5H27zM27 29h37l4-13H37z"/><path fill="#132653" opacity=".14" d="M64 29l4-13 7 11v60l-11 5Z"/><circle cx="44" cy="23" r="5" fill="#fafafa"/><g transform="translate(-5 0)">${word(txt,48,color,13)}${word('PREMIUM',56,color,6)}${word('250 mL',82,'white',6)}</g>`);
 const snack=(color,txt,c2)=>pack('M22 13H78L75 24Q83 47 75 76L79 89H21L25 76Q17 44 25 24Z',color,`<path d="M23 19H77M23 82H77" stroke="#fff" stroke-width="2" opacity=".35"/><circle cx="50" cy="39" r="17" fill="#ffcd3a"/><path d="M27 35L73 30V47L27 51Z" fill="${c2}"/>${word(txt,44,'white',12)}<g transform="rotate(-22 50 62)"><ellipse cx="43" cy="61" rx="14" ry="7" fill="#df8923"/><ellipse cx="41" cy="59" rx="14" ry="7" fill="#ffe29c"/><ellipse cx="56" cy="69" rx="12" ry="7" fill="#ffc558"/></g>`);
 const goods=[
 cup+`<path fill="#362821" d="M23 20L29 10H72L77 20Z"/><rect x="18" y="19" width="64" height="9" rx="3" fill="#261e19"/><path stroke="#64554a" stroke-width="2" d="M22 21H78M30 14H70"/>`,
 carton('#215897','MILK'),
 `<g transform="rotate(-18 50 55)" fill="url(#bread)" stroke="#b65a14" stroke-width=".55"><path d="M20 51Q1 70 18 79L33 63M74 48Q93 53 88 77Q86 81 69 60"/><path d="M22 68Q4 53 25 37L41 61Z"/><path d="M65 59L73 33Q97 47 79 65Z"/><path d="M34 66Q11 37 32 28L49 25L50 63Z"/><path d="M50 61L53 24Q85 15 68 66Z"/><path d="M41 63Q24 24 41 20Q58 16 65 25Q58 66 54 66Z"/><path d="M43 26q7-4 13 0m-12 6q6-3 12 0M27 43q0-5 3-9m42 4-1 6M24 56l-3-5" fill="none" stroke="#ffd582" stroke-width="2.4" stroke-linecap="round"/></g>`,
 bottle('#c68931','#275637','#31774a','乌龙茶'),
 `<path d="M49 30q27-12 34 11c6 19-9 48-25 45Q51 84 44 86C19 91 3 30 32 27Q37 25 49 30" fill="url(#apple)"/><path d="M49 34Q53 22 45 13" stroke="#632e14" fill="none" stroke-width="4"/><path d="M49 25Q56 4 78 15Q63 27 49 25" fill="#4a842d"/><ellipse transform="rotate(35 30 42)" cx="30" cy="42" rx="4" ry="9" fill="#fff" opacity=".38"/>`,
 bottle('#c0e6fa','#e83631','#eb332e','天然水'),
 snack('#36a85c','薯片','#df2821'),bottle('#f89913','#ed6516','#e55b19','鲜橙'),
 carton('#9b61b2','酸奶'),snack('#5a2a17','COCOA','#712423'),
 pack('M15 38L37 23H86V67L65 81H15Z','#9ccdfd','<path d="M15 38h50l21-15H37" fill="#d8eaf8"/><path d="M65 38l21-15v44L65 81Z" fill="#4983c4"/><path d="M41 32Q25 11 43 12Q53 16 64 11L58 32Z" fill="#fff"/>'+word('轻柔',60,'#fff',12)),
 `<ellipse cx="49" cy="52" rx="35" ry="30" fill="url(#bread)"/><ellipse cx="49" cy="52" rx="12" ry="10" fill="#aa5918"/><ellipse cx="49" cy="55" rx="10" ry="8" fill="#efe8da"/>`,
 snack('#b7783f','NUTS','#6f422a'),carton('#205da1','燕麦'),
 `<g fill="url(#egg)" transform="rotate(20 50 50)"><ellipse cx="34" cy="55" rx="20" ry="28"/><ellipse cx="64" cy="49" rx="22" ry="31"/></g>`,
 bottle('#361511','#e03733','#da2238','COLA'),bottle('#98ceec','#2166c2','#4584d2','洗衣液'),snack('#3c9264','抹茶','#245b3a')];
 return defs+goods.map((g,i)=>`<symbol viewBox="0 0 100 100" id="sku${i}"><ellipse cx="50" cy="88" rx="${[2,4,10,11,14].includes(i)?34:24}" ry="4" fill="#63370f" opacity=".12"/>${g}</symbol>`).join('');
}
function photo(p,dim=38){
 let i=Number(p?.pic),v=p?.image?`<img alt="" src="${p.image}">`:tint[i]?`<svg viewBox="0 0 100 100" aria-hidden="true"><use href="#sku${i}"/></svg>`:icon('box',Math.min(dim*.52,36));
 return `<span class="photo" style="--ph:${dim}px;background:${tint[i]||'#eff4ff'}">${v}</span>`;
}
