{
const $=i=>document.getElementById(i),S={},draws={},sum=a=>a.reduce((x,y)=>x+y,0),avg=a=>sum(a)/a.length,fx=(n,d=2)=>(Math.abs(n)<.5*10**-d?0:n).toFixed(d).replace('-','−');
// ---- distributions ----
const lg=x=>{const c=[76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,.001208650973866179,-.000005395239384953];let y=x,t=x+5.5,s=1.000000000190015;t-=(x+.5)*Math.log(t);for(const k of c)s+=k/++y;return -t+Math.log(2.5066282746310005*s/x)};
const cf=(x,a,b)=>{let c=1,d=1-(a+b)*x/(a+1);d=1/d;let h=d;for(let m=1;m<200;m++){let k=m*(b-m)*x/((a+2*m-1)*(a+2*m));d=1/(1+k*d);c=1+k/c;h*=d*c;k=-(a+m)*(a+b+m)*x/((a+2*m)*(a+2*m+1));d=1/(1+k*d);c=1+k/c;h*=d*c;if(Math.abs(d*c-1)<1e-10)break}return h};
const ib=(x,a,b)=>{if(x<=0)return 0;if(x>=1)return 1;const k=Math.exp(lg(a+b)-lg(a)-lg(b)+a*Math.log(x)+b*Math.log(1-x));return x<(a+1)/(a+b+2)?k*cf(x,a,b)/a:1-k*cf(1-x,b,a)/b};
const t2=(t,v)=>ib(v/(v+t*t),v/2,.5),fUp=(f,a,b)=>ib(b/(b+a*f),b/2,a/2);
const inv=(g,p)=>{let a=0,b=2000;for(let i=0;i<80;i++){const m=(a+b)/2;g(m)>p?a=m:b=m}return a};
const tC=v=>inv(t=>t2(t,v),.05),fC=(a,b)=>inv(f=>fUp(f,a,b),.05);
const np=x=>Math.exp(-x*x/2)/Math.sqrt(2*Math.PI);
const zUp=z=>{if(z<0)return 1-zUp(-z);return t2(z,1e6)/2};
// ---- chart helpers ----
const chart=(id,h,f)=>{const s=$(id),d=()=>{const w=s.clientWidth;if(!w)return;const H=typeof h=='function'?h(w):h;s.setAttribute('viewBox',`0 0 ${w} ${H}`);s.style.height=H+'px';s.innerHTML=f(w,H)};draws[id]=d;return d};
const line=(x1,y1,x2,y2,c='var(--ink)',w=2,x='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${x}/>`;
const dot=(x,y,r,c,e='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${e}/>`;
const txt=(x,y,t,w,a='middle')=>{if(w&&a=='middle'){const h=t.length*3.8+4;x=Math.max(h,Math.min(w-h,x))}return `<text x="${x}" y="${y}" text-anchor="${a}">${t}</text>`};
const curve=(f,a,b,X,Y,n=160)=>Array.from({length:n+1},(_,i)=>{const x=a+(b-a)*i/n;return X(x).toFixed(1)+' '+Y(f(x)).toFixed(1)}).join('L');
const area=(f,a,b,X,Y,c,o=1)=>`<path d="M${X(a)} ${Y(0)}L${curve(f,a,b,X,Y)}L${X(b)} ${Y(0)}Z" fill="${c}" fill-opacity="${o}"/>`;
const stroke=(f,a,b,X,Y,c,e='')=>`<path d="M${curve(f,a,b,X,Y)}" fill="none" stroke="${c}" stroke-width="2.5" ${e}/>`;
const nums=(id,o)=>$(id).innerHTML=o.map(([k,v])=>`<div><b>${v}</b>${k}</div>`).join('');
const meter=(id,n,v,c)=>{const m=Math.max(c*1.6,v*1.05);$(id).innerHTML=`<span><b>${n} = ${fx(v)}</b><b>Table value (black line) = ${fx(c)}</b></span><div><i class="${v>c?'hit':''}" style="width:${v/m*100}%"></i><u style="left:${c/m*100}%"></u></div>`};
const group=(id,cb,first)=>{const bs=[...$(id).querySelectorAll('button')],set=v=>bs.forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==v));bs.forEach(b=>b.addEventListener('click',()=>{set(b.dataset.v);cb(b.dataset.v)}));set(first);return set};
const on={};
document.querySelectorAll('[data-s]').forEach(e=>{const L=e.dataset.s.split(';').map(s=>s.split('|'));e.innerHTML=L.map(([i,l,a,b,s,v])=>`<label for="${i}">${l}<output id="${i}o"></output><input type="range" id="${i}" min="${a}" max="${b}" step="${s}" value="${v}"></label>`).join('');L.forEach(([i,,,,,v,u=''])=>{S[i]=+v;const show=()=>$(i+'o').textContent=String(S[i]).replace('-','−')+u;show();$(i).addEventListener('input',ev=>{S[i]=+ev.target.value;show();on[i]&&on[i]()})})});
const put=(i,v)=>{S[i]=v;$(i).value=v;$(i+'o').textContent=v};
const bind=(ids,f)=>{ids.forEach(i=>on[i]=f);f()};
const drag=(id,move,end)=>{const s=$(id);let k=null;s.addEventListener('pointerdown',e=>{const g=e.target.closest('[data-i]');if(!g)return;k=+g.dataset.i;s.setPointerCapture(e.pointerId);e.preventDefault()});s.addEventListener('pointermove',e=>{if(k==null)return;const r=s.getBoundingClientRect();move(k,e.clientX-r.left,e.clientY-r.top)});const up=()=>{k=null;end&&end()};s.addEventListener('pointerup',up);s.addEventListener('pointercancel',up)};

// ---- hero: balance beam ----
let V=[10,20,20,20,30,30,40,90];const hx=w=>v=>34+v/100*(w-68);
const stat=()=>{const s=[...V].sort((a,b)=>a-b),c={};s.forEach(v=>c[v]=(c[v]||0)+1);const m=Math.max(...Object.values(c));return{mean:avg(s),med:(s[3]+s[4])/2,mode:m==1?[]:Object.keys(c).filter(k=>c[k]==m).map(Number)}};
const hero=chart('hero',342,(w)=>{const X=hx(w),st=stat(),B=248,q={},hi=Math.max(...V.map(v=>V.filter(u=>u==v).length)),g=Math.min(56,(w-68)/10-3,(212/hi-3)/.86);let o=`<rect x="${X(0)-22}" y="${B}" width="${X(100)-X(0)+44}" height="10" rx="5" fill="var(--ink)"/>`;
for(let v=0;v<=100;v+=20)o+=txt(X(v),B+62,'₹'+v);
o+=`<path d="M${X(st.mean)} ${B+10}l17 34h-34z" fill="var(--a)"/>`+txt(X(st.mean),B+84,'Mean balances here',w);
o+=line(X(st.med),24,X(st.med),B,'var(--b)',3,'stroke-dasharray="7 5"')+txt(X(st.med),16,'Median: the middle person',w);
V.forEach((v,i)=>{q[v]=(q[v]||0)+1;const y=B-(q[v]-1)*(g*.86+3),h=g*.86,x=X(v);o+=`<g class="drag" data-i="${i}"><rect x="${x-g/2-2}" y="${y-h-2}" width="${g+4}" height="${h+4}" fill="transparent"/><path d="M${x-g*.42} ${y-h}h${g*.84}l${-g*.12} ${h}h${-g*.6}z" fill="#fff" stroke="#2a1233" stroke-width="1.5"/><path d="M${x-g*.38} ${y-h*.74}h${g*.76}l${-g*.09} ${h*.66}h${-g*.58}z" fill="#b8662f"/><path d="M${x-g*.38} ${y-h*.74}h${g*.76}l${-g*.02} ${h*.14}h${-g*.72}z" fill="#e2a878"/></g>`});return o});
const heroT=()=>{const s=stat();nums('heroN',[['Mean','₹'+fx(s.mean,1)],['Median','₹'+s.med],['Mode',s.mode.length?s.mode.map(x=>'₹'+x).join(', '):'none']]);const d=s.mean-s.med;$('heroS').textContent=Math.abs(d)<2?'Mean and median are almost the same. No extreme value is pulling the mean.':d>0?'A high spender pulls the mean up. The median hardly notices, so it describes the usual customer better.':'A low value drags the mean down. The median stays close to the usual customer.'};
let hs=group('heroB',v=>{V=v.split(',').map(Number);hero();heroT()},V.join());
drag('hero',(i,x)=>{const w=$('hero').clientWidth,v=Math.max(0,Math.min(100,Math.round((x-34)/(w-68)*10)*10));if(v!=V[i]){V[i]=v;hero();heroT();hs('')}});heroT();

// ---- dispersion ----
const pat=[-1.6,-1,-.6,-.2,.2,.6,1,1.6],psd=Math.sqrt(avg(pat.map(x=>x*x)));
const disp=chart('disp',240,w=>{const X=v=>24+v/100*(w-48);let o='';[['Stall A',5,'var(--b)',64],['Stall B',S.dS,'var(--a)',160]].forEach(([n,s,c,y])=>{o+=`<rect x="${X(50-s)}" y="${y-20}" width="${X(50+s)-X(50-s)}" height="40" rx="4" fill="${c}" fill-opacity=".25"/>`+line(X(0),y,X(100),y,'var(--mut)',1)+pat.map(p=>dot(X(50+p*s/psd),y,8,c,'stroke="var(--card)" stroke-width="2"')).join('')+txt(24,y-30,`${n}: SD = ${s} cups`,0,'start')});o+=line(X(50),44,X(50),182,'var(--ink)',2)+txt(X(50),204,'Average 50, same for both');return o+txt(24,224,'0 cups',0,'start')+txt(w-24,224,'100 cups',0,'end')});
bind(['dS'],()=>{disp();$('dispS').textContent=`The shaded box is one SD on each side of the average. CV of A = 10%, CV of B = ${S.dS*2}%. ${S.dS>5?'Stall A is more consistent.':S.dS<5?'Now Stall B is more consistent.':'Both are equally steady.'}`});

// ---- skewness, kurtosis ----
const skew=chart('skew',260,(w,h)=>{const g=S.skS,s=Math.sign(g)||1,k=4/(g*g||1e-9),A=-3.4,Z=3.4,flat=Math.abs(g)<.15;
const f=flat?np:x=>{const y=s*x*Math.sqrt(k)+k;return y<=0?0:Math.exp((k-1)*Math.log(y)-y-lg(k)+.5*Math.log(k))};
let c=0,med=0;for(let x=-6;x<9;x+=.005){c+=f(s*x)*.005;if(c>=.5){med=s*x;break}}if(flat)med=0;const mode=flat?0:-g/2,X=x=>12+(x-A)/(Z-A)*(w-24),Y=y=>h-14-y/.56*(h-90);
let o=area(f,A,Z,X,Y,'var(--b)',.3)+stroke(f,A,Z,X,Y,'var(--b)')+line(12,Y(0),w-12,Y(0));[[mode,'Mode','var(--c)',18],[med,'Median','var(--b)',38],[0,'Mean','var(--a)',58]].forEach(([x,n,cl,y])=>o+=line(X(x),y+5,X(x),Y(0),cl,3)+txt(X(x),y,n,w));return o});
bind(['skS'],()=>{skew();const g=S.skS;$('skewS').textContent=Math.abs(g)<.15?'Symmetrical, no skew: mean = median = mode. Example: heights of adults of one sex.':g>0?'Positive skew, tail to the right: mode < median < mean. Example: incomes.':'Negative skew, tail to the left: mean < median < mode. Example: marks in a very easy exam.'});
const kb=()=>S.kuS<=50?8-6*S.kuS/50:2-(S.kuS-50)/50,kv=b=>Math.exp(lg(5/b)+lg(1/b)-2*lg(3/b));
const kurt=chart('kurt',250,(w,h)=>{const b=kb(),a=Math.exp((lg(1/b)-lg(3/b))/2),f=x=>b/(2*a)*Math.exp(-lg(1/b)-(Math.abs(x)/a)**b),X=x=>12+(x+4)/8*(w-24),Y=y=>h-14-y/.72*(h-30);return area(f,-4,4,X,Y,'var(--a)',.25)+stroke(np,-4,4,X,Y,'var(--ink)','stroke-dasharray="6 5"')+stroke(f,-4,4,X,Y,'var(--a)')+line(12,Y(0),w-12,Y(0))});
bind(['kuS'],()=>{kurt();const k=kv(kb());$('kurtS').textContent=`β₂ = ${fx(k)}. `+(k>3.05?'Leptokurtic: sharp peak and heavy tails. Extreme values are more common, as in daily share price changes.':k<2.95?'Platykurtic: flat top and thin tails. Values are spread out evenly, with few extremes.':'Mesokurtic: the normal bell curve.')});

// ---- correlation ----
const P={up:[[1,2],[2,2.5],[3,4.5],[4,4],[5,6],[6.5,6],[8,8.5],[9,8]],down:[[1,9],[2,7.5],[3,8],[4,6],[5,5.5],[6.5,3.5],[8,3],[9,1.5]],none:[[1,5],[2,8.5],[3,2],[4,6.5],[5,3],[6.5,8],[8,2.5],[9,5.5]],curve:[[1.5,8.5],[2.5,5],[3.5,2.6],[4.5,1.4],[5.5,1.4],[6.5,2.6],[7.5,5],[8.5,8.5]]};
let D=P.up.map(p=>[...p]);const reg=d=>{const mx=avg(d.map(p=>p[0])),my=avg(d.map(p=>p[1]));let a=0,b=0,c=0;d.forEach(([x,y])=>{a+=(x-mx)*(y-my);b+=(x-mx)**2;c+=(y-my)**2});const B=b?a/b:0;return{r:b&&c?a/Math.sqrt(b*c):0,b:B,a:my-B*mx}};
const corr=chart('corr',340,(w,h)=>{const X=v=>30+v/10*(w-46),Y=v=>h-32-v/10*(h-46),q=reg(D);let o=`<defs><clipPath id="cp"><rect x="30" y="14" width="${w-46}" height="${h-46}"/></clipPath></defs>`+line(30,Y(0),w-16,Y(0))+line(30,14,30,Y(0))+txt(w-16,h-10,'Money spent on ads →',0,'end')+`<text transform="translate(20 ${Y(5)}) rotate(-90)" text-anchor="middle">Sales →</text>`;
o+=D.map(([x,y])=>line(X(x),Y(y),X(x),Y(q.a+q.b*x),'var(--a)',2,'stroke-dasharray="4 4" clip-path="url(#cp)"')).join('')+line(X(0),Y(q.a),X(10),Y(q.a+q.b*10),'var(--b)',3,'clip-path="url(#cp)"');
return o+D.map(([x,y],i)=>`<g class="drag" data-i="${i}">${dot(X(x),Y(y),20,'transparent')}${dot(X(x),Y(y),9,'var(--a)','stroke="var(--card)" stroke-width="2"')}</g>`).join('')});
const corT=()=>{const q=reg(D),a=Math.abs(q.r);nums('corN',[['Correlation (r)',fx(q.r)],['Share explained (r²)',fx(q.r*q.r*100,0)+'%'],['Best line',`y = ${fx(q.a,1)} ${q.b<0?'−':'+'} ${fx(Math.abs(q.b))}x`]]);$('corS').textContent=(a>.7?'Strong ':a>.4?'Medium ':a>.15?'Weak ':'Almost no straight-line ')+(a>.15?(q.r>0?'positive link: when one goes up, the other tends to go up.':'negative link: when one goes up, the other tends to go down.'):'link.')+' The dashed lines are the errors. The best line makes the total of the squared errors as small as possible.'};
const cs=group('corB',v=>{D=P[v].map(p=>[...p]);corr();corT()},'up');drag('corr',(i,x,y)=>{const w=$('corr').clientWidth,l=v=>Math.max(0,Math.min(10,v));D[i]=[l((x-30)/(w-46)*10),l((308-y)/294*10)];corr();corT();cs('')});corT();

// ---- rank ----
const sn=['Samosa','Kachori','Pakora','Jalebi','Vada'];let R=[1,0,3,2,4];
const rk=chart('rankC',290,w=>{const L=Math.min(150,w*.32),x1=L,x2=w-L-6,Y=i=>58+i*50;let o=txt(L,20,'Judge A',0,'end')+txt(x2+6,20,'Judge B (tap)',0,'start');sn.forEach((s,i)=>{const j=R.indexOf(i),c=i==j?'var(--b)':'var(--a)';o+=line(x1+12,Y(i),x2-6,Y(j),c,4)+txt(x1,Y(i)+5,`${i+1}. ${s}`,0,'end')+dot(x1+12,Y(i),6,c)+dot(x2-6,Y(j),6,c)+`<g role="button" tabindex="0" data-j="${j}" aria-label="Move ${s} up" style="cursor:pointer"><rect x="${x2+4}" y="${Y(j)-20}" width="${L}" height="40" rx="8" fill="var(--card)"/>${txt(x2+12,Y(j)+5,`${j+1}. ${s}${j?' ↑':''}`,0,'start')}</g>`});return o});
const rkT=()=>{const d=sn.map((_,i)=>i-R.indexOf(i)),q=sum(d.map(x=>x*x)),p=1-6*q/120;$('rankS').textContent=`Σd² = ${q}, so ρ = 1 − (6 × ${q}) ÷ 120 = ${fx(p)}. ${p==1?'Perfect agreement.':p==-1?'Perfect disagreement.':p>.5?'They mostly agree.':p>-.5?'Little agreement either way.':'They mostly disagree.'}`};
const rs=group('rkB',v=>{R=v.split(',').map(Number);rk();rkT()},R.join());
const rm=e=>{const g=e.target.closest('[data-j]');if(!g)return;const j=+g.dataset.j;if(j){[R[j-1],R[j]]=[R[j],R[j-1]];rk();rkT();rs(R.join());if(e.type=='keydown')$('rankC').querySelector(`[data-j="${j-1}"]`).focus()}};
$('rankC').addEventListener('click',rm);$('rankC').addEventListener('keydown',e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();rm(e)}});rkT();

