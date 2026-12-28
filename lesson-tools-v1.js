// MANATY LAB — lesson tools. Only this tab holds drawings and timer state.
(()=>{
'use strict'
const host=document.createElement('div')
host.id='lessonHost'
document.body.append(host)
const root=host.attachShadow({mode:'open'})
root.innerHTML=`<style>
#prefs{width:min(410px,94%)}#prefs button.entry{display:block;text-align:left;width:100%;margin:10px 0}#prefs small{display:block;font-weight:400;letter-spacing:0}#prefs label{font-weight:bold}
#paper{position:fixed;inset:0;z-index:100;background:#eef0ec;overscroll-behavior:none;--ink:#14685e}
#sheet{position:absolute;inset:0;margin:auto;touch-action:none;cursor:crosshair}
#dock{position:absolute;bottom:max(8px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:max-content;max-width:98%;background:white;padding:7px;border:1px solid #c4d1ce;border-radius:17px;box-shadow:0 4px 25px #10282533;display:flex;align-items:center;justify-content:center;gap:5px;flex-wrap:wrap;color:#193039}
#dock.up{bottom:auto;top:7px}
#dock button,#dock select{font-size:14px;line-height:22px;padding:8px;border-radius:10px;min-width:38px}
#dock button[aria-pressed=true]{background:#d9f2e8;border-color:#14685e}
#dock #inks{display:flex;gap:4px;padding:4px;border-radius:12px}
#inks button{border:2px solid transparent;border-radius:50%;min-width:30px;width:30px;height:30px;padding:0}
#inks button[aria-pressed=true]{outline:2px solid var(--rim);outline-offset:0;border-color:var(--ground)}
#paper [hidden]{display:none}#pageNo{font-size:13px;font-weight:bold}
.tapring{position:fixed;pointer-events:none;z-index:500;border:5px solid #ff702a;box-shadow:0 0 0 3px white,inset 0 0 0 2px white;border-radius:50%;width:52px;height:52px;transform:translate(-50%,-50%);animation:ring .83s forwards}
@keyframes ring{0%{scale:.72}60%{opacity:1}100%{opacity:0;scale:1.25}}
#notice{position:fixed;z-index:600;top:12%;left:50%;transform:translateX(-50%);background:#162e36;color:white;padding:10px 18px;border-radius:14px;pointer-events:none}
@media(max-width:650px){#dock button,#dock select{font-size:13px;padding:6px;min-width:31px}#dock{gap:3px;padding:5px}.compact h1{font-size:21px}#app .between{gap:6px}#gear,#project{font-size:14px;padding:8px}}
</style><div id="paper" role="region" aria-label="ホワイトボード" hidden><canvas id="sheet"></canvas>
<div id="dock">
<button class="primary" id="leaveTool" data-command="0">授業へ戻る</button>
<select aria-label="背景" id="ground"><option>白</option><option>クリーム</option><option>濃紺</option><option>緑</option><option>黒</option><option disabled>スクショ</option></select>
<div id="inks"></div>
<select id="thick" aria-label="ペンの太さ"><option value="2">細</option><option value="4" selected>中</option><option value="8">太</option></select>
<button id="eraser" data-command="1">消しゴム</button>
<button id="undoBtn" data-command="2">↶ 戻す</button><button id="redoBtn" data-command="3">↷ 進む</button>
<button data-command="4">全消し</button>
<button id="prevPage" aria-label="前のページ" data-command="5">‹</button><span id="pageNo"></span><button id="nextPage" aria-label="次のページ" data-command="6">›</button>
<button data-command="7">＋白紙</button><button data-command="8">PNG保存</button>
<button aria-label="ツールを上下に移動" data-command="9">↕</button>
<button id="fold" data-command="10">縮小</button>
</div><div id="boardTools">
<button id="timeTool" class="primary" data-command="11">◷ タイマー</button>
<button data-command="12">画像追加</button>
<button id="teachTool" data-command="13">タップ OFF</button>
<button id="laserTool" data-command="14">指し棒</button>
<button data-command="15" aria-label="ツールを縮小">−</button>
</div></div><div hidden id="notice" role="status"></div><style>
#paper{background:#d7dfdf}
#boardTools{position:fixed;top:12px;left:12px;display:flex;gap:5px;padding:6px;border:1px solid #d4dfdd;border-radius:16px;background:white;box-shadow:0 4px 18px #17243b15;max-width:calc(100% - 24px);flex-wrap:wrap}
#boardTools button,#dock button,#dock select{font-weight:600;font-size:14px;line-height:22px;padding:8px 10px;border-radius:10px}
#boardTools button[aria-pressed=true]{background:#d9f2e8;border-color:#14685e}
#dock{z-index:3;max-width:calc(100% - 14px)}
#dock.up~#boardTools{top:auto;bottom:10px}
#dock #inks button{padding:0;width:30px;height:30px;min-width:30px}
#dock #fold{font-size:13px}
#boardTools[hidden],#exerciseWatch[hidden],#exerciseWatch [hidden],#dock [hidden]{display:none}
#exerciseWatch{position:fixed;z-index:110;color:white;background:#142f38;border:1px solid #83999b;box-shadow:0 8px 28px #0b22332a;border-radius:19px;overflow:hidden;container-type:inline-size;user-select:none;touch-action:none;font-variant-numeric:tabular-nums}
#exerciseWatch button{border:0;border-radius:8px;background:#29464f;color:white;line-height:1.25;font-size:14px;padding:7px 9px}
#exerciseWatch button:hover{background:#385c66}
#exerciseWatch .watchbar{display:flex;justify-content:space-between;align-items:center;gap:4px;padding:6px 8px 0}
#exerciseWatch #watchMove{cursor:move;touch-action:none;flex:1;white-space:nowrap;padding:7px 2px;background:transparent;text-align:left;color:#bbd6da;font-size:13px}
#watchTime{font:700 29cqw/1.1 Arial,sans-serif;letter-spacing:-.04em;text-align:center;cursor:move;touch-action:none;font-variant-numeric:tabular-nums;margin:1cqw 0 2cqw}
#watchTime.long{font-size:20cqw}
#exerciseWatch .operations{display:flex;justify-content:center;gap:5px;padding:4px 24px 10px 7px}
#exerciseWatch #watchPlay{background:#86ead4;color:#113937;min-width:65px}
#exerciseWatch #handle{position:absolute;right:0;bottom:0;width:29px;height:32px;cursor:nwse-resize;touch-action:none;background:linear-gradient(135deg,transparent 44%,#b1d3d7 45% 50%,transparent 51% 60%,#b1d3d7 61% 66%,transparent 67%)}
#exerciseWatch #handleLeft{position:absolute;bottom:0;left:0;width:27px;height:30px;cursor:nesw-resize;touch-action:none;background:linear-gradient(45deg,transparent 44%,#b1d3d7 45% 50%,transparent 51% 60%,#b1d3d7 61% 66%,transparent 67%)}
#exerciseWatch .operations{padding-left:24px}
#exerciseWatch.done{background:#8d3120;color:white}
#exerciseWatch .meter{height:4px;background:#34515c;margin:0 10px 4px;border-radius:5px;overflow:hidden}
#watchFill{background:#86ead4;height:100%}
#watchSettings,#shotMenu{width:min(430px,95%);max-height:94dvh;overflow:auto}
#watchSettings input[type=range]{display:block;width:100%;padding:0;accent-color:#14685e}
#watchSettings input[type=number]{width:82px;font-size:21px;padding:7px}
#watchSettings .modes{display:flex;gap:5px;margin:16px 0}
.modes button{flex:1;padding:9px 4px;font-size:14px}
#watchSettings .presets button{padding:6px 10px}
#shotMenu button.pick{display:block;width:100%;margin-top:12px}
#spot{position:fixed;width:22px;height:22px;border:3px solid white;outline:2px solid #bf3b06;background:#fc6531;border-radius:50%;pointer-events:none;box-shadow:0 0 22px 5px #ff812aae;transform:translate(-50%,-50%);z-index:400}
#watchSettings small,#shotMenu small{display:block;margin:12px 0;letter-spacing:0;font-weight:400}
#quick{display:inline-block;text-decoration:none;padding:12px 18px;border-radius:13px;margin-top:18px;font-weight:700;background:#14685e;color:white}
@container(max-width:242px){#exerciseWatch button,#exerciseWatch #watchMove{font-size:12px;padding:6px 5px}#exerciseWatch #watchPlay{min-width:52px}}
@media(max-width:760px){#boardTools{gap:3px;top:6px;left:6px;max-width:calc(100% - 12px)}#boardTools button,#dock button,#dock select{padding:6px;font-size:12px;min-width:28px}#dock #inks{gap:5px}#dock #inks button{width:26px;min-width:26px;height:26px}#dock{max-height:48dvh;overflow:auto}}
</style>
<div id="exerciseWatch" hidden role="group" aria-label="演習タイマー">
<div class="watchbar"><button id="watchMove" aria-label="タイマーを移動"></button><button data-command="16" aria-label="タイマー設定">設定</button><button data-command="17" aria-label="タイマーを隠す">×</button></div>
<div id="watchTime"></div><div class="meter" id="watchMeter"><div id="watchFill"></div></div>
<div class="operations"><button id="watchPlay" data-command="18">開始</button><button data-command="19">リセット</button></div>
<button id="handleLeft" title="左にドラッグして拡大" aria-label="左側からサイズ変更"></button><button id="handle" title="ドラッグで拡大・縮小" aria-label="サイズ変更"></button></div>
<dialog id="watchSettings"><div class="row between"><h2>演習タイマー</h2><button data-command="20">閉じる</button></div>
<div class="modes"><button id="countDown" data-command="21">↓ カウントダウン</button><button id="countUp" data-command="22">↑ カウントアップ</button></div>
<div id="duration"><div class="row"><input id="mins" type="number" min="0" max="999" aria-label="分"> 分 <input id="secs" type="number" min="0" max="59" aria-label="秒"> 秒</div>
<div class="row presets" style="margin-top:12px"><button data-command="23">1分</button><button data-command="24">3分</button><button data-command="25">5分</button><button data-command="26">10分</button><button data-command="27">15分</button></div>
<label><input type="checkbox" id="chime"> 終了時に音を鳴らす</label></div>
<label>表示サイズ　<output id="sizeText"></output><input type="range" id="sizing" min="186" step="1" data-command="28"></label>
<small>数字をドラッグして移動。下の左右の斜線でサイズを変えられます。時間や方式を変えると計測をリセットします。</small>
<p id="watchError" role="alert" style="color:#9a301e"></p><div class="row"><button class="primary" data-command="29">計測を開始</button><button data-command="30">設定を反映</button></div></dialog>
<dialog id="shotMenu"><div class="row between"><h2>スクショに書き込む</h2><button data-command="31">閉じる</button></div>
<button class="pick primary" id="take" data-command="32">タブ・ウィンドウを選ぶ</button>
<small id="shotHint">選択した画面を１枚取り込み、共有を終了します。映したくない情報がないか確認してください。</small>
<button class="pick" data-command="33">画像ファイルを開く</button><input hidden id="picInput" type="file" accept="image/png,image/jpeg,image/webp">
<small>スクショ画像を Ctrl＋V / ⌘＋V で貼り付けることもできます。画像はこの端末内で処理します。</small><p role="alert" id="shotError"></p></dialog>
<div id="spot" hidden></div>
<style>
:host{all:initial;font:16px/1.55 system-ui,sans-serif;color:#192f36;--ink:#14685e}
*{box-sizing:border-box}button,select,input{font:inherit;color:inherit;background:#fff;border:1px solid #b9c8ca;border-radius:10px;padding:9px 12px;max-width:100%}
button,select{cursor:pointer;font-weight:650}button:disabled{opacity:.45}
button.primary{background:#14685e;color:white;border-color:transparent}
.row{display:flex;align-items:center;flex-wrap:wrap;gap:8px}.between{justify-content:space-between}
dialog{background:white;color:#19353a;padding:20px;border:none;border-radius:18px}dialog::backdrop{background:#142c4399}
h2,p{margin:4px 0}label{display:block;margin:12px 0}
[hidden]{display:none!important}#paper{z-index:10010}#exerciseWatch{z-index:10011}.tapring,#spot,#notice{z-index:10012}
#exerciseWatch{font-family:system-ui,sans-serif}#dock,#boardTools{color:#19353a}
:host([dark]) dialog,:host([dark]) #boardTools,:host([dark]) #dock{background:#1d2b3b;color:#fff}
:host([dark]) :is(#dock,#boardTools,dialog) :is(select,button,input):not(.primary,[aria-pressed=true]){background:#304155;color:#fff}
:host([dark]) [aria-pressed=true]{color:#123b37}
</style>`
const $=id=>root.getElementById(id)
const [paper,sheet,dock,leaveTool,ground,inks,thick,eraser,undoBtn,redoBtn,prevPage,pageNo,nextPage,fold,boardTools,timeTool,teachTool,laserTool,notice,exerciseWatch,watchMove,watchTime,watchMeter,watchFill,watchPlay,handleLeft,handle,watchSettings,countDown,countUp,duration,mins,secs,chime,sizeText,sizing,watchError,shotMenu,take,shotHint,picInput,shotError,spot]=["paper", "sheet", "dock", "leaveTool", "ground", "inks", "thick", "eraser", "undoBtn", "redoBtn", "prevPage", "pageNo", "nextPage", "fold", "boardTools", "timeTool", "teachTool", "laserTool", "notice", "exerciseWatch", "watchMove", "watchTime", "watchMeter", "watchFill", "watchPlay", "handleLeft", "handle", "watchSettings", "countDown", "countUp", "duration", "mins", "secs", "chime", "sizeText", "sizing", "watchError", "shotMenu", "take", "shotHint", "picInput", "shotError", "spot"].map($)
const app=document.currentScript.dataset.app
const prefs=document.createElement('dialog'),launcher=document.createElement('button'),closeButton=document.createElement('button')
prefs.id='prefs'
prefs.setAttribute('aria-labelledby','toolsTitle')
launcher.id='toolsLauncher'
launcher.type=closeButton.type='button'
launcher.innerHTML='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 21l5-1L21 7l-4-4L4 16zM14 6l4 4"/></svg>'
closeButton.textContent='閉じる'
const css=document.createElement('style')
css.textContent=`
:host{position:relative;z-index:2147483600;display:block;height:0}
#toolsLauncher{position:fixed;right:0;top:42%;width:36px;height:44px;display:grid;place-items:center;padding:0;background:#145d57;color:white;border-radius:12px 0 0 12px;touch-action:none;box-shadow:0 2px 6px #0003}
#prefs .settings-options{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}
#prefs button{min-height:44px;flex:auto}#toolsTitle{font-weight:bold}
@media print{:host{display:none!important}}`
root.append(css,launcher,prefs)
// Keep the drawing surface clear on apps with a built-in settings panel.
const panelSelector='#quadSettingsPanel,#fcSettingsPanel,#logSettingsPanel,#tcToolbar,#appSettings .app-settings-menu'
const entry=document.createElement('button')
entry.type='button'
entry.style.cssText='min-height:44px;width:100%;display:block;margin-top:6px;background:#145d57;color:#fff;border:1px solid #83b9ae;border-radius:10px;font:600 14px system-ui'
entry.onclick=event=>{
 event.stopPropagation()
 entry.closest('details')?.removeAttribute('open')
 appearance();prefs.showModal()
}
function placeEntry(){
 const panel=document.querySelector(panelSelector)
 if(panel&&!entry.isConnected)panel.append(entry)
 launcher.hidden=!!page||!!panel
}
let dragY=null,moved=false
launcher.onpointerdown=e=>{dragY=e.clientY;moved=false;launcher.setPointerCapture(e.pointerId)}
launcher.onpointermove=e=>{
 if(dragY===null||Math.abs(e.clientY-dragY)<5&&!moved)return
 moved=true;launcher.style.top=Math.max(0,Math.min(innerHeight-44,e.clientY-22))+'px'
}
launcher.onlostpointercapture=()=>{dragY=null}
launcher.onclick=e=>{if(!moved||!e.detail){appearance();prefs.showModal()}}
addEventListener('resize',()=>{if(launcher.style.top)launcher.style.top=Math.min(parseFloat(launcher.style.top),Math.max(0,innerHeight-44))+'px'})
closeButton.onclick=()=>prefs.close()
const teacher={checked:false}
const names=[document.title],k=0,keys=[app]
function isDark(){
 for(const el of [document.body,document.documentElement]){
  if(el.matches('.dark,.night,[data-tone="dark"],[data-theme="dark"],[data-appearance="dark"],[data-quad-tone="dark"],[data-tc-appearance="dark"]'))return true
 }
 for(const el of [document.body,document.documentElement]){
  const rgb=getComputedStyle(el).backgroundColor.match(/[0-9.]+/g)?.map(Number)
  if(rgb?.length>=3&&rgb[3]!==0)return rgb[0]*.21+rgb[1]*.72+rgb[2]*.07<135
 }
 return false
}
let ctx
function audioStart(){if(window.AudioContext){ctx??=new AudioContext();ctx.resume()}}
root.querySelector('[data-command="0"]').onclick=function(){exitPaper()}
root.querySelector('[data-command="1"]').onclick=function(){pointerMode(false);erase=!erase;palette()}
root.querySelector('[data-command="2"]').onclick=function(){undoInk(false)}
root.querySelector('[data-command="3"]').onclick=function(){undoInk(true)}
root.querySelector('[data-command="4"]').onclick=function(){clearInk()}
root.querySelector('[data-command="5"]').onclick=function(){goPage(-1)}
root.querySelector('[data-command="6"]').onclick=function(){goPage(1)}
root.querySelector('[data-command="7"]').onclick=function(){newPage()}
root.querySelector('[data-command="8"]').onclick=function(){saveInk()}
root.querySelector('[data-command="9"]').onclick=function(){dock.classList.toggle('up')}
root.querySelector('[data-command="10"]').onclick=function(){collapseTools()}
root.querySelector('[data-command="11"]').onclick=function(){openWatch()}
root.querySelector('[data-command="12"]').onclick=function(){shotOptions()}
root.querySelector('[data-command="13"]').onclick=function(){teacher.checked=!teacher.checked;teacher.onchange()}
root.querySelector('[data-command="14"]').onclick=function(){pointerMode(!laser)}
root.querySelector('[data-command="15"]').onclick=function(){collapseTools()}
root.querySelector('[data-command="16"]').onclick=function(){configure()}
root.querySelector('[data-command="17"]').onclick=function(){hideWatch()}
root.querySelector('[data-command="18"]').onclick=function(){toggleWatch()}
root.querySelector('[data-command="19"]').onclick=function(){resetWatch()}
root.querySelector('[data-command="20"]').onclick=function(){watchSettings.close()}
root.querySelector('[data-command="21"]').onclick=function(){selectMode(true)}
root.querySelector('[data-command="22"]').onclick=function(){selectMode(false)}
root.querySelector('[data-command="23"]').onclick=function(){preset(1)}
root.querySelector('[data-command="24"]').onclick=function(){preset(3)}
root.querySelector('[data-command="25"]').onclick=function(){preset(5)}
root.querySelector('[data-command="26"]').onclick=function(){preset(10)}
root.querySelector('[data-command="27"]').onclick=function(){preset(15)}
root.querySelector('[data-command="28"]').oninput=function(){resizeWatch(+this.value)}
root.querySelector('[data-command="29"]').onclick=function(){applyWatch(true)}
root.querySelector('[data-command="30"]').onclick=function(){applyWatch(false)}
root.querySelector('[data-command="31"]').onclick=function(){shotMenu.close()}
root.querySelector('[data-command="32"]').onclick=function(){takeShot()}
root.querySelector('[data-command="33"]').onclick=function(){picInput.click()}
const themes=[
 ['#ffffff','#17243b','#c42132','#144ac2','#006546','#973c00','#7731ac'],
 ['#fff3d6','#302a24','#b11d30','#163ea5','#00583d','#843500','#6d2a97'],
 ['#102342','#ffffff','#ff979a','#81d6ff','#70f2b0','#ffe36c','#e6acff'],
 ['#103e34','#ffffff','#ffaaa3','#9ae2ff','#8effad','#ffee7f','#f0bfff'],
 ['#08090c','#ffffff','#ff8585','#78caff','#6defa9','#ffde55','#da9aff']]
const labels=['基本色','赤','青','緑','橙・黄','紫'],books=keys.map(()=>({pages:[],at:0}))
let page,bgIndex=0,pen=0,erase=false,active=null,stroke,priorOverflow,toastTimer,folded=false,busy=false
const ctx2=sheet.getContext('2d'),layer=document.createElement('canvas'),lc=layer.getContext('2d')
function info(msg){notice.textContent=T(msg);notice.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>notice.hidden=true,2700)}
teacher.onchange=()=>teacherUI()
document.addEventListener('pointerdown',e=>{
 if(e.composedPath()[0]===sheet||!teacher.checked||root.querySelector('dialog[open]'))return
 let r=document.createElement('div');r.className='tapring';r.style.left=e.clientX+'px';r.style.top=e.clientY+'px';r.style.transformOrigin='0 0';root.append(r);setTimeout(()=>r.remove(),900)
},true)
function suspend(){prefs.close();}
function showMemo(){suspend();let b=books[k];if(!b.pages[b.at]||b.pages[b.at].img){const last=b.pages.map(p=>!p.img).lastIndexOf(true);if(last<0)return newPage();b.at=last}mount(b.pages[b.at])}
// Screenshot ink follows the captured appearance, independent of later board changes.
function inkTheme(){return page.img?themes[page.darkShot?2:0]:themes[page.bg]}
function newPage(img=null,darkShot=isDark()){
 let b=books[k];let p={img,darkShot:!!img&&darkShot,bg:img?5:bgIndex,w:img?img.width:innerWidth,h:img?img.height:innerHeight,lines:[],redo:[]}
 b.at=b.pages.push(p)-1;mount(p)
}
function exitPaper(){leave()}
function mount(p){
 finish();pointerMode(false);root.querySelectorAll('.tapring').forEach(r=>r.remove());
 if(paper.hidden){priorOverflow=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';paper.hidden=false;blockLesson(true)}
 page=p;erase=false;pen=p.darkShot?4:p.img?1:0;ground.selectedIndex=p.bg;ground.disabled=!!p.img;resizePaper();palette();buttons()
}
function leave(){finish();pointerMode(false);boardTools.hidden=false;paper.hidden=true;blockLesson(false);document.documentElement.style.overflow=priorOverflow||'';page=null;dock.classList.remove('up');if(folded)collapseTools()}
function goPage(delta){let b=books[k];if(b.pages[b.at+delta])mount(b.pages[b.at+=delta])}
function collapseTools(){folded=!folded;boardTools.hidden=folded;for(let e of dock.children)e.hidden=folded&&e!==fold&&e!==dock.firstElementChild;fold.textContent=T(folded?'展開':'縮小')}
function buttons(){let b=books[k];prevPage.disabled=!b.at;nextPage.disabled=b.at===b.pages.length-1;pageNo.textContent=(b.at+1)+' / '+b.pages.length;undoBtn.disabled=!page.lines.length;redoBtn.disabled=!page.redo.length}
ground.onchange=()=>{page.bg=bgIndex=ground.selectedIndex;palette();repaint()}
function palette(){
 let c=inkTheme();inks.style.background=c[0];inks.style.setProperty('--rim',c[1]);inks.style.setProperty('--ground',c[0])
 inks.innerHTML=c.slice(1).map((x,i)=>`<button aria-label="${labels[i]}" style="background:${x}" aria-pressed="${i===pen&&!erase}" data-pen="${i}"></button>`).join('')
 for(const b of inks.children)b.onclick=()=>{pointerMode(false);pen=+b.dataset.pen;erase=false;palette()}
 eraser.setAttribute('aria-pressed',erase)
}
function resizePaper(){
 if(!page)return
 let s=Math.min(innerWidth/page.w,innerHeight/page.h),d=Math.min(2,2400/Math.max(page.w,page.h))
 sheet.width=layer.width=Math.round(page.w*d);sheet.height=layer.height=Math.round(page.h*d)
 sheet.style.width=page.w*s+'px';sheet.style.height=page.h*s+'px';lc.setTransform(d,0,0,d,0,0);repaint()
}
addEventListener('resize',resizePaper)
function mark(l,start=0){
 if(l.clear){lc.clearRect(0,0,page.w,page.h);return}
 let pts=l.pts;lc.globalCompositeOperation=l.erase?'destination-out':'source-over'
 lc.lineWidth=l.size;lc.strokeStyle=inkTheme()[l.color+1];lc.lineCap=lc.lineJoin='round';lc.beginPath();lc.moveTo(...pts[start])
 if(pts.length===1)lc.lineTo(pts[0][0]+.01,pts[0][1]);for(let j=start+1;j<pts.length;j++)lc.lineTo(...pts[j]);lc.stroke()
}
function composite(){if(page.img)ctx2.drawImage(page.img,0,0,sheet.width,sheet.height);else{ctx2.fillStyle=themes[page.bg][0];ctx2.fillRect(0,0,sheet.width,sheet.height)}ctx2.drawImage(layer,0,0)}
function repaint(){lc.clearRect(0,0,page.w,page.h);page.lines.forEach(l=>mark(l));composite()}
function point(e){let r=sheet.getBoundingClientRect();return [(e.clientX-r.left)*page.w/r.width,(e.clientY-r.top)*page.h/r.height]}
sheet.onpointerdown=e=>{
 if(laser){pointSpot(e);return}
 if(active!==null||e.button!==0)return
 active=e.pointerId;sheet.setPointerCapture(active);stroke={erase,color:pen,size:(erase?Math.max(26,+thick.value*5):+thick.value)*page.w/sheet.getBoundingClientRect().width,pts:[point(e)]};page.lines.push(stroke);page.redo=[];mark(stroke);composite();buttons()
}
sheet.onpointermove=e=>{if(laser){pointSpot(e);return}if(active!==e.pointerId)return;let i=stroke.pts.length-1;stroke.pts.push(point(e));mark(stroke,i);composite()}
function finish(e){if(!e||e.pointerId===active)active=null}
sheet.onpointerup=sheet.onpointercancel=sheet.onlostpointercapture=finish
function undoInk(again){let a=again?page.redo:page.lines,b=again?page.lines:page.redo;if(a.length)b.push(a.pop());repaint();buttons()}
function clearInk(){page.lines.push({clear:true});page.redo=[];repaint();buttons()}
function saveInk(){let n=books[k].at+1;sheet.toBlob(blob=>{if(!blob)return info('保存できませんでした');let a=document.createElement('a');a.download=(names[k]||'ホワイトボード')+'-メモ'+n+'.png';a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)})}
addEventListener('keydown',e=>{if(!page||root.querySelector('dialog[open]'))return;e.stopImmediatePropagation();if(e.key==='Escape'){if(laser)pointerMode(false);else exitPaper()}else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();undoInk(e.shiftKey)}},true)
// Freeze only this app’s visible content. Never request desktop access for this action.
async function captureLesson(){
 if(busy)return
 busy=true
 prefs.close()
 const w=innerWidth,h=innerHeight,x=scrollX,y=scrollY
 try{
  const darkShot=isDark()
  const clone=document.documentElement.cloneNode(true)
  const originals=document.querySelectorAll('*')
  clone.querySelectorAll('*').forEach((copy,i)=>{
   // document.querySelectorAll also includes the root html node.
   const el=originals[i+1]
   if(el.matches('link[rel="stylesheet"]')){
    try{
     const style=document.createElement('style')
     style.textContent=Array.from(el.sheet.cssRules,r=>r.cssText).join('\n')
     style.media=el.media
     copy.replaceWith(style)
    }catch{}
   }
   if(!el.getClientRects().length)return
   const cs=getComputedStyle(el)
   for(const prop of ['color','background-color','border-color','opacity','-webkit-text-fill-color','font-size','font-family','line-height'])copy.style?.setProperty(prop,cs.getPropertyValue(prop),'important')
   if(el.matches('input:not([type=password],[type=file])'))copy.setAttribute('value',el.value)
   if(el.matches('select'))Array.from(copy.options).forEach((o,j)=>o.toggleAttribute('selected',el.options[j].selected))
   if(el.matches('canvas,img')){
    try{
     const bitmap=el.tagName==='CANVAS'?el:document.createElement('canvas')
     if(bitmap!==el){
      bitmap.width=el.naturalWidth;bitmap.height=el.naturalHeight
      bitmap.getContext('2d').drawImage(el,0,0)
     }
     const image=document.createElement('img')
     image.src=bitmap.toDataURL()
     image.style.cssText=copy.style.cssText
     image.style.width=cs.width;image.style.height=cs.height
     image.className=el.className;image.id=el.id
     copy.replaceWith(image)
    }catch{copy.remove()}
   }
  })
  clone.querySelectorAll('script,link,meta,title,dialog,#lessonHost,noscript,iframe,object,embed,input[type=password],input[type=file]').forEach(n=>n.remove())
  const body=clone.querySelector('body')
  const freeze=document.createElement('style')
  freeze.textContent='*{animation:none!important;transition:none!important;caret-color:transparent!important}html{overflow:hidden!important;width:'+w+'px;height:'+h+'px}body{position:relative!important;top:-'+y+'px;left:-'+x+'px}#appSettings .app-settings-menu{display:none!important}'
  clone.querySelector('head').append(freeze)
  for(const style of clone.querySelectorAll('style')){
   style.textContent=style.textContent.replaceAll(':root','html').replace(/url\(["']?\.\/[^)]*\)/g,'none')
  }
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'"><rect width="100%" height="100%" fill="'+(darkShot?'#172334':'#faf9f5')+'"/><foreignObject width="100%" height="100%">'+new XMLSerializer().serializeToString(clone)+'</foreignObject></svg>'
  const img=new Image()
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
  await img.decode()
  const snap=document.createElement('canvas');snap.width=w;snap.height=h
  const g=snap.getContext('2d');g.drawImage(img,0,0);g.getImageData(0,0,1,1)
  newPage(snap,darkShot)
 }catch{
  showMemo();shotOptions()
 }finally{busy=false}
}
const watchBox=$('exerciseWatch'),displayTime=$('watchTime')
let down=true,draftDown=true,total=300000,elapsed=0,stamp=null,finished=false,alarm=false
let ww=innerWidth<600?206:294,wx=innerWidth-ww-20,wy=innerWidth<390?105:80
function maxW(){return Math.max(186,Math.min(innerWidth-10,(innerHeight-116)*3))}
function positionWatch(){
 ww=Math.min(maxW(),Math.max(186,ww));watchBox.style.width=ww+'px'
 wx=Math.max(4,Math.min(wx,innerWidth-ww-4));wy=Math.max(4,Math.min(wy,innerHeight-watchBox.offsetHeight-4))
 watchBox.style.left=wx+'px';watchBox.style.top=wy+'px'
 sizing.max=maxW();sizing.value=ww;sizeText.textContent=Math.round(ww)+' px'
}
function resizeWatch(w){ww=w;positionWatch()}
function watchDrag(el,size){
 el.onpointerdown=e=>{
 if(e.button!==0)return
 const x=e.clientX,y=e.clientY,a=wx,b=wy,c=ww
 el.setPointerCapture(e.pointerId)
 el.onpointermove=f=>{if(f.pointerId!==e.pointerId)return
 let dx=f.clientX-x,dy=f.clientY-y
 if(size){let change=Math.abs(dx)>Math.abs(dy)?(size==='left'?-dx:dx):dy*1.7;ww=Math.max(186,Math.min(maxW(),c+change));wx=size==='left'?a+c-ww:a;wy=b}
 else{wx=a+dx;wy=b+dy}
 positionWatch()}
 el.onlostpointercapture=()=>el.onpointermove=null
 }
}
watchDrag(watchMove,false);watchDrag(displayTime,false);watchDrag(handle,true);watchDrag(handleLeft,'left')
function beep(){
 if(!alarm||!ctx)return
 for(let i=0;i<2;i++){let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+.28*i;o.connect(g).connect(ctx.destination);o.frequency.value=740+i*190;g.gain.setValueAtTime(.13,t);g.gain.exponentialRampToValueAtTime(.001,t+.26);o.start(t);o.stop(t+.27)}
}
function updateWatch(){
 let ms=elapsed+(stamp===null?0:Math.max(0,Date.now()-stamp))
 if(down&&ms>=total&&!finished){ms=elapsed=total;stamp=null;finished=true;watchBox.hidden=false;beep();positionWatch()}
 let n=down?Math.ceil((total-ms)/1000):Math.floor(ms/1000)
 let str=[Math.floor(n/60),n%60].map(v=>String(v).padStart(2,'0')).join(':')
 if(n>=6000)str=[Math.floor(n/3600),Math.floor(n/60)%60,n%60].map(v=>String(v).padStart(2,'0')).join(':')
 if(displayTime.textContent!==str){displayTime.textContent=str;displayTime.classList.toggle('long',str.length>5)}
 watchBox.classList.toggle('done',finished)
 watchMove.textContent=T(finished?'終了':(down?'⠿ 残り時間':'⠿ 経過時間'))
 watchPlay.textContent=T(finished?'もう一度':stamp!==null?'一時停止':elapsed?'再開':'開始')
 watchMeter.hidden=!down;watchFill.style.width=Math.max(0,100-ms/total*100)+'%'
 timeTool.textContent=watchBox.hidden&&stamp!==null?'◷ '+str:'◷ '+T('タイマー')
}
function toggleWatch(){
 if(stamp===null){if(finished)resetWatch();if(alarm)audioStart();stamp=Date.now()}
 else{elapsed+=Math.max(0,Date.now()-stamp);stamp=null}
 updateWatch()
}
function resetWatch(){elapsed=0;stamp=null;finished=false;updateWatch()}
function hideWatch(){watchBox.hidden=true;updateWatch();if(stamp!==null)info('計測中です。「タイマー」で再表示できます')}
function openWatch(){prefs.close();watchBox.hidden=false;updateWatch();positionWatch()}
function selectMode(d){draftDown=d;duration.hidden=!d;countDown.className=d?'primary':'';countUp.className=d?'':'primary';watchError.textContent=''}
function preset(n){mins.value=n;secs.value=0}
function configure(){openWatch();selectMode(down);mins.value=Math.floor(total/60000);secs.value=total/1000%60;chime.checked=alarm;watchSettings.showModal()}
function applyWatch(start){
 let m=mins.valueAsNumber,s=secs.valueAsNumber,t=(m*60+s)*1000
 if(draftDown&&(!Number.isInteger(m)||!Number.isInteger(s)||m<0||m>999||s<0||s>59||t<=0)){watchError.textContent=T('1秒〜999分59秒の範囲で入力してください。');return}
 let changed=down!==draftDown||(draftDown&&t!==total)
 down=draftDown;if(down)total=t;alarm=chime.checked;if(alarm)audioStart()
 if(changed)resetWatch()
 if(start&&stamp===null)toggleWatch()
 watchSettings.close();openWatch()
}
setInterval(()=>{if(stamp!==null)updateWatch()},150)
addEventListener('resize',positionWatch)
function shotOptions(){shotError.textContent='';if(!navigator.mediaDevices?.getDisplayMedia){take.style.display='none';shotHint.textContent='この環境では画像ファイルか貼り付けで取り込めます。'}shotMenu.showModal()}
async function takeShot(){
 let stream,video=document.createElement('video'),key=k,timer
 try{
 stream=await navigator.mediaDevices.getDisplayMedia({video:true,audio:false})
 video.muted=true;video.playsInline=true;video.srcObject=stream
 await Promise.race([(async()=>{await video.play();if(video.requestVideoFrameCallback)await new Promise(r=>video.requestVideoFrameCallback(r))})(),new Promise((_,reject)=>timer=setTimeout(reject,5000))])
 if(page&&k===key&&shotMenu.open)putImage(video,video.videoWidth,video.videoHeight)
 }catch{shotError.textContent='画面を取得できませんでした。画像を開くか、貼り付けてください。'}
 finally{clearTimeout(timer);stream?.getTracks().forEach(t=>t.stop());video.srcObject=null}
}
function putImage(img,w,h){
 if(!w||!h)throw Error()
 let d=Math.min(1,2400/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*d);c.height=Math.round(h*d)
 let g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0,c.width,c.height);shotMenu.close();newPage(c)
}
async function importPic(f){
 if(!f||!page)return
 if(!/^image\/(jpeg|png|webp)$/.test(f.type)){info('PNG、JPEG、WebP の画像を選んでください');return}
 let im=new Image(),key=k;im.src=URL.createObjectURL(f)
 try{await im.decode();if(page&&key===k)putImage(im,im.naturalWidth,im.naturalHeight)}
 catch{shotError.textContent='画像を開けませんでした';info(shotError.textContent)}
 finally{URL.revokeObjectURL(im.src)}
}
picInput.onchange=()=>{importPic(picInput.files[0]);picInput.value=''}
addEventListener('paste',e=>{if(page&&!watchSettings.open&&e.clipboardData.files.length){e.preventDefault();importPic(e.clipboardData.files[0])}})
function pointerMode(on){
 laser=on;laserTool.setAttribute('aria-pressed',on);spot.hidden=true
 sheet.style.cursor=on?'default':'crosshair'
 if(on&&!teacher.checked){teacher.checked=true;teacher.onchange()}
}
function teacherUI(){teachTool.setAttribute('aria-pressed',teacher.checked);teachTool.textContent=T('タップ')+' '+(teacher.checked?'ON':'OFF');if(!teacher.checked)pointerMode(false)}
function pointSpot(e){spot.hidden=false;spot.style.left=e.clientX+'px';spot.style.top=e.clientY+'px'}
sheet.onpointerleave=()=>spot.hidden=true
sheet.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')spot.hidden=true})
let laser=false
const blocked=[]
function blockLesson(on){
 launcher.hidden=on||entry.isConnected
 if(on){
  for(const el of document.body.children)if(el!==host&&!el.inert&&!el.matches('script,style,link')){
   el.inert=true;blocked.push(el)
  }
  leaveTool.focus({preventScroll:true})
 }else{
  for(const el of blocked.splice(0))el.inert=false
  ;(entry.closest('details')?.querySelector('summary')||launcher).focus({preventScroll:true})
 }
}
const menu=document.createElement('div')
menu.className='settings-group'
menu.id='lessonTools'
menu.innerHTML='<span id="toolsTitle">授業ツール</span><div class="settings-options"><button type="button">白板</button><button type="button">スクショ</button><button type="button">タイマー</button></div><div class="settings-options"><button type="button">タップ位置</button></div>'
prefs.append(menu,closeButton)
prefs.addEventListener('toggle',()=>{watchBox.style.visibility=prefs.open?'hidden':''})
const [memo,snap,clockButton,taps]=menu.querySelectorAll('button')
memo.onclick=showMemo;snap.onclick=captureLesson;clockButton.onclick=openWatch
taps.onclick=()=>{teacher.checked=!teacher.checked;teacher.onchange()}
teacher.onchange=()=>{teacherUI();taps.setAttribute('aria-pressed',teacher.checked);taps.textContent=T('タップ位置')+(teacher.checked?' ON':' OFF')}
const words={
'閉じる':['Close','关闭'],
'授業ツール':['Teaching tools','授课工具'],'白板':['Board','白板'],'スクショ':['Snapshot','截图'],'タイマー':['Timer','计时器'],'タップ位置':['Show taps','显示点击'],'授業へ戻る':['Return','返回课堂'],'背景':['Background','背景'],'白':['White','白色'],'クリーム':['Cream','奶油色'],'濃紺':['Navy','藏青色'],'緑':['Green','绿色'],'黒':['Black','黑色'],'細':['Thin','细'],'中':['Medium','中'],'太':['Thick','粗'],'消しゴム':['Eraser','橡皮擦'],'↶ 戻す':['↶ Undo','↶ 撤销'],'↷ 進む':['↷ Redo','↷ 重做'],'全消し':['Clear','清空'],'＋白紙':['＋ Page','＋ 新页'],'PNG保存':['Save PNG','保存 PNG'],'縮小':['Fold','收起'],'展開':['Expand','展开'],'画像追加':['Add image','添加图片'],'指し棒':['Pointer','指示笔'],'タイマー設定':['Timer settings','计时设置'],'設定':['Settings','设置'],'開始':['Start','开始'],'リセット':['Reset','重置'],'演習タイマー':['Practice timer','练习计时器'],'閉じる':['Close','关闭'],'↓ カウントダウン':['↓ Countdown','↓ 倒计时'],'↑ カウントアップ':['↑ Stopwatch','↑ 正计时'],'分':['min','分'],'秒':['sec','秒'],'終了時に音を鳴らす':['End sound','结束提示音'],'表示サイズ':['Size','显示大小'],'計測を開始':['Start timer','开始计时'],'設定を反映':['Apply','应用'],'数字をドラッグして移動。下の左右の斜線でサイズを変えられます。時間や方式を変えると計測をリセットします。':['Drag the digits to move. Resize with either lower corner. Changing mode or duration resets the timer.','拖动数字可移动，拖动下角可缩放。更改模式或时长将重置计时器。'],'スクショに書き込む':['Annotate snapshot','批注截图'],'タブ・ウィンドウを選ぶ':['Select tab or window','选择标签页或窗口'],'画像ファイルを開く':['Open image','打开图片'],'選択した画面を１枚取り込み、共有を終了します。映したくない情報がないか確認してください。':['Check for private information. Sharing ends after one frame.','请检查隐私信息。获取一帧后自动停止共享。'],'スクショ画像を Ctrl＋V / ⌘＋V で貼り付けることもできます。画像はこの端末内で処理します。':['Paste with Ctrl+V / ⌘+V. Images stay on this device.','可用 Ctrl+V / ⌘+V 粘贴。图片仅在本机处理。'],'終了':['Done','结束'],'もう一度':['Restart','重来'],'一時停止':['Pause','暂停'],'再開':['Resume','继续'],'⠿ 残り時間':['⠿ Left','⠿ 剩余时间'],'⠿ 経過時間':['⠿ Elapsed','⠿ 已用时间'],'タップ':['Taps','点击'],'1秒〜999分59秒の範囲で入力してください。':['Enter 1 second to 999 min 59 sec.','请输入1秒至999分59秒。'],'計測中です。「タイマー」で再表示できます':['Still running. Open Timer to show it.','计时继续，点击计时器重新显示。']
}
function T(t){const lang=document.documentElement.lang;return words[t]?.[lang==='en'?0:lang.startsWith('zh')?1:2]??t}
const nodes=[]
for(const area of [root]){
 const walk=document.createTreeWalker(area,NodeFilter.SHOW_TEXT)
 while(walk.nextNode()){const n=walk.currentNode;if(n.parentNode.nodeName!=='STYLE'&&n.data.trim())nodes.push([n,n.data])}
}
function translate(){
 entry.textContent=launcher.title=T('授業ツール')
 launcher.setAttribute('aria-label',launcher.title)
 for(const [n,t] of nodes){const key=t.trim();n.data=t.replace(key,/^\d+分$/.test(key)?parseInt(key)+' '+T('分'):T(key))}
 teacher.onchange();updateWatch()
}
function appearance(){
 const dark=isDark()
 host.toggleAttribute('dark',dark)
 if(!page&&!books[0].pages.length)bgIndex=dark?2:0
}
new MutationObserver(translate).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
const observer=new MutationObserver(appearance)
for(const el of [document.documentElement,document.body])observer.observe(el,{attributes:true,attributeFilter:['class','data-theme','data-tone','data-appearance','data-quad-tone','data-tc-appearance']})
translate();appearance();placeEntry()
if(['quad-lab','function-combo','twin-cipher','log-lab','construct-lab'].includes(app)){
 new MutationObserver(()=>{if(!entry.isConnected)placeEntry()}).observe(document.body,{childList:true,subtree:true})
}
})()

