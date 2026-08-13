// 頁面順序：Commit → Pull Request → 每日流程 → Branch 概念 → Branch 動畫。
const deckElement=document.querySelector('#deck');
const orderedSlides=[...document.querySelectorAll('.slide')];
const branchMeaningSlide=orderedSlides.find(slide=>slide.dataset.title==='Branch 的意義');
const branchSlide=orderedSlides.find(slide=>slide.dataset.title==='Branch 從零建立');
const fetchSlide=orderedSlides.find(slide=>slide.dataset.title==='Fetch 與 Pull');
if(branchMeaningSlide&&fetchSlide)deckElement.insertBefore(branchMeaningSlide,fetchSlide);
if(branchSlide&&fetchSlide)deckElement.insertBefore(branchSlide,fetchSlide);
const slides=[...document.querySelectorAll('.slide')];
const progress=document.querySelector('#progressBar');
const currentNumber=document.querySelector('#currentNumber');
const totalNumber=document.querySelector('#totalNumber');
const overview=document.querySelector('#overview');
const overviewGrid=document.querySelector('#overviewGrid');
let current=Math.max(0,Math.min(slides.length-1,(parseInt(location.hash.slice(1),10)||1)-1));
let touchStart=0;
totalNumber.textContent=String(slides.length).padStart(2,'0');

slides.forEach((slide,i)=>{
  const button=document.createElement('button');
  button.className='overview-card';
  button.innerHTML=`<b>${String(i+1).padStart(2,'0')}</b><span>${slide.dataset.title}</span>`;
  button.addEventListener('click',()=>{show(i);toggleOverview(false)});
  overviewGrid.append(button);
});