// ---- partial ----
const n1=[-.9,.7,-.3,1,.2,-.8,.5,-.4],n2=[.4,.9,-.9,-.5,.6,-.4,-.8,.7],PT=[0,1,2].flatMap(t=>n1.map((a,i)=>[t,2.3+t*2.7+a,2.2+t*2.7+n2[(i+t)%8]]));
const pb=k=>reg(PT.map(p=>[p[0],p[k]])).b,b1=pb(1),b2=pb(2),pd=()=>PT.map(([t,x,y])=>[x-S.paS/100*b1*(t-1),y-S.paS/100*b2*(t-1),t]);
const part=chart('part',320,(w,h)=>{const X=v=>30+v/10*(w-46),Y=v=>h-32-v/10*(h-46),cl=['var(--b)','var(--c)','var(--a)'],nm=['Cool days','Warm days','Hot days'],d=pd();let o=line(30,Y(0),w-16,Y(0))+line(30,14,30,Y(0))+txt(w-16,h-10,'Cold drinks sold →',0,'end')+`<text transform="translate(20 ${Y(5)}) rotate(-90)" text-anchor="middle">Electricity bill →</text>`+d.map(([x,y,t])=>dot(X(x),Y(y),8,cl[t],'stroke="var(--card)" stroke-width="2"')).join('');nm.forEach((n,i)=>o+=dot(46,24+i*22,7,cl[i])+txt(60,29+i*22,n,0,'start'));return o});
bind(['paS'],()=>{part();const r=reg(pd()).r,k=S.paS;$('partS').textContent=k==0?`Ordinary correlation: r = ${fx(r)}. It looks like a very strong link.`:k<100?`Removing weather… correlation is now ${fx(r)}.`:`Partial correlation = ${fx(r)}. Once weather is removed, almost no link is left. The first link was misleading (spurious).`});