// MANATY LAB • inline mathematics. Keep UI counters and existing renderers intact.
;(() => {
  'use strict'
  const scopes = {
    "trig-bloom": "#questionGuide,#practiceHint,.feedback-lead,#feedbackPanel,#answerPreview,.answer-panel button,.question-small"
}
  const app = document.currentScript?.dataset.app || (scopes['balance-rescue'] ? 'balance-rescue' : '')
  const scope = scopes[app]
  if (!scope || !document.body) return
  const style = document.createElement('style')
  style.textContent = [
    '@font-face{font-family:MLInlineCM;src:url("/math-app-portal/apps/proportion-quest/fonts/latinmodern-math.otf") format("opentype");font-display:swap}',
    'body math.ml-inline,body .ml-math-key{font-family:"ML Latin Modern Math","Latin Modern Math",MLInlineCM,math!important;font-weight:400!important;font-style:normal!important;letter-spacing:normal!important;font-variant-numeric:normal}',
    'body math.ml-inline{font-size:1.1em;white-space:nowrap;pointer-events:none;math-style:compact}',
    'body math.ml-inline mo{margin:0;padding:0}'
  ].join('\n')
  if (app === 'proof-steps') style.textContent += '\n.math{font-family:ProofMath,MLInlineCM,math;letter-spacing:normal}'
  if (app === 'number-line-dash') style.textContent += '\n#equation{font-family:MLInlineCM,math;font-weight:400}'
  document.head.append(style)
  const skip = 'math,svg,canvas,mjx-container,.katex,.MathJax,.loglab-tex,math-field,script,style,input,textarea,select,[contenteditable],.optionNo,.option-no,.question-number,.choice-index,.questionNumber,.num,.badge,.streak,.time,.meter,.tag,.eyebrow,.track,.keyhint,.frac,.math-frac,.rl-math-render,.ml-tools,#questionNumber,.math-tex,.math-expression,.math-operator,.answer>.key,.math-prose .math,#answers .math,.solution-lines .math,.solution-compare .math,.solution-result .math,.math-inline.variable,.axis,.smallcaps,.stage-num,.counter,.progress,.index,.opt-number,.index-no'
  const parts = /(?<![A-Za-z0-9_])(?:[+−-][ \t]*)?(?:\d+(?:\.\d+)?(?:\/\d+)?[a-dx-zπθ]?|[a-dx-zπθ])(?:[ \t]*[=≠<>≦≧≤≥+×÷−±-][ \t]*[+−-]?(?:\d+(?:\.\d+)?(?:\/\d+)?[a-dx-zπθ]?|[a-dx-zπθ]))*°?(?![A-Za-z0-9_])/g
  function element(tag, value) {
    const el = document.createElementNS('http://www.w3.org/1998/Math/MathML',tag)
    if (value !== undefined) el.textContent = value
    return el
  }
  function formula(value) {
    const math = element('math')
    math.setAttribute('class','ml-inline')
    math.setAttribute('aria-label',value)
    let operand = false
    for (const token of value.match(/\d+(?:\.\d+)?(?:\/\d+)?|[^\s]/gu)) {
      if (token.includes('/')) {
        const frac = element('mfrac')
        frac.append(...token.split('/').map(v => element('mn',v)))
        math.append(frac)
      } else if (/\d/.test(token)) math.append(element('mn',token))
      else if (/[a-zπθ]/.test(token)) math.append(element('mi',token))
      else {
        const op = element('mo',token === '-' ? '−' : token)
        const space = !operand || token === '°' ? 0 : /[=≠<>≦≧≤≥]/.test(token) ? 5 : 4
        for (const side of ['lspace','rspace']) op.setAttribute(side,space/18+'em')
        math.append(op)
        operand = false
        continue
      }
      operand = true
    }
    return math
  }
  function typeset(node) {
    const host = node.parentElement
    if (!host || !host.closest(scope) || host.closest(skip)) return
    const text = node.data
    if (!text.trim() || text.length > 1200 || /\\[a-z]+|\$\$/.test(text)) return
    // Keep the text and event targets of single-key controls exactly as authored.
    if (host.matches('button') && host.childNodes.length === 1) {
      const single = /^\s*(?:[+−-]?\d+(?:\.\d+)?|[+−±×÷=<>≦≧√π.−/]|sin|cos|tan|log|lim)\s*$/.test(text)
      host.classList.toggle('ml-math-key',single)
      if (single) return
    }
    const result = document.createDocumentFragment()
    let last = 0
    for (const match of text.matchAll(parts)) {
      const value = match[0].trim()
      const start = match.index + match[0].indexOf(value)
      const end = start + value.length
      const before = text.slice(0,start), after = text.slice(end)
      if (/(?:問題|第|QUESTION|Q|STAGE|STEP|LEVEL|ヒント|题目)\s*\d+\s*(?:\/|of)\s*$/i.test(before) ||
          /(?:第|STEP|STAGE|LEVEL|COMBO|問題|問題番号|QUESTION|Question|Q|残り|あと|ベスト|ヒント|No\.?)\s*$/i.test(before) ||
          /^\s*(?:問|回|秒|手戻す|手目|手で|連続|もん|題|题|次式|桁|けた|段階|分野|種類|ステップ|セット|streak|questions?\b|分間|手目|個目|つ目|コンボ|年|点獲得|%|％|sec\b|times\b|combo\b)/i.test(after)) continue
      if (/^[a-d]$/.test(value) && /[A-Za-z]{2}/.test(text)) continue
      if (/^\d+$/.test(value) && /^\s*[.)、]/.test(after) && !before.trim() && after.trim().length>1) continue
      result.append(text.slice(last,start),formula(value))
      last = end
    }
    if (last) {
      result.append(text.slice(last))
      node.replaceWith(result)
    }
  }
  function scan(root) {
    if (!root.isConnected) return
    if (root.nodeType === Node.TEXT_NODE) return typeset(root)
    if (root.nodeType !== Node.ELEMENT_NODE || root.closest(skip)) return
    if (!root.closest(scope) && !root.querySelector(scope)) return
    const walker = document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
    const nodes = []
    while (walker.nextNode()) nodes.push(walker.currentNode)
    nodes.forEach(typeset)
  }
  scan(document.body)
  const observer = new MutationObserver(records => {
    const roots = new Set()
    for (const record of records) {
      if (record.type === 'characterData') roots.add(record.target)
      else for (const n of record.addedNodes) roots.add(n)
    }
    roots.forEach(scan)
  })
  observer.observe(document.body,{subtree:true,childList:true,characterData:true})
})()