function show(index){
  const next=Math.max(0,Math.min(slides.length-1,index));
  slides.forEach((slide,i)=>{
    slide.classList.toggle('active',i===next);
    slide.classList.toggle('exit-left',i<next);
  });
  current=next;
  currentNumber.textContent=String(current+1).padStart(2,'0');
  progress.style.width=`${((current+1)/slides.length)*100}%`;
  location.hash=String(current+1);
  [...overviewGrid.children].forEach((el,i)=>el.classList.toggle('current',i===current));
}
function toggleOverview(force){
  const open=typeof force==='boolean'?force:!overview.classList.contains('open');
  overview.classList.toggle('open',open);overview.setAttribute('aria-hidden',String(!open));
}
function next(){show(current+1)} function prev(){show(current-1)}
document.querySelector('#nextBtn').addEventListener('click',next);
document.querySelector('#prevBtn').addEventListener('click',prev);
document.querySelectorAll('[data-next]').forEach(el=>el.addEventListener('click',next));
document.querySelector('#restartBtn').addEventListener('click',()=>show(0));
document.querySelector('#overviewBtn').addEventListener('click',()=>toggleOverview());
document.querySelector('#closeOverview').addEventListener('click',()=>toggleOverview(false));
document.addEventListener('keydown',event=>{
  if(event.key==='ArrowRight'||event.key==='PageDown'||event.key===' '){event.preventDefault();next()}
  if(event.key==='ArrowLeft'||event.key==='PageUp'){event.preventDefault();prev()}
  if(event.key.toLowerCase()==='o')toggleOverview();
  if(event.key==='Escape')toggleOverview(false);
  if(event.key.toLowerCase()==='f')document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();
});
document.addEventListener('touchstart',e=>touchStart=e.changedTouches[0].screenX,{passive:true});
document.addEventListener('touchend',e=>{const distance=e.changedTouches[0].screenX-touchStart;if(Math.abs(distance)>60)(distance<0?next:prev)()},{passive:true});
const branchStories=[
  {kicker:'STEP 01 · INITIALIZE',title:'建立可運行的 main',description:'專案先完成最小骨架與 README，第一個 commit 成為正式基準。此刻 main 是唯一分支。',command:'git init && git commit -m "chore: initialize app"'},
  {kicker:'STEP 02 · INTEGRATION',title:'從 main 建立 dev',description:'下一版的功能先在 dev 整合，不直接影響正式版本。團隊接下來都以最新 dev 為開發起點。',command:'git checkout -b dev'},
  {kicker:'STEP 03 · FEATURE WORK',title:'開發員工登入功能',description:'從 dev 開 feature/login，依序完成登入表單、串接 API 與單元測試；每一項工作各自 commit。',command:'git checkout -b feature/login dev'},
  {kicker:'STEP 04 · PULL REQUEST',title:'Feature 合併回 dev',description:'PR #18 經 Code Review、Lint 與單元測試通過後，登入功能才合併進 dev，供其他功能一起驗證。',command:'feature/login → PR review → dev'},
  {kicker:'STEP 05 · STABILIZE',title:'dev 進入穩定階段',description:'測試環境完成登入、權限與既有功能的整合測試；凍結新功能，只修復發現的問題。',command:'npm test && npm run e2e'},
  {kicker:'STEP 06 · RELEASE',title:'穩定版本更新 main',description:'所有必要檢查通過、產品負責人驗收後，dev 才以 Release PR 合併到 main，並標記 v1.1.0 部署。',command:'dev → Release PR → main  ·  tag v1.1.0'}
];
const branchCanvas=document.querySelector('#branchCanvas');
let branchCurrent=0,branchTimer;
function setBranchStep(step){
  const nextStep=Math.max(0,Math.min(6,step));
  if(nextStep===0){
    branchCanvas.className='branch-canvas';
  }else{
    branchCanvas.classList.add('started');
    for(let i=branchCurrent+1;i<=nextStep;i++)branchCanvas.classList.add(`step-${i}`);
  }
  branchCurrent=nextStep;
  document.querySelector('#branchStep').textContent=String(branchCurrent).padStart(2,'0');
  document.querySelector('#branchProgress').style.width=`${branchCurrent/6*100}%`;
  const story=branchStories[branchCurrent-1];
  if(story){document.querySelector('#branchKicker').textContent=story.kicker;document.querySelector('#branchTitle').textContent=story.title;document.querySelector('#branchDescription').textContent=story.description;document.querySelector('#branchCommand').textContent=story.command}
  else{document.querySelector('#branchKicker').textContent='準備開始';document.querySelector('#branchTitle').textContent='從一個空 Repo 出發';document.querySelector('#branchDescription').textContent='按下播放，觀察每一條 branch 為什麼被建立，以及什麼時候才適合更新 main。';document.querySelector('#branchCommand').textContent='git init'}
}
function playBranches(){
  clearInterval(branchTimer);setBranchStep(0);document.querySelector('#playBranch').textContent='↺ 重新播放';
  setTimeout(()=>setBranchStep(1),350);
  branchTimer=setInterval(()=>{if(branchCurrent>=6){clearInterval(branchTimer);return}setBranchStep(branchCurrent+1)},2100);
}
document.querySelector('#playBranch').addEventListener('click',playBranches);
document.querySelector('#nextBranchStep').addEventListener('click',()=>{clearInterval(branchTimer);setBranchStep(branchCurrent>=6?0:branchCurrent+1)});
document.querySelectorAll('.command-tabs button').forEach(button=>button.addEventListener('click',()=>{
  document.querySelectorAll('.command-tabs button').forEach(b=>b.classList.remove('active'));button.classList.add('active');
  document.querySelectorAll('.command-grid article').forEach(card=>card.classList.toggle('hidden',button.dataset.filter!=='all'&&card.dataset.group!==button.dataset.filter));
}));
document.querySelectorAll('[data-copy]').forEach(button=>button.addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(button.dataset.copy);const toast=document.querySelector('#toast');toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),1400)}catch{button.textContent='請手動複製'}
}));
window.addEventListener('hashchange',()=>{const index=(parseInt(location.hash.slice(1),10)||1)-1;if(index!==current)show(index)});
show(current);