// ---- counting ----
bind(['cN','cR'],()=>{const n=S.cN,r=S.cR,nm=['A','B','C','D','E'],cl=['var(--a)','var(--b)','var(--c)','light-dark(#a34a00,#ffb066)','light-dark(#2a1233,#f7ecf5)'],C=(k,s)=>k==0?[[]]:Array.from({length:n-s},(_,i)=>s+i).flatMap(i=>C(k-1,i+1).map(x=>[i,...x])),Pm=a=>a.length<2?[a]:a.flatMap((x,i)=>Pm([...a.slice(0,i),...a.slice(i+1)]).map(y=>[x,...y])),ch=a=>`<span>${a.map(i=>`<b style="background:${cl[i]}">${nm[i]}</b>`).join('')}</span>`,cs=C(r,0),q=Pm(cs[0]).length;nums('cntN',[['Combinations (teams, count the rows)',cs.length],['Orders for each team (r!)',q],['Permutations (all line-ups)',cs.length*q]]);$('cnt').innerHTML=cs.map(c=>`<div class="tm">${ch(c)}${Pm(c).map(ch).join('')}</div>`).join('')});

// ---- probability ----
let given=false;const prob=chart('prob',w=>w<600?w+12:w*.5*.55+20,(w,h)=>{const n=w<600?10:20,s=Math.min((w-4)/n,46),x0=(w-s*n)/2,r=s*.38,{pA:a,pB:b,pC:c}=S;let o='';for(let i=0;i<100;i++){const A=i<a,B=i>=a-c&&i<a-c+b,x=x0+(i%n+.5)*s,y=8+(Math.floor(i/n)+.5)*s;o+=`<g opacity="${given&&!B?.15:1}">${dot(x,y,r,A?'var(--a)':B?'var(--b)':'none',A||B?'':'stroke="var(--ink)" stroke-width="1.5"')}${A&&B?`<path d="M${x} ${y-r}a${r} ${r} 0 0 1 0 ${2*r}z" fill="var(--b)"/>`:''}</g>`}return o});
const pr=()=>{const lo=Math.max(0,S.pA+S.pB-100),hi=Math.min(S.pA,S.pB);if(S.pC<lo||S.pC>hi)put('pC',Math.max(lo,Math.min(hi,S.pC)));prob();const{pA:a,pB:b,pC:c}=S,q=c/b,ind=Math.abs(c/100-a*b/1e4)<.005;$('probS').textContent=given?`Only ${b} people bought samosa, and ${c} of them also bought chai. P(chai given samosa) = ${c} ÷ ${b} = ${fx(q)}. Among everyone, P(chai) = ${fx(a/100)}. ${ind?'About the same, so they are independent.':'These differ, so buying samosa changes the chance of chai.'}`:`P(chai or samosa) = ${fx(a/100)} + ${fx(b/100)} − ${fx(c/100)} = ${fx((a+b-c)/100)}. ${c==0?'Nobody bought both, so these are mutually exclusive.':ind?`Also, ${fx(a/100)} × ${fx(b/100)} = ${fx(c/100)}, so the two are independent.`:`If they were independent, about ${Math.round(a*b/100)} people would buy both, but here ${c} do.`}`};
bind(['pA','pB','pC'],pr);$('pG').addEventListener('click',()=>{given=!given;$('pG').setAttribute('aria-pressed',given);pr()});

