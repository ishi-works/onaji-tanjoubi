(()=>{
const B=window.BIRTHS,$=s=>document.querySelector(s),C='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
const ML=[31,29,31,30,31,30,31,31,30,31,30,31],WD='日月火水木金土';
const leap=y=>(y%4===0&&y%100!==0)||y%400===0;
const com=n=>Math.round(n).toLocaleString('ja-JP');
const man=n=>'約'+(n/1e4).toFixed(1)+'万人';
// 計測には、誕生日そのものは送らない
const ev=(n,p)=>{try{gtag('event',n,p||{})}catch(e){}};
const key=(m,d)=>m*100+d,name=k=>`${Math.floor(k/100)}月${k%100}日`;

// 日別の出生数を読み出し、月日ごとに合計する
const daily={},sum={};let p=0,total=0;
for(let y=B.y0;y<=B.y1;y++){
  daily[y]={};
  for(let m=1;m<=12;m++)for(let d=1;d<=(m===2&&!leap(y)?28:ML[m-1]);d++){
    const v=C.indexOf(B.daily[p])*64+C.indexOf(B.daily[p+1])+900;p+=2;
    daily[y][key(m,d)]=v;sum[key(m,d)]=(sum[key(m,d)]||0)+v;total+=v;
  }
}
const keys=Object.keys(sum).map(Number),order=[...keys].sort((a,b)=>sum[b]-sum[a]),rank={};
order.forEach((k,i)=>rank[k]=i+1);
const now=k=>sum[k]/total*B.pop;

// 入力
const mS=$('#m'),dS=$('#d'),yS=$('#y');
const opts=(s,a,u)=>s.insertAdjacentHTML('beforeend',a.map(v=>`<option value="${v}">${v}${u}</option>`).join(''));
const seq=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
opts(mS,seq(1,12),'');opts(dS,seq(1,31),'');opts(yS,seq(B.est0,B.y1).reverse(),'年');
const t=new Date(),tk=key(t.getMonth()+1,t.getDate());
$('#today').innerHTML=`きょう<b>${name(tk)}</b>が誕生日の人は、日本に<b>${man(now(tk))}</b>。366日の中で<b>${rank[tk]}位</b>の多さです。`;
$('#today').hidden=false;

// 地図
const lo=55000,hi=96000,ST=[[251,227,234],[240,163,189],[214,69,122],[143,15,63],[79,5,35]];
function color(v){const x=Math.max(0,Math.min(1,(v-lo)/(hi-lo)))*4,i=Math.min(3,Math.floor(x)),f=x-i;return `rgb(${ST[i].map((c,j)=>Math.round(c+(ST[i+1][j]-c)*f))})`}
let h='';
for(let m=1;m<=12;m++){h+=`<b>${m}月</b>`;for(let d=1;d<=31;d++)h+=d<=ML[m-1]?`<i data-k="${key(m,d)}" style="background:${color(sum[key(m,d)])}"></i>`:'<span></span>'}
$('#map').innerHTML=h;
const tip=e=>{const k=+e.target.dataset.k;if(k)$('#tip').textContent=`${name(k)}　${rank[k]}位　30年で${com(sum[k])}人`};
$('#map').addEventListener('click',tip);$('#map').addEventListener('mouseover',tip);

function exact(y,k){
  const m=Math.floor(k/100),d=k%100;
  if(!y)return `<div class="block"><p class="note">生まれた年も選ぶと、同じ日に生まれた人の数も出ます。</p></div>`;
  const w=WD[new Date(y,m-1,d).getDay()],title=`${y}年${name(k)}（${w}）に生まれた人`;
  if(y>=B.y0){
    const Y=daily[y],v=Y[k],vs=Object.values(Y),r=vs.filter(x=>x>v).length+1,avg=vs.reduce((a,b)=>a+b)/vs.length,df=Math.round((v/avg-1)*100);
    return `<div class="block"><div class="k">${title}</div><div class="num">${com(v)}人</div><p>この年の${vs.length}日の中で${r}番目の多さ。1日の平均（${com(avg)}人）${df===0?'とほぼ同じです':`より${Math.abs(df)}%${df>0?'多い':'少ない'}日でした`}。</p></div>`;
  }
  const e=Math.round(B.est[y-B.est0][m-1]/100)*100;
  return `<div class="block"><div class="k">${title}<span class="tag">推計</span></div><div class="num">約${com(e)}人</div><p class="note">1995年までは日別の数の代わりに、その年と月の出生数から出した1日の平均です。曜日や祝日のちがいは入っていません。</p></div>`;
}
function comment(k){
  const r=rank[k],top=order[0],low=101;
  if(k===229)return 'うるう年にしか来ないので、いちばん少ない誕生日です。';
  if(k===top)return `2位の${name(order[1])}より${com(sum[k]-sum[order[1]])}人多い、いちばん人の多い誕生日です（30年の合計）。`;
  if(k===low)return 'うるう日をのぞくと、いちばん少ない誕生日です。';
  return `いちばん多い${name(top)}の${Math.round(sum[k]/sum[top]*100)}%、いちばん少ない${name(low)}の${(sum[k]/sum[low]).toFixed(1)}倍の人がいます。`;
}
$('#go').addEventListener('click',()=>{
  const m=+mS.value,d=+dS.value,y=+yS.value,E=$('#err');
  E.textContent=!m||!d?'月と日を選んでください。':d>ML[m-1]?`${m}月${d}日はありません。日を選び直してください。`:m===2&&d===29&&y&&!leap(y)?`${y}年はうるう年ではないので、2月29日がありません。`:'';
  if(E.textContent)return;
  const k=key(m,d),R=$('#result'),n=now(k);
  R.innerHTML=`<div class="k">${name(k)}生まれの人は、いまの日本に</div>
<div class="big">${man(n).replace('万人','<small>万人</small>')}</div>
<p>多さは366日の中で<b>${rank[k]}位</b>。${comment(k)}</p>${exact(y,k)}
<div class="btns"><a class="btn2" id="share" target="_blank" rel="noopener">X でシェア</a><a class="btn2" href="#quiz">クイズに挑戦</a></div>
<p class="note">シェアの文には月日が入ります。生まれた年は入りません。</p>`;
  const txt=`${name(k)}生まれの人は日本に${man(n)}。多さは366日中${rank[k]}位でした。\n#同じ誕生日は何人`;
  $('#share').href=share(txt,'share');
  $('#share').onclick=()=>ev('share',{method:'x',from:'result'});
  R.style.display='block';R.scrollIntoView({behavior:'smooth',block:'start'});R.focus({preventScroll:true});
  document.querySelectorAll('#map .me').forEach(x=>x.classList.remove('me'));
  $(`#map [data-k="${k}"]`).classList.add('me');
  $('#tip').textContent=`${name(k)}　${rank[k]}位　30年で${com(sum[k])}人`;
  ev('birthday_result',{with_year:!y?'none':y>=B.y0?'actual':'estimate'});
});
const share=(txt,c)=>'https://x.com/intent/post?text='+encodeURIComponent(txt)+'&url='+encodeURIComponent('https://ishiworks.net/onaji-tanjoubi/?utm_source=x&utm_medium=social&utm_campaign=onaji-tanjoubi&utm_content='+c);

// クイズ：左の人数を見せ、右とくらべて多いほうを選ぶ
const pool=keys.filter(k=>k!==229),pick=()=>pool[Math.floor(Math.random()*pool.length)];
let best=0;try{best=+localStorage.getItem('ot_best')||0}catch(e){}
let A,Z,st=0,started=false,timer;
const gap=()=>Math.max(.02,.14-st*.012);   // 続くほど差が小さくなる
function next(prev){
  clearTimeout(timer);
  A=prev||pick();let g=gap(),i=0;
  do{Z=pick();if(++i%400===0)g/=2}while(Z===A||Math.abs(sum[Z]/sum[A]-1)<g);
  draw(false);
}
function draw(open,win){
  [['#a',A,true],['#b',Z,open]].forEach(([s,k,show])=>{const e=$(s);e.disabled=open;e.className='card'+(open&&k===win?' win':'');e.innerHTML=`<span class="d">${name(k)}</span><span class="c">${show?`30年で<br>${com(sum[k])}人`:'30年で<br>？人'}</span>`});
  $('#streak').textContent=`連続 ${st}問`;$('#best').textContent=best?`最高 ${best}問`:'';
}
function answer(k){
  if(!started){started=true;ev('quiz_start')}
  const win=sum[A]>sum[Z]?A:Z,ok=k===win;
  if(ok){st++;if(st>best){best=st;try{localStorage.setItem('ot_best',best)}catch(e){}}}
  draw(true,win);
  if(ok){$('#gmsg').textContent='正解。次の日付が出ます。';const z=Z;timer=setTimeout(()=>{next(z);$('#gmsg').textContent='多いと思うほうを押してください。'},1300);return}
  $('#gmsg').textContent=`多いのは${name(win)}（${rank[win]}位）でした。連続${st}問正解。`;
  const G=$('#gbtn');G.hidden=false;
  G.innerHTML='<button class="btn2" id="retry">もう一度</button><a class="btn2" id="gshare" target="_blank" rel="noopener">X でシェア</a>';
  $('#gshare').href=share(`「どっちの誕生日が多い？」クイズで連続${st}問正解。\n#同じ誕生日は何人`,'quiz');
  $('#gshare').onclick=()=>ev('share',{method:'x',from:'quiz'});
  $('#retry').onclick=()=>{ev('quiz_retry');st=0;G.hidden=true;$('#gmsg').textContent='多いと思うほうを押してください。';next()};
  ev('quiz_end',{streak:st});
}
$('#a').addEventListener('click',()=>answer(A));$('#b').addEventListener('click',()=>answer(Z));
next();
})();