// ---- sampling ----
const inc=['LLMLMHLMLLMLMHL','HLMLLMLHMLMLHML'],T=Array.from({length:60},(_,i)=>({a:Math.floor(i/15),k:i%15,t:inc[Math.floor(i/15)%2][(i%15+Math.floor(i/15)*4)%15]}));
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},ids=T.map((_,i)=>i),ofA=a=>ids.filter(i=>T[i].a==a),ofT=t=>ids.filter(i=>T[i].t==t),N={L:ofT('L').length,M:ofT('M').length,H:ofT('H').length};
const M=[['Simple random',()=>mix(ids).slice(0,12),'Like a lottery: put all names in a bowl and pull out 12. Everyone has the same chance.'],
['Systematic',()=>{const s=Math.floor(Math.random()*5);return ids.filter(i=>i%5==s)},'Pick a random start, then every 5th person on the list. Easy, but risky if the list has a repeating pattern.'],
['Stratified',()=>['L','M','H'].flatMap(t=>mix(ofT(t)).slice(0,N[t]/5)),`Split people by income first, then pick randomly from every income group in proportion (${N.L/5} low, ${N.M/5} middle, ${N.H/5} high). No group is missed.`],
['Cluster',()=>ofA(Math.floor(Math.random()*4)),'Pick one whole area by chance and ask everyone there. Cheap, because you travel to only one place.'],
['Multistage',()=>mix([0,1,2,3]).slice(0,2).flatMap(a=>mix(ofA(a)).slice(0,6)),'Choose in steps: first 2 areas by chance, then 6 people by chance inside each. Big national surveys work like this.'],
['Convenience',()=>ofA(0).slice(0,12),'Ask whoever is nearest to you. Fast, but unfair to people who are far away.'],
['Quota',()=>['L','M','H'].flatMap(t=>ofT(t).slice(0,N[t]/5)),'Fix a number for each income group, then take the first people you meet until each number is full. Like stratified, but without chance.'],
['Judgement',()=>ofT('H').concat(ofT('M').slice(0,2)),'Also called purposive. The researcher picks people who seem most useful, here mainly high earners for a study on luxury goods.'],
['Snowball',()=>[22,21,23,17,27,16,28,18],'One person leads you to their friends, and those lead to more. Used for groups that are hard to find, such as migrant workers.']];
let pk=[],mi=2;const samp=chart('samp',w=>w<640?2*((w-12)/2*.62+34):w/4*.62+40,(w,h)=>{const n=w<640?2:4,bw=(w-12*(n-1))/n,s=bw/5,bh=s*3+30;let o='';for(let a=0;a<4;a++){const x=(a%n)*(bw+12),y=Math.floor(a/n)*(bh+8);o+=`<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="8" fill="var(--card)"/>`+txt(x+10,y+19,'Area '+(a+1),0,'start')}
const cl={L:'var(--b)',M:'var(--c)',H:'var(--a)'};T.forEach((p,i)=>{const x=(p.a%n)*(bw+12)+(p.k%5+.5)*s,y=Math.floor(p.a/n)*(bh+8)+26+(Math.floor(p.k/5)+.5)*s,z=pk.includes(i),r=Math.min(s*.38,17);o+=`<g opacity="${z?1:.3}">${dot(x,y,r,z?cl[p.t]:'none',`stroke="${cl[p.t]}" stroke-width="2"`)}<text x="${x}" y="${y+5}" text-anchor="middle" style="${z?'fill:var(--card)':''}">${p.t}</text></g>`});return o});
const sGo=i=>{mi=i;pk=M[i][1]();samp();$('sampS').textContent=`${M[i][0]} (${pk.length} people): ${M[i][2]}`;document.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m==i))};
['sm1','sm2'].forEach((e,q)=>{$(e).innerHTML=M.map((m,i)=>(i<5)==!q?`<button data-m="${i}">${m[0]}</button>`:'').join('');$(e).addEventListener('click',v=>{const b=v.target.closest('[data-m]');b&&sGo(+b.dataset.m)})});sGo(2);

// ---- hypothesis ----
let al=.05,tl=2;const zc=()=>inv(z=>zUp(z),tl==2?al/2:al);
const hyp=chart('hyp',270,(w,h)=>{const X=x=>12+(x+4)/8*(w-24),Y=y=>h-34-y/.42*(h-80),c=zc();let o=area(np,-4,4,X,Y,'var(--b)',.3);if(tl!=-1)o+=area(np,c,4,X,Y,'var(--a)');if(tl!=1)o+=area(np,-4,-c,X,Y,'var(--a)');o+=stroke(np,-4,4,X,Y,'var(--ink)')+line(12,Y(0),w-12,Y(0));if(tl!=-1)o+=txt(X(c),h-12,'+'+fx(c),w);if(tl!=1)o+=txt(X(-c),h-12,'−'+fx(c),w);return o+line(X(S.hZ),26,X(S.hZ),Y(0),'var(--ink)',4)+dot(X(S.hZ),26,7,'var(--ink)')+txt(X(S.hZ),14,'Your result: '+fx(S.hZ),w)});
const hG=()=>{hyp();const z=S.hZ,p=tl==2?2*zUp(Math.abs(z)):zUp(tl*z),r=p<al;$('hypS').textContent=`p-value = ${p<.001?'less than 0.001':fx(p,3)}. ${r?`This is below ${al}, so reject H₀. The result is unlikely to be only luck.`:`This is not below ${al}, so do not reject H₀. Luck alone could easily give this.`}`};
bind(['hZ'],hG);group('hA',v=>{al=+v;hG()},'0.05');group('hT',v=>{tl=+v;hG()},'2');

// ---- which test ----
const W={k:'mean',g:'1',b:'small',p:'no'},WQ=[['k','What are you comparing?',[['mean','Averages'],['count','Counts in boxes'],['var','Spread of two groups']],()=>1],['g','How many groups?',[['1','One, against a claim'],['2','Two'],['3','Three or more']],()=>W.k=='mean'],['p','Same people measured twice?',[['no','No'],['yes','Yes']],()=>W.k=='mean'&&W.g=='2'],['b','Sample size?',[['small','Small (under 30), σ unknown'],['big','30 or more, or σ known']],()=>W.k=='mean'&&W.g!='3']];
const wD=()=>{$('wq').innerHTML=WQ.filter(q=>q[3]()).map(q=>`<h3 style="margin:14px 0 0">${q[1]}</h3><div class="btns">${q[2].map(([v,l])=>`<button data-q="${q[0]}" data-v="${v}" aria-pressed="${W[q[0]]==v}">${l}</button>`).join('')}</div>`).join('');const a=W.k=='count'?['chi','Chi square test','Example: is choice of phone brand linked to gender?']:W.k=='var'?['f-test','F-test','Example: is one machine less steady than the other?']:W.g=='3'?['anova','ANOVA (F), then critical difference','Example: do three fertilisers give different crop yields?']:W.b=='big'?['z-test','z-test',W.g=='1'?'Example: 100 packets checked against the 100 g claim.':W.p=='yes'?'Work on the differences between the two readings, for example 60 people before and after.':'Example: average wage of 200 workers in each of two cities.']:W.g=='1'?['t-test','One-sample t-test','Example: 9 students checked against a claimed average of 50.']:W.p=='yes'?['t-test','Paired t-test','Example: marks of 10 students before and after coaching.']:['t-test','Two-sample t-test','Example: marks of 12 boys and 14 girls.'];$('wA').innerHTML=`Use: <a href="#${a[0]}">${a[1]}</a>. ${a[2]}`};
$('wq').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const q=b.dataset.q,v=b.dataset.v;W[q]=v;wD();$('wq').querySelector(`[data-q="${q}"][data-v="${v}"]`).focus()});wD();

// ---- z, t, F ----
const zch=chart('zc',250,(w,h)=>{const se=6/Math.sqrt(S.zN),f=x=>np((x-100)/se)/se,X=x=>12+(x-94)/12*(w-24),Y=y=>h-34-y/.84*(h-80),c=1.96*se;let o=area(f,94,106,X,Y,'var(--b)',.3)+area(f,94,100-c,X,Y,'var(--a)')+area(f,100+c,106,X,Y,'var(--a)')+stroke(f,94,106,X,Y,'var(--ink)')+line(12,Y(0),w-12,Y(0));[96,98,100,102,104].forEach(v=>o+=txt(X(v),h-12,v+' g'));return o+line(X(S.zM),26,X(S.zM),Y(0),'var(--ink)',4)+dot(X(S.zM),26,7,'var(--ink)')+txt(X(S.zM),14,'Your average',w)});
bind(['zM','zN'],()=>{zch();const se=6/Math.sqrt(S.zN),z=(S.zM-100)/se;$('zS').textContent=`Standard error = 6 ÷ √${S.zN} = ${fx(se)}. z = ${fx(z)}. ${Math.abs(z)>1.96?'Beyond 1.96, so reject the claim.':'Within 1.96, so there is not enough evidence against the claim.'} (σ = 6 g, 5% level)`});
const tch=chart('tc',250,(w,h)=>{const v=S.tD-1,k=Math.exp(lg((v+1)/2)-lg(v/2))/Math.sqrt(v*Math.PI),f=x=>k*(1+x*x/v)**(-(v+1)/2),X=x=>12+(x+5)/10*(w-24),Y=y=>h-34-y/.42*(h-50),c=tC(v);let o=area(f,-5,5,X,Y,'var(--a)',.15);if(c<5)o+=area(f,-5,-c,X,Y,'var(--a)')+area(f,c,5,X,Y,'var(--a)');return o+stroke(np,-5,5,X,Y,'var(--ink)','stroke-dasharray="6 5"')+stroke(f,-5,5,X,Y,'var(--a)')+line(12,Y(0),w-12,Y(0))+txt(X(-c),h-12,'−'+fx(c),w)+txt(X(c),h-12,'+'+fx(c),w)});
bind(['tD'],()=>{tch();$('tS').textContent=`df = ${S.tD-1}. Your t must go beyond ${fx(tC(S.tD-1),3)} to reject H₀ at the 5% level. For z this number is 1.96.`});
const fch=chart('fc',190,w=>{const X=v=>w/2+v/18*(w/2-14);let o='';[['Machine A',S.f1,'var(--a)',56],['Machine B',S.f2,'var(--b)',144]].forEach(([n,s,c,y])=>{const p=[-1.5,-1.1,-.75,-.45,-.15,.15,.45,.75,1.1,1.5],q=Math.sqrt(sum(p.map(x=>x*x))/9);o+=line(14,y,w-14,y,'var(--mut)',1)+p.map(z=>dot(X(z*s/q),y,8,c,'stroke="var(--card)" stroke-width="2"')).join('')+txt(14,y-24,`${n}: variance = ${fx(s*s)}`,0,'start')});return o});
bind(['f1','f2'],()=>{fch();const a=Math.max(S.f1,S.f2)**2,b=Math.min(S.f1,S.f2)**2,F=a/b,c=fC(9,9);meter('fM','F',F,c);$('fS').textContent=`F = ${fx(a)} ÷ ${fx(b)} = ${fx(F)}. ${F>c?'Past the line: the spreads are really different.':'Not past the line: this difference could be luck.'}`});

// ---- ANOVA, CD, chi ----
const adev=[[-1.3,-.5,.1,.6,1.1],[-1.1,-.7,0,.5,1.3],[-1.2,-.4,-.1,.6,1.1]],ad=()=>[60,60+S.aG,60+S.aG*.35].map((m,i)=>adev[i].map(z=>m+z*S.aS));
const anc=chart('an',300,(w,h)=>{const d=ad(),gm=avg(d.flat()),Y=v=>h-30-(v-44)/48*(h-44),cl=['var(--a)','var(--b)','var(--c)'];let o=line(12,Y(gm),w-12,Y(gm),'var(--ink)',2,'stroke-dasharray="6 5"')+txt(12,16,'Dashed line: average of everyone',0,'start');d.forEach((g,i)=>{const x=(i+.5)*(w-24)/3+(i==2?-10:0),m=avg(g);o+=line(x-w*.08,Y(m),x+w*.08,Y(m),cl[i],5)+g.map((v,k)=>dot(x+(k%2?11:-11),Y(v),8,cl[i],'stroke="var(--card)" stroke-width="2"')).join('')+txt(x,h-8,'Method '+'ABC'[i])});return o});
bind(['aG','aS'],()=>{anc();const d=ad(),gm=avg(d.flat()),b=sum(d.map(g=>5*(avg(g)-gm)**2))/2,e=sum(d.map(g=>sum(g.map(v=>(v-avg(g))**2))))/12,F=b/e,c=fC(2,12);meter('aM','F',F,c);$('aSay').textContent=`Between = ${fx(b,1)}, inside = ${fx(e,1)}, so F = ${fx(F)}. ${F>c?'The gaps are too big to be luck. At least one method is different.':'The gaps are small next to the scatter. No clear difference.'}`});
const cdv=()=>tC(3*(S.cn-1))*Math.sqrt(2*S.cE/S.cn);
const cdch=chart('cdC',220,(w,h)=>{const L=84,X=v=>L+v/8*(w-L-20),c=cdv();let o='';[['A and B',4],['B and C',3],['A and C',1]].forEach(([n,v],i)=>{const y=40+i*52;o+=txt(L-10,y+20,n,0,'end')+`<rect x="${L}" y="${y}" width="${X(v)-L}" height="30" rx="4" fill="${v>c?'var(--a)':'var(--mut)'}"/>`+txt(X(v)+8,y+20,`${v}${v>c?' different':''}`,0,'start')});return o+line(X(Math.min(c,8)),26,X(Math.min(c,8)),h-16,'var(--ink)',3)+txt(X(Math.min(c,8)),18,'CD = '+fx(c),w)});
bind(['cE','cn'],()=>{cdch();const c=cdv(),k=[4,3,1].filter(v=>v>c).length;$('cdS').textContent=`t for ${3*(S.cn-1)} error df = ${fx(tC(3*(S.cn-1)),3)}. ${k} of 3 pairs are really different. Less scatter or more people makes the CD smaller, so you can spot smaller gaps.`});
const chch=chart('chC',260,(w,h)=>{const m=S.xM,f=S.xW,e=(m+f)/2,O=[['Men','chai',m,e],['Men','coffee',50-m,50-e],['Women','chai',f,e],['Women','coffee',50-f,50-e]],s=(w-24)/4,Y=v=>h-50-v/50*(h-80);let o=line(12,Y(0),w-12,Y(0));O.forEach(([g,d,v,x],i)=>{const c=12+s*(i+.5),b=Math.min(s*.62,90);o+=`<rect x="${c-b/2}" y="${Y(v)}" width="${b}" height="${Y(0)-Y(v)}" fill="${d=='chai'?'var(--a)':'var(--b)'}"/><rect x="${c-b/2-6}" y="${Y(x)}" width="${b+12}" height="${Y(0)-Y(x)}" fill="none" stroke="var(--ink)" stroke-width="2.5" stroke-dasharray="6 4"/>`+txt(c,Math.min(Y(v),Y(x))-8,'saw '+v)+txt(c,h-30,g)+txt(c,h-12,d)});return o});
bind(['xM','xW'],()=>{chch();const m=S.xM,f=S.xW,e=(m+f)/2,q=(m-e)**2*2/e+(m-e)**2*2/(50-e);meter('xMt','χ²',q,3.841);$('xS').textContent=`Expected chai drinkers in each group: ${e}. χ² = ${fx(q)} with df = 1. ${q>3.841?'Past the line: gender and drink choice are linked.':'Not past the line: no clear link.'}`});

// ---- quiz ----
const Q=[['A few very rich families live in a village. Which average best shows the usual income?',['Mean','Median','Mode'],1,'The rich families pull the mean up. The median stays with the middle family.'],
['Batsman A: mean 50, SD 5. Batsman B: mean 40, SD 6. Who is more consistent?',['A','B','Cannot say'],0,'CV of A = 10%, CV of B = 15%. The lower CV is more consistent.'],
['Mean is greater than median, and median is greater than mode. The data is',['Negatively skewed','Symmetrical','Positively skewed'],2,'The mean is pulled towards the long right tail.'],
['The two regression slopes are 0.4 and 0.9. What is r?',['0.36','0.6','0.65'],1,'r = √(0.4 × 0.9) = √0.36 = 0.6.'],
['Choose 2 class monitors with equal power from 6 students. How many ways?',['15','30','12'],0,'Order does not matter: 6 × 5 ÷ 2 = 15.'],
['You split a city into income groups and pick some people at random from each group. This is',['Cluster sampling','Quota sampling','Stratified sampling'],2,'Some people from every group, by chance.'],
['H₀ is true but you reject it. This is a',['Type I error','Type II error','Correct decision'],0,'Punishing an innocent person. Its chance is α.'],
['Weights of 12 people before and after a diet. Which test?',['z-test','Paired t-test','Chi square'],1,'Same people measured twice, and a small sample.'],
['Is voting choice linked to region, using counts of people? Which test?',['ANOVA','t-test','Chi square'],2,'The data is counts in boxes.'],
['F in ANOVA is significant. What next?',['Stop','Find the critical difference','Find the correlation'],1,'ANOVA says someone differs. CD tells you who.'],
['A 3 × 4 chi square table. Degrees of freedom?',['12','6','7'],1,'(3 − 1) × (4 − 1) = 6.'],
['You compare averages of 4 brands with 5 readings each. Error df?',['16','19','3'],0,'Total readings 20, minus 4 groups = 16.']];
let done=0,ok=0;const qh=()=>$('qH').textContent=done?`${ok} right out of ${done} answered.${done==Q.length?' All done. Go back to the topics you missed.':''}`:`${Q.length} questions covering the main ideas. Tap an answer to see why.`;qh();
$('qB').innerHTML=Q.map((q,i)=>`<div><p>${q[0]}</p><div class="btns">${q[1].map((o,j)=>`<button data-i="${i}" data-j="${j}">${o}</button>`).join('')}</div><p class="why" id="w${i}" aria-live="polite"></p></div>`).join('');
$('qB').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||$('w'+b.dataset.i).textContent)return;const q=Q[b.dataset.i],y=b.dataset.j==q[2];done++;ok+=y;b.parentNode.children[q[2]].classList.add('ok');if(!y)b.classList.add('no');$('w'+b.dataset.i).textContent=(y?'Correct. ':'Not quite. ')+q[3];qh()});

const last={};const ro=new ResizeObserver(es=>es.forEach(e=>{const w=Math.round(e.contentRect.width),i=e.target.id;if(last[i]!=w){last[i]=w;draws[i]()}}));Object.keys(draws).forEach(i=>ro.observe($(i)));
}