{
/*CALC-START*/
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toLat=v=>String(v??'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/٫/g,'.').replace(/٬/g,',');
const num=v=>{const n=parseFloat(toLat(v).replace(/,/g,''));return isFinite(n)?n:0};
const P=v=>{const n=num(v);return n>0?Math.round(n*100):0}; // amounts in piasters (integer) — exact to 2 decimals
const RND=p=>Math.round(p/100)*100; // round every amount to the nearest whole pound (0.5 rounds up)
const fmt=p=>{p=Math.round(p);const neg=p<0;p=Math.abs(p);const s=p%100===0?(p/100).toLocaleString('en-US'):(p/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});return(neg?'-':'')+s};
const fmtR=p=>(p/100).toLocaleString('en-US',{maximumFractionDigits:3});
const fmtN=n=>Number(n||0).toLocaleString('en-US',{maximumFractionDigits:2});
const pd=s=>{if(!s)return null;const d=new Date(String(s).length<=10?s+'T00:00:00':s);return isNaN(d)?null:d};
const p2=n=>String(n).padStart(2,'0');
const fd=s=>{const d=pd(s);return d?`${p2(d.getDate())}/${p2(d.getMonth()+1)}/${d.getFullYear()}`:''};
const iso=d=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`;
const dayDiff=(a,b)=>{const x=pd(a),y=pd(b);return x&&y?Math.round((y-x)/864e5):0};
const pdU=v=>{const m=/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(String(v||''));return m?Date.UTC(+m[1],m[2]-1,+m[3],+(m[4]||0),+(m[5]||0)):null};
const minsBetween=(a,b)=>{const x=pdU(a),y=pdU(b);return x==null||y==null?null:Math.round((y-x)/6e4)};
const days24=m=>m==null||m<0?0:Math.max(1,Math.ceil(m/1440)); // every started 24h = one day
const fdt=v=>{const d=fd(v);if(!d)return'';const m=/T(\d{2}):(\d{2})/.exec(String(v));return m?`${d} ${m[1]}:${m[2]}`:d};
const dW=n=>n===1?'يوم':n===2?'يومان':n>=3&&n<=10?'أيام':'يومًا';
const dN=n=>n===1?'يوم واحد':n===2?'يومان':`${n} ${dW(n)}`;
const durT=(m,en)=>{const d=Math.floor(m/1440),h=Math.floor(m%1440/60),mi=m%60,o=[];if(d)o.push(en?`${d} d`:dN(d));if(h)o.push(en?`${h} h`:`${h} ساعة`);if(mi||!o.length)o.push(en?`${mi} min`:`${mi} دقيقة`);return o.join(en?' ':' و')};
const addWD=(s,n)=>{const d=pd(s);if(!d)return null;let k=0;while(k<n){d.setDate(d.getDate()+1);const w=d.getDay();if(w!==5&&w!==6)k++}return d};
const join=(...a)=>a.filter(x=>x!=null&&String(x).trim()!=='').join(' — ');
const K={tip:['إكرامية المندوب','Courier tip'],wash:['غسيل وتنظيف السيارة','Car wash & cleaning'],fine:['مخالفة مرورية','Traffic violation'],km:['فرق الكيلومترات','Excess mileage'],fuel:['فرق الوقود','Fuel difference'],delay:['التأخير في تسليم السيارة','Late return'],parking:['رسوم الانتظار','Waiting / parking fees'],damage:['تلفيات السيارة','Vehicle damage'],excess:['تحملات الحادث','Accident excess'],repair:['تكاليف الإصلاح','Repair costs'],accx:['مصروفات إضافية للحادث','Additional accident expenses'],down:['توقف السيارة أثناء الإصلاح','Vehicle downtime during repair'],other:['مصروفات أخرى','Other charges']};
const ORDER=['wash','fine','km','fuel','delay','tip','parking','damage','excess','repair','accx','down','other'];
const CR={over:['مبالغ زائدة سبق سدادها','Overpaid amount'],refund:['مبالغ مستحقة الرد','Refundable amount'],comp:['تعويض معتمد','Approved compensation'],prior:['تسوية مالية سابقة','Prior settlement adjustment'],other:['مبلغ مستحق للمستأجر','Amount due to renter']};
const NETL={refund:['صافي المبلغ المستحق الرد للمستأجر','Net amount refundable to the renter'],pay:['صافي المبلغ المستحق السداد من المستأجر','Net amount payable by the renter'],even:['تمت التسوية دون وجود مبالغ مالية مستحقة لأي طرف','Settled with no amounts due to either party']};
const ST={draft:['مسودة','Draft'],review:['بانتظار المراجعة','Awaiting review'],returned:['مرتجعة للتعديل','Returned for changes'],approved:['معتمدة','Approved'],sent:['تم إرسالها للمستأجر','Sent to renter'],await_refund:['في انتظار رد مبلغ التأمين','Awaiting deposit refund'],refunded:['مكتملة','Completed'],await_payment:['في انتظار سداد المستأجر','Awaiting renter payment'],paid:['مكتملة','Completed'],closed:['مغلقة','Closed']};
const LOCKED=['approved','sent','await_refund','refunded','await_payment','paid','closed'];
const DOWN_CAP=14;
let SET={logo:'',color:'#FFC800'},ATT={};
const hasAcc=a=>!!(a&&(a.date||String(a.desc||'').trim()||String(a.damage||'').trim()||a.report||P(a.excess)||P(a.repair)||num(a.dtDays)>0||(a.ex||[]).some(x=>P(x.amount))||String(a.notes||'').trim()||(a.files||[]).length));

const OPSR=[['tip','إكرامية المندوب'],['fuel','بنزين (توصيل محافظات)'],['toll','كارتات مطار / طريق'],['trans','مواصلات (عودة بعد التسليم / ذهاب للاستلام)']];
const blankOps=()=>({ev:{kmOut:[],kmIn:[],fuelOut:[],fuelIn:[],delay:[]},owner:'',ownerPhone:'',comm:'',date:'',revD:'',revP:'',rows:{tip:{d:'',p:''},fuel:{d:'',p:''},toll:{d:'',p:''},trans:{d:'',p:''},wash:{d:'',p:''}},extra:[],notes:''});
function tipOf(o){if(typeof S!=='undefined'&&S&&o===S.ops)return RND(P((S.tip||{}).amount));const s=o&&o.id&&Store.list.find(x=>x.id===o.id);return s?RND(P((s.tip||{}).amount)):RND(P(o&&o.stTip))}
function opsCalc(o){o=o||{};const g=x=>RND(P(x)),rows=o.rows||{},tS=tipOf(o);let eD=0,eP=0;const ord=oOrder(o);OPSR.forEach(([k])=>{const r=rows[k]||{};if(k==='tip'){if(tS){eP+=tS;return}eD+=g(r.d);eP+=g(r.p);return}eD+=cxCell(ord,k,'d')||g(r.d);eP+=cxCell(ord,k,'p')||g(r.p)});(o.extra||[]).forEach(x=>{eD+=g(x.d);eP+=g(x.p)});const cx=cxFor(ord);cxOther(ord).forEach(x=>{const a=cxAmt(x);if(x.task==='p')eP+=a;else eD+=a});const rD=g(o.revD),rP=g(o.revP);return{rD,rP,rev:rD+rP,eD,eP,exp:eD+eP,nD:rD-eD,nP:rP-eP,net:rD+rP-eD-eP,tS,cxN:cx.length,any:rD+rP+eD+eP>0}}
const fmtS=p=>(p<0?'(':'')+fmt(Math.abs(p))+(p<0?')':'');
function blank(){const t=new Date();return{id:'',status:'draft',created:0,updated:0,lang:'ar',incAcc:false,incDmg:false,reviewed:false,
 info:{order:'',title:'m',renter:'',phone:'',make:'',model:'',plate:'',start:'',end:'',ret:'',issue:iso(t),days:'',rate:'',deposit:''},
 credits:[],wash:[],fines:[],damage:[],repair:[],parking:[],other:[],disc:[],acc:[],
 km:{out:'',in:'',days:'',rate:'',perDay:'',pct:'',manual:''},
 fuel:{out:'',in:'',amount:'',desc:''},
 delay:{agreed:'',actual:'',unit:'d',units:'',rate:'',manual:''},
 down:{days:'',rate:'',desc:''},
 notes:'',inotes:'',transfer:{date:'',method:'',ref:'',receipt:''},log:[],waSum:true,tip:{amount:''},ops:blankOps()}}

function calc(s){
 const I=s.info,r={lines:[],credits:[],disc:[],err:[],warn:[],req:[],by:{},x:{acc:[]}};
 if(!String(I.order).trim())r.req.push('رقم الحجز');
 if(!String(I.renter).trim())r.req.push('اسم العميل');
 const bm=minsBetween(I.start,I.end),am=minsBetween(I.start,I.ret);
 if(bm!=null&&bm<0)r.err.push('موعد نهاية الحجز يسبق موعد بداية الإيجار.');
 if(am!=null&&am<0)r.err.push('موعد الإرجاع الفعلي يسبق موعد بداية الإيجار.');
 const autoD=days24(bm);r.x.bm=bm;r.x.am=am;r.x.actD=days24(am);
 const days=String(I.days).trim()!==''?num(I.days):autoD;r.x.autoD=autoD;r.x.days=days;
 if(String(I.days).trim()!==''&&autoD&&num(I.days)!==autoD)r.warn.push(`عدد أيام الإيجار المُدخل (${fmtN(num(I.days))}) يختلف عن مدة الحجز المحسوبة بنظام 24 ساعة (${autoD}).`);
 const rateP=P(I.rate),dep=RND(P(I.deposit));
 const add=(key,amt,dAr,dEn)=>{amt=RND(amt);if(amt>0){r.lines.push({key,ar:K[key][0],en:K[key][1],amt,dAr:dAr||'',dEn:dEn??dAr??''});r.by[key]=(r.by[key]||0)+amt}};
 s.credits.forEach(c=>{const a=RND(P(c.amount));if(a>0){const t=CR[c.type]||CR.other;r.credits.push({ar:t[0],en:t[1],d:String(c.desc||'').trim(),amt:a})}});
 s.wash.forEach(x=>add('wash',P(x.amount),String(x.desc||'').trim()));
 s.fines.forEach(x=>add('fine',P(x.amount),join(x.type,fd(x.date))));
 // mileage
 const k=s.km,hasO=String(k.out).trim()!==''&&String(k.in).trim()!=='';let kmA=0;r.x.km={};
 const kd=String(k.days).trim()!==''?num(k.days):days,kr=String(k.rate).trim()!==''?P(k.rate):rateP,per=String(k.perDay).trim()!==''?num(k.perDay):150,pct=String(k.pct).trim()!==''?num(k.pct):0.5;
 r.x.km={kd,kr,per,pct};
 if(hasO&&!(kd>0))r.err.push('اكتب عدد أيام الإيجار — المسموح 150 كم × عدد الأيام.');
 if(hasO&&kd>0){const o=num(k.out),i2=num(k.in);if(i2<o)r.err.push('قراءة العداد عند الاستلام أقل من قراءة العداد عند التسليم.');else{const allowed=kd*per,actual=i2-o,extra=Math.max(0,actual-allowed),perKm=kr*pct/100;Object.assign(r.x.km,{allowed,actual,extra,perKm,ok:true});kmA=Math.round(extra*perKm);if(extra>0&&!kr)r.err.push('اكتب سعر الإيجار اليومي — الكيلومتر الزائد بيتحسب 0.5% منه.')}}
 const kmMan=String(k.manual).trim()!=='';if(kmMan){kmA=P(k.manual);r.x.km.manual=true}r.x.km.amt=kmA;
 add('km',kmA,kmMan||!r.x.km.ok?'':`${fmtN(r.x.km.extra)} كم إضافية × ${fmtR(r.x.km.perKm)} ج.م للكيلومتر`,kmMan||!r.x.km.ok?'':`${fmtN(r.x.km.extra)} extra km × EGP ${fmtR(r.x.km.perKm)}/km`);
 // fuel
 const f=s.fuel,lv=f.out||f.in?{ar:join(f.out?`عند التسليم ${f.out}`:'',f.in?`عند الاستلام ${f.in}`:''),en:join(f.out?`at handover ${f.out}`:'',f.in?`at return ${f.in}`:'')}:{ar:'',en:''};
 add('fuel',P(f.amount),join(lv.ar?'مستوى الوقود: '+lv.ar:'',f.desc),join(lv.en?'Fuel level: '+lv.en:'',f.desc));
 // delay
 const dl=s.delay,lm=minsBetween(dl.agreed||I.end,dl.actual||I.ret);let dA=0;
 if(lm!=null&&lm<0)r.warn.push('موعد الإرجاع الفعلي يسبق موعد نهاية الحجز — لا يوجد تأخير.');
 const late=lm>0?lm:0;r.x.lm=lm;r.x.lateD=late?days24(late):0;r.x.lateH=late?Math.ceil(late/60):0;
 const autoU=dl.unit==='d'?r.x.lateD:0,units=String(dl.units).trim()!==''?num(dl.units):autoU;r.x.units=units;r.x.autoU=autoU;
 const dMan=String(dl.manual).trim()!=='';
 const HR=15000,HMAX=4,fullD=Math.floor(late/1440),remH=(m=>Math.floor(m/60)+(m%60>30?1:0))(late%1440),xD=remH>HMAX?1:0,hH=xD?0:remH,dD=fullD+xD;
 const dlAr=join(dD?`${dN(dD)} × ${fmt(rateP)} ج.م`:'',hH?`${hH} ساعة × ${fmt(HR)} ج.م`:''),dlEn=join(dD?`${dD} day${dD>1?'s':''} × EGP ${fmt(rateP)}`:'',hH?`${hH} h × EGP ${fmt(HR)}`:'');
 r.x.dlT=late?[dD?dN(dD):'',hH?`${hH} ساعة`:''].filter(Boolean).join(' + ')||'لا شيء (في حدود 30 دقيقة)':'';
 if(!dMan&&dD&&!rateP)r.warn.push('أدخل سعر الإيجار اليومي في الخطوة 1 لحساب التأخير (أكثر من 4 ساعات = يوم كامل).');
 dA=dMan?P(dl.manual):dD*rateP+hH*HR;r.x.delayAmt=dA;
 const durAr=late?`تأخير ${durT(late)} بعد نهاية الحجز`:'',durEn=late?`${durT(late,1)} after booking end`:'';
 add('delay',dA,dMan?durAr:join(durAr,dlAr),dMan?durEn:join(durEn,dlEn));
 add('tip',P((s.tip||{}).amount));
 s.parking.forEach(x=>add('parking',P(x.amount),String(x.desc||'').trim()));
 s.damage.forEach(x=>add('damage',P(x.amount),String(x.desc||'').trim()));
 // downtime (shared 14-day cap)
 let used=0;
 const dt=(dd,rr,label)=>{const want=num(dd);if(!(want>0))return{d:0,a:0};const d=Math.max(0,Math.min(want,DOWN_CAP-used));if(d<want)r.warn.push(`${label}: تم احتساب ${fmtN(d)} يوم من أصل ${fmtN(want)} (الحد الأقصى لأيام التوقف ${DOWN_CAP} يومًا وفق سياسة Innvii).`);used+=d;return{d,a:Math.round(d*P(rr))}};
 const sd=dt(s.down.days,s.down.rate,'التوقف أثناء الإصلاح');r.x.down=sd;
 // accidents
 s.acc.forEach((a,i)=>{const tagA=join(`حادث ${fd(a.date)||(i+1)}`,a.report?`محضر ${a.report}`:''),tagE=join(`Accident ${fd(a.date)||(i+1)}`,a.report?`Report ${a.report}`:'');
  add('excess',P(a.excess),tagA,tagE);add('repair',P(a.repair),tagA,tagE);
  (a.ex||[]).forEach(x=>add('accx',P(x.amount),join(tagA,String(x.desc||'').trim()),join(tagE,String(x.desc||'').trim())));
  const ad=dt(a.dtDays,a.dtRate,`توقف الحادث ${i+1}`);r.x.acc[i]=ad;const rt=P(a.dtRate);
  // remaining paid rental days cover the chargeable downtime: any surplus is credited to the renter, any shortfall is charged
  if(String(a.paid??'').trim()!==''&&ad.d>0){const pd=num(a.paid),df=pd-ad.d;ad.paid=pd;
   if(df>0){const v=Math.round(df*rt);ad.cr=v;if(v>0)r.credits.push({key:'dtcr',ar:'رصيد أيام الإيجار المدفوعة',en:'Prepaid rental days credit',d:`مقابل ${fmtN(df)} أيام إضافية عن مدة الـ ${fmtN(ad.d)} يومًا لتوقف السيارة أثناء الإصلاح، بواقع ${fmt(rt)} جنيه يوميًا`,dEn:`${fmtN(df)} extra days beyond the ${fmtN(ad.d)}-day repair downtime at EGP ${fmt(rt)} per day`,amt:v})}
   else if(df<0){ad.a=Math.round(-df*rt);add('down',ad.a,join(tagA,`${fmtN(-df)} يوم توقف زيادة عن أيام الإيجار المدفوعة المتبقية × ${fmt(rt)} ج.م`),join(tagE,`${fmtN(-df)} downtime days beyond the remaining paid days × EGP ${fmt(rt)}`))}
   else ad.a=0}
  else add('down',ad.a,join(tagA,`${fmtN(ad.d)} يوم × ${fmt(rt)} ج.م`),join(tagE,`${fmtN(ad.d)} days × EGP ${fmt(rt)}`))});
 s.repair.forEach(x=>add('repair',P(x.amount),String(x.desc||'').trim()));
 add('down',sd.a,join(`${fmtN(sd.d)} يوم × ${fmt(P(s.down.rate))} ج.م`,s.down.desc),join(`${fmtN(sd.d)} days × EGP ${fmt(P(s.down.rate))}`,s.down.desc));
 s.other.forEach(x=>add('other',P(x.amount),String(x.desc||'').trim()));
 s.disc.forEach(x=>{const a=RND(P(x.amount));if(a>0)r.disc.push({d:String(x.desc||'').trim(),amt:a})});
 r.lines.sort((a,b)=>ORDER.indexOf(a.key)-ORDER.indexOf(b.key));
 // duplicate checks
 const seen={};r.lines.forEach(l=>{if(['km','fuel','delay'].includes(l.key))return;const kk=l.key+'|'+l.amt+'|'+l.dAr.trim().toLowerCase();if(seen[kk])r.warn.push(`بند مكرر محتمل: «${l.ar}${l.dAr?' — '+l.dAr:''}» بقيمة ${fmt(l.amt)} ج.م.`);seen[kk]=1});
 const accRep=s.acc.map(a=>P(a.repair)).filter(Boolean),accEx=s.acc.map(a=>P(a.excess)).filter(Boolean);
 s.repair.forEach(x=>{if(accRep.includes(P(x.amount)))r.warn.push('قيمة في «تكاليف الإصلاح» تساوي قيمة إصلاح مسجلة في تقرير حادث — تأكد من عدم احتسابها مرتين.')});
 s.damage.forEach(x=>{const v=P(x.amount);if(accEx.includes(v)||accRep.includes(v))r.warn.push('قيمة في «تلفيات السيارة» تساوي قيمة مسجلة في تقرير حادث — تأكد من عدم احتسابها مرتين.')});
 if(sd.a>0&&s.acc.some(a=>num(a.dtDays)>0))r.warn.push('يوجد توقف مسجل في بند مستقل وفي تقرير الحادث معًا — تأكد أنهما ليسا نفس الأيام.');
 r.credTot=r.credits.reduce((t,c)=>t+c.amt,0);r.dep=dep;r.bal=dep+r.credTot;
 r.gross=r.lines.reduce((t,l)=>t+l.amt,0);r.discTot=r.disc.reduce((t,d)=>t+d.amt,0);
 if(r.discTot>r.gross)r.err.push(`الخصومات والإعفاءات (${fmt(r.discTot)}) تتجاوز إجمالي الاستقطاعات (${fmt(r.gross)}).`);
 r.netDed=r.gross-r.discTot;r.net=r.bal-r.netDed;r.state=r.net>0?'refund':r.net<0?'pay':'even';
 if(!dep)r.warn.push('لم يتم إدخال مبلغ التأمين.');
 const base=I.ret||I.end;if(base){const due=addWD(base,14);r.x.due=due;if(due&&I.issue&&pd(I.issue)<due)r.warn.push(`تاريخ إصدار التسوية يسبق انقضاء 14 يوم عمل من الاستلام (${fd(iso(due))}) — تأكد من ورود جميع المخالفات قبل الاعتماد.`)}
 return r}

const CATS=[['photo','صور','Photos'],['inv','الفواتير','Invoices'],['doc','أوراق التسوية','Settlement documents']];
function attCat(it,id){const c=((it&&it.fc)||{})[id];if(c)return c;const f=(typeof ATT!=='undefined'&&ATT[id])||{};return/^data:image\//.test(f.data||'')||/^image\//.test(f.type||'')?'photo':'doc'}
function attSections(it,T,photoAr,photoEn){let h='';for(const[c,ar,en] of CATS){const fl=(it.files||[]).filter(id=>attCat(it,id)===c).map(id=>(typeof ATT!=='undefined'&&ATT[id])).filter(Boolean);if(!fl.length)continue;
  const ph=fl.filter(x=>/^data:image\//.test(x.data||'')),dc=fl.filter(x=>!/^data:image\//.test(x.data||''));
  h+=`<div class="sh-att" data-b><div class="sh-att-h">${c==='photo'?T(photoAr,photoEn):T(ar,en)}</div>${dc.length?`<div class="sh-kv"><span class="k">${T('ملفات مرفقة','Attached files')}</span><span class="v">${dc.map(x=>esc(x.name)).join('، ')}</span></div>`:''}</div>${ph.length?`<div class="sh-ph" data-b${c==='photo'?'':' style="grid-template-columns:1fr"'}>${ph.map(x=>`<img src="${x.data}" alt=""${c==='photo'?'':' style="height:auto;max-height:900px;object-fit:contain;background:#fafafa"'}>`).join('')}</div>`:''}`}return h}
const hasDmg=x=>!!(x&&(P(x.amount)||String(x.desc||'').trim()||(x.files||[]).length));
function dmgBlocks(s,lang,T,r){return s.damage.map((x,i)=>{if(!hasDmg(x))return'';const it=[];const kv=(l,v)=>{if(v)it.push(`<div class="sh-kv" data-b><span class="k">${l}</span><span class="v">${v}</span></div>`)};
  kv(T('وصف التلفيات','Damage description'),esc(String(x.desc||'').trim()).replace(/\n/g,'<br>'));if(P(x.amount))kv(T('قيمة التلفيات','Damage amount'),`<span dir="ltr">EGP ${fmt(P(x.amount))}</span>`);
  return`<div class="sh-acc"><h3 data-b>${T('تلفيات','Damage')} ${i+1}</h3>${it.join('')}${attSections(x,T,'صور التلفيات','Damage photos')}</div>`}).join('')}
function accBlocks(s,lang,T,r){
 const en=lang==='en';
 return s.acc.map((a,i)=>{if(!hasAcc(a))return'';const it=[];const kv=(l,v)=>{if(v)it.push(`<div class="sh-kv" data-b><span class="k">${l}</span><span class="v">${v}</span></div>`)};
  const ml=v=>esc(String(v||'').trim()).replace(/\n/g,'<br>');
  kv(T('تاريخ الحادث','Accident date'),fd(a.date)?`<span dir="ltr">${fd(a.date)}</span>`:'');
  kv(T('رقم محضر الحادث','Police report No.'),esc(a.report));
  kv(T('وصف الحادث','Accident description'),ml(a.desc));
  kv(T('وصف التلفيات','Damage description'),ml(a.damage));
  if(P(a.excess))kv(T('قيمة تحملات الحادث','Accident excess'),`<span dir="ltr">EGP ${fmt(P(a.excess))}</span>`);
  if(P(a.repair))kv(T('قيمة الإصلاح المستحقة','Repair amount due'),`<span dir="ltr">EGP ${fmt(P(a.repair))}</span>`);
  const ad=r.x.acc[i]||{d:0,a:0};
  (a.ex||[]).filter(x=>P(x.amount)).forEach(x=>kv(esc(String(x.desc||'').trim())||T('مصروف إضافي للحادث','Additional accident expense'),`<span dir="ltr">EGP ${fmt(P(x.amount))}</span>`));
  if(ad.d>0)kv(T('أيام توقف السيارة','Downtime days'),fmtN(ad.d));
  if(ad.paid!=null)kv(T('أيام الإيجار المدفوعة المتبقية','Remaining paid rental days'),fmtN(ad.paid));
  if(ad.cr>0)kv(T('رصيد لصالح المستأجر','Credit to the renter'),`<span dir="ltr">EGP ${fmt(ad.cr)}</span>`);
  if(ad.a>0)kv(T('تكلفة توقف السيارة','Downtime cost'),`<span dir="ltr">EGP ${fmt(ad.a)}</span>`);
  kv(T('ملاحظات','Notes'),ml(a.notes));
  return `<div class="sh-acc"><h3 data-b>${T('حادث','Accident')} ${i+1}</h3>${it.join('')}${attSections(a,T,'صور الحادث','Accident photos')}</div>`}).join('')}

const OWN={wash:'full',fine:'full',fuel:'full',damage:'full',excess:'full',repair:'full',accx:'full',down:'full',km:'comm',delay:'comm',tip:'none',other:'none',parking:'none'};
const OWNL={full:'كامل القيمة',comm:'بعد خصم عمولة Innvii',none:'لا يخص المالك',cx:'يُخصم من مستحق المالك'};
function ownerInfo(s,o){o=o||s.ops||{};const I=s.info||{};const c=String(o.comm??'').trim()!==''?o.comm:(I.comm??'');return{name:String(o.owner||I.owner||'').trim(),phone:String(o.ownerPhone||'').trim(),comm:String(c??'').trim()}}
function ownerCalc(s,r,o){r=r||calc(s);const oi=ownerInfo(s,o),has=oi.comm!=='',pct=has?Math.min(100,Math.max(0,num(oi.comm))):null;const rows=[];let tot=0,comm=0,pend=0;
 for(const l of r.lines){const m=OWN[l.key]||'none';let v=0;if(m==='full')v=l.amt;else if(m==='comm'){if(has){v=RND(l.amt*(100-pct)/100);comm+=l.amt-v}else pend+=l.amt}rows.push({key:l.key,ar:l.ar,d:l.dAr,amt:l.amt,m,v});tot+=v}
 const kept=r.lines.reduce((t,l)=>t+l.amt,0)-tot;let cx=0;for(const e of cxFor((s.info||{}).order,'owner')){const a=cxAmt(e);if(!a)continue;cx+=a;rows.push({key:'cx',ar:'خصم: '+(CXC.owner[e.cat]||'مصروف')+' (دفعه المندوب)',d:e.desc||'',amt:a,m:'cx',v:-a});tot-=a}return{pct,has,rows,tot,comm,kept,pend,cx,name:oi.name,phone:oi.phone}}
function reportHTML(s,lang,opt={}){
 const r=calc(s),I=s.info,en=lang==='en',both=lang==='both';
 const T=(a,e)=>en?e:both?`${a}<span class="en">${e}</span>`:a;
 const amt=v=>`<span dir="ltr">${fmt(v)}</span>`;
 const row=(l,d,a,cls,k)=>`<div class="sh-row ${cls||''}" data-b${k?` data-k="${k}"`:''}><div class="l">${l}${d?`<div class="d">${d}</div>`:''}</div><div class="a">${a}</div></div>`;
 const sec=(t,rows,cur=true)=>`<div class="sh-sec"><div class="sh-h" data-b><span>${t}</span>${cur?'<span>EGP</span>':''}</div>${rows}</div>`;
 const logo=/^data:image\//.test(SET.logo||'')?`<img src="${SET.logo}" alt="Innvii">`:`<div class="sh-name">Innvii</div>`;
 const acc=opt.mode==='acc'||opt.mode==='dmg',dm=opt.mode==='dmg';
 const title=dm?T('تقرير التلفيات','Damage Report'):acc?T('تقرير الحادث','Accident Report'):s.acc.some(hasAcc)?(en?'Innvii | Accident Settlement':'Innvii | التسوية المالية – حادث السيارة'):(en?'Innvii | Final Settlement Statement':'Innvii | بيان التسوية المالية النهائية');
 const sub=acc?'':(en?'':s.acc.some(hasAcc)?'Accident Settlement Statement':'Final Settlement Statement');
 const draft=LOCKED.includes(s.status)||acc?'':`<span class="sh-draft">${en?'Draft — not approved':both?'مسودة — غير معتمدة · Draft':'مسودة — غير معتمدة'}</span>`;
 const period=I.start&&I.end?(en?`<span dir="ltr">${fdt(I.start)} – ${fdt(I.end)}</span>`:`من <span dir="ltr">${fdt(I.start)}</span> إلى <span dir="ltr">${fdt(I.end)}</span>`):'';
 const car=esc([I.make,I.model].map(x=>String(x||'').trim()).filter(Boolean).join(' '));
 const meta=[[T('تاريخ التسوية','Settlement date'),fd(I.issue)?`<span dir="ltr">${fd(I.issue)}</span>`:''],[T('رقم الحجز','Booking No.'),esc(String(I.order||'').trim())],[T('اسم المستأجر','Renter name'),esc(String(I.renter||'').trim())],[T('السيارة','Vehicle'),car],[T('رقم اللوحة','Plate No.'),esc(String(I.plate||'').trim())],[T('مدة الإيجار','Rental period'),acc?'':period],[T('موعد الإرجاع الفعلي','Actual return time'),!acc&&fd(I.ret)?`<span dir="ltr">${fdt(I.ret)}</span>`:'']].filter(m=>m[1]);
 let h=`<div class="sheet${en?' ltr':''}" dir="${en?'ltr':'rtl'}"><div class="sh-hd" data-b><div class="sh-logo">${logo}</div><div class="sh-tt"><h1>${title}</h1>${sub?`<div class="sub">${sub}</div>`:''}${draft}</div></div>`;
 h+=`<div class="sh-meta" data-b>${meta.map(m=>`<div><span class="k">${m[0]}</span><span class="v">${m[1]}</span></div>`).join('')}</div>`;
 const AL=!acc&&s.acc.some(hasAcc);
 if(acc){h+=dm?dmgBlocks(s,lang,T,r):accBlocks(s,lang,T,r)}else if(AL){const nm=esc(String(I.renter||'').trim()),on=esc(String(I.order||'').trim());
  h+=`<div class="sh-let" data-b><p class="to">${T('السيد/ ','Dear ')}${nm}</p><p>${T('تحية طيبة وبعد،','Greetings,')}</p><div class="subj">${T(`الموضوع: التسوية المالية للحجز رقم (${on}) – حادث السيارة`,`Subject: Financial settlement for booking No. (${on}) – vehicle accident`)}</div><p>${T('بالإشارة إلى الحادث الذي وقع خلال فترة استئجار السيارة، وبعد مراجعة المستندات والمطالبة المالية الصادرة من التوكيل، نود إحاطة سيادتكم بتفاصيل التسوية المالية، وذلك على النحو التالي:','With reference to the accident that occurred during the rental period, and after reviewing the documents and the claim issued by the dealer, please find the settlement details below:')}</p></div>`;
  const c1=[];if(r.dep>0)c1.push(row(T('مبلغ التأمين','Security deposit'),'',amt(r.dep),'','dep'));r.credits.forEach(c=>c1.push(row(T(c.ar,c.en),esc(en?(c.dEn||c.d):c.d),amt(c.amt),'','cr')));c1.push(row(T('الإجمالي','Total'),'',amt(r.bal),'tot'));
  h+=sec(T('أولًا: المبالغ المسددة والمحتسبة','First: amounts paid and credited'),c1.join(''));
  const onlyAcc=r.lines.every(l=>['excess','repair','accx','down'].includes(l.key));
  const c2=r.lines.map(l=>row(T(l.key==='excess'?'قيمة تحملات الحادث وفقًا لمطالبة التوكيل':l.ar,l.en),esc(en?l.dEn:l.dAr),amt(l.amt),'',l.key));r.disc.forEach(d=>c2.push(row(T('خصم / إعفاء معتمد','Approved discount / waiver'),esc(d.d),`<span dir="ltr">(${fmt(d.amt)})</span>`,'disc','disc')));c2.push(row(T('إجمالي المصروفات','Total expenses'),'',amt(r.netDed),'tot'));
  h+=sec(onlyAcc?T('ثانيًا: مصروفات الحادث','Second: accident expenses'):T('ثانيًا: مصروفات الحادث والاستقطاعات','Second: accident expenses and deductions'),c2.join(''));
  h+=sec(T('ثالثًا: صافي التسوية المالية','Third: net settlement'),row(T('إجمالي المصروفات','Total expenses'),'',amt(r.netDed))+row(T('يُخصم منها المبالغ المسددة والمحتسبة','Less: amounts paid and credited'),'',`<span dir="ltr">(${fmt(r.bal)})</span>`,'disc'))}
 if(!acc){if(!AL){
  if(r.dep>0||r.gross>0){const kf=[[T('مبلغ التأمين المدفوع','Deposit paid'),r.dep],[T('إجمالي الخصومات','Total deductions'),r.netDed],[r.net>=0?T('المبلغ المتبقي','Remaining amount'):T('المستحق على المستأجر','Due from renter'),Math.abs(r.net)]].filter(x=>x[1]>0);
   if(kf.length>1)h+=`<div class="sh-kf" data-b>${kf.map((x,i)=>`<div class="${i===kf.length-1?'on':''}"><span class="k">${x[0]}</span><span class="v" dir="ltr">EGP ${fmt(x[1])}</span></div>`).join('')}</div>`}
  if(r.lines.length){const rows=r.lines.map(l=>row(T(l.ar,l.en),esc(en?l.dEn:l.dAr),amt(l.amt),'',l.key));
   rows.push(row(T('إجمالي الاستقطاعات','Total deductions'),'',amt(r.gross),'tot'));
   if(r.disc.length){r.disc.forEach(d=>rows.push(row(T('خصم / إعفاء معتمد','Approved discount / waiver'),esc(d.d),`<span dir="ltr">(${fmt(d.amt)})</span>`,'disc','disc')));rows.push(row(T('صافي الاستقطاعات','Net deductions'),'',amt(r.netDed),'tot'))}
   h+=sec(T('الاستقطاعات','Deductions'),rows.join(''))}
  else if(r.disc.length){h+=sec(T('الخصومات والإعفاءات','Discounts & waivers'),r.disc.map(d=>row(T('خصم / إعفاء معتمد','Approved discount / waiver'),esc(d.d),`<span dir="ltr">(${fmt(d.amt)})</span>`,'disc','disc')).join(''))}
  else if(!r.credits.length)h+=`<div class="sh-none" data-b>${T('لا توجد أي استقطاعات مالية','No deductions apply')}</div>`;
  const sm=[];if(r.dep>0)sm.push(row(T('مبلغ التأمين المدفوع','Security deposit paid'),'',amt(r.dep),'','dep'));
  r.credits.forEach(c=>sm.push(row(T(c.ar,c.en),esc(c.d),amt(c.amt),'','cr')));
  if(r.credits.length&&r.dep>0)sm.push(row(T('إجمالي رصيد المستأجر','Total renter balance'),'',amt(r.bal),'','sumbal'));
  if(r.netDed>0)sm.push(row(T(r.disc.length?'يُخصم: صافي الاستقطاعات':'يُخصم: إجمالي الاستقطاعات',r.disc.length?'Less: net deductions':'Less: total deductions'),'',`<span dir="ltr">(${fmt(r.netDed)})</span>`,'disc','sumded'));
  if(r.net!==0)sm.push(row(r.net>=0?T('المبلغ المتبقي بعد الخصومات','Remaining amount after deductions'):T('الاستقطاعات التي تتجاوز رصيد المستأجر','Deductions exceeding renter balance'),'',amt(Math.abs(r.net)),'tot','sumnet'));
  if(sm.length>1)h+=sec(T('ملخص التسوية','Settlement summary'),sm.join(''))}
  const nl=NETL[r.state],tr=s.transfer||{},done=(tr.date||tr.receipt)&&LOCKED.includes(s.status)&&((r.state==='refund')||(r.state==='pay'&&['paid','closed'].includes(s.status)));
  const doneL=done?(r.state==='refund'?T(`تم تحويل المبلغ${tr.date?' بتاريخ '+fd(tr.date):''}`,`Transferred${tr.date?' on '+fd(tr.date):''}`):T(`تم استلام السداد بتاريخ ${fd(tr.date)}`,`Payment received on ${fd(tr.date)}`)):'';
  h+=`<div class="sh-net" data-b><div class="nl">${T(nl[0],nl[1])}${doneL?`<div class="dn">${doneL}</div>`:''}</div>${r.state==='even'?'':`<div class="v"><span dir="ltr">EGP ${fmt(Math.abs(r.net))}</span></div>`}</div>`;
  if(done){const rc=ATT[tr.receipt],kv=[];const add2=(l,v)=>{if(v)kv.push(`<div class="sh-kv" data-b><span class="k">${l}</span><span class="v">${v}</span></div>`)};
   add2(r.state==='refund'?T('المبلغ المحوّل للمستأجر','Amount transferred to renter'):T('المبلغ المسدد من المستأجر','Amount paid by renter'),`<span dir="ltr">EGP ${fmt(Math.abs(r.net))}</span>`);
   add2(T('تاريخ التحويل','Transfer date'),tr.date?`<span dir="ltr">${fd(tr.date)}</span>`:'');add2(T('طريقة التحويل','Transfer method'),(m=>en&&m==='تحويل بنكي'?'Bank transfer':en&&m==='فيزا'?'Visa':lang==='both'&&m==='تحويل بنكي'?'تحويل بنكي / Bank transfer':lang==='both'&&m==='فيزا'?'فيزا / Visa':esc(m))(String(tr.method||'').trim()));add2(T('الرقم المرجعي للعملية','Transaction reference'),tr.ref?`<span dir="ltr">${esc(String(tr.ref).trim())}</span>`:'');
   if(rc&&!/^data:image\//.test(rc.data||''))add2(T('إيصال التحويل','Transfer receipt'),esc(rc.name));
   const img=rc&&/^data:image\//.test(rc.data||'')?`<div class="sh-rc" data-b><span class="k">${T('إيصال التحويل البنكي','Bank transfer receipt')}</span><img src="${rc.data}" alt=""></div>`:'';
   h+=`<div class="sh-sec"><div class="sh-h" data-b><span>${T('بيانات التحويل','Transfer details')}</span></div>${kv.join('')}${img}</div>`}
  if(AL)h+=`<div class="sh-let" data-b><p>${T('نرجو من سيادتكم التكرم بمراجعة تفاصيل التسوية والمستندات المرفقة'+(r.state==='pay'?'، والتفضل بسداد المبلغ المتبقي لاستكمال إجراءات إغلاق التسوية المالية الخاصة بالحجز.':'.'),'Kindly review the settlement details and the attached documents'+(r.state==='pay'?', and settle the remaining amount to close the settlement for this booking.':'.'))}</p><p>${T('ونؤكد حرصنا الدائم في Innvii على التعامل بكل شفافية ووضوح، مع الحفاظ على حقوق جميع الأطراف وفقًا لشروط وأحكام التعاقد.','At Innvii we remain committed to transparency and to protecting the rights of all parties under the rental terms.')}</p><p class="cl">${T('وتفضلوا بقبول فائق الاحترام والتقدير.','Kind regards,')}</p><p class="sg">${T('فريق Innvii لخدمة العملاء','Innvii Customer Care Team')}</p></div>`;
  if(String(s.notes||'').trim())h+=sec(T('ملاحظات','Notes'),`<div class="sh-notes" data-b>${esc(String(s.notes).trim())}</div>`,false);
  {const fd2=s.fines.map((f,i)=>({f,i,fl:(f.files||[]).map(id=>ATT[id]).filter(Boolean)})).filter(x=>x.fl.length&&P(x.f.amount)>0);
   if(fd2.length)h+=`<div class="sh-sec"><div class="sh-h" data-b><span>${T('مستندات المخالفات المرورية','Traffic violation documents')}</span></div>${fd2.map(x=>{const ph=x.fl.filter(a=>/^data:image\//.test(a.data||'')),dc=x.fl.filter(a=>!/^data:image\//.test(a.data||''));
    return`<div class="sh-acc"><h3 data-b>${T('مخالفة مرورية','Traffic violation')}${[x.f.type,fd(x.f.date)].filter(Boolean).length?' — '+esc([x.f.type,fd(x.f.date)].filter(Boolean).join(' — ')):''} <span dir="ltr" style="font-weight:500">(EGP ${fmt(RND(P(x.f.amount)))})</span></h3>${ph.length?`<div class="sh-ph" data-b style="grid-template-columns:repeat(${Math.min(ph.length,2)},1fr)">${ph.map(a=>`<img src="${a.data}" alt="" style="height:auto;max-height:420px;object-fit:contain;background:#fafafa">`).join('')}</div>`:''}${dc.length?`<div class="sh-kv" data-b><span class="k">${T('مستند مرفق','Attached document')}</span><span class="v">${dc.map(a=>esc(a.name)).join('، ')}</span></div>`:''}</div>`}).join('')}</div>`}
  if(opt.withAcc&&s.acc.some(hasAcc))h+=`<div class="sh-sec"><div class="sh-h" data-b><span>${T('ملحق: تقرير الحادث','Annex: Accident report')}</span></div>${accBlocks(s,lang,T,r)}</div>`;
  if(opt.withDmg&&s.damage.some(hasDmg))h+=`<div class="sh-sec"><div class="sh-h" data-b><span>${T('ملحق: تقرير التلفيات','Annex: Damage report')}</span></div>${dmgBlocks(s,lang,T,r)}</div>`}
 h+=`<div class="sh-ft" data-b><span dir="ltr">innvii-rent.com</span><span>${String(I.order||'').trim()?T('رقم الحجز','Booking No.').replace(/<span class="en">/,' · <span class="en">')+' '+`<span dir="ltr">${esc(String(I.order).trim())}</span>`:''}</span></div></div>`;
 return h}

function waText(s,lang,withSum){
 const r=calc(s),I=s.info,tr=s.transfer||{};
 const refunded=r.state==='refund'&&!!(tr.receipt||tr.date);
 const paid=r.state==='pay'&&tr.date&&['paid','closed'].includes(s.status);
 const ar=()=>{const L=[`${I.title==='f'?'الأستاذة/':'الأستاذ/'} ${String(I.renter||'').trim()}`,'','تحية طيبة من فريق Innvii.','',`مرفق لحضرتك بيان التسوية المالية النهائية الخاصة بالحجز رقم ${String(I.order||'').trim()||'—'}، موضحًا به تفاصيل المبالغ والاستقطاعات وصافي التسوية.`];
  if(withSum){const x=[];if(r.dep)x.push(`مبلغ التأمين: ${fmt(r.dep)} EGP`);r.credits.forEach(c=>x.push(`${c.ar}${c.d?' ('+c.d+')':''}: ${fmt(c.amt)} EGP`));r.lines.forEach(l=>x.push(`${l.ar}${l.dAr&&!['km','delay','down'].includes(l.key)?' ('+l.dAr+')':''}: ${fmt(l.amt)} EGP`));
   if(r.lines.length)x.push(`إجمالي الاستقطاعات: ${fmt(r.gross)} EGP`);r.disc.forEach(d=>x.push(`خصم / إعفاء${d.d?' ('+d.d+')':''}: -${fmt(d.amt)} EGP`));if(r.disc.length)x.push(`صافي الاستقطاعات: ${fmt(r.netDed)} EGP`);if(r.dep&&r.netDed&&r.net>0)x.push(`المبلغ المتبقي بعد الخصومات: ${fmt(r.net)} EGP`);
   if(!r.lines.length&&!r.disc.length&&!r.credits.length)x.push('لا توجد أي استقطاعات مالية.');L.push('',...x)}
  L.push('');
  if(r.state==='refund'){L.push(`*المبلغ المتبقي المستحق الرد لحضرتك بعد الخصومات: ${fmt(r.net)} EGP*`);L.push(refunded?`تم تحويل المبلغ لحضرتك${tr.date?' بتاريخ '+fd(tr.date):''}${tr.method?' عبر '+tr.method:''}${tr.ref?' — الرقم المرجعي: '+tr.ref:''}، ومرفق إيصال التحويل ضمن بيان التسوية.`:'')}
  else if(r.state==='pay'){L.push(`*صافي المبلغ المستحق السداد من حضرتك: ${fmt(-r.net)} EGP*`);L.push(paid?`تم استلام السداد بتاريخ ${fd(tr.date)}${tr.ref?' — الرقم المرجعي: '+tr.ref:''}، شكرًا لحضرتك.`:'برجاء التواصل معنا لإتمام السداد.')}
  else L.push('*تمت التسوية دون وجود مبالغ مالية مستحقة لأي طرف.*');
  L.push('','يسعدنا تقييمك لتجربتك مع Innvii ⭐'+(SET.rateUrl?':\n'+SET.rateUrl:'، برجاء الرد على هذه الرسالة بتقييم من 1 إلى 5.'),'','شكرًا لاختيارك Innvii.','innvii-rent.com');return L.join('\n')};
 const enT=()=>{const L=[`Dear ${I.title==='f'?'Ms.':'Mr.'} ${String(I.renter||'').trim()},`,'','Greetings from the Innvii team.','',`Please find attached the Final Settlement Statement for booking No. ${String(I.order||'').trim()||'—'}, detailing the amounts, deductions and net settlement.`];
  if(withSum){const x=[];if(r.dep)x.push(`Security deposit: EGP ${fmt(r.dep)}`);r.credits.forEach(c=>x.push(`${c.en}${c.d?' ('+c.d+')':''}: EGP ${fmt(c.amt)}`));r.lines.forEach(l=>x.push(`${l.en}${l.dEn&&!['km','delay','down'].includes(l.key)?' ('+l.dEn+')':''}: EGP ${fmt(l.amt)}`));
   if(r.lines.length)x.push(`Total deductions: EGP ${fmt(r.gross)}`);r.disc.forEach(d=>x.push(`Discount / waiver${d.d?' ('+d.d+')':''}: -EGP ${fmt(d.amt)}`));if(r.disc.length)x.push(`Net deductions: EGP ${fmt(r.netDed)}`);if(r.dep&&r.netDed&&r.net>0)x.push(`Remaining after deductions: EGP ${fmt(r.net)}`);
   if(!r.lines.length&&!r.disc.length&&!r.credits.length)x.push('No deductions apply.');L.push('',...x)}
  L.push('');
  if(r.state==='refund'){L.push(`*Remaining amount refundable to you after deductions: EGP ${fmt(r.net)}*`);L.push(refunded?`The amount has been transferred to you${tr.date?' on '+fd(tr.date):''}${tr.method?' via '+tr.method:''}${tr.ref?' — reference: '+tr.ref:''}; the transfer receipt is included in the statement.`:'We will notify you as soon as the transfer is made.')}
  else if(r.state==='pay'){L.push(`*Net amount payable by you: EGP ${fmt(-r.net)}*`);L.push(paid?`Your payment was received on ${fd(tr.date)}${tr.ref?' — reference: '+tr.ref:''}. Thank you.`:'Kindly contact us to complete the payment.')}
  else L.push('*Settled with no amounts due to either party.*');
  L.push('','We would love to hear about your experience with Innvii ⭐'+(SET.rateUrl?':\n'+SET.rateUrl:' — please reply to this message with a rating from 1 to 5.'),'','Thank you for choosing Innvii.','innvii-rent.com');return L.join('\n')};
 return lang==='en'?enT():lang==='both'?ar()+'\n\n— — —\n\n'+enT():ar()}
/* Job order reader (pure): text pieces with positions from the PDF (pdf.js) or the photo (OCR) → booking fields.
   The job order has two columns per section: a label line, then its value line(s) under it. */
const JOBL={FULLNAME:1,MOBILENUMBER:1,VEHICLEMODEL:1,COLOR:1,LICENSEPLATENUMBER:1,'TRIPSTARTDATE&TIME':1,'TRIPENDDATE&TIME':1,PICKUPLOCATION:1,DROPOFFLOCATION:1};
const JOBH={JOBORDER:1,OWNERINFORMATION:1,RENTERINFORMATION:1,VEHICLEINFORMATION:1,TRIPDETAILS:1};
function jobDate(v){const m=/(\d{1,2})\s*\/\s*(\d{1,2})\s*\/\s*(\d{4})\D+(\d{1,2})\s*[:.]\s*(\d{2})\s*([AaPp])?/.exec(v||'');if(!m)return'';let h=+m[4];const ap=(m[6]||'').toUpperCase();if(ap==='P'&&h<12)h+=12;if(ap==='A'&&h===12)h=0;
 return`${m[3]}-${String(m[2]).padStart(2,'0')}-${String(m[1]).padStart(2,'0')}T${String(h).padStart(2,'0')}:${m[5]}`}
const jobPhone=v=>{const d=String(v||'').replace(/[^\d+]/g,'');return d&&!d.startsWith('+')&&d.length>11?'+'+d:d};
function parseJob(items,W){const it=(items||[]).map(o=>({s:String(o.s||'').normalize('NFKC').replace(/[‎‏‪-‮]/g,'').trim(),x:+o.x||0,y:+o.y||0,h:+o.h||10})).filter(o=>o.s);
 const hs=it.map(o=>o.h).sort((a,b)=>a-b),tol=Math.max(3,(hs[hs.length>>1]||10)*.6),mid=(W||600)/2,ar=t=>/[؀-ۿ]/.test(t);
 const lines=[];for(const o of it.slice().sort((a,b)=>a.y-b.y||a.x-b.x)){const c=o.x<mid?0:1;let L=lines.find(l=>l.c===c&&Math.abs(l.y-o.y)<=tol);if(!L)lines.push(L={c,y:o.y,p:[]});L.p.push(o)}
 for(const l of lines){const rtl=l.p.filter(o=>ar(o.s)).length>l.p.length/2;l.p.sort((a,b)=>rtl?b.x-a.x:a.x-b.x);l.s=l.p.map(o=>o.s).join(' ').replace(/\s+/g,' ').trim();l.k=l.s.toUpperCase().replace(/[^A-Z&]/g,'')}
 const isL=l=>JOBL[l.k],isH=l=>JOBH[l.k],out={},hy=k=>{const h=lines.find(l=>l.k===k);return h?h.y:null},rY=hy('RENTERINFORMATION');
 for(const L of lines.filter(isL)){const plate=L.k==='LICENSEPLATENUMBER',nxt=lines.filter(l=>l.y>L.y+tol&&(isH(l)||isL(l))).map(l=>l.y),end=nxt.length?Math.min(...nxt):Infinity;
  const v=lines.filter(l=>l.y>L.y+tol/2&&l.y<end&&!isL(l)&&!isH(l)&&(plate||l.c===L.c)).sort((a,b)=>a.y-b.y).map(l=>l.s).join(' ').trim();if(!v)continue;
  const own=rY!=null&&L.y<rY;
  if(L.k==='FULLNAME')out[own?'owner':'renter']=v;else if(L.k==='MOBILENUMBER')out[own?'ownerPhone':'renterPhone']=jobPhone(v);else if(L.k==='VEHICLEMODEL')out.car=v;else if(L.k==='COLOR')out.color=v;else if(plate)out.plate=v;
  else if(L.k==='TRIPSTARTDATE&TIME')out.start=jobDate(v);else if(L.k==='TRIPENDDATE&TIME')out.end=jobDate(v);else if(L.k==='PICKUPLOCATION')out.from=v;else if(L.k==='DROPOFFLOCATION')out.to=v}
 return out}
const jobOrderNo=name=>((String(name||'').match(/\d{3,7}/g))||[]).pop()||'';
// Courier tip shares: a request transferred to complete it is split in half (delivery, pickup); otherwise one share.
const tipShares=(amt,part)=>{amt=RND(amt);if(!part)return[amt];const h=RND(amt/2);return[h,amt-h]};
// Monthly courier target: a completed request counts in the month it starts (its date); a request transferred to complete counts half for each courier.
const tgtCount=(docs,month)=>(docs||[]).filter(d=>d&&d.status==='done'&&String(d.date||'').slice(0,7)===month).reduce((t,d)=>t+(d.share===0.5?0.5:1),0);
const tgtState=(n,target)=>{target=Math.max(0,Math.round(Number(target)||0));if(!target)return{target:0,left:0,hit:false,pct:0};const left=Math.max(0,target-n);return{target,left,hit:n>=target,pct:Math.min(100,Math.round(n/target*100))}};
// Accountant target: a settlement counts for the accountant who sent it, in the month the reviewer first approved it.
const ymOf=at=>{const d=new Date(at);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
const aTgtCount=(list,em,month)=>(list||[]).filter(s=>{const L=(s&&s.log)||[],ap=L.find(l=>l.a==='approved');if(!ap||ymOf(ap.at)!==month)return false;const snd=L.filter(l=>(l.a==='submitted'||l.a==='created')&&l.at<=ap.at).pop();return!!snd&&snd.by===em}).length;
// Payslip: base + tips + target reward − employee social insurance (pct of the insured wage) − monthly deductions. Zero lines are left out.
const payCalc=e=>{const g=x=>RND(P(x)),L=[],add=(k,ar,v,sign,d)=>{if(v)L.push({k,ar,v,sign,d:d||''})};
 add('base','المرتب الأساسي',g(e.base),1);add('tips','إكراميات التسليم والاستلام',RND(e.tips||0),1,e.tipsNote);add('bonus','مكافأة تحقيق التارجت الشهري',g(e.bonus),1);
 const pct=Number(e.insPct);const ins=RND(g(e.insWage)*(isFinite(pct)?pct:0)/100);add('ins','التأمينات الاجتماعية (حصة الموظف)',ins,-1,ins?(pct+'% من الأجر التأميني '+fmt(g(e.insWage))):'');
 (e.ded||[]).forEach(d=>add('ded','خصم'+(String(d.desc||'').trim()?': '+String(d.desc).trim():''),g(d.amount),-1));
 const plus=L.filter(l=>l.sign>0).reduce((t,l)=>t+l.v,0),minus=L.filter(l=>l.sign<0).reduce((t,l)=>t+l.v,0);return{lines:L,plus,minus,net:plus-minus,ins}};
// ---- Accounts (الحسابات): monthly income & expenses ledger. Month doc acc/m-YYYY-MM:
// {m, inc:[{id,order,date,desc,amount,k}], exp:[{id,cat,desc,amount,emp}], ob (opening balance, optional), opsAuto, st:'open'|'review'|'closed', note, log, imp}
// inc.k: rent (booking revenue, one line per booking) · cancel (cancellation fee) · ops (delivery/pickup net, imported) · other.
// Advances (cat adv) leave the cash but are not an expense: they are owed back by the employee.
const ACAT=[['rent','إيجار ومرافق'],['tech','سيرفرات واشتراكات تقنية'],['ads','إعلانات وتسويق'],['sal','مرتبات ومكافآت'],['ins','تأمينات وضرائب'],['dev','تطوير البرنامج والتصميم'],['fees','أتعاب مهنية'],['office','مكتب وصيانة وأدوات'],['cust','تسوية عهد'],['refund','فروق تسويات ومردودات'],['adv','سلف للموظفين'],['other','مصروفات أخرى']];
const AKIND=[['rent','إيراد حجز'],['cancel','رسوم إلغاء'],['ops','صافي التسليم والاستلام'],['other','إيراد آخر']];
const ACAT_KW=[['adv',/سلف/],['cust',/عهد/],['refund',/فرق|رد |مردود|مخالفة لم/],['ins',/تامين|تأمين|ضريب/],['fees',/محاسب|اتعاب|أتعاب|محامى|محامي|سجل تجار/],['sal',/مرتب|مكاف|حوافز|عيدي|اكرامي|إكرامي/],['ads',/اعلان|إعلان|يلوبيدج|فيسبوك|جوجل|يافط|تسويق|بوب اب|فيديو/],['tech',/سيرفر|server|cpan|ultra|ssl|gpt|كلوود|كلاوود|متريكس|cloud|claude|اشتراك|scan/i],['dev',/تطوير|باك اند|back ?end|ui|ux|تصميم|تعديلات/i],['rent',/ايجار|إيجار|كهرب|انترنت|إنترنت|موبيل|تليفون|دش|جراج|باكية|حارس|فاتور/],['office',/صيان|طابع|printer|مكتب|بوفي|مناديل|مروح|كاميرا|راك|تصليح|شراء|نظاف/i]];
// Expense items exactly as written in the company's Excel ledger (ايرادات ومصروفات شركه انفى 2026), in the same order.
const AITEMS=["ايجار الشركة", "تجديد السيرفر", "تجديد ال cpanal", "ultra msg", "شحن كهرباء", "شحن انترنت", "سداد فواتير موبيل", "اعلانات فيسبوك", "إعلانات جوجل", "فاتورة call center", "تامينات اجتماعية", "تسوية عهدة ريهام", "عقد صيانة متريكس كلاوود", "باكية جراج", "سلفة لابراهيم", "سلفة لمحمود", "مرتب مدير الشركة", "مرتب ريهام", "مرتب هاجر", "باقى مرتب محمود", "مرتب مصطفى", "باقى مرتب ابرهيم", "مرتب عاملة النظافة", "مرتب عبد الله", "صيانة printer", "اشتراك شات gpt", "مرتب تامر", "باقى مرتب مصطفى"];
const accGuess=d=>{d=String(d||'');for(const[k,re] of ACAT_KW)if(re.test(d))return k;return'other'};
const accO=v=>String(v??'').replace(/[\s#]/g,'').toUpperCase();
const accNorm=d=>String(d||'').replace(/\(.*?\)/g,'').replace(/[\d٠-٩.,]+/g,'').replace(/باقى|باقي|دفعه|دفعة|أخيرة|اخيرة|لمدة|سنة/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ').trim();
const accAmt=x=>RND(P(x&&x.amount));
const prevMonth=m=>{const y=+m.slice(0,4),n=+m.slice(5,7);return n===1?`${y-1}-12`:`${y}-${p2(n-1)}`};
const nextMonth=m=>{const y=+m.slice(0,4),n=+m.slice(5,7);return n===12?`${y+1}-01`:`${y}-${p2(n+1)}`};
// Totals of one month. opsNet = delivery/pickup net from the system (used when the month has opsAuto on).
function accSum(M,opsNet){M=M||{};const inc=M.inc||[],exp=M.exp||[],by={};let rent=0,cancel=0,other=0,opsI=0;
 for(const x of inc){const a=accAmt(x);if(x.k==='cancel')cancel+=a;else if(x.k==='ops')opsI+=a;else if(x.k==='other')other+=a;else rent+=a}
 const ops=M.opsAuto===false?opsI:opsI+RND(opsNet||0);let out=0,adv=0;
 for(const x of exp){const a=accAmt(x),c=x.cat||'other';by[c]=(by[c]||0)+a;if(c==='adv')adv+=a;else out+=a}
 const income=rent+cancel+other+ops;return{rent,cancel,other,ops,income,exp:out,adv,by,net:income-out,cash:income-out-adv,n:inc.filter(x=>(x.k||'rent')==='rent'&&accAmt(x)).length}}
// Opening and closing balance of every month: a month's opening is its own ob when set, otherwise the previous month's closing.
function accChain(all,opsNetOf){const ms=Object.keys(all||{}).filter(m=>/^\d{4}-\d{2}$/.test(m)).sort(),out={};let prev=null,pm=null;
 for(const m of ms){const M=all[m],s=accSum(M,opsNetOf?opsNetOf(m):0),has=M.ob!==undefined&&M.ob!==null&&String(M.ob).trim()!=='';
  const carry=prev,open=has?Math.round(num(M.ob)*100):(carry??0);
  out[m]={open,close:open+s.cash,s,carry,obSet:has};prev=out[m].close;pm=m}return out}
// Review checks. Each item: {lvl:'e' (must fix) | 'w' (check) | 'i' (note), t:text, ref:[row indexes]}
function accCheck(m,all,ctx){ctx=ctx||{};const M=(all||{})[m]||{},inc=M.inc||[],exp=M.exp||[],out=[],mn=ctx.monthName||(x=>x);
 const seen={};inc.forEach((x,i)=>{const o=accO(x.order);if(!o||x.k==='ops')return;(seen[o]=seen[o]||[]).push(i)});
 for(const[o,ix] of Object.entries(seen))if(ix.length>1)out.push({lvl:'e',t:`الحجز ${o} متسجل ${ix.length} مرات في الشهر ده`,ref:ix,code:'dup'});
 {const D=[];for(const[o,ix] of Object.entries(seen)){const other=Object.keys(all).filter(k=>k!==m&&((all[k]||{}).inc||[]).some(y=>y.k!=='ops'&&accO(y.order)===o)).sort();if(other.length)D.push({o,ix,other})}
  if(D.length)out.push({lvl:'e',t:D.length===1?`الحجز ${D[0].o} متسجل كمان في ${D[0].other.map(mn).join('، ')}`:`${D.length} حجوزات متسجلة كمان في شهور تانية: ${D.map(d=>`${d.o} (${d.other.map(mn).join('، ')})`).join('، ')}`,ref:D.flatMap(d=>d.ix),code:'dupm',orders:D.map(d=>d.o)})}
 {const ix=[];inc.forEach((x,i)=>{const d=String(x.date||'').slice(0,7);if(x.k!=='ops'&&x.k!=='other'&&/^\d{4}-\d{2}$/.test(d)&&d!==m)ix.push(i)});
  if(ix.length)out.push({lvl:'w',t:`${ix.length===1?'حجز تاريخه':ix.length+' حجوزات تاريخها'} في شهر تاني — الحجز بيتحسب في شهر بدايته: ${ix.map(i=>`${inc[i].order||'—'} (${mn(String(inc[i].date).slice(0,7))})`).join('، ')}`,ref:ix,code:'month'})}
 inc.forEach((x,i)=>{if(!accAmt(x))out.push({lvl:'w',t:`إيراد من غير مبلغ: ${x.order||x.desc||'سطر '+(i+1)}`,ref:[i],code:'zero'});else if((x.k||'rent')==='rent'&&!accO(x.order))out.push({lvl:'w',t:`إيراد حجز من غير رقم حجز: ${x.desc||'سطر '+(i+1)}`,ref:[i],code:'noorder'})});
 exp.forEach((x,i)=>{if(!accAmt(x)&&String(x.desc||'').trim())out.push({lvl:'w',t:`مصروف من غير مبلغ: ${x.desc}`,ref:[i],code:'ezero',side:'exp'})});
 // recurring items: present in both of the two previous months but missing now
 const p1=all[prevMonth(m)],p2m=all[prevMonth(prevMonth(m))];
 if(p1&&p2m&&(exp.length||inc.length)){const key=x=>accNorm(x.desc),has=new Set(exp.filter(accAmt).map(key)),a=new Set((p1.exp||[]).filter(accAmt).map(key)),miss=[...new Set((p2m.exp||[]).filter(accAmt).map(key))].filter(k=>k&&a.has(k)&&!has.has(k));
  if(miss.length)out.push({lvl:'i',t:`بنود متكررة كل شهر ومش موجودة الشهر ده: ${miss.join('، ')}`,code:'recur',miss})}
 // jump: income far above the average of the last 3 months
 const s=accSum(M,ctx.opsNet||0),prev=[1,2,3].map(k=>{let x=m;for(let j=0;j<k;j++)x=prevMonth(x);return all[x]}).filter(Boolean).map(X=>accSum(X,0).income).filter(v=>v>0);
 if(prev.length>=2){const avg=prev.reduce((t,v)=>t+v,0)/prev.length;if(avg>0&&s.income>avg*2.5)out.push({lvl:'w',t:`إيراد الشهر (${fmt(s.income)}) أكتر من ${Math.floor(s.income/avg)} أضعاف متوسط آخر ${prev.length} شهور (${fmt(RND(avg))}) — اتأكد إن المتسجل عمولة Innvii بس`,code:'jump'})}
 // opening balance different from the previous month's closing
 if(ctx.chain&&ctx.chain[m]&&ctx.chain[m].obSet&&ctx.chain[m].carry!==null&&ctx.chain[m].carry!==undefined&&Math.abs(ctx.chain[m].open-ctx.chain[m].carry)>=100)out.push({lvl:'w',t:`الرصيد المرحّل (${fmt(ctx.chain[m].open)}) مختلف عن رصيد آخر الشهر اللي قبله (${fmt(ctx.chain[m].carry)})`,code:'ob'});
 const L={e:0,w:1,i:2};return out.sort((a,b)=>L[a.lvl]-L[b.lvl])}
// ---- import of the old Excel ledgers (one sheet per month: debit | credit | description | request no. | date) ----
const AMON=[['يناير'],['فبراير'],['مارس'],['ابريل','أبريل','إبريل'],['مايو'],['يونيو','يونية'],['يوليو','يولية'],['اغسطس','أغسطس'],['سبتمبر'],['اكتوبر','أكتوبر'],['نوفمبر'],['ديسمبر']];
function accSheetMonth(name){const s=String(name||'').replace(/\s+/g,' '),y=/(20\d\d)/.exec(toLat(s));if(!y)return null;const i=AMON.findIndex(a=>a.some(w=>s.includes(w)));return i<0?null:`${y[1]}-${p2(i+1)}`}
const accDate=v=>{if(v instanceof Date&&!isNaN(v))return iso(v);const s=toLat(String(v??'')).trim();let r=/^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s);if(r)return`${r[1]}-${p2(+r[2])}-${p2(+r[3])}`;r=/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(s);if(r)return`${r[3]}-${p2(+r[2])}-${p2(+r[1])}`;return''};
const ABAL=/^(رصيد مرحل|الرصيد|رصيد مصرى|رصيد مصري|الاجمالى|الإجمالي|الاجمالي)/;
function accParseSheet(rows,name,idf){const m=accSheetMonth(name)||accSheetMonth((rows[0]||[])[0]);if(!m)return null;const inc=[],exp=[];let ob=null,first=true,n=0;const id=idf||(()=>'a'+(++n));
 for(const r of rows||[]){if(!r)continue;const a=r[0],c=r[1],t=String(r[2]??'').trim(),o=r[3],d=r[4];const isN=v=>typeof v==='number'&&isFinite(v);
  if(ABAL.test(t)){if(first&&isN(a))ob=a-(isN(c)?c:0);first=false;continue}
  if(!t){if(isN(a)||isN(c))first=false;continue}
  if(/^(مدين|دائن|البي|ايرادات|إيرادات|تابع)/.test(t)||/^(ايرادات|إيرادات|تابع)/.test(String(a??'').trim()))continue;
  first=false;
  if(isN(a)&&a>0){const ord=isN(o)?String(Math.round(o)):String(o??'').trim(),note=typeof c==='string'?c.trim():'';const cancel=/الغاء|إلغاء/.test(t+' '+note);
   const k=ord&&/^\d+$/.test(toLat(ord))?(cancel?'cancel':'rent'):(/تسليم|استلام/.test(t)?'ops':(cancel?'cancel':'other'));
   inc.push({id:id(),order:k==='ops'?'':ord,date:accDate(d),desc:t,amount:String(Math.round(a)),k,note})}
  else if(isN(c)&&c>0)exp.push({id:id(),cat:accGuess(t),desc:t,amount:String(Math.round(c))})}
 return{m,inc,exp,ob}}
/*CALC-END*/

/* ================= App ================= */
const $=q=>document.querySelector(q);
const use=n=>{try{return window.claude&&window.claude.use?window.claude.use(n).catch(()=>null):Promise.resolve(null)}catch(e){return Promise.resolve(null)}};
const clone=o=>JSON.parse(JSON.stringify(o));
const lsGet=k=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):null}catch(e){return null}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const lsDel=k=>{try{localStorage.removeItem(k)}catch(e){}};
const STEPS=['بيانات المستأجر والحجز','البنود والمبالغ','المراجعة والاعتماد','التصدير والإرسال'];
const TPL={credits:{type:'over',desc:'',amount:''},wash:{desc:'',amount:''},fines:{date:'',type:'',amount:'',notes:'',files:[]},damage:{desc:'',amount:''},repair:{desc:'',amount:''},parking:{desc:'',amount:''},other:{desc:'',amount:''},disc:{desc:'',amount:''},acc:{date:'',desc:'',damage:'',report:'',excess:'',repair:'',dtDays:'',dtRate:'',paid:'',ex:[],notes:'',files:[]}};
const FUEL=[['','—'],['0/8','0/8 (فارغ)'],['1/8','1/8'],['2/8','2/8 (ربع)'],['3/8','3/8'],['4/8','4/8 (نصف)'],['5/8','5/8'],['6/8','6/8 (ثلاثة أرباع)'],['7/8','7/8'],['8/8','8/8 (ممتلئ)']];
let S=blank(),view='editor',step=1,dirty=false,PEND=new Set(),DELQ=new Set(),waEdited=false,DL=null;

/* ---------- Firebase (shared database for the standalone file) ---------- */
const ROLE={admin:'المسؤول',cfo:'المدير المالي',reviewer:'مراجع',accountant:'محاسب',courier:'مندوب'};
const FB={auth:null,user:null,roles:null,db:null};
const FB_EMBED={apiKey:'AIzaSyD-_2d6DjFOXYV2z0d7otKNeQT4k6RaG60',authDomain:'innvii-settlements.firebaseapp.com',projectId:'innvii-settlements',storageBucket:'innvii-settlements.firebasestorage.app',messagingSenderId:'773430303571',appId:'1:773430303571:web:8005c23c23c2ad08949fa6'};
const fbCfg=()=>lsGet('innvii_fb')||FB_EMBED;
function parseCfg(t){const o={};for(const k of ['apiKey','authDomain','projectId','storageBucket','messagingSenderId','appId']){const m=new RegExp(k+'\\s*["\']?\\s*:\\s*["\']([^"\']+)["\']').exec(t||'');if(m)o[k]=m[1].trim()}return o.apiKey&&o.projectId&&o.appId?o:null}
const loadJS=src=>new Promise((res,rej)=>{const x=document.createElement('script');x.src=src;x.onload=res;x.onerror=rej;document.head.appendChild(x)});
async function loadFB(){if(window.firebase&&firebase.firestore&&firebase.auth)return;const v='10.14.1';for(const b of [`https://cdn.jsdelivr.net/npm/firebase@${v}/`,`https://www.gstatic.com/firebasejs/${v}/`]){try{if(!window.firebase)await loadJS(b+'firebase-app-compat.js');if(!firebase.auth)await loadJS(b+'firebase-auth-compat.js');if(!firebase.firestore)await loadJS(b+'firebase-firestore-compat.js');if(firebase.auth&&firebase.firestore)return}catch(e){}}throw new Error('fbload')}
const authErr=x=>{const c=(x&&x.code)||'';return /invalid-credential|wrong-password|user-not-found|invalid-email|invalid-login/.test(c)?'البريد الإلكتروني أو كلمة المرور غير صحيحة.':/too-many-requests/.test(c)?'محاولات كثيرة — انتظر قليلًا ثم أعد المحاولة.':/network/.test(c)?'لا يوجد اتصال بالإنترنت.':/operation-not-allowed/.test(c)?'تسجيل الدخول بالبريد غير مفعّل في Firebase (Authentication ← Sign-in method ← Email/Password).':/email-already-in-use/.test(c)?'هذا البريد له حساب بالفعل.':/weak-password/.test(c)?'كلمة المرور ضعيفة — 6 أحرف على الأقل.':'خطأ: '+c}
const LGIMG='assets/login.jpg';
function fbScreen(html){document.querySelector('.nav').style.display='none';document.querySelector('header.top').style.display='none';document.body.style.background='#151b27';
 if(!document.getElementById('lgcss')){const st=document.createElement('style');st.id='lgcss';st.textContent=`.lgw{position:fixed;inset:0;overflow:auto;background:#151b27;z-index:5}.lgph{position:absolute;top:0;right:0;width:46%;height:100%;background:url(${LGIMG}) center/cover no-repeat;-webkit-mask-image:linear-gradient(to left,#000 55%,transparent);mask-image:linear-gradient(to left,#000 55%,transparent)}.lgc1,.lgc2{position:absolute;pointer-events:none}.lgc1{top:0;left:0;width:26vw;max-width:400px;height:22vh}.lgc2{bottom:0;right:0;width:46vw;max-width:760px;height:20vh}.lgin{position:relative;width:min(600px,92vw);margin:7vh auto 5vh 7vw;text-align:center}.lglogo{direction:ltr;line-height:0}.lglogo img{height:clamp(64px,9vw,104px);width:auto}.lglogo b{color:var(--y);font-weight:800}.lgsub{display:flex;align-items:center;justify-content:center;gap:24px;color:#fff;font-size:clamp(20px,2.4vw,30px);font-weight:600;margin:10px 0 34px}.lgsub i{display:block;width:80px;height:3px;background:var(--y);border-radius:2px}.lgcard{background:#fff;border-radius:30px;border-top:12px solid var(--y);padding:34px 40px 36px;box-shadow:0 24px 60px rgba(0,0,0,.45);text-align:right}.lgcard h2{display:flex;align-items:center;justify-content:center;gap:10px;font-size:30px;margin:0 0 8px}.lgcard .lgt{text-align:center;color:#666;font-size:15px;line-height:1.6;margin:0 0 24px;white-space:nowrap}.lgt b{color:#111;font-weight:700}.lgf{position:relative;margin-bottom:18px}.lgf input{width:100%;box-sizing:border-box;height:62px;border:1.5px solid #d6d6d6;border-radius:18px;padding:0 58px 0 54px;font-size:17px;background:#fff;box-shadow:0 3px 8px rgba(0,0,0,.06);direction:rtl;text-align:right}.lgf input:focus{outline:none;border-color:var(--y);box-shadow:0 0 0 3px rgba(255,200,0,.25)}.lgf .ic{position:absolute;right:18px;top:50%;transform:translateY(-50%);display:flex}.lgf .eye{position:absolute;left:14px;top:50%;transform:translateY(-50%);background:none;border:0;padding:6px;cursor:pointer;display:flex}.lgbar{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-top:22px;flex-wrap:wrap}.lgbtn{flex:0 1 320px;height:62px;border:0;border-radius:20px;background:linear-gradient(180deg,#ffd21f,#f5bf00);font-size:22px;font-weight:700;color:#111;display:flex;align-items:center;justify-content:center;gap:12px;cursor:pointer;box-shadow:0 8px 18px rgba(245,191,0,.35)}.lgbtn:hover{filter:brightness(1.04)}.lglink{background:none;border:0;font-size:17px;color:#111;text-decoration:underline;text-underline-offset:6px;cursor:pointer;padding:6px}.lgbox h2{margin-top:0}@media(max-width:860px){.lgsub{gap:12px;white-space:nowrap}.lgsub i{width:36px}.lgph{width:100%;opacity:.28;-webkit-mask-image:none;mask-image:none}.lgin{margin:5vh auto}.lgcard{padding:26px 22px 28px}.lgc2{width:80vw}}`;document.head.appendChild(st)}
 const c1='<svg class="lgc1" viewBox="0 0 520 300" preserveAspectRatio="none"><path d="M0 0H520C380 30 160 90 0 230Z" style="fill:var(--y)"/><path d="M0 230C160 90 380 30 520 0" fill="none" stroke="#151b27" stroke-width="14" opacity=".55"/></svg>',c2='<svg class="lgc2" viewBox="0 0 820 260" preserveAspectRatio="none"><path d="M820 260H0C300 250 600 170 820 40Z" style="fill:var(--y)"/><path d="M0 260C300 250 600 170 820 40" fill="none" stroke="#151b27" stroke-width="16" opacity=".5"/></svg>';
 $('#view').innerHTML=`<div class="lgw"><div class="lgph"></div>${c1}${c2}<div class="lgin"><div class="lglogo"><img src="assets/logo.png" alt="Innvii"></div><div class="lgsub"><i></i><span>نظام التسويات المالية</span><i></i></div><div class="lgcard${html.indexOf('id="lf"')<0?' lgbox':''}">${html}</div></div></div>`}
function loginScreen(){return new Promise(res=>{fbScreen(`<h2>تسجيل الدخول <svg viewBox="0 0 24 24" width="34" height="34"><circle cx="12" cy="8" r="4.2" fill="none" stroke="#111" stroke-width="1.8"/><path d="M3.5 21c.8-4.3 4.3-7 8.5-7s7.7 2.7 8.5 7z" fill="#FFC800"/></svg></h2><p class="lgt">ادخل بحساب فريق <b dir="ltr">Innvii</b></p><form id="lf"><div class="lgf"><span class="ic"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#333" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg></span><input id="le" type="email" autocomplete="username" placeholder="البريد الإلكتروني" aria-label="البريد الإلكتروني" required></div><div class="lgf"><span class="ic"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#333" stroke-width="1.8"><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15" r="1.3" fill="#333"/></svg></span><input id="lp" type="password" autocomplete="current-password" placeholder="كلمة المرور" aria-label="كلمة المرور" required><button type="button" class="eye" id="leye" aria-label="إظهار كلمة المرور"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#333" stroke-width="1.8"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M3 3l18 18"/></svg></button></div><div id="lerr"></div><div class="lgbar"><button class="lgbtn" type="submit"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#111" stroke-width="2"><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="M3 12h11M10 8l4 4-4 4"/></svg> دخول</button><button class="lglink" type="button" id="lfg">نسيت كلمة المرور؟</button></div></form>`);
 $('#leye').onclick=()=>{const i=$('#lp');i.type=i.type==='password'?'text':'password'};
 $('#lf').onsubmit=async e=>{e.preventDefault();$('#lerr').innerHTML='';try{const c=await FB.auth.signInWithEmailAndPassword($('#le').value.trim(),$('#lp').value);res(c.user)}catch(x){$('#lerr').innerHTML=`<div class="msg e">${esc(authErr(x))}</div>`}};
 $('#lfg').onclick=async()=>{const em=$('#le').value.trim();if(!em){$('#lerr').innerHTML='<div class="msg w">اكتب بريدك الإلكتروني أولًا.</div>';return}try{await FB.auth.sendPasswordResetEmail(em);$('#lerr').innerHTML='<div class="msg o">تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك.</div>'}catch(x){$('#lerr').innerHTML=`<div class="msg e">${esc(authErr(x))}</div>`}};
 })}
async function fbInit(st){
 try{await loadFB()}catch(e){fbScreen(`<h2>تعذر الاتصال بقاعدة البيانات</h2><p>تأكد من اتصال الجهاز بالإنترنت ثم أعد المحاولة.</p><div class="bar"><button class="btn p" onclick="location.reload()">إعادة المحاولة</button></div>`);await new Promise(()=>{})}
 if(!firebase.apps.length)firebase.initializeApp(fbCfg());FB.auth=firebase.auth();FB.db=firebase.firestore();
 let u=await new Promise(res=>{const un=FB.auth.onAuthStateChanged(x=>{un();res(x)})});if(!u)u=await loginScreen();
 FB.user=u;const email=String(u.email||'').toLowerCase();
 let roles=null,denied=false;try{const d=await FB.db.doc('config/roles').get();roles=d.exists?d.data():null}catch(e){denied=!!(e&&e.code==='permission-denied')}
 if(!roles&&!denied){fbScreen(`<h2>أول تشغيل</h2><p>لا توجد إعدادات صلاحيات بعد. إذا كان <b dir="ltr">${esc(email)}</b> هو حساب المسؤول المكتوب في قواعد الحماية، اضغط «تفعيل».</p><div id="ferr"></div><div class="bar"><button class="btn p" id="fact">تفعيل كمسؤول</button><button class="btn g" data-act="logout">خروج</button></div>`);
  await new Promise(res=>{$('#fact').onclick=async()=>{try{roles={admin:email,emails:{}};await FB.db.doc('config/roles').set(roles);res()}catch(e){$('#ferr').innerHTML='<div class="msg e">هذا الحساب ليس حساب المسؤول المكتوب في قواعد الحماية (Rules).</div>'}}})}
 FB.roles=roles||{emails:{}};const role=(roles&&roles.admin===email)?'admin':((roles&&roles.emails)||{})[email];
 if(!ROLE[role]){fbScreen(`<h2>الحساب غير مفعّل</h2><p>الحساب <b dir="ltr">${esc(email)}</b> لم تُحدَّد له صلاحية بعد. اطلب من المسؤول إضافته من «الإعدادات ← المستخدمون والصلاحيات».</p><div class="bar"><button class="btn g" data-act="logout">خروج</button></div>`);await new Promise(()=>{})}
 document.querySelector('.nav').style.display='';$('#nOut').style.display='';document.body.style.background='';document.querySelector('header.top').style.display='';
 st.role=role;st.uid=email;st.mode='firebase';st.canApprove=role==='admin'||role==='cfo'||role==='reviewer';st.db=FB.db}
// Instant alerts while the app is open: settlement sent for review (reviewers), returned or approved (the accountant who sent it).
// The hourly server job sends the same alert as a push with the same tag, so the phone replaces it instead of showing it twice.
let STL_SEEN=null;
const stlEv=s=>{const L=(s.log||[]).filter(l=>['submitted','returned','approved'].includes(l.a));return L.length?L[L.length-1]:null};
const stlSender=s=>{const L=(s.log||[]).filter(l=>l.a==='submitted'||l.a==='created');return L.length?L[L.length-1].by:''};
function stlAlerts(list){const me=Store.uid;if(!me||Store.role==='courier')return;const mute=notifOff();const first=!STL_SEEN;STL_SEEN=STL_SEEN||{};
 for(const s of list){const e=stlEv(s);if(!e)continue;const k=s.id+'|'+e.a+'|'+e.at;if(STL_SEEN[s.id]===k)continue;STL_SEEN[s.id]=k;if(first||e.by===me||Date.now()-e.at>36e5)continue;
  const I=s.info||{},o=I.order||'',who=((FB.roles||{}).names||{})[e.by]||String(e.by||'').split('@')[0];let msg=null;
  if(e.a==='submitted'&&s.status==='review'&&Store.canApprove)msg={title:'📝 تسوية جديدة للمراجعة',body:`حجز ${o}${I.renter?' — '+I.renter:''}\nمن ${who}`};
  else if(e.a==='returned'&&s.status==='returned'&&stlSender(s)===me)msg={title:'↩️ تسوية رجعتلك للتعديل',body:`حجز ${o}: ${e.note||s.reviewNote||'افتحها وشوف المطلوب'}`};
  else if(e.a==='approved'&&stlSender(s)===me)msg={title:'✅ التسوية اتعتمدت',body:`حجز ${o}${I.renter?' — '+I.renter:''}`};
  if(!msg||mute)continue;toast(msg.title+' — حجز '+o);
  try{if('Notification' in window&&Notification.permission==='granted'&&navigator.serviceWorker)navigator.serviceWorker.ready.then(r=>r.showNotification(msg.title,{body:msg.body,icon:'assets/icon-192.png',badge:'assets/icon-192.png',dir:'rtl',lang:'ar',tag:`stl-${s.id}-${e.a}-${e.at}`,data:{url:'./'}})).catch(()=>{})}catch(x){}}}
// Register tabs: each settlement moves to the next tab on its own as its status changes (submit → review, approve → approved, transfer recorded → complete).
const RGT=[['review','مراجعة',['review']],['approved','معتمدة',['approved','sent','await_refund','await_payment']],['done','مكتملة',['refunded','paid','closed']],['cour','مناديب',null],['draft','مسودة',['draft','returned']]];
const RG={t:null};
const rgCount=k=>k==='cour'?(Store.role!=='courier'&&Store.cexp&&Store.cexp.length?cxPending().length:0):Store.list.filter(x=>RGT.find(t=>t[0]===k)[2].includes(x.status||'draft')).length;
function rgSub(){const sn=$('#subNav');if(!sn||view!=='register')return;if(!RG.t){const pref=Store.canApprove?['review','cour','draft','approved','done']:['draft','cour','review','approved','done'];RG.t=pref.find(k=>rgCount(k))||'approved'}
 const act=Store.canApprove?['review','cour']:['draft','cour'];sn.innerHTML=RGT.map(([k,l])=>{const n=rgCount(k);return`<button class="${RG.t===k?'on':''}" data-act="rgt" data-k="${k}">${l}${n?` <span class="nb${act.includes(k)?'':' g'}">${n}</span>`:''}</button>`}).join('');sn.style.display=''}
function regBadge(){const b=$('#nReg');if(!b)return;const n=Store.list.filter(x=>Store.canApprove?x.status==='review':x.status==='returned').length+(Store.role!=='courier'&&Store.cexp&&Store.cexp.length?cxPending().length:0);b.innerHTML='سجل التسويات'+(n?` <span class="nb">${n}</span>`:'');if(view==='register')rgSub()}
const RULES=adm=>`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function signedIn() { return request.auth != null && request.auth.token.email != null; }
    function em() { return request.auth.token.email.lower(); }
    function isAdmin() { return signedIn() && em() == '${adm}'; }
    function rolesDoc() { return get(/databases/$(database)/documents/config/roles).data; }
    function role() { return isAdmin() ? 'admin' : ((exists(/databases/$(database)/documents/config/roles) && em() in rolesDoc().emails) ? rolesDoc().emails[em()] : 'none'); }
    function staff() { return signedIn() && role() in ['admin', 'cfo', 'reviewer', 'accountant']; }
    function anyMember() { return signedIn() && role() in ['admin', 'cfo', 'reviewer', 'accountant', 'courier']; }
    function reviewer() { return signedIn() && role() in ['admin', 'cfo', 'reviewer']; }
    function finance() { return signedIn() && role() in ['admin', 'cfo']; }
    function courier() { return signedIn() && role() == 'courier'; }
    function locked(st) { return st in ['approved', 'sent', 'await_refund', 'refunded', 'await_payment', 'paid', 'closed']; }
    match /config/roles { allow read: if anyMember() || isAdmin(); allow write: if finance(); }
    match /config/settings { allow read: if anyMember(); allow write: if finance(); }
    match /jobs/{id} { allow read, write: if anyMember(); }
    match /attachments/{id} { allow read, write: if staff(); }
    match /ops/{id} { allow read, write: if staff(); }
    match /config/push { allow read: if anyMember(); allow write: if false; }
    match /config/targets { allow read: if anyMember(); allow write: if reviewer(); }
    match /pay/{id} { allow read, write: if reviewer(); }
    match /acc/{id} { allow read, write: if finance(); }
    match /tasks/{id} {
      allow read: if staff() || (courier() && resource.data.courier == em());
      allow create, delete: if staff();
      allow update: if staff() || (courier() && resource.data.courier == em() && (request.resource.data.diff(resource.data).affectedKeys().hasOnly(['status', 'doneAt']) || (request.resource.data.courier is string && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['courier', 'xf', 'xfBack', 'prevCourier', 'sent', 'updated', 'status', 'doneAt']))));
    }
    match /dir/{id} {
      allow read, create, update: if anyMember();
      allow delete: if staff();
    }
    match /push/{id} {
      allow create, update: if anyMember() && request.resource.data.by == em();
      allow delete: if anyMember() && resource.data.by == em();
    }
    match /cexp/{id} {
      allow read: if staff() || (courier() && resource.data.by == em());
      allow create: if (staff() || (courier() && request.resource.data.by == em() && request.resource.data.get('status', 'open') in ['open', 'done'])) && request.resource.data.at is number && request.resource.data.at <= request.time.toMillis() + 300000;
      allow update: if staff() || (courier() && resource.data.by == em() && request.resource.data.by == em() && resource.data.get('status', 'open') in ['open', 'returned'] && request.resource.data.get('status', 'open') in ['open', 'done'] && request.resource.data.at == resource.data.at);
      allow delete: if staff() || (courier() && resource.data.by == em() && resource.data.get('status', 'open') == 'open');
    }
    match /cimg/{id} {
      allow read: if staff() || (courier() && resource.data.by == em());
      allow create: if staff() || (courier() && request.resource.data.by == em());
      allow delete: if staff() || (courier() && resource.data.by == em() && request.time.toMillis() < resource.data.at + 86400000);
    }
    match /custody/{id} {
      allow read: if staff() || (courier() && resource.data.courier == em());
      allow write: if staff();
    }
    match /settlements/{id} {
      allow read: if staff();
      allow create: if staff() && (reviewer() || !locked(request.resource.data.status));
      allow delete: if reviewer() || (staff() && resource.data.get('status', 'draft') == 'draft');
      allow update: if staff() && (reviewer()
        || (!locked(resource.data.status) && !locked(request.resource.data.status))
        || (locked(resource.data.status) && locked(request.resource.data.status)
            && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['status', 'transfer', 'log', 'updated', 'waSum', 'lang', 'incAcc'])));
    }
  }
}`;
function fbCard(part){if(window.claude)return'';const c=fbCfg();if(!c&&part==='users')return'';
 if(!c)return`<div class="card"><h2>قاعدة البيانات المشتركة (Firebase)</h2><p class="hint">لربط أجهزة المحاسب والمراجع بنفس التسويات. اتبع خطوات الإعداد ثم الصق إعدادات مشروع Firebase هنا.</p>
 <div class="fs one"><div class="f"><label for="fbAdm">بريد المسؤول (حسابك)</label><input id="fbAdm" type="email" dir="ltr" placeholder="name@example.com"></div></div><div class="bar"><button class="btn g" data-act="fbrules">نسخ قواعد الحماية (Rules)</button></div>
 <div class="fs one"><div class="f"><label for="fbTxt">إعدادات المشروع (firebaseConfig)</label><textarea id="fbTxt" dir="ltr" style="min-height:150px;font-size:13px" placeholder="const firebaseConfig = { apiKey: ... };"></textarea></div></div><div class="bar"><button class="btn y" data-act="fbsave">ربط هذا الجهاز</button></div></div>`;
 const em=Store.uid||'',rl=Store.role;let users='';
 if(rl==='admin'||rl==='cfo'){const E=Object.entries((FB.roles&&FB.roles.emails)||{});users=`<h3 style="margin-top:18px">المستخدمون والصلاحيات</h3><table class="t stack"><thead><tr><th>البريد</th><th>الصلاحية</th><th></th></tr></thead><tbody><tr><td><span dir="ltr">${esc(FB.roles.admin)}</span>${((FB.roles.names||{})[FB.roles.admin])?` <span class="hint">${esc(FB.roles.names[FB.roles.admin])}</span>`:''}</td><td>${ROLE.admin}</td><td><button class="btn sm g" data-act="uadmname">تعديل الاسم</button></td></tr>${E.map(([e,r])=>`<tr><td><span dir="ltr">${esc(e)}</span>${((FB.roles.names||{})[e])?` <span class="hint">${esc(FB.roles.names[e])}</span>`:''}${((FB.roles.phones||{})[e])?` <span class="hint" dir="ltr">${esc(FB.roles.phones[e])}</span>`:''}</td><td>${esc(ROLE[r]||r)}</td><td><div class="bar" style="margin:0;flex-wrap:nowrap"><button class="btn sm g" data-act="uedit" data-e="${esc(e)}">تعديل</button><button class="btn sm r" data-act="udel" data-e="${esc(e)}">إزالة</button></div></td></tr>`).join('')}</tbody></table>
 <div class="fs" style="margin-top:12px"><div class="f"><label for="uE">بريد الموظف</label><input id="uE" type="email" dir="ltr"></div><div class="f"><label for="uP">كلمة مرور مبدئية</label><input id="uP" type="text" dir="ltr" placeholder="6 أحرف على الأقل"></div><div class="f"><label for="uR">الصلاحية</label><select id="uR"><option value="accountant">محاسب — يجهّز ويرسل للمراجع</option><option value="cfo">المدير المالي — كل صلاحيات النظام والحسابات ويحدد صلاحيات الموظفين</option><option value="reviewer">مراجع — يعتمد أو يعيد للتعديل</option><option value="courier">مندوب — يسجّل مصروفات الريكوست من عهدته فقط</option></select></div><div class="f"><label for="uN">اسم الموظف</label><input id="uN" placeholder="يظهر في عُهد المناديب"></div><div class="f"><label for="uT">رقم الموبايل (واتساب)</label><input id="uT" type="tel" dir="ltr" placeholder="01xxxxxxxxx"></div></div>
 <p class="hint" style="margin-top:6px">يُنشأ حساب الموظف بكلمة المرور المبدئية، ويقدر يغيّرها من «نسيت كلمة المرور». لو للموظف حساب بالفعل اترك كلمة المرور فارغة.</p><div class="bar"><button class="btn y" data-act="uadd">إضافة المستخدم</button></div>`}
 if(part==='users')return users?`<div class="card">${users.replace('<h3 style="margin-top:18px">','<h3 style="margin-top:0">')}</div>`:'';
 const loc=(lsGet('innvii_stl')||[]).length;
 return`<div class="card"><h2>قاعدة البيانات المشتركة (Firebase)</h2><div class="kv"><span>المشروع</span><b dir="ltr">${esc(c.projectId)}</b><span>الحساب</span><b dir="ltr">${esc(em)}</b><span>الصلاحية</span><b>${esc(ROLE[rl]||'—')}</b></div>
 <div class="bar"><button class="btn g" data-act="logout">تسجيل الخروج</button>${rl==='admin'||rl==='cfo'?'<button class="btn g" data-act="rulescopy">نسخ قواعد الحماية المحدّثة</button>':''}${loc&&rl!=='courier'?`<button class="btn g" data-act="migrate">رفع ${loc} تسوية محفوظة على هذا الجهاز</button>`:''}</div></div>`}
const IDB={p:null,open(){return this.p||(this.p=new Promise((res,rej)=>{const r=indexedDB.open('innvii_settlements',1);r.onupgradeneeded=()=>r.result.createObjectStore('att');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}))},
 async op(mode,fn){const d=await this.open();return new Promise((res,rej)=>{const t=d.transaction('att',mode);const q=fn(t.objectStore('att'));t.oncomplete=()=>res(q.result);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})}};
let TGT={};
const Store={mode:'local',db:null,uid:null,canApprove:true,tasks:[],dir:[],list:[],opsList:[],cexp:[],cust:[],ready:false,
 async init(){
  let db=null;
  if(!window.claude&&fbCfg()){await fbInit(this);db=this.db}
  else{let user;[db,user]=await Promise.all([use('db'),use('user')]);
  if(user){try{this.uid=await user.id()}catch(e){}try{const ce=await user.canEdit();this.canApprove=ce!==false}catch(e){}}}
  if(db){this.db=db;if(this.mode!=='firebase')this.mode='cloud';
   try{const st=await db.doc('config/settings').get();if(st.exists)SET=Object.assign(SET,st.data())}catch(e){}
   try{db.doc('config/targets').onSnapshot(d=>{TGT=(d.exists&&d.data().months)||{};if(Store.role==='courier')cxRefresh();else if(view==='custody')drawCust();else if(view==='register')renderRegTable();else if(view==='pay')drawPay()},()=>{})}catch(e){}
   await new Promise(res=>{const t=setTimeout(()=>{toast('تعذر الوصول إلى البيانات المحفوظة حتى الآن — قد تكون غير محدثة');res()},10000);
    const cxe=err=>{this.cxErr=(err&&err.code)||'err';cxRefresh()};
    try{db.collection('dir').onSnapshot(sn=>{this.dir=sn.docs.map(d=>d.data());this.dirLoaded=true;this.dirErr=null;if(view==='settings')drawDir()},err=>{this.dirErr=(err&&err.code)||'err';if(view==='settings')drawDir()})}catch(e){}
    if(this.role==='courier'){clearTimeout(t);db.collection('cexp').where('by','==',this.uid).onSnapshot(sn=>{this.cexp=sn.docs.map(d=>d.data());cxRefresh()},cxe);db.collection('custody').where('courier','==',this.uid).onSnapshot(sn=>{this.cust=sn.docs.map(d=>d.data());cxRefresh()},cxe);db.collection('tasks').where('courier','==',this.uid).onSnapshot(sn=>{this.tasks=sn.docs.map(d=>d.data());cxRefresh()},err=>{this.tkErr=(err&&err.code)||'err'});res();return}
    try{db.collection('cexp').onSnapshot(sn=>{this.cexp=sn.docs.map(d=>d.data());this.cxErr=null;cxRefresh()},cxe);db.collection('custody').onSnapshot(sn=>{this.cust=sn.docs.map(d=>d.data());cxRefresh()},cxe)}catch(e){}
    try{db.collection('tasks').onSnapshot(sn=>{this.tasks=sn.docs.map(d=>d.data());this.tkErr=null;if(view==='sched')drawSched()},err=>{this.tkErr=(err&&err.code)||'err';if(view==='sched')drawSched()})}catch(e){}
    db.collection('ops').onSnapshot(sn=>{this.opsList=sn.docs.map(d=>d.data());if(view==='ops')drawOps();if(view==='owners')drawOwners();if(view==='reports')drawReport()},err=>{this.opsErr=(err&&err.code)||'err'});
    db.collection('settlements').onSnapshot(snap=>{this.list=snap.docs.map(d=>d.data());stlAlerts(this.list);clearTimeout(t);res();if(view==='register')renderRegTable();if(view==='owners')drawOwners();regBadge();
     if(this.ready&&view==='editor'&&S.id&&!dirty){const n=this.list.find(x=>x.id===S.id);if(n&&(n.updated||0)>(S.updated||0)){const keep=S.ops;S=merge(blank(),clone(n));S.ops=keep;render();toast('تم تحديث التسوية — الحالة: '+(ST[S.status]||ST.draft)[0])}}},err=>{clearTimeout(t);toast('تعذر تحميل السجل: '+(err&&err.code||''));res()})})}
  else{this.list=lsGet('innvii_stl')||[];this.tasks=lsGet('innvii_tasks')||[];this.opsList=lsGet('innvii_ops')||[];this.cexp=lsGet('innvii_cexp')||[];this.cust=lsGet('innvii_cust')||[];this.dir=lsGet('innvii_dir')||[];TGT=lsGet('innvii_tgt')||{};this.dirLoaded=true;const st=lsGet('innvii_set');if(st)SET=Object.assign(SET,st)}
  this.ready=true},
 async put(s){const o=clone(s);delete o.ops;if(!P((o.tip||{}).amount))delete o.tip;if(o.info){if(!String(o.info.owner||'').trim())delete o.info.owner;if(!String(o.info.comm??'').trim())delete o.info.comm}if(this.db){await this.db.doc('settlements/'+o.id).set(o)}const l=this.list.filter(x=>x.id!==o.id);l.push(o);this.list=l;if(!this.db&&!lsSet('innvii_stl',l))throw{code:'quota'}},
 async del(id){const s=this.list.find(x=>x.id===id);if(this.db)await this.db.doc('settlements/'+id).delete();this.list=this.list.filter(x=>x.id!==id);if(!this.db)lsSet('innvii_stl',this.list);
  {const od=this.opsList.find(x=>x.id===id);for(const f of evIds(od))await this.delAtt(f)}await this.delOps(id);for(const a of ((s&&s.acc)||[]).concat((s&&s.damage)||[]))for(const f of a.files||[])await this.delAtt(f);for(const fi of (s&&s.fines)||[])for(const f of fi.files||[])await this.delAtt(f);if(s&&s.transfer&&s.transfer.receipt)await this.delAtt(s.transfer.receipt)},
 async putOps(o){o=clone(o);if(this.db)await this.db.doc('ops/'+o.id).set(o);this.opsList=this.opsList.filter(x=>x.id!==o.id).concat(o);if(!this.db&&!lsSet('innvii_ops',this.opsList))throw{code:'quota'}},
 async delOps(id){if(!this.opsList.some(x=>x.id===id))return;try{if(this.db)await this.db.doc('ops/'+id).delete()}catch(e){}this.opsList=this.opsList.filter(x=>x.id!==id);if(!this.db)lsSet('innvii_ops',this.opsList)},
 async putAtt(id,o){if(this.db)return this.db.doc('attachments/'+id).set(o);try{await IDB.op('readwrite',st=>st.put(o,id))}catch(e){if(!lsSet('innvii_att_'+id,o))throw{code:'quota'}}},
 async getAtt(id){if(this.db){try{const d=await this.db.doc('attachments/'+id).get();return d.exists?d.data():null}catch(e){return null}}try{const v=await IDB.op('readonly',st=>st.get(id));if(v)return v}catch(e){}return lsGet('innvii_att_'+id)},
 async delAtt(id){if(this.db){try{await this.db.doc('attachments/'+id).delete()}catch(e){}}else{try{await IDB.op('readwrite',st=>st.delete(id))}catch(e){}lsDel('innvii_att_'+id)}},
 async putCx(o){o=clone(o);if(this.db)await this.db.doc('cexp/'+o.id).set(o);this.cexp=this.cexp.filter(x=>x.id!==o.id).concat(o);if(!this.db&&!lsSet('innvii_cexp',this.cexp))throw{code:'quota'}},
 async putDir(o){o=clone(o);if(this.db)await this.db.doc('dir/'+o.id).set(o);this.dir=this.dir.filter(x=>x.id!==o.id).concat(o);if(!this.db)lsSet('innvii_dir',this.dir)},
 async delDir(id){if(this.db)await this.db.doc('dir/'+id).delete();this.dir=this.dir.filter(x=>x.id!==id);if(!this.db)lsSet('innvii_dir',this.dir)},
 async delCx(id){if(this.db)await this.db.doc('cexp/'+id).delete();this.cexp=this.cexp.filter(x=>x.id!==id);if(!this.db)lsSet('innvii_cexp',this.cexp)},
 async putCust(o){o=clone(o);if(this.db)await this.db.doc('custody/'+o.id).set(o);this.cust=this.cust.filter(x=>x.id!==o.id).concat(o);if(!this.db)lsSet('innvii_cust',this.cust)},
 async delCust(id){if(this.db)await this.db.doc('custody/'+id).delete();this.cust=this.cust.filter(x=>x.id!==id);if(!this.db)lsSet('innvii_cust',this.cust)},
 async putCimg(id,o){if(this.db)return this.db.doc('cimg/'+id).set(o);if(!lsSet('innvii_cimg_'+id,o.data))throw{code:'quota'}},
 async delCimg(id){try{if(this.db)await this.db.doc('cimg/'+id).delete();else lsDel('innvii_cimg_'+id)}catch(e){}},
 async putTask(o){o=clone(o);if(this.db)await this.db.doc('tasks/'+o.id).set(o);this.tasks=this.tasks.filter(x=>x.id!==o.id).concat(o);if(!this.db)lsSet('innvii_tasks',this.tasks)},
 async delTask(id){if(this.db)await this.db.doc('tasks/'+id).delete();this.tasks=this.tasks.filter(x=>x.id!==id);if(!this.db)lsSet('innvii_tasks',this.tasks)},
 async putTgt(){if(this.db)await this.db.doc('config/targets').set({months:clone(TGT),updated:Date.now()});else lsSet('innvii_tgt',TGT)},
 async putSet(){if(this.db)await this.db.doc('config/settings').set(clone(SET));else lsSet('innvii_set',SET)}
};

/* ---------- helpers ---------- */
const getP=(o,p)=>p.split('.').reduce((a,k)=>a==null?a:a[k],o);
const setP=(o,p,v)=>{const ks=p.split('.');let a=o;for(let i=0;i<ks.length-1;i++)a=a[ks[i]];a[ks[ks.length-1]]=v};
const isLocked=()=>LOCKED.includes(S.status);
const cleanNum=v=>{let s=toLat(v).replace(/[^\d.,]/g,'');const i=s.indexOf('.');if(i>-1)s=s.slice(0,i+1)+s.slice(i+1).replace(/\./g,'');return s};
const stChip=st=>`<span class="chip ${esc(st)}">${esc((ST[st]||ST.draft)[0])}</span>`;
let tT;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>t.classList.remove('on'),3200)}
function modal(html,wide){$('#mbox').className='mbox'+(wide?' wide':'');$('#mbox').innerHTML=html;$('#modal').classList.add('on')}
function closeModal(){$('#modal').classList.remove('on');$('#mbox').innerHTML=''}
function confirmDlg(msg,ok='تأكيد',danger){return new Promise(res=>{modal(`<h3 style="margin:0 0 10px">${esc(msg)}</h3><div class="bar"><button class="btn ${danger?'r':'p'}" id="cOk">${esc(ok)}</button><button class="btn g" id="cNo">إلغاء</button></div>`);
 $('#cOk').onclick=()=>{closeModal();res(true)};$('#cNo').onclick=()=>{closeModal();res(false)}})}
function log(a,extra){S.log=S.log||[];S.log.push(Object.assign({at:Date.now(),by:Store.uid||'',a},extra||{}))}
const LOGT={created:'إنشاء التسوية',saved:'حفظ',submitted:'إرسال للمراجع',returned:'إعادة للمحاسب للتعديل',approved:'اعتماد',reopened:'إعادة فتح للتعديل بعد الاعتماد',status:'تغيير الحالة',transfer:'تسجيل التحويل'};
function nextId(){const y=new Date().getFullYear();let m=0;for(const s of Store.list){const mm=/^STL-(\d{4})-(\d+)$/.exec(s.id||'');if(mm&&+mm[1]===y)m=Math.max(m,+mm[2])}return`STL-${y}-${String(m+1).padStart(4,'0')}`}
function merge(base,o){for(const k in o){if(o[k]&&typeof o[k]==='object'&&!Array.isArray(o[k])&&base[k]&&typeof base[k]==='object')merge(base[k],o[k]);else base[k]=o[k]}return base}

function F(label,p,o={}){const v=getP(S,p)??'';const dis=isLocked()&&!o.free?' disabled':'';const id='f_'+p.replace(/\./g,'_');let c;
 if(o.opts)c=`<select id="${id}" data-p="${p}"${o.rr?' data-rr="1"':''}${dis}>${o.opts.map(([k,t])=>`<option value="${esc(k)}"${String(v)===String(k)?' selected':''}>${esc(t)}</option>`).join('')}</select>`;
 else if(o.area)c=`<textarea id="${id}" data-p="${p}"${dis} placeholder="${esc(o.ph||'')}">${esc(v)}</textarea>`;
 else c=`<input id="${id}" data-p="${p}" type="${o.type||'text'}"${o.n?' inputmode="decimal" data-n="1" dir="ltr" style="text-align:end"':''}${o.type==='tel'?' dir="ltr" style="text-align:end"':''} value="${esc(v)}" placeholder="${esc(o.ph||'')}" autocomplete="off"${dis}>`;
 return`<div class="f${o.w?' wide':''}"><label for="${id}">${esc(label)}${o.req?' <span class="req">*</span>':''}</label>${c}${o.hint?`<span class="hint">${esc(o.hint)}</span>`:''}</div>`}

function attEdit(kind,i,it,lk,photoL){const sec=([c,ar],acc)=>{const ids=(it.files||[]).filter(id=>attCat(it,id)===c);return`<div class="attg"><div class="attg-h">${c==='photo'?photoL:ar}</div><div class="att">${ids.map(id=>{const f=ATT[id];if(!f)return`<div class="th doc">…</div>`;const img=/^data:image\//.test(f.data||'');return`<div class="th${img?'':' doc'}">${img?`<img src="${f.data}" alt="">`:esc(f.name)}${lk?'':`<button data-act="rmatt2" data-k="${kind}" data-i="${i}" data-id="${esc(id)}" aria-label="حذف المرفق">×</button>`}</div>`}).join('')}${lk?'':`<label class="btn sm g">+ إضافة<input type="file" accept="${acc}" multiple data-up2="${kind}:${i}:${c}" hidden></label>`}</div></div>`};
 return`<div class="attw">${sec(CATS[0],'image/*')}${sec(CATS[1],'image/*,application/pdf')}${sec(CATS[2],'image/*,application/pdf')}</div>`}
function listCard(key,title,fields,o={}){const arr=S[key],lk=isLocked();
 const cols=fields.map(f=>f.w?'minmax(0,2fr)':'minmax(0,1fr)').join(' ')+(lk?'':' 44px');
 const rows=arr.map((it,i)=>`<div class="row" style="--cols:${cols}">${fields.map(f=>F(f.l,`${key}.${i}.${f.f}`,f)).join('')}${lk?'':`<button class="x" data-act="del" data-k="${key}" data-i="${i}" aria-label="حذف البند">×</button>`}</div>${o.after?o.after(i):''}`).join('');
 return`<details class="card"${arr.length?' open':''}><summary>${esc(title)}${o.sub?` <span class="hint" style="font-weight:400">· ${esc(o.sub)}</span>`:''}<span class="badge" data-sum="${o.sum||key}"></span></summary><div class="bd">${o.top||''}${o.hint?`<p class="hint">${esc(o.hint)}</p>`:''}${rows}${lk?'':`<div class="bar"><button class="btn sm g" data-act="add" data-k="${key}">+ ${esc(o.add||'إضافة بند')}</button></div>`}${o.foot||''}</div></details>`}
const AMT={f:'amount',l:'المبلغ (EGP)',n:1},DESC={f:'desc',l:'الوصف',w:1};

/* ---------- views ---------- */
function myName(){return((FB.roles&&FB.roles.names)||{})[Store.uid]||String(Store.uid||'').split('@')[0]}
function hello(){const h=$('#hello');if(!h)return;if(Store.mode!=='firebase'||!Store.role||Store.role==='courier'){h.innerHTML='';h.style.display='none';return}h.style.display='';h.innerHTML=`أهلاً بيك يا <b>${esc(myName())}</b> 👋 <span>الوظيفة: ${esc(ROLE[Store.role]||'')}</span>`}
function render(){hello();acHide();{const sn=$('#subNav');if(sn&&view!=='reports'&&view!=='custody'&&view!=='settings'&&view!=='register'){sn.style.display='none';sn.innerHTML=''}}
 $('#nNew').classList.toggle('on',view==='editor');$('#nReg').classList.toggle('on',view==='register');$('#nSet').classList.toggle('on',view==='settings');$('#nOwn').classList.toggle('on',view==='owners');$('#nRep').classList.toggle('on',view==='reports');$('#nCus').classList.toggle('on',view==='custody');{const ns=$('#nSch');if(ns)ns.classList.toggle('on',view==='sched')}{const np=$('#nPay');if(np)np.classList.toggle('on',view==='pay')}{const na=$('#nAcc');if(na)na.classList.toggle('on',view==='acc')}regBadge();
 $('#brand').innerHTML=`<img src="assets/logo.png" alt="Innvii"><small>نظام التسويات المالية</small>`;
 document.documentElement.style.setProperty('--y',/^#[0-9a-f]{6}$/i.test(SET.color||'')?SET.color:'#FFC800');
 setTimeout(navFocus,0);
 if(Store.role==='courier'){document.querySelectorAll('.nav:not(.sub) button').forEach(x=>x.style.display=x.id==='nOut'||x.id==='nSet'||x.id==='nCx'||x.id==='nMyc'?'':'none');$('#nCx').classList.toggle('on',view!=='settings'&&view!=='mycust');$('#nMyc').classList.toggle('on',view==='mycust');$('#nSet').classList.toggle('on',view==='settings');if(view==='settings')return renderSettings();if(view==='mycust')return renderMyCust();view='courier';return renderCourier()}
 navPerm();if(!viewOk(view)){const f=[['register','register'],['new','editor'],['sched','sched'],['owners','owners'],['custody','custody'],['reports','reports'],['acc','acc']].find(([k])=>canPage(k));view=f?f[1]:(canPage('db')?'settings':'register');if(!viewOk(view)){$('#view').innerHTML='<div class="card empty">مفيش صفحات متاحة لحسابك — كلّم الأدمن.</div>';return}if(view==='editor'){S=blank();step=1}}
 if(view==='pay')return renderPay();
 if(view==='acc')return renderAcc();
 if(view==='custody')return renderCust();
 if(view==='sched')return renderSched();
 if(view==='register')return renderRegister();
 if(view==='ops'){RP.type='ops';view='reports';return render()}
 if(view==='owners')return renderOwners();
 if(view==='reports')return renderReports();
 if(view==='settings')return renderSettings();
 renderEditor()}

function renderEditor(){cxPrefill();
 const lk=isLocked();
 $('#view').innerHTML=`<div class="steps">${STEPS.map((t,i)=>`<button data-act="step" data-s="${i+1}" class="${step===i+1?'on':''}${step>i+1?' done':''}"><b>${i+1}</b><span>${t}</span></button>`).join('')}</div>
 <div class="hl"><h1>${S.info.order?'حجز '+esc(S.info.order):'تسوية جديدة'}<small>${esc(S.info.renter||'—')}</small></h1>${stChip(S.status)}
 ${lk&&Store.canApprove?`<button class="btn sm g" data-act="unlock">تعديل التسوية</button>`:''}<button class="btn sm y${dirty?' dirty':''}" data-act="save" id="saveBtn">حفظ التسوية</button></div>
 ${lk?`<div class="msg w">${Store.canApprove?'التسوية معتمدة ومقفلة للتعديل. لتعديلها اضغط «تعديل التسوية» — سيُسجَّل ذلك في سجل التعديلات ويلزم اعتمادها مرة أخرى.':'التسوية معتمدة من المراجع ومقفلة. أي تعديل في المبالغ يتطلب المراجع.'}</div>`:''}
 ${S.status==='returned'?`<div class="msg e"><b>أعادها المراجع للتعديل:</b> ${esc(S.reviewNote||'—')}</div>`:''}${S.status==='review'&&!Store.canApprove?'<div class="msg o">التسوية عند المراجع الآن. ستُبلَّغ هنا عند اعتمادها أو إعادتها.</div>':''}
 <div class="grid"><div id="sb">${[step1,step2,step3,step4][step-1]()}</div><aside class="side card sum" id="side"></aside></div><div class="mbar" id="mbar"></div>`;
 refresh(true);if(step===4)drawPreview()}

function ownerStep1(){const oi=ownerInfo(S);if(!S.ops.owner&&oi.name)S.ops.owner=oi.name;if(String(S.ops.comm).trim()===''&&oi.comm)S.ops.comm=oi.comm;
 return`<div class="card" style="order:2"><h2>بيانات مالك السيارة (داخلي)</h2><div class="fs">${F('اسم مالك السيارة','ops.owner',{req:1,free:1})}${F('رقم واتساب مالك السيارة','ops.ownerPhone',{type:'tel',req:1,free:1,ph:'010…',hint:'لإرسال كشف المستحقات وإيصال التحويل'})}${F('نسبة عمولة Innvii من المالك %','ops.comm',{n:1,req:1,free:1,ph:'مثال: 20 أو 23',hint:'تُخصم من الكيلومترات والتأخير فقط'})}</div><p class="hint" style="margin-top:8px">لا تظهر للمستأجر، ويمكن تعديلها بعد الاعتماد.</p></div>`}
function step1(){const I=S.info,opt=I.make||I.model||I.plate||I.start||I.end||I.ret||I.days||I.rate||I.title==='f';return`<div class="card"><h2>بيانات المستأجر والحجز</h2><div class="fs">
 ${F('رقم الحجز','info.order',{req:1,hint:'اكتبه الأول — لو المندوب أو جدول التسليمات سجّل الحجز ده، اسم المستأجر بيتملى لوحده'})}${F('اسم المستأجر','info.renter',{req:1})}
 ${F('رقم واتساب العميل','info.phone',{type:'tel',ph:'+20 10…',hint:'الرقم الذي ستُرسل عليه التسوية — بالصيغة الدولية'})}
 ${F('مبلغ التأمين المدفوع (EGP)','info.deposit',{n:1,hint:'أساس حساب المبلغ المتبقي'})}</div></div>
 ${ownerStep1()}
 <details class="card"${opt?' open':''}><summary>بيانات إضافية (اختيارية)</summary><div class="bd"><p class="hint" style="margin-bottom:10px">اتركها فارغة إن لم تحتجها — لا يظهر في التقرير إلا ما تُدخله. اليوم = 24 ساعة من موعد الاستلام؛ أي تجاوز ولو دقيقة يُحسب يومًا جديدًا. المواعيد والسعر اليومي تُستخدم لحساب الأيام والتأخير وفرق الكيلومترات.</p><div class="fs">
 ${F('اللقب في الرسالة','info.title',{opts:[['m','الأستاذ / Mr.'],['f','الأستاذة / Ms.']]})}${F('نوع السيارة','info.make')}${F('موديل السيارة','info.model')}${F('رقم لوحة السيارة','info.plate')}
 ${F('موعد استلام العميل للسيارة','info.start',{type:'datetime-local'})}${F('موعد نهاية الحجز','info.end',{type:'datetime-local'})}${F('موعد إرجاع السيارة الفعلي','info.ret',{type:'datetime-local'})}${F('تاريخ إصدار التسوية','info.issue',{type:'date'})}
 ${F('عدد أيام الإيجار','info.days',{n:1})}${F('سعر الإيجار اليومي (EGP)','info.rate',{n:1})}</div><div class="calc" data-o="dates"></div></div></details>
 <div class="bar"><button class="btn p" data-act="step" data-s="2">التالي: البنود والمبالغ</button></div>`}

function step2(){const lk=isLocked();
 const km=`<details class="card"${S.km.out||S.km.in||S.km.manual?' open':''}><summary>فرق الكيلومترات<span class="badge" data-sum="km"></span></summary><div class="bd"><p class="hint">قاعدة Innvii: 150 كم مسموحة لكل يوم إيجار، وسعر الكيلومتر الإضافي = 0.5% من سعر الإيجار اليومي. قراءات العداد وصوره بتتملى هنا لوحدها لما المندوب يسجّلها على نفس رقم الحجز.</p><div class="fs" style="margin-top:10px">
 ${F('قراءة العداد عند التسليم','km.out',{n:1})}${F('قراءة العداد عند الاستلام','km.in',{n:1})}${F('عدد أيام الإيجار','km.days',{n:1,req:1,hint:'المسموح = 150 كم × عدد الأيام. لو تاريخ بداية ونهاية الحجز مكتوبين بيتحسب لوحده'})}${F('سعر الإيجار اليومي','km.rate',{n:1,req:1,hint:'الكيلومتر الزائد = 0.5% من سعر اليوم'})}${F('الكيلومترات المسموحة يوميًا','km.perDay',{n:1,ph:'150'})}${F('نسبة سعر الكيلومتر %','km.pct',{n:1,ph:'0.5'})}${F('قيمة يدوية بدل الحساب (اختياري)','km.manual',{n:1,hint:'عند وجود شروط حجز مختلفة'})}</div><div class="calc" data-o="km"></div>${odoBox()}${evBox('km')}</div></details>`;
 const fuel=`<details class="card"${P(S.fuel.amount)?' open':''}><summary>فرق الوقود<span class="badge" data-sum="fuel"></span></summary><div class="bd"><div class="fs">${F('قيمة فرق الوقود (EGP)','fuel.amount',{n:1})}</div>${evBox('fuel')}</div></details>`;
 const delay=`<details class="card"${P(S.delay.manual)||calc(S).by.delay?' open':''}><summary>التأخير في تسليم السيارة<span class="badge" data-sum="delay"></span></summary><div class="bd"><p class="hint">يُحسب تلقائيًا من موعد نهاية الحجز وموعد الإرجاع الفعلي (الخطوة 1): حتى 4 ساعات × 150 ج.م للساعة (الساعة الجديدة تُحسب بعد مرور 30 دقيقة)، وأكثر من 4 ساعات = يوم كامل بسعر الإيجار اليومي.</p><div class="fs" style="margin-top:10px">${F('قيمة يدوية بدل الحساب (اختياري)','delay.manual',{n:1})}</div><div class="calc" data-o="delay"></div>${evBox('delay')}</div></details>`;
 const accs=S.acc.map((a,i)=>`<div class="acc"><div class="acc-h"><b>حادث ${i+1}</b>${lk?'':`<button class="btn sm r" data-act="del" data-k="acc" data-i="${i}">حذف الحادث</button>`}</div><div class="fs">
 ${F('تاريخ الحادث',`acc.${i}.date`,{type:'date'})}${F('رقم محضر الحادث (اختياري)',`acc.${i}.report`)}${F('قيمة تحملات الحادث (EGP)',`acc.${i}.excess`,{n:1,hint:'قيمة الإصلاح حسب مطالبة التوكيل'})}${P(a.repair)?F('قيمة الإصلاح المستحقة على المستأجر (EGP)',`acc.${i}.repair`,{n:1,hint:'مسجّلة في تسوية قديمة — امسحها لو مكررة مع التحملات'}):''}${F('عدد أيام توقف السيارة',`acc.${i}.dtDays`,{n:1,hint:'الحد الأقصى 14 يومًا'})}${F('سعر يوم التوقف (EGP)',`acc.${i}.dtRate`,{n:1})}${F('أيام الإيجار المدفوعة المتبقية',`acc.${i}.paid`,{n:1,hint:'لو أكتر من أيام التوقف الفرق بيرجع للمستأجر، ولو أقل الفرق بيتحسب عليه. سيبها فاضية لو مش محتاجها'})}</div>
 <div style="margin-top:10px"><b style="font-size:14px">مصروفات إضافية للحادث (ونش، نقل…)</b>${(a.ex||[]).map((x,j)=>`<div class="fs" style="align-items:end">${F('الوصف',`acc.${i}.ex.${j}.desc`,{ph:'مصروفات نقل السيارة بالونش'})}${F('المبلغ (EGP)',`acc.${i}.ex.${j}.amount`,{n:1})}${lk?'':`<div class="f" style="flex:0 0 auto"><button class="btn sm r" data-act="accxdel" data-i="${i}" data-j="${j}">حذف</button></div>`}</div>`).join('')}${lk?'':`<div class="bar"><button class="btn sm g" data-act="accxadd" data-i="${i}">+ مصروف إضافي للحادث</button></div>`}</div>
 <div class="fs one">${F('وصف الحادث',`acc.${i}.desc`,{area:1})}${F('وصف التلفيات',`acc.${i}.damage`,{area:1})}${F('ملاحظات',`acc.${i}.notes`,{area:1})}</div><div class="calc" data-o="acc${i}"></div>
 ${attEdit('acc',i,a,lk,'صور الحادث')}</div>`).join('');
 const acc=`<details class="card"${S.acc.length||cxReps(S.info.order,'acc').length?' open':''}><summary>تسجيل حادث<span class="badge" data-sum="acc"></span></summary><div class="bd">${repBox('acc')}<p class="hint" style="margin-bottom:10px">التحملات والإصلاح والتوقف الخاصة بالحادث تُسجَّل هنا فقط — لا تكررها في البنود العامة.</p>${accs}${lk?'':`<button class="btn sm g" data-act="add" data-k="acc">+ تسجيل حادث</button>`}</div></details>`;
 return`${listCard('credits','المبالغ الإضافية المستحقة للمستأجر',[{f:'type',l:'النوع',opts:Object.entries(CR).map(([k,v])=>[k,v[0]])},DESC,AMT],{add:'إضافة مبلغ',hint:'مبالغ تُضاف إلى رصيد المستأجر بخلاف التأمين.'})}
 ${(()=>{if(!S.wash.length)S.wash.push({desc:'',amount:''});return`<details class="card"${P(S.wash[0].amount)?' open':''}><summary>غسيل وتنظيف السيارة<span class="badge" data-sum="wash"></span></summary><div class="bd"><div class="fs">${F('قيمة الغسيل والتنظيف (EGP)','wash.0.amount',{n:1})}</div></div></details>`})()}
 ${listCard('fines','المخالفات المرورية',[{f:'date',l:'تاريخ المخالفة',type:'date'},{f:'type',l:'نوع المخالفة'},AMT,{f:'notes',l:'ملاحظات / مستند مؤيد (داخلي)',w:1}],{sum:'fine',add:'إضافة مخالفة',after:i=>{const lk=isLocked(),fl=S.fines[i].files||[];return`<div class="att" style="margin:0 0 6px">${fl.map(id=>{const f=ATT[id];if(!f)return'<div class="th doc">…</div>';const img=/^data:image\//.test(f.data||'');return`<div class="th${img?'':' doc'}">${img?`<img src="${f.data}" alt="">`:esc(f.name)}${lk?'':`<button data-act="rmfatt" data-i="${i}" data-id="${esc(id)}" aria-label="حذف النموذج">×</button>`}</div>`}).join('')}${lk?'':`<label class="btn sm g">+ تحميل نموذج المخالفة<input type="file" accept="image/*,application/pdf" multiple data-upf="${i}" hidden></label>`}${fl.length?'<span class="hint">يظهر في تقرير التسوية للمستأجر</span>':''}</div>`}})}
 ${km}${fuel}${delay}
 ${`<details class="card"${P(S.tip.amount)?' open':''}><summary>إكرامية المندوب<span class="badge" data-sum="tip"></span></summary><div class="bd"><div class="fs">${F('قيمة إكرامية المندوب (EGP)','tip.amount',{n:1,hint:'تُخصم من المستأجر، وتُسجَّل تلقائياً في مصروفات التسليم والاستلام وتُسلَّم للمندوب — لا تخص المالك'})}</div>${tipSplitHTML()}</div></details>`}
 ${acc}
 ${listCard('damage','التلفيات والإصلاح',[DESC,AMT],{sub:'بدون حادث',top:repBox('dmg'),after:i=>attEdit('damage',i,S.damage[i],isLocked(),'صور التلفيات')})}
 ${S.repair.some(x=>P(x.amount)||String(x.desc||'').trim())?listCard('repair','تكاليف إصلاح (مسجّلة قديمًا — انقلها لبند التلفيات)',[DESC,AMT]):''}
 ${listCard('other','مصروفات أخرى',[DESC,AMT])}
 ${opsCard()}${ownerCard()}<div class="card"><h2>الملاحظات</h2><div class="fs one" style="margin-top:0">${F('ملاحظات تظهر للمستأجر في التقرير','notes',{area:1})}${F('ملاحظات إدارية داخلية (لا تظهر للمستأجر)','inotes',{area:1})}</div></div>
 <div class="bar"><button class="btn g" data-act="step" data-s="1">السابق</button><button class="btn p" data-act="step" data-s="3">التالي: المراجعة</button></div>`}

function opsCard(){const o=S.ops,inp=(p,ph)=>`<input data-p="${p}" data-n="1" inputmode="decimal" dir="ltr" style="text-align:end;width:100%;min-width:90px;border:1px solid #d3d3ce;border-radius:8px;padding:8px 10px;min-height:42px;font-size:16px;background:#fff" value="${esc(getP(S,p)??'')}" placeholder="${ph||'0'}">`;
 const rw=(lbl,pd,pp,extra)=>`<tr><td>${lbl}</td><td>${inp(pd)}</td><td>${inp(pp)}</td>${extra||'<td></td>'}</tr>`;
 const any=opsCalc(o).any;
 return`<details class="card"${any?' open':''}><summary>ربح التسليم والاستلام <span class="hint" style="font-weight:400">· داخلي</span><span class="badge" data-sum="ops"></span></summary><div class="bd"><p class="hint">لا يظهر للعميل. اكتب المحصّل من التسليم والاستلام ومصروفات المندوب؛ اترك أي خانة فارغة إن لم توجد. الصافي ربح للشركة ويُضاف لرصيد التسليم والاستلام.</p>
 <div class="fs" style="margin:10px 0">${S.info.start?`<div class="f"><label>تاريخ بداية الريكوست</label><div style="min-height:44px;display:flex;align-items:center;font-weight:600" dir="ltr">${fd(S.info.start)}</div><span class="hint">من «موعد استلام العميل للسيارة» — الريكوست يُحسب على شهر بدايته</span></div>`:F('تاريخ بداية الريكوست','ops.date',{type:'date',free:1,hint:'الريكوست يُحسب على شهر بدايته بغض النظر عن نهايته'})}</div>
 <div class="scroll"><table class="t" style="min-width:520px"><thead><tr><th>البند</th><th>تسليم (EGP)</th><th>استلام (EGP)</th><th style="width:44px"></th></tr></thead><tbody>
 <tr class="b"><td>المبلغ المحصّل</td><td>${inp('ops.revD')}</td><td>${inp('ops.revP')}</td><td></td></tr>
 ${OPSR.map(([k,l])=>k==='tip'&&RND(P(S.tip.amount))?`<tr><td>${esc(l)}<div class="hint">من بند الإكرامية في التسوية — تُسلَّم للمندوب</div></td><td style="text-align:center;color:#888">—</td><td style="text-align:end;font-weight:600;padding:0 10px" dir="ltr">${fmt(RND(P(S.tip.amount)))}</td><td></td></tr>`:cxRowHTML(k,l,inp)).join('')}
 ${o.extra.map((x,i)=>`<tr><td><input data-p="ops.extra.${i}.desc" placeholder="وصف المصروف" style="width:100%;border:1px solid #d3d3ce;border-radius:8px;padding:8px 10px;min-height:42px;font-size:16px" value="${esc(x.desc||'')}"></td><td>${inp(`ops.extra.${i}.d`)}</td><td>${inp(`ops.extra.${i}.p`)}</td><td><button class="x" data-act="delop" data-i="${i}" aria-label="حذف">×</button></td></tr>`).join('')}
 </tbody></table></div>
 ${cxEditorList()}
 <div class="bar"><button class="btn sm g" data-act="addop">+ مصروف آخر</button><button class="btn sm g" data-act="opsform">طباعة نموذج الريكوست</button></div>
 <div class="calc" data-o="ops"></div>
 <div class="fs one">${F('ملاحظات المندوب / الحسابات','ops.notes',{area:1,free:1})}</div></div></details>`}
function ownerCard(){return`<details class="card" open><summary>مستحقات مالك السيارة (داخلي)<span class="badge" data-sum="owner"></span></summary><div class="bd"><p class="hint">لا يظهر للمستأجر. بيانات المالك ونسبة العمولة في الخطوة 1. الغسيل والوقود والتلفيات والحوادث والمخالفات للمالك بالكامل؛ الكيلومترات والتأخير بعد خصم العمولة؛ إكرامية المندوب لا تخص المالك.</p><div class="calc" data-o="owner"></div></div></details>`}
function ownerTable(o){if(!o.rows.length)return'<p class="hint">لا توجد بنود مستحقة.</p>';return`${o.has?'':'<div class="msg e">حدد نسبة عمولة Innvii لهذا الريكوست في الخطوة 1 — بدونها لا يُحسب المستحق من الكيلومترات والتأخير.</div>'}<div class="scroll"><table class="t"><thead><tr><th>البند</th><th>طريقة الاحتساب</th><th class="n">من المستأجر</th><th class="n">للمالك</th></tr></thead><tbody>${o.rows.map(x=>`<tr><td>${esc(x.ar)}${x.d?` <span class="hint">${esc(x.d)}</span>`:''}</td><td class="hint">${x.m==='comm'?(o.has?`بعد خصم ${fmtN(o.pct)}%`:'العمولة غير محددة'):OWNL[x.m]}</td><td class="n">${x.m==='cx'?'—':fmt(x.amt)}</td><td class="n">${x.v?(x.v<0?'−'+fmt(-x.v):fmt(x.v)):'—'}</td></tr>`).join('')}<tr class="b"><td colspan="3">${o.cx?'صافي':'إجمالي'} المستحق لمالك السيارة${o.name?' — '+esc(o.name):''}</td><td class="n">${fmt(o.tot)}</td></tr>${o.has?`<tr><td colspan="3" class="hint">عمولة Innvii (${fmtN(o.pct)}%) من الكيلومترات والتأخير</td><td class="n">${fmt(o.comm)}</td></tr>`:''}</tbody></table></div>`}
function ownerMissing(){const oi=ownerInfo(S),m=[];if(!oi.name)m.push('اسم مالك السيارة');if(!oi.phone)m.push('رقم واتساب مالك السيارة');if(!oi.comm)m.push('نسبة عمولة Innvii');return m}
const EVL={kmOut:'صورة العداد عند التسليم للمستأجر',kmIn:'صورة العداد عند الاستلام',fuelOut:'صورة مؤشر الوقود عند التسليم',fuelIn:'صورة مؤشر الوقود عند الاستلام',delay:'إثبات التأخير (صور / محادثات)'};
const EVK={km:['kmOut','kmIn'],fuel:['fuelOut','fuelIn'],delay:['delay']};
function evIds(o){const e=(o&&o.ev)||{};return Object.values(e).flat().filter(Boolean)}
function evBox(kind){const ev=S.ops.ev||(S.ops.ev={});const slot=k=>{const ids=ev[k]||(ev[k]=[]);return`<div class="f" style="min-width:220px;flex:1"><label>${EVL[k]}</label><div class="att" style="margin-top:4px">${ids.map(id=>{const f=ATT[id];if(!f||!/^data:image\//.test(f.data||''))return'<div class="th doc">…</div>';return`<div class="th"><img src="${f.data}" alt=""><button data-act="rmev" data-k="${k}" data-id="${esc(id)}" aria-label="حذف الصورة">×</button></div>`}).join('')}<label class="btn sm g">+ صورة<input type="file" accept="image/*" multiple data-ev="${k}" hidden></label></div></div>`};
 const amt=kind==='km'?(calc(S).by.km||0):kind==='fuel'?(calc(S).by.fuel||0):(calc(S).by.delay||0);
 return`<div style="margin-top:14px;padding-top:12px;border-top:1px dashed var(--line)"><div class="hint" style="margin-bottom:6px">صور الإثبات — تُستخدم للرد على أي استفسار، ويمكن إضافتها بعد الاعتماد.</div><div style="display:flex;flex-wrap:wrap;gap:12px">${EVK[kind].map(slot).join('')}</div>
 <div class="bar"><button class="btn sm p" data-act="evshare" data-kind="${kind}" data-who="renter">📲 واتساب للمستأجر</button><button class="btn sm g" data-act="evshare" data-kind="${kind}" data-who="owner">📲 واتساب للمالك</button></div><div class="hint">بيبعت صورة فيها المبلغ وطريقة حسابه وصور الإثبات.</div></div>`}
function evSheetHTML(kind,who){const r=calc(S),I=S.info,oc=ownerCalc(S,r),key=kind,line=r.lines.find(l=>l.key===key),amt=r.by[key]||0,own=oc.rows.filter(x=>x.key===key).reduce((t,x)=>t+x.v,0),ev=S.ops.ev||{};
 const logo=/^data:image\//.test(SET.logo||'')?`<img src="${SET.logo}" alt="Innvii">`:`<div class="sh-name">Innvii</div>`;
 const row=(l,v,b)=>`<div class="sh-row${b?' tot':''}" data-b><div class="l">${l}</div><div class="a" dir="ltr">${v}</div></div>`;
 const title=kind==='km'?'فرق الكيلومترات':kind==='fuel'?'فرق الوقود':'التأخير في تسليم السيارة';
 let rows='';
 if(kind==='km'){const k=r.x.km;if(k.ok){rows+=row('قراءة العداد عند التسليم',fmtN(num(S.km.out))+' كم')+row('قراءة العداد عند الاستلام',fmtN(num(S.km.in))+' كم')+row('المسافة المقطوعة',fmtN(k.actual)+' كم')+row(`المسافة المسموحة (${dN(k.kd)} × ${fmtN(k.per)} كم)`,fmtN(k.allowed)+' كم')+row('الكيلومترات الإضافية',fmtN(k.extra)+' كم')+row(`سعر الكيلومتر الإضافي (${fmtN(k.pct)}% من سعر اليوم ${fmt(k.kr)})`,fmtR(k.perKm)+' EGP')}rows+=row('قيمة فرق الكيلومترات','EGP '+fmt(amt),who!=='owner')}
 else if(kind==='fuel')rows+=row('قيمة فرق الوقود','EGP '+fmt(amt),who!=='owner');
 else{if(r.x.lm>0)rows+=row('مدة التأخير بعد نهاية الحجز',durT(r.x.lm))+row('المحتسب (حتى 4 ساعات × 150 ج.م — أكثر من ذلك = يوم كامل)',r.x.dlT);rows+=row('قيمة التأخير','EGP '+fmt(amt),who!=='owner')}
 if(who==='owner'){if(OWN[key]==='comm')rows+=row(`عمولة Innvii (${oc.has?fmtN(oc.pct)+'%':'غير محددة'})`,'EGP ('+fmt(amt-own)+')');rows+=row(OWN[key]==='comm'?'صافي المستحق لك بعد خصم العمولة':'المستحق لك (كامل القيمة)','EGP '+fmt(own),true)}
 const ph=EVK[kind].map(k=>({k,l:EVL[k],imgs:(ev[k]||[]).map(id=>ATT[id]).filter(a=>a&&/^data:image\//.test(a.data||''))})).filter(x=>x.imgs.length);
 return`<div class="sheet" dir="rtl"><div class="sh-hd" data-b><div class="sh-logo">${logo}</div><div class="sh-tt"><h1>توضيح بند: ${title}</h1><div class="sub">حجز ${esc(I.order||'')}${[I.make,I.model].filter(Boolean).length?' — '+esc([I.make,I.model].filter(Boolean).join(' ')):''}${I.plate?' — '+esc(I.plate):''}</div></div></div>
 <div class="sh-meta" data-b><div><span class="k">${who==='owner'?'مالك السيارة':'المستأجر'}</span><span class="v">${esc(who==='owner'?oc.name:I.renter)}</span></div>${I.start&&I.end?`<div><span class="k">مدة الحجز</span><span class="v" dir="ltr">${fdt(I.start)} – ${fdt(I.end)}</span></div>`:''}</div>
 <div class="sh-sec"><div class="sh-h" data-b><span>طريقة الاحتساب</span><span>القيمة</span></div>${rows}</div>
 ${[...(kind==='km'?(()=>{const od=cxOdo(I.order);return ODO.filter(([k])=>od[k]&&CIMG[od[k].img]&&/^data:image\//.test(CIMG[od[k].img])).map(([k,l])=>({l:esc('صورة العداد — '+l+' ('+fmtN(num(od[k].km))+' كم)'),imgs:[{data:CIMG[od[k].img]}]}))})():[]),...ph].map(x=>`<div class="sh-sec"><div class="sh-h" data-b><span>${x.l}</span></div><div class="sh-ph" data-b style="grid-template-columns:repeat(${Math.min(x.imgs.length,2)},1fr)">${x.imgs.map(a=>`<img src="${a.data}" alt="" style="height:auto;max-height:440px;object-fit:contain;background:#fafafa">`).join('')}</div></div>`).join('')}
 <div class="sh-ft" data-b><span>حسابات Innvii</span><span dir="ltr">innvii-rent.com</span></div></div>`}
function evMsg(kind,who){const r=calc(S),I=S.info,oc=ownerCalc(S,r),amt=r.by[kind]||0,own=oc.rows.filter(x=>x.key===kind).reduce((t,x)=>t+x.v,0),title=kind==='km'?'فرق الكيلومترات':kind==='fuel'?'فرق الوقود':'التأخير في تسليم السيارة';
 const L=[`${who==='owner'?'الأستاذ/ '+oc.name:(I.title==='f'?'الأستاذة/ ':'الأستاذ/ ')+String(I.renter||'').trim()}`,'','تحية طيبة من حسابات Innvii.','',`بخصوص استفسار حضرتك عن بند «${title}» في الحجز رقم ${I.order||'—'}:`];
 if(kind==='km'&&r.x.km.ok){const k=r.x.km;L.push(`• العداد عند التسليم: ${fmtN(num(S.km.out))} كم — عند الاستلام: ${fmtN(num(S.km.in))} كم`,`• المسافة المقطوعة: ${fmtN(k.actual)} كم، والمسموح: ${fmtN(k.allowed)} كم (${dN(k.kd)} × ${fmtN(k.per)} كم)`,`• الزيادة: ${fmtN(k.extra)} كم × ${fmtR(k.perKm)} ج.م`)}
 if(kind==='delay'&&r.x.lm>0)L.push(`• مدة التأخير: ${durT(r.x.lm)} — تُحتسب ${r.x.dlT} (حتى 4 ساعات بـ150 ج.م للساعة، وأكثر من كده يوم كامل)`);
 L.push(`*قيمة البند: ${fmt(amt)} EGP*`);
 if(who==='owner'){if(OWN[kind]==='comm')L.push(`عمولة Innvii (${oc.has?fmtN(oc.pct)+'%':'—'}): ${fmt(amt-own)} EGP`,`*صافي المستحق لحضرتك: ${fmt(own)} EGP*`);else L.push(`*المستحق لحضرتك: ${fmt(own)} EGP (كامل القيمة)*`)}
 L.push('','مرفق التوضيح وصور الإثبات.','','فريق Innvii','innvii-rent.com');return L.join('\n')}
async function evShare(kind,who){const oc=ownerCalc(S);const raw=who==='owner'?oc.phone:S.info.phone;if(who==='owner'&&!oc.name){toast('أكمل بيانات مالك السيارة في الخطوة 1');return}if(dirty&&!await doSave(true))return;
 const text=evMsg(kind,who),phone=waNum(raw);await cxLoadOdo(S.info.order);toast('جارٍ تجهيز التوضيح…');let blob;
 try{const c=await capture(evSheetHTML(kind,who));blob=await new Promise(res=>c.canvas.toBlob(res,'image/png'))}catch(e){toast(e&&e.message==='libs'?'تعذر تحميل مكتبة التصدير — تحقق من الاتصال':'تعذر إنشاء التوضيح');return}
 const name=`Innvii-${kind}-${String(S.info.order||'').replace(/[^\w-]/g,'')}-${who}.png`,file=new File([blob],name,{type:'image/png'});let shared=false;
 try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],text});shared=true}}catch(e){if(e&&e.name==='AbortError'){toast('تم إلغاء الإرسال');return}}
 if(!shared){try{await navigator.clipboard.writeText(text)}catch(e){}await saveFile(name,blob,true);waOpen(phone,text);toast('تم تحميل التوضيح — أرفقه في محادثة واتساب')}
 log('status',{st:S.status,note:`إرسال توضيح ${kind==='km'?'الكيلومترات':kind==='fuel'?'الوقود':'التأخير'} لل${who==='owner'?'مالك':'مستأجر'}`});dirty=true;await doSave(true)}
function step3(){const r=calc(S),lk=isLocked();
 const tr=(a,b,c='')=>`<tr class="${c}"><td>${a}</td><td class="n">${b}</td></tr>`;let rows='';
 if(r.dep)rows+=tr('مبلغ التأمين المدفوع',fmt(r.dep));r.credits.forEach(c=>rows+=tr(esc(c.ar)+(c.d?` <span class="hint">${esc(c.d)}</span>`:''),fmt(c.amt)));
 rows+=tr('إجمالي رصيد المستأجر',fmt(r.bal),'b');
 r.lines.forEach(l=>rows+=tr(esc(l.ar)+(l.dAr?` <span class="hint">${esc(l.dAr)}</span>`:''),fmt(l.amt)));
 rows+=tr('إجمالي الاستقطاعات',fmt(r.gross),'b');
 r.disc.forEach(d=>rows+=tr('خصم / إعفاء'+(d.d?` <span class="hint">${esc(d.d)}</span>`:''),'('+fmt(d.amt)+')'));
 if(r.disc.length)rows+=tr('صافي الاستقطاعات',fmt(r.netDed),'b');
 rows+=tr(NETL[r.state][0],r.state==='even'?'0':fmt(Math.abs(r.net)),'b');
 const dup=Store.list.filter(x=>x.id!==S.id&&normO((x.info||{}).order)&&normO((x.info||{}).order)===normO(S.info.order));const msgs=[...dup.map(x=>`<div class="msg w">رقم الحجز ده مستخدم في تسوية أخرى (${esc((ST[x.status]||ST.draft)[0])}) — تأكد إنها مش تسوية مكررة، لأن مصروفات المندوب والتقارير بتتربط برقم الحجز.</div>`),...r.req.map(x=>`<div class="msg e">حقل مطلوب: ${esc(x)}</div>`),...ownerMissing().map(x=>`<div class="msg e">حقل مطلوب (الخطوة 1): ${esc(x)}</div>`),...r.err.map(x=>`<div class="msg e">${esc(x)}</div>`),...r.warn.map(x=>`<div class="msg w">${esc(x)}</div>`)].join('')||'<div class="msg o">لا توجد أخطاء أو تنبيهات.</div>';
 const om=ownerMissing(),canAp=!r.req.length&&!r.err.length&&!om.length&&S.reviewed&&Store.canApprove;
 const lg=(S.log||[]).slice().reverse().map(l=>`<li>${new Date(l.at).toLocaleString('ar-EG')} — ${esc(LOGT[l.a]||l.a)}${l.st?' ← '+esc((ST[l.st]||[l.st])[0]):''}${l.net!=null?` (الصافي: ${fmt(l.net)})`:''}${l.note?` — «${esc(l.note)}»`:''}${l.by&&/@/.test(l.by)?' — '+esc(l.by):l.by&&l.by!==Store.uid?' — مستخدم آخر':''}</li>`).join('');
 return`<div class="card"><h2>مراجعة الإجماليات</h2><div class="scroll"><table class="t"><thead><tr><th>البند</th><th class="n">المبلغ (EGP)</th></tr></thead><tbody>${rows}</tbody></table></div>
 ${r.x.due?`<p class="hint" style="margin-top:10px">وفق سياسة Innvii تتم التسوية النهائية للتأمين بعد 14 يوم عمل من الاستلام: <b>${fd(iso(r.x.due))}</b> (أيام العمل من الأحد إلى الخميس؛ العطلات الرسمية غير محسوبة).</p>`:''}</div>
 <div class="card"><h2>مستحقات مالك السيارة (داخلي)</h2>${ownerTable(ownerCalc(S,r))}</div>
 <div class="card"><h2>التحقق</h2>${msgs}</div>
 <div class="card"><h2>الاعتماد</h2>
 ${lk?`<div class="msg o">معتمدة${S.approvedAt?' بتاريخ '+new Date(S.approvedAt).toLocaleString('ar-EG'):''}.</div>`:`
 <label style="display:flex;gap:10px;align-items:center;min-height:44px;cursor:pointer"><input type="checkbox" data-p="reviewed" data-rr="1" ${S.reviewed?'checked':''} style="width:22px;height:22px"> راجعت جميع البنود والإجماليات وأؤكد صحتها</label>
 ${Store.canApprove?'':`<div class="msg w">صلاحيتك: إعداد التسوية. بعد المراجعة اضغط «إرسال للمراجع»؛ لا يمكن تصدير التسوية أو إرسالها للعميل قبل اعتماده.</div>`}
 <div class="bar"><button class="btn g" data-act="save">حفظ كمسودة</button>${S.status!=='review'||!Store.canApprove?`<button class="btn ${Store.canApprove?'g':'p'}" data-act="submit"${S.status==='review'?' disabled':''}>${S.status==='review'?'تم الإرسال للمراجع':'إرسال للمراجع'}</button>`:''}${Store.canApprove?`<button class="btn p" data-act="approve" ${canAp?'':'disabled'}>اعتماد التسوية</button>${S.id?'<button class="btn r" data-act="return">إعادة للمحاسب للتعديل</button>':''}`:''}</div>`}
 <div class="bar"><button class="btn g" data-act="preview">معاينة التسوية</button><button class="btn y" data-act="step" data-s="4">التالي: التصدير والإرسال</button></div></div>
 ${lg?`<div class="card"><h3>سجل التعديلات</h3><ul class="log">${lg}</ul></div>`:''}`}

// Transfer done = date + method + receipt. With all three the status becomes «تم رد المبلغ» / «تم السداد» on its own; without them it cannot be.
const trMissing=s=>{const t=s.transfer||{},m=[];if(!t.date)m.push('تاريخ التحويل');if(!String(t.method||'').trim())m.push('طريقة التحويل');if(!t.receipt)m.push('إيصال التحويل');return m};
function autoTr(){if(!LOCKED.includes(S.status))return false;const r=calc(S);if(r.state!=='refund'&&r.state!=='pay')return false;const done=!trMissing(S).length,fin=r.state==='refund'?'refunded':'paid',wait=r.state==='refund'?'await_refund':'await_payment',old=S.status;
 if(done&&S.status!==fin&&S.status!=='closed')S.status=fin;else if(!done&&(S.status===fin||S.status==='closed'))S.status=wait;if(S.status!==old){log('status',{from:old,to:S.status,auto:1});dirty=true;return true}return false}
// Older settlements whose transfer was already recorded (date + method + receipt) are marked complete once, when staff open the app.
let trFixed=false;
async function trBackfill(){if(trFixed||Store.role==='courier'||!Store.list.length)return;trFixed=true;
 for(const s0 of Store.list){if(!LOCKED.includes(s0.status)||['refunded','paid','closed'].includes(s0.status)||trMissing(s0).length)continue;
  let st;try{st=calc(merge(blank(),clone(s0))).state}catch(e){continue}if(st!=='refund'&&st!=='pay')continue;
  const o=clone(s0),old=o.status;o.status=st==='refund'?'refunded':'paid';o.log=(o.log||[]).concat({at:Date.now(),by:Store.uid||'',a:'status',from:old,to:o.status,auto:1});o.updated=Date.now();
  try{await Store.put(o)}catch(e){}}
 if(view==='register')renderRegTable()}
function statusOpts(){const r=calc(S);if(!LOCKED.includes(S.status))return null;const b=['approved','sent'];if(r.state!=='refund'&&r.state!=='pay')return b.concat(['closed']);const done=!trMissing(S).length;
 return done?[r.state==='refund'?'refunded':'paid','closed']:b.concat([r.state==='refund'?'await_refund':'await_payment'])}
function step4(){const opts=statusOpts(),hasA=S.acc.some(hasAcc),hasD=S.damage.some(hasDmg),ph=String(S.info.phone||'').replace(/\D/g,'').replace(/^00/,'');const phone=/^01\d{9}$/.test(ph)?'2'+ph:ph;
 return`<div class="card"><h2>إعدادات التقرير</h2><div class="fs">${F('لغة التقرير والرسالة','lang',{opts:[['ar','العربية'],['en','English'],['both','العربية والإنجليزية']],free:1})}
 ${hasA?`<label style="display:flex;gap:10px;align-items:center;min-height:44px;cursor:pointer;align-self:end"><input type="checkbox" data-p="incAcc" style="width:22px;height:22px" ${S.incAcc?'checked':''}> إرفاق تقرير الحادث بالتسوية</label>`:''}${hasD?`<label style="display:flex;gap:10px;align-items:center;min-height:44px;cursor:pointer;align-self:end"><input type="checkbox" data-p="incDmg" style="width:22px;height:22px" ${S.incDmg?'checked':''}> إرفاق تقرير التلفيات بالتسوية</label>`:''}</div>
 ${LOCKED.includes(S.status)?'':'<div class="msg e">التسوية غير معتمدة — لا يمكن تصديرها أو إرسالها للعميل قبل اعتماد المراجع. المعاينة متاحة فقط.</div>'}</div>
 <div class="card"><h2>معاينة التقرير</h2><div class="pvw" id="pvw"><div id="pv"></div></div>
 ${(()=>{const d=LOCKED.includes(S.status)?'':' disabled';return`<div class="bar"><button class="btn p" data-act="pdf"${d}>تحميل PDF</button><button class="btn p" data-act="png"${d}>تحميل PNG عالي الجودة</button><button class="btn g" data-act="print"${d}>طباعة (A4)</button></div>${[[hasA,'acc','تقرير الحادث'],[hasD,'dmg','تقرير التلفيات']].filter(x=>x[0]).map(([_,m,l])=>`<div class="repx"><b>${l} منفصل</b><div class="bar" style="margin-top:6px"><button class="btn sm p" data-act="repx" data-m="${m}" data-f="wa-png"${d}>📲 واتساب صورة</button><button class="btn sm p" data-act="repx" data-m="${m}" data-f="wa-pdf"${d}>📲 واتساب PDF</button><button class="btn sm g" data-act="repx" data-m="${m}" data-f="png"${d}>تحميل صورة</button><button class="btn sm g" data-act="repx" data-m="${m}" data-f="pdf"${d}>تحميل PDF</button></div></div>`).join('')}`})()}
 <p class="hint" style="margin-top:8px">الطباعة: يُنشأ ملف PDF بمقاس A4 جاهز للطباعة، لأن نافذة الطباعة المباشرة غير مسموحة داخل Claude.</p></div>
 <div class="card"><h2>رسالة واتساب</h2><label style="display:flex;gap:10px;align-items:center;min-height:44px;cursor:pointer"><input type="checkbox" data-p="waSum" style="width:22px;height:22px" ${S.waSum?'checked':''}> تضمين ملخص البنود</label>
 <div class="f"><textarea id="wa" style="min-height:240px;font-size:15px" dir="auto"></textarea></div>
 ${(()=>{const ok=LOCKED.includes(S.status),need=calc(S).state==='refund'&&!S.transfer.receipt;return`${ok&&need?'<div class="msg w">قبل الإرسال: ارفع صورة إيصال التحويل من قسم «التحويل» بالأسفل — تظهر في بيان التسوية المرسل للمستأجر.</div>':''}
 <div class="bar">${ok?`<button class="btn p" data-act="share" data-f="png"${need?' disabled':''}>إرسال صورة التسوية (واتساب)</button><button class="btn p" data-act="share" data-f="pdf"${need?' disabled':''}>إرسال PDF التسوية (واتساب)</button><button class="btn y" data-act="copywa">نسخ الرسالة</button><a class="btn g" id="waLink" target="_blank" rel="noopener" href="https://wa.me/${esc(phone)}">فتح محادثة المستأجر</a>`:'<button class="btn p" disabled>إرسال التسوية (واتساب)</button>'}<button class="btn g" data-act="regen">إعادة توليد النص</button></div>`})()}
 <p class="hint" style="margin-top:8px">«إرسال» يفتح قائمة المشاركة في الجهاز: اختار <b>WhatsApp Business</b> (الأيقونة اللي عليها حرف B) والمحادثة، وتُرسل الصورة أو الـPDF مع نص الرسالة. لو الجهاز لا يدعم المشاركة، يُحمَّل الملف ويُنسخ النص وتفتح محادثة المستأجر لترفقه بنفسك.</p></div>
 ${(()=>{const r=calc(S),ev=S.ops.ev||{},T={km:'فرق الكيلومترات',fuel:'فرق الوقود',delay:'التأخير في تسليم السيارة'};const its=['km','fuel','delay'].filter(k=>r.by[k]);return`<div class="card"><h2>الرد على نقاط الخلاف</h2><p class="hint">لو المستأجر أو المالك اعترض على بند، ابعتله توضيح البند ده لوحده (الحسبة + صور الإثبات) على واتساب. نسخة المالك فيها الإجمالي والعمولة والصافي.</p>${its.length?`<div class="scroll"><table class="t" style="min-width:560px"><thead><tr><th>البند</th><th>القيمة</th><th>صور الإثبات</th><th></th></tr></thead><tbody>${its.map(k=>{const n=(EVK[k]||[]).reduce((t,x)=>t+((ev[x]||[]).length),0)+(k==='km'?Object.values(cxOdo(S.info.order)).filter(v=>v.img).length:0);return`<tr><td><b>${T[k]}</b></td><td dir="ltr">${fmt(r.by[k])} EGP</td><td>${n?n+' صورة':'<span style="color:var(--red)">لا توجد — أضفها من الخطوة 2</span>'}</td><td><div class="bar" style="margin:0"><button class="btn sm p" data-act="evshare" data-kind="${k}" data-who="renter">للمستأجر</button><button class="btn sm y" data-act="evshare" data-kind="${k}" data-who="owner">للمالك</button></div></td></tr>`}).join('')}</tbody></table></div>`:'<p class="hint">لا يوجد في التسوية دي فرق كيلومترات أو وقود أو تأخير.</p>'}</div>`})()}
 <div class="card"><h2>التحويل وحالة التسوية</h2>${opts&&(calc(S).state==='refund'||calc(S).state==='pay')?(()=>{const m=trMissing(S),rf=calc(S).state==='refund';return m.length?`<div class="msg w" id="trSt">⏳ <b>${rf?'لسه المبلغ ماتحوّلش للمستأجر':'لسه المستأجر ماسدّدش'}</b> — كمّل: ${m.join('، ')}</div>`:`<div class="msg o" id="trSt">✅ <b>${rf?'تم تحويل المبلغ للمستأجر':'تم سداد المبلغ'}</b> — ${fd(S.transfer.date)} · ${esc(S.transfer.method)}</div>`})():''}${opts?`<div class="fs">${F('حالة التسوية','status',{opts:opts.map(k=>[k,ST[k][0]]),free:1,rr:1})}
 ${F('تاريخ التحويل / السداد','transfer.date',{type:'date',free:1})}${F('طريقة التحويل','transfer.method',{free:1,opts:[['','— اختار —'],['تحويل بنكي','تحويل بنكي'],['فيزا','فيزا']].concat((()=>{const m=String((S.transfer||{}).method||'').trim();return m&&m!=='تحويل بنكي'&&m!=='فيزا'?[[m,m]]:[]})())})}${F('الرقم المرجعي للعملية','transfer.ref',{free:1})}</div>
 <div class="att">${(()=>{const id=S.transfer.receipt,f=ATT[id];if(!id)return'';if(!f)return'<div class="th doc">…</div>';const img=/^data:image\//.test(f.data||'');return`<div class="th${img?'':' doc'}">${img?`<img src="${f.data}" alt="">`:esc(f.name)}<button data-act="rmrc" aria-label="حذف الإيصال">×</button></div>`})()}
 ${S.transfer.receipt&&ATT[S.transfer.receipt]?'<button class="btn sm y" data-act="dlrc">تحميل الإيصال</button>':''}<label class="btn sm g">${S.transfer.receipt?'تغيير':'+ إرفاق'} إيصال التحويل البنكي<input type="file" accept="image/*,application/pdf" id="rcUp" hidden></label></div>
 <p class="hint" style="margin-top:6px">بمجرد رفع إيصال التحويل يظهر في بيان التسوية مع بيانات التحويل، وتذكر الرسالة أن المبلغ تم تحويله. ارفعه كصورة ليظهر داخل التقرير.</p><div class="bar"><button class="btn y" data-act="save">حفظ الحالة</button></div>`:'<p class="hint">تتاح الحالات اللاحقة (الإرسال، رد المبلغ، السداد، الإغلاق) بعد اعتماد التسوية.</p>'}</div>
 <div class="bar"><button class="btn g" data-act="step" data-s="3">السابق</button><button class="btn g" data-act="new">إنشاء تسوية جديدة</button></div>`}

function sumHTML(r){const ln=(a,b,c='')=>`<div class="ln ${c}"><span>${a}</span><span>${b}</span></div>`;
 let h=`<h3>ملخص التسوية</h3>`+ln('مبلغ التأمين',fmt(r.dep));if(r.credTot)h+=ln('مبالغ إضافية للمستأجر',fmt(r.credTot));
 h+=ln('إجمالي رصيد المستأجر',fmt(r.bal),'b')+ln('إجمالي الاستقطاعات',fmt(r.gross));
 if(r.discTot)h+=ln('الخصومات والإعفاءات','('+fmt(r.discTot)+')')+ln('صافي الاستقطاعات',fmt(r.netDed),'b');
 h+=`<div class="netb"><small>${NETL[r.state][0]}</small>${r.state==='even'?'':`<strong class="num">EGP ${fmt(Math.abs(r.net))}</strong>`}</div>`;
 if(r.err.length||r.req.length)h+=`<div class="msg e">${r.err.length+r.req.length} ملاحظة يجب معالجتها قبل الاعتماد</div>`;if(r.warn.length)h+=`<div class="msg w">${r.warn.length} تنبيه للمراجعة</div>`;
 return h}

let pvT;
function refresh(full){const r=calc(S);
 const side=$('#side');if(side)side.innerHTML=sumHTML(r);
 const mb=$('#mbar');if(mb)mb.innerHTML=`<div class="nv"><small>${NETL[r.state][0]}</small><strong class="num">${r.state==='even'?'0':'EGP '+fmt(Math.abs(r.net))}</strong></div>${step>1?`<button class="btn g sm" data-act="step" data-s="${step-1}">السابق</button>`:''}${step<4?`<button class="btn p sm" data-act="step" data-s="${step+1}">التالي</button>`:''}`;
 const sums={tip:r.by.tip,credits:r.credTot,fine:r.by.fine,wash:r.by.wash,km:r.by.km,fuel:r.by.fuel,delay:r.by.delay,parking:r.by.parking,damage:S.damage.reduce((t,x)=>t+RND(P(x.amount)),0),repair:S.repair.reduce((t,x)=>t+RND(P(x.amount)),0),downStd:r.x.down.a,other:r.by.other,disc:r.discTot,acc:S.acc.reduce((t,a,i)=>t+RND(P(a.excess))+RND(P(a.repair))+RND((r.x.acc[i]||{}).a||0),0)};
 document.querySelectorAll('[data-sum]:not([data-sum="ops"]):not([data-sum="owner"])').forEach(b=>{const v=sums[b.dataset.sum];b.textContent=v>0?fmt(v)+' EGP':''});
 const o=(k,h)=>{const e=document.querySelector(`[data-o="${k}"]`);if(e)e.innerHTML=h};
 o('dates',[r.x.bm>=0&&r.x.bm!=null?`مدة الحجز: ${durT(r.x.bm)} = <b>${dN(r.x.autoD)}</b>`:'',r.x.am>=0&&r.x.am!=null?`مدة الاستخدام الفعلية: ${durT(r.x.am)} = <b>${dN(r.x.actD)}</b>${r.x.actD>r.x.autoD&&r.x.autoD?` (زيادة <b>${dN(r.x.actD-r.x.autoD)}</b> — راجع قسم التأخير)`:''}`:'',r.x.due?`التسوية النهائية للتأمين بعد 14 يوم عمل: <b>${fd(iso(r.x.due))}</b>`:''].filter(Boolean).join(' · '));
 const du=$('#f_delay_units');if(du)du.placeholder=r.x.autoU?`تلقائي: ${r.x.autoU}`:'';const dEl=$('#f_info_days');if(dEl)dEl.placeholder=r.x.autoD?`تلقائي: ${r.x.autoD}`:'';
 const kmD=$('#f_km_days');if(kmD)kmD.placeholder=r.x.days?String(r.x.days):'';const kmR=$('#f_km_rate');if(kmR)kmR.placeholder=r.x.km.kr?fmt(r.x.km.kr):'';
 const km=r.x.km;o('km',km.ok?`المسافة المسموحة: <b>${fmtN(km.allowed)}</b> كم (${fmtN(km.kd)} يوم × ${fmtN(km.per)}) · المسافة الفعلية: <b>${fmtN(km.actual)}</b> كم · الإضافية: <b>${fmtN(km.extra)}</b> كم · سعر الكيلومتر: <b>${fmtR(km.perKm)}</b> ج.م${km.manual?' · <b>مُطبَّقة القيمة اليدوية</b>':''} · الإجمالي: <b>${fmt(km.amt)} EGP</b>`:km.manual?`مُطبَّقة القيمة اليدوية: <b>${fmt(km.amt)} EGP</b>`:'');
 o('delay',[r.x.lm!=null?(r.x.lm>0?`مدة التأخير: <b>${durT(r.x.lm)}</b> ← يُحتسب <b>${r.x.dlT}</b>`:'لا يوجد تأخير'):'',r.x.delayAmt?`القيمة: <b>${fmt(r.x.delayAmt)} EGP</b>`:''].filter(Boolean).join(' · '));
 {const oc=ownerCalc(S,r);o('owner',oc.rows.length?ownerTable(oc):'');const ob=document.querySelector('[data-sum="owner"]');if(ob)ob.textContent=oc.tot?'للمالك '+fmt(oc.tot):''}
 {const c=opsCalc(S.ops);o('ops',c.any?`المحصّل: <b>${fmt(c.rev)}</b> (تسليم ${fmt(c.rD)} + استلام ${fmt(c.rP)}) · المصروفات: <b>${fmt(c.exp)}</b> (تسليم ${fmt(c.eD)} + استلام ${fmt(c.eP)}) · <b style="color:${c.net<0?'var(--red)':'var(--grn)'}">${c.net<0?'خسارة':'ربح'} الريكوست: ${fmt(Math.abs(c.net))} EGP</b>`:'');const bb=document.querySelector('[data-sum="ops"]');if(bb)bb.textContent=c.any?(c.net<0?'خسارة ':'ربح ')+fmt(Math.abs(c.net)):''}
 o('down',r.x.down.d?`${fmtN(r.x.down.d)} يوم × ${fmt(P(S.down.rate))} = <b>${fmt(r.x.down.a)} EGP</b>`:'');
 S.acc.forEach((a,i)=>{const d=r.x.acc[i]||{};o('acc'+i,!d.d?'':d.paid!=null?(d.cr>0?`أيام التوقف المحتسبة ${fmtN(d.d)} وأيام الإيجار المدفوعة ${fmtN(d.paid)} — <b style="color:var(--grn)">رصيد للمستأجر ${fmt(d.cr)} EGP</b> (${fmtN(d.paid-d.d)} يوم × ${fmt(P(a.dtRate))})`:d.a>0?`أيام الإيجار المدفوعة ${fmtN(d.paid)} أقل من أيام التوقف ${fmtN(d.d)} — <b>على المستأجر ${fmt(d.a)} EGP</b> (${fmtN(d.d-d.paid)} يوم × ${fmt(P(a.dtRate))})`:'أيام الإيجار المدفوعة تغطي أيام التوقف بالظبط — مفيش فرق'):`تكلفة التوقف: ${fmtN(d.d)} يوم × ${fmt(P(a.dtRate))} = <b>${fmt(d.a)} EGP</b>`)});
 if(!full&&step===4){clearTimeout(pvT);pvT=setTimeout(drawPreview,200)}
 if(step===4&&!waEdited){const w=$('#wa');if(w)w.value=waText(S,S.lang,S.waSum)}
 updWaLink();
 if(dirty){lsSet('innvii_draft',S);const sb=$('#saveBtn');if(sb)sb.classList.add('dirty')}}
// WhatsApp links always open the company WhatsApp Business app on Android (package com.whatsapp.w4b); falls back to wa.me if it is not installed.
const isAndroid=/Android/i.test(navigator.userAgent||'');
function waUrl(phone,text){const q=(phone?'phone='+phone:'')+(text?(phone?'&':'')+'text='+encodeURIComponent(text):''),web=`https://wa.me/${phone||''}${text?'?text='+encodeURIComponent(text):''}`;
 return isAndroid?`intent://send?${q}#Intent;scheme=whatsapp;package=com.whatsapp.w4b;S.browser_fallback_url=${encodeURIComponent(web)};end`:web}
function waOpen(phone,text){const u=waUrl(phone,text);if(isAndroid)location.href=u;else window.open(u,'_blank')}
function updWaLink(){const a=$('#waLink'),w=$('#wa');if(!a||!w)return;const ph=String(S.info.phone||'').replace(/\D/g,'').replace(/^00/,'');const phone=/^01\d{9}$/.test(ph)?'2'+ph:ph;a.href=waUrl(phone,w.value)}

let pvRO;
function drawPreview(){const pv=$('#pv'),w=$('#pvw');if(!pv||!w)return;pv.innerHTML=`<div class="pvs">${reportHTML(S,S.lang,{withAcc:S.incAcc,withDmg:S.incDmg})}</div>`;scalePv();
 if(!pvRO){pvRO=new ResizeObserver(scalePv)}pvRO.disconnect();pvRO.observe(w)}
function scalePv(){const pv=$('#pv'),w=$('#pvw');if(!pv||!w)return;const s=pv.firstElementChild;if(!s)return;const avail=w.clientWidth-24;const k=Math.min(1,avail/794);s.style.transform=`scale(${k})`;s.style.transformOrigin=S.lang==='en'?'top left':'top right';pv.style.height=(s.offsetHeight*k)+'px';pv.style.direction=S.lang==='en'?'ltr':'rtl'}

/* ---------- register ---------- */
function renderRegister(){$('#view').innerHTML=`<div class="hl"><h1>سجل التسويات<small>${Store.mode==='firebase'?'قاعدة البيانات المشتركة للفريق':Store.mode==='cloud'?'محفوظة في قاعدة بيانات النظام':'محفوظة في هذا المتصفح فقط'}</small></h1><button class="btn y" data-act="new">تسوية جديدة</button></div>
 <div class="card"><div class="fs"><div class="f"><label for="q">بحث (اسم العميل / رقم الحجز)</label><input id="q" data-flt="1"></div>
 <div class="f"><label for="qf">من تاريخ</label><input id="qf" type="date" data-flt="1"></div><div class="f"><label for="qt">إلى تاريخ</label><input id="qt" type="date" data-flt="1"></div></div></div>
 <div id="aTg"></div><div id="cxPend"></div><div class="card" id="regT"></div>
 <div class="card"><h3>النسخ الاحتياطي</h3><p class="hint">تصدير جميع التسويات والمرفقات والإعدادات في ملف JSON، أو استيراد نسخة سابقة.</p><div class="bar"><button class="btn g" data-act="backup">تصدير نسخة احتياطية</button><label class="btn g">استيراد نسخة احتياطية<input type="file" accept="application/json,.json" id="imp" hidden></label></div></div>`;renderRegTable()}
function cxPending(){const have=new Set(Store.list.map(s=>normO((s.info||{}).order)).filter(Boolean)),m={};for(const d of (Store.cexp||[])){const o=normO(d.order);if(!o||have.has(o))continue;const x=m[o]||(m[o]={order:String(d.order).trim(),date:d.date||'',names:new Set(),tot:0,at:0,docs:[]});x.docs.push(d);x.names.add(d.name||cxName(d.by));x.tot+=cxDocTot(d);if(d.date&&(!x.date||d.date<x.date))x.date=d.date;x.at=Math.max(x.at,d.at||0)}return Object.values(m).sort((a,b)=>b.at-a.at)}
function drawPend(){const el=$('#cxPend');if(!el)return;const L=Store.role==='courier'?[]:cxPending();el.innerHTML=L.length?`<div class="card" style="border-color:var(--y);background:#fffbea"><h2>ريكوستات جديدة من المناديب (${L.length})</h2><p class="hint">المندوب سجّل مصروفات لحجوزات لسه مالهاش تسوية. اضغط «بدء التسوية» وكمّل البيانات — مصروفات المندوب هتظهر لوحدها في التسوية.</p><table class="t stack"><thead><tr><th>رقم الحجز</th><th>التاريخ</th><th>المندوب</th><th class="n">مصروفات المندوب</th><th>الحالة</th><th></th></tr></thead><tbody>${L.map(x=>`<tr><td data-l="رقم الحجز" dir="ltr"><b>${esc(x.order)}</b></td><td data-l="التاريخ">${fd(x.date)}</td><td data-l="المندوب">${esc([...x.names].join('، '))}</td><td data-l="المصروفات" class="n">${fmt(x.tot)}</td><td data-l="الحالة">${x.docs.every(d=>cxSt(d)==='done')?cxStChip({status:'done'}):cxStChip({status:'open'})}</td><td><button class="btn sm y" data-act="cxstart" data-o="${esc(x.order)}" data-d="${esc(x.date)}">بدء التسوية</button></td></tr>`).join('')}</tbody></table></div>`:''}
function canDelS(s){if(!s||(s.status||'draft')!=='draft')return false;if(Store.canApprove)return true;const c=(s.log||[]).find(l=>l.a==='created');return!!(c&&c.by&&c.by===Store.uid)}
function renderRegTable(){rgSub();const el=$('#regT');if(!el)return;{const ag=$('#aTg');if(ag){ag.innerHTML=Store.role==='accountant'?aTgtCard():'';if(Store.role==='accountant')setTimeout(aTgtCelebrate,300)}}const q=($('#q')?.value||'').trim().toLowerCase(),qf=$('#qf')?.value||'',qt=$('#qt')?.value||'',grp=(RGT.find(t=>t[0]===RG.t)||[])[2];
 if(RG.t==='cour'&&!q){el.style.display='none';drawPend();const pe=$('#cxPend');if(pe&&!pe.innerHTML)pe.innerHTML='<div class="card empty">مفيش ريكوستات جديدة من المناديب — كل ريكوست مندوب ليه تسوية.</div>';return}
 el.style.display='';{const pe=$('#cxPend');if(pe)pe.innerHTML=''}
 const L=Store.list.filter(s=>{const I=s.info||{};if(q&&![I.renter,I.order,s.id].some(v=>String(v||'').toLowerCase().includes(q)))return false;if(!q&&grp&&!grp.includes(s.status||'draft'))return false;if(qf&&(I.issue||'')<qf)return false;if(qt&&(I.issue||'')>qt)return false;return true}).sort((a,b)=>(b.updated||0)-(a.updated||0));
 if(!L.length){el.innerHTML=`<div class="empty">${q?'لا توجد نتائج مطابقة.':Store.list.length?'مفيش تسويات في «'+((RGT.find(t=>t[0]===RG.t)||[])[1]||'')+'».':'لا توجد تسويات محفوظة بعد.'}</div>`;return}
 const qhint=q?'<p class="hint" style="margin:0 0 8px">البحث في كل الحالات</p>':'';
 el.innerHTML=qhint+`<table class="t stack"><thead><tr><th>رقم الحجز</th><th>المستأجر</th><th>السيارة</th><th>التاريخ</th><th class="n">التأمين</th><th class="n">الاستقطاعات</th><th class="n">صافي التسوية</th><th class="n">مستحق المالك</th><th>الحالة</th><th></th></tr></thead><tbody>${L.map(s=>{const x=merge(blank(),clone(s)),r=calc(x),I=x.info;
 return`<tr class="click" data-act="open" data-id="${esc(s.id)}"><td>${esc(I.order)}</td><td class="wide">${esc(I.renter)}</td><td>${esc([I.make,I.model].filter(Boolean).join(' '))}</td><td>${fd(I.issue)}</td><td class="n">${fmt(r.dep)}</td><td class="n">${fmt(r.netDed)}</td><td class="n">${r.state==='even'?'0':(r.state==='pay'?'سداد ':'رد ')+fmt(Math.abs(r.net))}</td><td class="n">${(()=>{const oc=ownerCalc(x,r,Store.opsList.find(y=>y.id===s.id)||{});return oc.has||!oc.pend?fmt(oc.tot):'<span style="color:var(--red)">حدد العمولة</span>'})()}</td><td>${stChip(s.status)}</td><td>${canDelS(s)?`<button class="btn sm r mini" data-act="delS" data-id="${esc(s.id)}">حذف المسودة</button>`:''}</td></tr>`}).join('')}</tbody></table>`}

/* ---------- delivery / pickup ledger ---------- */
const MONTHS=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const FMODES=[['month','شهر'],['range','فترة من / إلى'],['order','رقم الريكوست'],['all','الكل']];
function fIn(F,d,o){d=String(d||'');if(F.mode==='all')return true;if(F.mode==='month')return d.slice(0,7)===(F.month||curMonth());if(F.mode==='order'){const q=normO(F.q);return!q||normO(o).includes(q)}if(F.mode==='range')return(!F.from||d>=F.from)&&(!F.to||d<=F.to);return true}
function fTxt(F){return F.mode==='all'?'كل الفترات':F.mode==='month'?'شهر '+mName(F.month||curMonth()):F.mode==='order'?(String(F.q||'').trim()?'ريكوست رقم '+esc(F.q.trim()):'كل الريكوستات'):F.mode==='range'?`من ${F.from?fd(F.from):'البداية'} إلى ${F.to?fd(F.to):'اليوم'}`:''}
function fHTML(F,k,modes){modes=modes||FMODES;const a=`data-${k}`;return`<div class="f"><label for="${k}Md">عرض حسب</label><select id="${k}Md" ${a}="mode">${modes.map(([v,l])=>`<option value="${v}"${F.mode===v?' selected':''}>${l}</option>`).join('')}</select></div>`+
 (F.mode==='month'?`<div class="f"><label for="${k}Mo">الشهر</label><input id="${k}Mo" type="month" ${a}="month" value="${esc(F.month||curMonth())}"></div>`:F.mode==='range'?`<div class="f"><label for="${k}Fr">من تاريخ</label><input id="${k}Fr" type="date" ${a}="from" value="${esc(F.from)}"></div><div class="f"><label for="${k}To">إلى تاريخ</label><input id="${k}To" type="date" ${a}="to" value="${esc(F.to)}"></div>`:F.mode==='order'?`<div class="f"><label for="${k}Q">رقم الريكوست</label><input id="${k}Q" dir="ltr" inputmode="numeric" ${a}="q" value="${esc(F.q)}" placeholder="مثال: 4333"></div>`:F.mode==='owner'?`<div class="f"><label for="${k}Q">اسم المالك أو رقمه</label><input id="${k}Q" ${a}="q" value="${esc(F.q)}"></div>`:'')}
const curMonth=()=>iso(new Date()).slice(0,7);
const mName=m=>m?MONTHS[+m.slice(5,7)-1]+' '+m.slice(0,4):'بدون تاريخ';
function opsAll(){const l=Store.opsList.map(x=>{if(x.order&&x.date)return x;const s=Store.list.find(z=>z.id===x.id),I=(s&&s.info)||{};return Object.assign({},x,{order:x.order||String(I.order||'').trim(),renter:x.renter||String(I.renter||'').trim(),car:x.car||[I.make,I.model].filter(Boolean).join(' '),date:x.date||String(I.start||'').slice(0,10)||I.issue||''})});for(const s of Store.list){if(!RND(P((s.tip||{}).amount))||l.some(x=>x.id===s.id))continue;const I=s.info||{};l.push({id:s.id,order:String(I.order||'').trim(),renter:String(I.renter||'').trim(),car:[I.make,I.model].filter(Boolean).join(' '),date:String(I.start||'').slice(0,10)||I.issue||''})}
 for(const e of cxAll()){if(e.side==='owner')continue;const o=normO(e.order);if(!o||l.some(x=>normO(x.order)===o))continue;const s=Store.list.find(z=>normO((z.info||{}).order)===o),I=(s&&s.info)||{};l.push({id:s?s.id:'cx_'+o,order:String(e.order).trim(),renter:String(I.renter||'').trim(),car:[I.make,I.model].filter(Boolean).join(' '),date:s?(String(I.start||'').slice(0,10)||I.issue||''):(e.date||'')})}return l}
function opsData(){const rows=opsAll().map(x=>Object.assign({},x,{c:opsCalc(x)})).filter(x=>x.c.any).filter(x=>{return rpIn(x.date,x.order)}).sort((a,b)=>String(a.date).localeCompare(String(b.date))||String(a.order).localeCompare(String(b.order)));
 const T=rows.reduce((t,x)=>({rev:t.rev+x.c.rev,exp:t.exp+x.c.exp,net:t.net+x.c.net,win:t.win+(x.c.net>0?x.c.net:0),loss:t.loss+(x.c.net<0?-x.c.net:0)}),{rev:0,exp:0,net:0,win:0,loss:0});
 const months=[...new Set(rows.map(x=>String(x.date).slice(0,7)))].map(m=>{const r=rows.filter(x=>String(x.date).slice(0,7)===m);return{m,n:r.length,rev:r.reduce((t,x)=>t+x.c.rev,0),exp:r.reduce((t,x)=>t+x.c.exp,0),net:r.reduce((t,x)=>t+x.c.net,0)}});return{rows,T,months}}
const OCOLS=[['revD','إيراد التسليم'],['revP','إيراد الاستلام'],['tip','إكرامية المندوب'],['fuel','بنزين'],['toll','كارتات'],['trans','مواصلات'],['other','مصروفات أخرى'],['exp','إجمالي المصروفات'],['net','ربح الريكوست']];
function opsItems(x){const g=v=>RND(P(v)),r=x.rows||{},it={revD:g(x.revD),revP:g(x.revP)};const tS=tipOf(x);OPSR.forEach(([k])=>{const q=r[k]||{};it[k]=k==='tip'?(tS||g(q.d)+g(q.p)):(cxCell(x.order,k,'d')||g(q.d))+(cxCell(x.order,k,'p')||g(q.p))});it.other=(x.extra||[]).reduce((t,e)=>t+g(e.d)+g(e.p),0)+cxOther(x.order).reduce((t,e)=>t+cxAmt(e),0);const c=opsCalc(x);it.exp=c.exp;it.net=c.net;return it}
function sumItems(rows){const t={};OCOLS.forEach(([k])=>t[k]=0);rows.forEach(x=>{const it=opsItems(x);OCOLS.forEach(([k])=>t[k]+=it[k])});return t}
function drawOps(){const el=$('#opsT');if(!el)return;const d=opsData();
 if(Store.opsErr&&!d.rows.length){el.innerHTML='<div class="msg e">تعذر تحميل بيانات التسليم والاستلام من قاعدة البيانات — حدّث قواعد الحماية من «الإعدادات».</div>';return}
 if(!d.rows.length){el.innerHTML='<div class="card empty">لا توجد ريكوستات بها مبالغ تسليم أو استلام في '+rpPeriod()+'. المبالغ بتتسجل من صفحة التسوية ← الخطوة 2 ← «التسليم والاستلام».</div>';return}
 const cell=(k,v)=>`<td class="n"${k==='net'?` style="font-weight:700;color:${v<0?'var(--red)':'var(--grn)'}"`:k==='exp'?' style="font-weight:600"':''}>${v?fmtS(v):(k==='net'?'0':'—')}</td>`;
 let tb='',grand=sumItems(d.rows);
 for(const M of d.months){const mr=d.rows.filter(y=>String(y.date).slice(0,7)===M.m);
  tb+=`<tr><td colspan="${3+OCOLS.length}" style="background:#111;color:#fff;font-weight:700">${mName(M.m)} — ${mr.length} ريكوست</td></tr>`;
  for(const x of mr){const it=opsItems(x);tb+=`<tr class="click" data-act="open" data-id="${esc(x.id)}"><td style="white-space:nowrap">${fd(x.date)}</td><td>${esc(x.order)}</td><td>${esc(x.renter)}</td>${OCOLS.map(([k])=>cell(k,it[k])).join('')}</tr>`}
  const t=sumItems(mr);tb+=`<tr class="b" style="background:#fff5d1"><td colspan="3">إجمالي ${mName(M.m)}</td>${OCOLS.map(([k])=>cell(k,t[k])).join('')}</tr>`;
  tb+=`<tr class="b" style="background:var(--y)"><td colspan="${3+OCOLS.length-1}">${t.net<0?'صافي خسارة':'صافي ربح المكتب المستحق عن'} ${mName(M.m)}</td><td class="n" style="font-size:16px">${fmtS(t.net)}</td></tr>`}
 if(d.months.length>1)tb+=`<tr class="b" style="background:#e7e7e2"><td colspan="3">إجمالي الفترة</td>${OCOLS.map(([k])=>cell(k,grand[k])).join('')}</tr>`;
 el.innerHTML=`<div class="card" style="padding:12px"><div class="scroll"><table class="t" style="min-width:1100px;font-size:13.5px"><thead><tr><th>التاريخ</th><th>الريكوست</th><th>المستأجر</th>${OCOLS.map(([k,l])=>`<th class="n"${k==='net'||k==='exp'?' style="color:#111;font-weight:700"':''}>${l}</th>`).join('')}</tr></thead><tbody>${tb}</tbody></table></div>
 <p class="hint" style="margin-top:8px">كل مصروف = تسليم + استلام. ربح الريكوست = (إيراد التسليم + إيراد الاستلام) − إجمالي المصروفات. صافي الشهر = مجموع أرباح ريكوستات الشهر. (الأرقام بين قوسين = خسارة) — اضغط على أي ريكوست لفتح تسويته.</p></div>`}
function opsReportHTML(){const d=opsData(),th='style="text-align:right;padding:6px 4px;border-bottom:1.5px solid #111;font-size:10.5px;color:#333;vertical-align:bottom"',thn='style="text-align:left;padding:6px 4px;border-bottom:1.5px solid #111;font-size:10.5px;color:#333;vertical-align:bottom"',td='style="padding:5px 4px;border-bottom:1px solid #e3e3e3;font-size:11px"',tn=(b)=>`style="padding:5px 4px;border-bottom:1px solid #e3e3e3;font-size:11px;text-align:left;white-space:nowrap;${b?'font-weight:700':''}" dir="ltr"`;
 const cell=(k,v)=>`<td ${tn(k==='net'||k==='exp')}>${v?fmtS(v):(k==='net'?'0':'—')}</td>`;let rows='';
 for(const M of d.months){const mr=d.rows.filter(y=>String(y.date).slice(0,7)===M.m);rows+=`<tr data-b><td colspan="${3+OCOLS.length}" style="padding:10px 4px 5px;font-weight:700;font-size:12.5px;border-bottom:1.5px solid #111">${mName(M.m)} — ${mr.length} ريكوست</td></tr>`;
  for(const x of mr){const it=opsItems(x);rows+=`<tr data-b><td ${td}>${fd(x.date)}</td><td ${td}>${esc(x.order)}</td><td ${td}>${esc(x.renter)}</td>${OCOLS.map(([k])=>cell(k,it[k])).join('')}</tr>`}
  const t=sumItems(mr);rows+=`<tr data-b style="background:#fff5d1"><td colspan="3" style="padding:6px 4px;font-weight:700;font-size:11.5px">إجمالي ${mName(M.m)}</td>${OCOLS.map(([k])=>`<td ${tn(true)}>${t[k]?fmtS(t[k]):'0'}</td>`).join('')}</tr>
  <tr data-b style="background:var(--y)"><td colspan="${3+OCOLS.length-1}" style="padding:8px 6px;font-weight:700;font-size:12.5px">${t.net<0?'صافي خسارة':'صافي ربح المكتب المستحق عن'} ${mName(M.m)}</td><td style="padding:8px 6px;font-weight:700;font-size:13px;text-align:left" dir="ltr">EGP ${fmtS(t.net)}</td></tr>`}
 const logo=/^data:image\//.test(SET.logo||'')?`<img src="${SET.logo}" alt="Innvii">`:`<div class="sh-name">Innvii</div>`;const g=sumItems(d.rows);
 return`<div class="sheet" dir="rtl" style="width:1123px;padding:40px 44px 30px"><div class="sh-hd" data-b><div class="sh-logo">${logo}</div><div class="sh-tt"><h1>Innvii | تقرير التسليم والاستلام</h1><div class="sub">${rpPeriod()} · تاريخ الطباعة ${fd(iso(new Date()))}</div></div></div>
 <table style="width:100%;border-collapse:collapse;margin-top:16px"><thead><tr data-b><th ${th}>التاريخ</th><th ${th}>الريكوست</th><th ${th}>المستأجر</th>${OCOLS.map(([k,l])=>`<th ${thn}>${l}</th>`).join('')}</tr></thead><tbody>${rows||`<tr><td colspan="${3+OCOLS.length}" ${td}>لا توجد بيانات</td></tr>`}</tbody></table>
 ${d.months.length>1?`<div class="sh-sec" data-b><div class="sh-row tot"><div class="l">صافي الفترة (${d.months.length} شهور)</div><div class="a" dir="ltr">EGP ${fmtS(g.net)}</div></div></div>`:''}
 <div class="sh-ft" data-b><span>تقرير داخلي — لا يُرسل للعملاء · ربح الريكوست = إيراد التسليم والاستلام − إجمالي المصروفات</span><span dir="ltr">innvii-rent.com</span></div></div>`}
function opsFormHTML(){const o=S.ops,c=opsCalc(o),I=S.info,v=x=>{const n=RND(P(x));return n?fmt(n):'—'};const td='style="padding:8px 6px;border:1px solid #bbb;font-size:13px"',tn='style="padding:8px 6px;border:1px solid #bbb;font-size:13px;text-align:center" dir="ltr"',th='style="padding:8px 6px;border:1px solid #bbb;font-size:12.5px;background:#f3f3f0"';
 const logo=/^data:image\//.test(SET.logo||'')?`<img src="${SET.logo}" alt="Innvii">`:`<div class="sh-name">Innvii</div>`;
 return`<div class="sheet" dir="rtl"><div class="sh-hd" data-b><div class="sh-logo">${logo}</div><div class="sh-tt"><h1>نموذج مصروفات التسليم والاستلام</h1><div class="sub">داخلي</div></div></div>
 <table style="width:100%;border-collapse:collapse;margin-top:18px" data-b><tr><td ${th}>رقم الريكوست</td><td ${td}>${esc(I.order)}</td><td ${th}>اسم المستأجر</td><td ${td}>${esc(I.renter)}</td></tr><tr><td ${th}>تاريخ الريكوست</td><td ${td} dir="ltr">${fd(String(I.start||'').slice(0,10)||o.date)}</td><td ${th}>العربية</td><td ${td}>${esc([I.make,I.model].filter(Boolean).join(' '))}${I.plate?' — '+esc(I.plate):''}</td></tr></table>
 <table style="width:100%;border-collapse:collapse;margin-top:16px" data-b><tr><td ${th}>البند</td><td ${th}>تسليم</td><td ${th}>استلام</td><td ${th}>الإجمالي</td></tr>
 <tr><td ${td}><b>المبلغ المحصّل</b></td><td ${tn}>${v(o.revD)}</td><td ${tn}>${v(o.revP)}</td><td ${tn}><b>${fmt(c.rev)}</b></td></tr>
 ${OPSR.map(([k,l])=>{if(k==='tip'&&c.tS)return`<tr><td ${td}>${esc(l)} (تُسلَّم للمندوب)</td><td ${tn}>—</td><td ${tn}>${fmt(c.tS)}</td><td ${tn}>${fmt(c.tS)}</td></tr>`;const r=o.rows[k]||{};const dd=k==='tip'?RND(P(r.d)):(cxCell(I.order,k,'d')||RND(P(r.d))),pp=k==='tip'?RND(P(r.p)):(cxCell(I.order,k,'p')||RND(P(r.p)));return`<tr><td ${td}>${esc(l)}</td><td ${tn}>${dd?fmt(dd):'—'}</td><td ${tn}>${pp?fmt(pp):'—'}</td><td ${tn}>${fmt(dd+pp)}</td></tr>`}).join('')}
 ${cxOther(I.order).map(e=>`<tr><td ${td}>${esc(cxLbl(e))} — المندوب ${esc(e.name||cxName(e.by))}</td><td ${tn}>${e.task==='p'?'—':fmt(cxAmt(e))}</td><td ${tn}>${e.task==='p'?fmt(cxAmt(e)):'—'}</td><td ${tn}>${fmt(cxAmt(e))}</td></tr>`).join('')}
 ${o.extra.map(x=>`<tr><td ${td}>${esc(x.desc||'مصروف آخر')}</td><td ${tn}>${v(x.d)}</td><td ${tn}>${v(x.p)}</td><td ${tn}>${fmt(RND(P(x.d))+RND(P(x.p)))}</td></tr>`).join('')}
 <tr><td ${td}><b>إجمالي المصروفات</b></td><td ${tn}>${fmt(c.eD)}</td><td ${tn}>${fmt(c.eP)}</td><td ${tn}><b>${fmt(c.exp)}</b></td></tr>
 <tr><td ${td}><b>الصافي</b></td><td ${tn}>${fmtS(c.nD)}</td><td ${tn}>${fmtS(c.nP)}</td><td ${tn}><b>${fmtS(c.net)}</b></td></tr></table>
 <div class="sh-net" data-b><div class="nl">${c.net<0?'خسارة الريكوست':'ربح الريكوست'}</div><div class="v" dir="ltr">EGP ${fmt(Math.abs(c.net))}</div></div>
 ${String(o.notes||'').trim()?`<div class="sh-sec" data-b><div class="sh-h"><span>ملاحظات</span></div><div class="sh-notes">${esc(o.notes.trim())}</div></div>`:''}
 <div class="sh-ft" data-b><span>تقرير داخلي — لا يُرسل للعملاء</span><span dir="ltr">${esc(I.order||'')}</span></div></div>`}
async function exportInternal(html,name,land){toast('جارٍ تجهيز الملف…');try{const c=await capture(html);await saveFile(name,toPDF(c,land))}catch(e){toast(e&&e.message==='libs'?'تعذر تحميل مكتبة التصدير — تحقق من الاتصال':'تعذر إنشاء الملف')}}

/* ---------- owner dues ledger ---------- */
const OW={mode:'all',month:'',from:'',to:'',q:'',st:'due'};
const OWMODES=[['all','الكل'],['month','شهر'],['range','فترة من / إلى'],['order','رقم الريكوست'],['owner','اسم المالك']];
function fmtPhone(v){let d=String(v||'').replace(/\D/g,'');if(!d)return'';if(d.startsWith('00'))d=d.slice(2);if(/^20(1\d{9})$/.test(d))d='0'+d.slice(2);if(/^01\d{9}$/.test(d))return`${d.slice(0,4)} ${d.slice(4,7)} ${d.slice(7)}`;return'+'+d.replace(/(\d{3})(?=\d)/g,'$1 ')}
const waNum=v=>{let d=String(v||'').replace(/\D/g,'').replace(/^00/,'');return/^01\d{9}$/.test(d)?'2'+d:d};
const phoneChip=v=>v?`<a class="phone" href="${waUrl(waNum(v))}" target="_blank" rel="noopener" title="فتح محادثة واتساب"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#1f8f4e" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7a2.8 2.8 0 0 0 1.8-1.3 2.3 2.3 0 0 0 .2-1.3c-.1-.1-.2-.2-.5-.3Z"/></svg>${fmtPhone(v)}</a>`:'';
function ownerData(){const out=[];for(const s0 of Store.list){if(!LOCKED.includes(s0.status))continue;const s=merge(blank(),clone(s0)),opd=Store.opsList.find(x=>x.id===s0.id)||{},r=calc(s),o=ownerCalc(s,r,opd);if(!o.tot&&!o.pend)continue;const I=s.info,pay=opd.ownerPay||null;
  out.push({id:s.id,date:String(I.start||'').slice(0,10)||I.issue||'',order:String(I.order||'').trim(),renter:String(I.renter||'').trim(),car:[I.make,I.model].filter(Boolean).join(' '),plate:I.plate||'',owner:o.name||'بدون اسم مالك',phone:o.phone,pct:o.pct,has:o.has,due:o.tot,comm:o.comm,o,pay})}
 const q=String(OW.q||'').trim().toLowerCase();const rows=out.filter(x=>(OW.mode==='owner'?(!q||[x.owner,x.phone].some(v=>String(v).toLowerCase().includes(q))):fIn(OW,x.date,x.order))&&(OW.st==='all'||(OW.st==='due'?!x.pay:!!x.pay))).sort((a,b)=>a.owner.localeCompare(b.owner,'ar')||a.date.localeCompare(b.date));
 const groups=[...new Set(rows.map(x=>x.owner))].map(n=>{const g=rows.filter(x=>x.owner===n);return{n,g,phone:(g.find(x=>x.phone)||{}).phone||'',due:g.reduce((t,x)=>t+x.due,0),paid:g.filter(x=>x.pay).reduce((t,x)=>t+x.due,0),miss:g.some(x=>!x.has||!x.phone||x.owner==='بدون اسم مالك')}});
 return{rows,groups,due:rows.reduce((t,x)=>t+x.due,0),paid:rows.filter(x=>x.pay).reduce((t,x)=>t+x.due,0)}}
function renderOwners(){$('#view').innerHTML=`<div class="hl"><h1>مستحقات الملاك<small>من التسويات المعتمدة — الغسيل والوقود والتلفيات والحوادث والمخالفات كاملة، والكيلومترات والتأخير بعد عمولة كل ريكوست</small></h1><button class="btn y" data-act="ownpdf">طباعة كشف (PDF)</button></div>
 <div class="card"><div class="fs">${fHTML(OW,'ow',OWMODES)}
 <div class="f"><label for="ws">الحالة</label><select id="ws" data-ow="st"><option value="due"${OW.st==='due'?' selected':''}>لم يُحوَّل بعد</option><option value="paid"${OW.st==='paid'?' selected':''}>تم التحويل</option><option value="all"${OW.st==='all'?' selected':''}>الكل</option></select></div></div></div><div id="owT"></div>`;drawOwners()}
function drawOwners(){const el=$('#owT');if(!el)return;const d=ownerData();
 const kp=(l,v,c)=>`<div class="card" style="margin:0;padding:14px"><div class="hint">${l}</div><div class="num" style="font-size:22px;font-weight:700;${c?`color:${c}`:''}">${v}</div></div>`;
 let h=`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-bottom:12px">${kp('إجمالي مستحقات الملاك',fmt(d.due))}${kp('تم تحويله',fmt(d.paid),'var(--grn)')}${kp('المتبقي للتحويل',fmt(d.due-d.paid),d.due-d.paid?'var(--red)':'')}</div>`;
 if(!d.rows.length){el.innerHTML=h+'<div class="card empty">لا توجد مستحقات بهذه الفلاتر. المستحقات تظهر بعد اعتماد التسوية، وبيانات المالك ونسبة العمولة تُكتب في الخطوة 1 من التسوية.</div>';return}
 el.innerHTML=h+d.groups.map(G=>{const batches=[...new Set(G.g.filter(x=>x.pay&&x.pay.batch).map(x=>x.pay.batch))];return`<div class="card"><div style="display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;margin-bottom:8px"><h2 style="margin:0;margin-inline-end:auto;display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px">${esc(G.n)}${phoneChip(G.phone)}</h2><span class="chip">${G.g.length} ريكوست</span><span class="num">المستحق: <b>${fmt(G.due)}</b></span><span class="num" style="color:var(--red)">المتبقي: <b>${fmt(G.due-G.paid)}</b></span>${G.due-G.paid&&!G.miss?`<button class="btn sm y" data-act="ownpayall" data-n="${esc(G.n)}">تحويل كل المتبقي</button>`:''}</div>
 ${G.miss?'<div class="msg e">بعض الريكوستات ينقصها اسم المالك أو رقم واتسابه أو نسبة العمولة — افتح الريكوست وأكمل «بيانات مالك السيارة» في الخطوة 1.</div>':''}
 <table class="t stack"><thead><tr><th>التاريخ</th><th>الحجز</th><th>السيارة</th><th>المستأجر</th><th class="n">العمولة</th><th class="n">المستحق للمالك</th><th>التحويل</th><th></th></tr></thead><tbody>${G.g.map(x=>`<tr><td>${fd(x.date)}</td><td><a href="#" data-act="open" data-id="${esc(x.id)}">${esc(x.order)}</a></td><td>${esc(x.car)}${x.plate?' — '+esc(x.plate):''}</td><td>${esc(x.renter)}</td><td class="n">${x.has?fmtN(x.pct)+'%':'<span style="color:var(--red)">غير محددة</span>'}</td><td class="n"><b>${fmt(x.due)}</b></td><td>${x.pay?`<span class="chip paid">تم ${fd(x.pay.date)}</span>${x.pay.ref?` <span class="hint">${esc(x.pay.ref)}</span>`:''}`:'<span class="chip await_refund">مستحق</span>'}</td><td>${x.pay?`<button class="btn sm y" data-act="ownsend" data-b="${esc(x.pay.batch||'')}" data-id="${esc(x.id)}">إرسال للمالك</button> <button class="btn sm g" data-act="ownunpay" data-id="${esc(x.id)}">إلغاء</button>`:(x.has&&x.phone&&x.owner!=='بدون اسم مالك'?`<button class="btn sm g" data-act="ownpay" data-id="${esc(x.id)}">تسجيل التحويل</button>`:`<button class="btn sm g" data-act="open" data-id="${esc(x.id)}">أكمل البيانات</button>`)}</td></tr>`).join('')}</tbody></table></div>`}).join('')}
function ownPayDlg(ids,label){modal(`<h3 style="margin-top:0">تسجيل تحويل بنكي لمالك السيارة</h3><p class="hint">${esc(label)}</p><div class="fs"><div class="f"><label for="opd">تاريخ التحويل</label><input id="opd" type="date" value="${iso(new Date())}"></div><div class="f"><label for="opr">الرقم المرجعي للتحويل البنكي</label><input id="opr" dir="ltr"></div></div>
 <div class="f" style="margin-top:12px"><label for="opf">صورة إيصال التحويل البنكي <span class="req">*</span></label><input id="opf" type="file" accept="image/*,application/pdf"></div><div class="bar"><button class="btn y" id="opOk">حفظ التحويل</button><button class="btn g" data-act="close">إلغاء</button></div>`);
 $('#opOk').onclick=async()=>{const date=$('#opd').value,ref=$('#opr').value.trim(),f=$('#opf').files[0];if(!date){toast('اختر تاريخ التحويل');return}if(!f){toast('ارفع صورة إيصال التحويل');return}if(f.type==='application/pdf'&&f.size>170000){toast('ملف PDF كبير — ارفع الإيصال كصورة');return}
  closeModal();toast('جارٍ الحفظ…');try{const data=await compress(f),rid='att_'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);ATT[rid]={name:f.name,type:f.type,data};await Store.putAtt(rid,ATT[rid]);const batch='pay_'+Date.now().toString(36);
  for(const id of ids){const cur=Store.opsList.find(x=>x.id===id)||{id};await Store.putOps(Object.assign(clone(cur),{id,ownerPay:{date,ref,method:'تحويل بنكي',receipt:rid,batch,by:Store.uid||'',at:Date.now()}}))}toast('تم تسجيل التحويل — اضغط «إرسال للمالك»');drawOwners()}catch(e){toast(e&&e.code==='permission-denied'?'لا توجد صلاحية':'تعذر الحفظ')}}}
function ownerBatch(batch,id){const d=ownerData(),all=[];for(const s0 of Store.list){const opd=Store.opsList.find(x=>x.id===s0.id)||{};if(!opd.ownerPay)continue;if(batch?opd.ownerPay.batch===batch:s0.id===id){const s=merge(blank(),clone(s0));all.push({s,opd,o:ownerCalc(s,calc(s),opd)})}}return all}
function ownerStmtHTML(items){const p0=items[0].opd.ownerPay,name=items[0].o.name,tot=items.reduce((t,x)=>t+x.o.tot,0),rc=ATT[p0.receipt];
 const td='style="padding:6px 4px;border-bottom:1px solid #e3e3e3;font-size:12.5px"',tn='style="padding:6px 4px;border-bottom:1px solid #e3e3e3;font-size:12.5px;text-align:left;white-space:nowrap" dir="ltr"',th='style="text-align:right;padding:6px 4px;border-bottom:1.5px solid #111;font-size:11.5px;color:#333"',thn='style="text-align:left;padding:6px 4px;border-bottom:1.5px solid #111;font-size:11.5px;color:#333"';
 const logo=/^data:image\//.test(SET.logo||'')?`<img src="${SET.logo}" alt="Innvii">`:`<div class="sh-name">Innvii</div>`;
 return`<div class="sheet" dir="rtl"><div class="sh-hd" data-b><div class="sh-logo">${logo}</div><div class="sh-tt"><h1>Innvii | كشف مستحقات مالك السيارة</h1><div class="sub">Owner Payout Statement</div></div></div>
 <div class="sh-meta" data-b><div><span class="k">مالك السيارة</span><span class="v">${esc(name)}</span></div><div><span class="k">تاريخ التحويل</span><span class="v" dir="ltr">${fd(p0.date)}</span></div><div><span class="k">طريقة التحويل</span><span class="v">تحويل بنكي</span></div>${p0.ref?`<div><span class="k">الرقم المرجعي</span><span class="v" dir="ltr">${esc(p0.ref)}</span></div>`:''}</div>
 ${items.map(x=>{const I=x.s.info;return`<div class="sh-sec"><div class="sh-h" data-b><span>${esc(['حجز '+I.order,[I.make,I.model].filter(Boolean).join(' '),I.plate,I.start?fd(I.start):''].filter(Boolean).join(' — '))}</span><span>EGP</span></div><table style="width:100%;border-collapse:collapse"><thead><tr data-b><th ${th}>البند</th><th ${th}>الاحتساب</th><th ${thn}>المحصّل</th><th ${thn}>المستحق لك</th></tr></thead><tbody>${x.o.rows.filter(r=>r.v).map(r=>`<tr data-b><td ${td}>${esc(r.ar)}${r.m==='cx'&&r.d?' — '+esc(r.d):''}</td><td ${td}>${r.m==='comm'?`بعد خصم عمولة ${fmtN(x.o.pct)}%`:r.m==='cx'?'مصروف على السيارة':'كامل القيمة'}</td><td ${tn}>${r.m==='cx'?'—':fmt(r.amt)}</td><td ${tn}>${r.v<0?'−'+fmt(-r.v):fmt(r.v)}</td></tr>`).join('')}</tbody></table><div class="sh-row tot" data-b><div class="l">مستحقك عن هذا الحجز</div><div class="a" dir="ltr">${fmt(x.o.tot)}</div></div></div>`}).join('')}
 <div class="sh-net" data-b><div class="nl">إجمالي المبلغ المحوّل لحضرتك${p0.date?`<div class="dn">تحويل بنكي بتاريخ ${fd(p0.date)}</div>`:''}</div><div class="v" dir="ltr">EGP ${fmt(tot)}</div></div>
 ${rc&&/^data:image\//.test(rc.data||'')?`<div class="sh-sec"><div class="sh-h" data-b><span>إيصال التحويل البنكي</span></div><div class="sh-rc" data-b><img src="${rc.data}" alt=""></div></div>`:''}
 <div class="sh-ft" data-b><span>شكرًا لشراكتك مع Innvii</span><span dir="ltr">innvii-rent.com</span></div></div>`}
function ownerMsg(items){const p0=items[0].opd.ownerPay,name=items[0].o.name,tot=items.reduce((t,x)=>t+x.o.tot,0);const L=[`الأستاذ/ ${name}`,'','تحية طيبة من فريق Innvii.','',`تم تحويل مستحقات حضرتك بتحويل بنكي بتاريخ ${fd(p0.date)}${p0.ref?' — الرقم المرجعي: '+p0.ref:''} عن الحجوزات التالية:`];
 items.forEach(x=>{const I=x.s.info;{const car=[I.make,I.model].filter(Boolean).join(' ');L.push(`• حجز ${I.order}${car?' ('+car+')':''}: ${fmt(x.o.tot)} EGP`)}});L.push('',`*إجمالي المبلغ المحوّل: ${fmt(tot)} EGP*`,'','مرفق كشف المستحقات وإيصال التحويل.','','شكرًا لشراكتك مع Innvii.','innvii-rent.com');return L.join('\n')}
async function ownSend(batch,id){const items=ownerBatch(batch,id);if(!items.length){toast('لا يوجد تحويل مسجل');return}const rid=items[0].opd.ownerPay.receipt;if(rid&&!ATT[rid]){const a=await Store.getAtt(rid);if(a)ATT[rid]=a}
 const text=ownerMsg(items),ph0=String(items[0].o.phone||'').replace(/\D/g,'').replace(/^00/,''),phone=/^01\d{9}$/.test(ph0)?'2'+ph0:ph0;toast('جارٍ تجهيز الكشف…');let blob;
 try{const c=await capture(ownerStmtHTML(items));blob=await new Promise(res=>c.canvas.toBlob(res,'image/png'))}catch(e){toast(e&&e.message==='libs'?'تعذر تحميل مكتبة التصدير — تحقق من الاتصال':'تعذر إنشاء الكشف');return}
 const name=`Innvii-Owner-${items.map(x=>x.s.info.order).join('-').replace(/[^\w-]/g,'')}.png`,file=new File([blob],name,{type:'image/png'});let shared=false;
 try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],text});shared=true}}catch(e){if(e&&e.name==='AbortError'){toast('تم إلغاء الإرسال');return}}
 if(!shared){try{await navigator.clipboard.writeText(text)}catch(e){}await saveFile(name,blob,true);waOpen(phone,text);toast('تم تحميل الكشف — أرفقه في محادثة المالك')}}
function ownerReportHTML(){const d=ownerData(),th='style="text-align:right;padding:6px 4px;border-bottom:1.5px solid #111;font-size:11px;color:#333"',thn='style="text-align:left;padding:6px 4px;border-bottom:1.5px solid #111;font-size:11px;color:#333"',td='style="padding:6px 4px;border-bottom:1px solid #e3e3e3;font-size:12px"',tn='style="padding:6px 4px;border-bottom:1px solid #e3e3e3;font-size:12px;text-align:left;white-space:nowrap" dir="ltr"';
 const logo=/^data:image\//.test(SET.logo||'')?`<img src="${SET.logo}" alt="Innvii">`:`<div class="sh-name">Innvii</div>`;
 const per=[OW.mode==='owner'?(OW.q?'المالك: '+esc(OW.q):''):OW.mode==='all'?'':fTxt(OW),OW.st==='due'?'المستحقات غير المحوّلة':OW.st==='paid'?'المحوّل':'كل المستحقات',OW.q?'بحث: '+esc(OW.q):''].filter(Boolean).join(' · ');
 return`<div class="sheet" dir="rtl"><div class="sh-hd" data-b><div class="sh-logo">${logo}</div><div class="sh-tt"><h1>Innvii | كشف مستحقات ملاك السيارات</h1><div class="sub">${per} · ${fd(iso(new Date()))}</div></div></div>
 ${d.groups.map(G=>`<div class="sh-sec"><div class="sh-h" data-b><span>${esc(G.n)}${G.phone?` — <span dir="ltr">${fmtPhone(G.phone)}</span>`:''}</span><span>EGP</span></div><table style="width:100%;border-collapse:collapse"><thead><tr data-b><th ${th}>التاريخ</th><th ${th}>الحجز</th><th ${th}>السيارة</th><th ${thn}>العمولة</th><th ${thn}>المستحق</th><th ${th}>التحويل</th></tr></thead><tbody>${G.g.map(x=>`<tr data-b><td ${td}>${fd(x.date)}</td><td ${td}>${esc(x.order)}</td><td ${td}>${esc(x.car)}</td><td ${tn}>${x.has?fmtN(x.pct)+'%':'—'}</td><td ${tn}>${fmt(x.due)}</td><td ${td}>${x.pay?'تم '+fd(x.pay.date):'مستحق'}</td></tr>`).join('')}</tbody></table>
 <div class="sh-row" data-b><div class="l">إجمالي المستحق</div><div class="a" dir="ltr">${fmt(G.due)}</div></div><div class="sh-row tot" data-b><div class="l">المتبقي للتحويل</div><div class="a" dir="ltr">${fmt(G.due-G.paid)}</div></div></div>`).join('')||'<p>لا توجد بيانات</p>'}
 <div class="sh-net" data-b><div class="nl">إجمالي المتبقي للتحويل للملاك</div><div class="v" dir="ltr">EGP ${fmt(d.due-d.paid)}</div></div>
 <div class="sh-ft" data-b><span>تقرير داخلي</span><span dir="ltr">innvii-rent.com</span></div></div>`}

/* ---------- page permissions (admin chooses what each user sees) ---------- */
const PAGES=[['new','تسوية جديدة'],['register','سجل التسويات'],['sched','جدول التسليمات'],['owners','مستحقات الملاك'],['custody','عُهد المناديب'],['reports','التقارير'],['acc','الحسابات'],['db','قاعدة البيانات']];
const isAdm=()=>!Store.db||Store.mode!=='firebase'||Store.role==='admin'||Store.role==='cfo';
const isFin=()=>!Store.db||Store.mode!=='firebase'||Store.role==='admin'||Store.role==='cfo';
function permDef(role){const pg=PAGES.map(([k])=>k).filter(k=>k!=='acc'),rp=RTYPES.map(([k])=>k);return role==='accountant'?{pages:pg,reports:['ops']}:{pages:pg,reports:rp}}
function permOf(em,role){const P=((FB.roles||{}).perms||{})[em],d=permDef(role);return{pages:Array.isArray(P&&P.pages)?P.pages:d.pages,reports:Array.isArray(P&&P.reports)?P.reports:d.reports}}
function myPerm(){if(isAdm())return{pages:PAGES.map(([k])=>k),reports:RTYPES.map(([k])=>k)};return permOf(Store.uid,Store.role)}
const canPage=k=>k==='acc'?isFin():myPerm().pages.includes(k);
const VIEWKEY={register:'register',sched:'sched',owners:'owners',custody:'custody',reports:'reports',acc:'acc'};
function viewOk(v){if(v==='acc')return isFin();if(v==='pay')return!!Store.canApprove&&Store.role!=='accountant'&&Store.role!=='courier';if(isAdm())return true;if(v==='editor')return canPage('new')||canPage('register');if(v==='settings')return canPage('db');const k=VIEWKEY[v];return!k||canPage(k)}
function navPerm(){if(Store.role==='courier')return;const m={nNew:'new',nReg:'register',nSch:'sched',nOwn:'owners',nCus:'custody',nRep:'reports',nAcc:'acc'};for(const[id,k] of Object.entries(m)){const b=$('#'+id);if(b)b.style.display=canPage(k)?'':'none'}const st=$('#nSet');if(st)st.style.display=isAdm()||canPage('db')?'':'none';const np=$('#nPay');if(np)np.style.display=viewOk('pay')?'':'none'}
function permCard(){const R=FB.roles||{},E=Object.entries(R.emails||{}).filter(([e,r])=>r!=='courier'&&r!=='cfo');
 if(!E.length)return'<div class="card"><p class="hint">لا يوجد مستخدمين غير المناديب. أضف المستخدمين من «المستخدمون والصلاحيات».</p></div>';
 return`<div class="card"><h2>صلاحيات الصفحات</h2><p class="hint">علّم على اللي يظهر لكل مستخدم. التغيير بيظهر عنده أول ما يفتح التطبيق تاني. المناديب ثابتين على شاشة «المهام». حساب Innvii والمدير المالي بيشوفوا كل حاجة دايمًا، وصفحة «الحسابات» ليهم هما بس.</p></div>`+
 E.map(([e,r])=>{const P=permOf(e,r),nm=(R.names||{})[e]||e;return`<div class="card"><div style="display:flex;flex-wrap:wrap;gap:4px 12px;align-items:baseline"><h2 style="margin:0">${esc(nm)}</h2><span class="chip">${esc(ROLE[r]||r)}</span><span class="hint" dir="ltr">${esc(e)}</span></div>
  <h3 style="margin:14px 0 6px">الصفحات</h3><div class="pchk">${PAGES.map(([k,l])=>`<label><input type="checkbox" data-pm="${esc(e)}" data-pk="pages" data-pv="${k}"${P.pages.includes(k)?' checked':''}> ${l}</label>`).join('')}</div>
  <h3 style="margin:14px 0 6px">التقارير</h3><div class="pchk">${RTYPES.map(([k,l])=>`<label><input type="checkbox" data-pm="${esc(e)}" data-pk="reports" data-pv="${k}"${P.reports.includes(k)?' checked':''}${P.pages.includes('reports')?'':' disabled'}> ${l}</label>`).join('')}</div>
  <div class="bar"><button class="btn sm g" data-act="pmreset" data-e="${esc(e)}">رجّع اختيارات ${esc(ROLE[r]||'الوظيفة')} الجاهزة</button></div></div>`}).join('')}
async function permSave(e,P){const r2=clone(FB.roles||{});r2.perms=r2.perms||{};if(P)r2.perms[e]=P;else delete r2.perms[e];try{await FB.db.doc('config/roles').set(r2);FB.roles=r2;toast('اتحفظت الصلاحيات')}catch(x){toast(x&&x.code==='permission-denied'?'لا توجد صلاحية':'تعذر الحفظ')}renderSettings()}

/* ---------- reports ---------- */
const RP={type:'overview',mode:'month',month:'',from:'',to:'',q:''};
const RTYPES=[['overview','الملخص العام'],['tenants','تسويات المستأجرين'],['owners','مستحقات أصحاب السيارات'],['company','أرباح الشركة من التسويات'],['ops','أرباح التسليم والاستلام'],['items','تحليل بنود الاستقطاع']];
const rpIn=(d,o)=>fIn(RP,d,o);
function rpPeriod(){return fTxt(RP)}
function stlRows(){const out=[];for(const s0 of Store.list){if(!LOCKED.includes(s0.status))continue;const s=merge(blank(),clone(s0)),opd=Store.opsList.find(x=>x.id===s0.id)||{},r=calc(s),o=ownerCalc(s,r,opd),I=s.info,date=String(I.start||'').slice(0,10)||I.issue||'';if(!rpIn(date,I.order))continue;
  const tip=r.by.tip||0,ownerDue=o.tot,companyOnly=r.lines.filter(l=>(OWN[l.key]||'none')==='none'&&l.key!=='tip').reduce((t,l)=>t+l.amt,0);
  out.push({id:s.id,date,order:String(I.order||'').trim(),renter:String(I.renter||'').trim(),car:[I.make,I.model].filter(Boolean).join(' '),owner:o.name||'بدون اسم مالك',phone:o.phone,dep:r.dep,ded:r.netDed,refund:r.net>0?r.net:0,pay:r.net<0?-r.net:0,state:r.state,status:s.status,ownerDue,comm:o.comm,pend:o.pend,tip,other:companyOnly,profit:r.netDed-ownerDue-(o.cx||0),paid:!!opd.ownerPay,lines:r.lines,o})}
 return out.sort((a,b)=>a.date.localeCompare(b.date)||a.order.localeCompare(b.order))}
function opsRowsRP(){return opsAll().map(x=>Object.assign({},x,{c:opsCalc(x)})).filter(x=>x.c.any&&rpIn(x.date,x.order)).sort((a,b)=>String(a.date).localeCompare(String(b.date)))}
const sumK=(rows,k)=>rows.reduce((t,x)=>t+(x[k]||0),0);
function rpBuild(){const T=RP.type,st=stlRows();
 if(T==='tenants')return{title:'تسويات المستأجرين',cols:[['date','التاريخ','d'],['order','الحجز'],['renter','المستأجر'],['car','السيارة'],['dep','التأمين','n'],['ded','الاستقطاعات','n'],['refund','مردود للمستأجر','n'],['pay','مستحق من المستأجر','n'],['statusL','الحالة']],rows:st.map(x=>Object.assign({statusL:(ST[x.status]||ST.draft)[0]},x)),tot:['dep','ded','refund','pay'],wide:true};
 if(T==='owners'){const names=[...new Set(st.map(x=>x.owner))].sort((a,b)=>a.localeCompare(b,'ar'));const rows=names.map(n=>{const g=st.filter(x=>x.owner===n);return{owner:n,phone:(g.find(x=>x.phone)||{}).phone||'',n:g.length,due:sumK(g,'ownerDue'),paidAmt:g.filter(x=>x.paid).reduce((t,x)=>t+x.ownerDue,0),rem:g.filter(x=>!x.paid).reduce((t,x)=>t+x.ownerDue,0),comm:sumK(g,'comm'),miss:g.some(x=>x.pend)}});
  return{title:'مستحقات أصحاب السيارات',cols:[['owner','مالك السيارة'],['phoneF','رقم الواتساب'],['n','عدد الريكوستات','c'],['comm','عمولة Innvii','n'],['due','إجمالي المستحق','n'],['paidAmt','تم تحويله','n'],['rem','المتبقي','n']],rows:rows.map(x=>Object.assign({phoneF:fmtPhone(x.phone)},x)),tot:['n','comm','due','paidAmt','rem'],note:rows.some(x=>x.miss)?'بعض الريكوستات بدون نسبة عمولة — مستحقاتها من الكيلومترات والتأخير غير محسوبة.':''}}
 if(T==='company')return{title:'أرباح الشركة من التسويات',cols:[['date','التاريخ','d'],['order','الحجز'],['renter','المستأجر'],['owner','المالك'],['ded','الاستقطاعات','n'],['ownerDue','للمالك','n'],['tip','إكرامية المندوب (تُرحَّل للتسليم والاستلام)','n'],['comm','عمولة الكيلومترات والتأخير','n'],['other','مصروفات أخرى','n'],['profit','ربح الشركة','n']],rows:st,tot:['ded','ownerDue','tip','comm','other','profit'],wide:true,note:'ربح الشركة من التسويات = الاستقطاعات − مستحق المالك. إكرامية المندوب تُخصم من مصروفات التسليم والاستلام وتُسلَّم للمندوب.'};
 if(T==='ops'){const rows=opsRowsRP().map(x=>({date:x.date,order:x.order,renter:x.renter,revD:x.c.rD,revP:x.c.rP,rev:x.c.rev,exp:x.c.exp,net:x.c.net}));return{title:'أرباح التسليم والاستلام',cols:[['date','التاريخ','d'],['order','الريكوست'],['renter','المستأجر'],['revD','إيراد التسليم','n'],['revP','إيراد الاستلام','n'],['exp','المصروفات','n'],['net','الربح','n']],rows,tot:['revD','revP','exp','net']}}
 if(T==='items'){const m={};for(const x of st)for(const r of x.o.rows){const k=r.key;if(!K[k])continue;m[k]=m[k]||{label:K[k][0],n:0,amt:0,own:0};m[k].n++;m[k].amt+=r.amt;m[k].own+=r.v}
  const rows=ORDER.filter(k=>m[k]).map(k=>Object.assign(m[k],{co:m[k].amt-m[k].own,way:OWNL[OWN[k]||'none']}));return{title:'تحليل بنود الاستقطاع',cols:[['label','البند'],['way','نصيب المالك'],['n','عدد المرات','c'],['amt','إجمالي المحصّل','n'],['own','للملاك','n'],['co','للشركة / المندوب','n']],rows,tot:['n','amt','own','co']}}
 // overview
 const ops=opsRowsRP(),opsNet=ops.reduce((t,x)=>t+x.c.net,0),all=Store.list.map(s0=>{const s=merge(blank(),clone(s0));return{st:s.status,order:s.info.order,date:String(s.info.start||'').slice(0,10)||s.info.issue||''}}).filter(x=>rpIn(x.date,x.order));
 const k=[['عدد التسويات المعتمدة',st.length,'c'],['إجمالي التأمينات',sumK(st,'dep')],['إجمالي الاستقطاعات',sumK(st,'ded')],['مردود للمستأجرين',sumK(st,'refund')],['مستحق من مستأجرين',sumK(st,'pay')],['مستحقات الملاك',sumK(st,'ownerDue')],['محوّل للملاك',st.filter(x=>x.paid).reduce((t,x)=>t+x.ownerDue,0)],['متبقي للملاك',st.filter(x=>!x.paid).reduce((t,x)=>t+x.ownerDue,0)],['إكراميات المندوبين (ضمن مصروفات التسليم والاستلام)',sumK(st,'tip')],['ربح الشركة من التسويات',sumK(st,'profit')],['ربح التسليم والاستلام',opsNet],['إجمالي ربح الشركة',sumK(st,'profit')+opsNet,'b']];
 const cnt=Object.keys(ST).map(sk=>[ST[sk][0],all.filter(x=>x.st===sk).length]).filter(x=>x[1]);
 return{title:'الملخص العام',kpis:k,counts:cnt}}
function rpVal(c,x){const v=x[c[0]];if(c[2]==='n')return fmtS(v||0);if(c[2]==='c')return String(v||0);if(c[2]==='d')return fd(v);return esc(v??'')}
function renderReports(){if(!RP.month)RP.month=curMonth();const RT=RTYPES.filter(([k])=>myPerm().reports.includes(k));if(!RT.length){$('#view').innerHTML='<div class="card empty">مفيش تقارير متاحة لحسابك.</div>';return}if(!RT.some(([k])=>k===RP.type))RP.type=RT[0][0];
 {const sn=$('#subNav');if(sn){sn.innerHTML=RT.map(([k,l])=>`<button class="${RP.type===k?'on':''}" data-act="rptype" data-k="${k}">${l}</button>`).join('');sn.style.display='';const on=sn.querySelector('.on');if(on&&on.scrollIntoView)try{on.scrollIntoView({block:'nearest',inline:'center'})}catch(e){}}}
 $('#view').innerHTML=`<div class="hl"><h1>التقارير<small>من التسويات المعتمدة — التاريخ حسب تاريخ بداية الريكوست</small></h1><button class="btn y" data-act="rppdf">طباعة التقرير (PDF)</button></div>
 <div class="card"><div class="fs" style="margin-top:0">${fHTML(RP,'rp')}</div></div><div id="rpOut"></div>`;drawReport()}
function drawReport(){const el=$('#rpOut');if(!el)return;if(RP.type==='ops'){el.innerHTML=`<div class="card" style="padding:12px 16px"><h2 style="margin:0">أرباح التسليم والاستلام — ${rpPeriod()}</h2><p class="hint" style="margin:4px 0 0">صافي ربح أو خسارة كل ريكوست — كل ريكوست بيتحسب في الشهر اللي بدأ فيه.</p></div><div id="opsT"></div>`;drawOps();return}const d=rpBuild();
 if(d.kpis){el.innerHTML=`<div class="card"><h2>${d.title} — ${rpPeriod()}</h2><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px">${d.kpis.map(([l,v,t])=>`<div class="card" style="margin:0;padding:14px;${t==='b'?'background:var(--y);border-color:var(--y)':''}"><div class="hint" style="${t==='b'?'color:#111':''}">${l}</div><div class="num" style="font-size:22px;font-weight:700">${t==='c'?v:fmtS(v)}</div></div>`).join('')}</div>
  ${d.counts.length?`<h3 style="margin-top:16px">حالات التسويات في الفترة (كل التسويات)</h3><div class="bar">${d.counts.map(([l,n])=>`<span class="chip">${l}: <b>${n}</b></span>`).join('')}</div>`:''}<p class="hint" style="margin-top:12px">ربح الشركة من التسويات = الاستقطاعات − مستحقات الملاك. إكراميات المندوبين تُخصم من مصروفات التسليم والاستلام وتُسلَّم للمندوب. (الأرقام بين قوسين = خسارة)</p></div>`;return}
 if(!d.rows.length){el.innerHTML=`<div class="card empty">لا توجد بيانات في ${rpPeriod()}.</div>`;return}
 el.innerHTML=`<div class="card"><h2>${d.title} — ${rpPeriod()}</h2>${d.note?`<p class="hint">${d.note}</p>`:''}<div class="scroll"><table class="t" style="min-width:${d.wide?1000:600}px"><thead><tr>${d.cols.map(c=>`<th${c[2]==='n'||c[2]==='c'?' class="n"':''}>${c[1]}</th>`).join('')}</tr></thead><tbody>${d.rows.map(x=>`<tr${x.id?` class="click" data-act="open" data-id="${esc(x.id)}"`:''}>${d.cols.map(c=>`<td${c[2]==='n'||c[2]==='c'?' class="n"':''}>${rpVal(c,x)}</td>`).join('')}</tr>`).join('')}
  <tr class="b" style="background:var(--y)">${d.cols.map((c,i)=>`<td${c[2]==='n'||c[2]==='c'?' class="n"':''}>${i===0?'الإجمالي ('+d.rows.length+')':d.tot.includes(c[0])?(c[2]==='c'?sumK(d.rows,c[0]):fmtS(sumK(d.rows,c[0]))):''}</td>`).join('')}</tr></tbody></table></div></div>`}
function reportSheetHTML(){const d=rpBuild(),logo=/^data:image\//.test(SET.logo||'')?`<img src="${SET.logo}" alt="Innvii">`:`<div class="sh-name">Innvii</div>`,wide=!!d.wide;
 const th=n=>`style="text-align:${n?'left':'right'};padding:6px 4px;border-bottom:1.5px solid #111;font-size:11px;color:#333"`,td=n=>`style="padding:6px 4px;border-bottom:1px solid #e3e3e3;font-size:11.5px;${n?'text-align:left;white-space:nowrap':''}"${n?' dir="ltr"':''}`;
 let body='';
 if(d.kpis)body=`<div class="sh-sec">${d.kpis.map(([l,v,t])=>`<div class="sh-row${t==='b'?' tot':''}" data-b><div class="l">${l}</div><div class="a" dir="ltr">${t==='c'?v:fmtS(v)}</div></div>`).join('')}</div>${d.counts.length?`<div class="sh-sec"><div class="sh-h" data-b><span>حالات التسويات</span></div>${d.counts.map(([l,n])=>`<div class="sh-row" data-b><div class="l">${l}</div><div class="a">${n}</div></div>`).join('')}</div>`:''}`;
 else body=`${d.note?`<p data-b style="font-size:12px;color:#555;margin:14px 0 0">${d.note}</p>`:''}<table style="width:100%;border-collapse:collapse;margin-top:14px"><thead><tr data-b>${d.cols.map(c=>`<th ${th(c[2]==='n'||c[2]==='c')}>${c[1]}</th>`).join('')}</tr></thead><tbody>${d.rows.map(x=>`<tr data-b>${d.cols.map(c=>`<td ${td(c[2]==='n'||c[2]==='c')}>${rpVal(c,x)}</td>`).join('')}</tr>`).join('')||`<tr><td>لا توجد بيانات</td></tr>`}
  <tr data-b style="background:#fff5d1;font-weight:700">${d.cols.map((c,i)=>`<td ${td(c[2]==='n'||c[2]==='c')}>${i===0?'الإجمالي ('+d.rows.length+')':d.tot.includes(c[0])?(c[2]==='c'?sumK(d.rows,c[0]):fmtS(sumK(d.rows,c[0]))):''}</td>`).join('')}</tr></tbody></table>`;
 return`<div class="sheet" dir="rtl"${wide?' style="width:1123px;padding:40px 44px 30px"':''}><div class="sh-hd" data-b><div class="sh-logo">${logo}</div><div class="sh-tt"><h1>Innvii | ${d.title}</h1><div class="sub">${rpPeriod()} · تاريخ الطباعة ${fd(iso(new Date()))}</div></div></div>${body}<div class="sh-ft" data-b><span>تقرير داخلي — من التسويات المعتمدة</span><span dir="ltr">innvii-rent.com</span></div></div>`}

/* ---------- directory: renters, owners, cars (saved once, searched by first letters) ---------- */
const AN=v=>String(v||'').toLowerCase().replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[ً-ْـ]/g,'').replace(/\s+/g,' ').trim();
const dgt=v=>String(v||'').replace(/\D/g,'').slice(-10);
const DIRK={renter:'المستأجرين',owner:'الملاك',car:'السيارات'};
const dirLabel=d=>d.kind==='car'?([d.make,d.model].filter(Boolean).join(' ')||d.plate||'سيارة'):d.name||'';
const dirSub=d=>d.kind==='car'?[d.plate,d.owner?'المالك: '+d.owner:''].filter(Boolean).join(' · '):[d.phone?fmtPhone(d.phone):'',d.kind==='owner'&&String(d.comm||'').trim()?'عمولة '+d.comm+'%':''].filter(Boolean).join(' · ');
function dirSame(d,x){if(d.kind!==x.kind)return false;if(x.kind==='car'){const pa=normO(d.plate),pb=normO(x.plate);if(pa||pb)return pa===pb;return AN(d.make+' '+d.model)===AN(x.make+' '+x.model)&&AN(d.owner)===AN(x.owner)}
 if(AN(d.name)!==AN(x.name))return false;const a=dgt(d.phone),b=dgt(x.phone);return!a||!b||a===b}
async function dirAdd(kind,data){const x=Object.assign({kind},data);for(const k of Object.keys(x))x[k]=typeof x[k]==='string'?x[k].trim():x[k];
 if(kind==='car'?!(x.make||x.model||x.plate):!x.name)return;const cur=(Store.dir||[]).find(d=>dirSame(d,x));const add={};for(const[k,v] of Object.entries(x))if(v!=null&&String(v)!=='')add[k]=String(v);
 if(cur&&Object.entries(add).every(([k,v])=>String(cur[k]??'')===v))return;
 const doc=Object.assign({},cur||{},add,{id:cur?cur.id:'D-'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),kind,upd:Date.now(),by:Store.uid||''});if(!cur)doc.at=Date.now();try{await Store.putDir(doc)}catch(e){}}
function dirFromS(t,o){const I=t.info||{},op=o||t.ops||{};const a=[];if(I.renter)a.push(['renter',{name:I.renter,phone:I.phone}]);if(op.owner)a.push(['owner',{name:op.owner,phone:op.ownerPhone,comm:op.comm}]);if(I.make||I.model||I.plate)a.push(['car',{make:I.make,model:I.model,plate:I.plate,owner:op.owner,ownerPhone:op.ownerPhone}]);return a}
async function dirSaveS(t,o){for(const[k,d] of dirFromS(t,o))await dirAdd(k,d)}
let dirFilled=false;
async function dirBackfill(){if(dirFilled||!Store.db||Store.role==='courier'||!Store.dirLoaded||Store.dirErr)return;dirFilled=true;
 for(const s0 of Store.list){const op=Store.opsList.find(x=>x.id===s0.id)||{};await dirSaveS(s0,op)}for(const t of Store.tasks||[])if(t.renter)await dirAdd('renter',{name:t.renter})}
function dirFind(kind,q){q=AN(q);if(!q)return[];const qd=q.replace(/\D/g,''),qo=normO(q);
 return(Store.dir||[]).filter(d=>d.kind===kind).filter(d=>{const t=AN(kind==='car'?[d.make,d.model,d.plate,d.owner].join(' '):d.name);return t.startsWith(q)||t.split(' ').some(w=>w.startsWith(q))||(qd.length>=3&&dgt(d.phone).includes(qd))||(kind==='car'&&qo.length>=2&&normO(d.plate).includes(qo))}).sort((a,b)=>dirLabel(a).localeCompare(dirLabel(b),'ar')).slice(0,8)}
function acCtx(el){const p=el.dataset.p;if(p==='info.renter')return{k:'renter',c:'s'};if(p==='ops.owner')return{k:'owner',c:'s'};if(p==='info.make'||p==='info.model'||p==='info.plate')return{k:'car',c:'s'};if(el.dataset.tk==='renter')return{k:'renter',c:'tk'};if(el.dataset.cx==='renter')return{k:'renter',c:'cx'};return null}
let AC=null;
function acShow(el){const c=acCtx(el);if(!c||el.disabled)return acHide();const L=dirFind(c.k,el.value);if(!L.length)return acHide();let box=$('#acBox');if(!box){box=document.createElement('div');box.id='acBox';box.className='acbox';document.body.appendChild(box)}
 AC={el,c,L};box.innerHTML=`<div class="ach">${L.length>1?'اختار من '+DIRK[c.k]+' المسجلين':'مسجّل قبل كده — اضغط لاختياره'}</div>`+L.map((d,i)=>`<button type="button" data-aci="${i}"><b>${esc(dirLabel(d))}</b>${dirSub(d)?`<span>${esc(dirSub(d))}</span>`:''}</button>`).join('');
 const r=el.getBoundingClientRect();box.style.top=(r.bottom+scrollY+4)+'px';box.style.left=(r.left+scrollX)+'px';box.style.width=Math.max(r.width,240)+'px';box.style.display='block';const over=r.left+Math.max(r.width,240)-innerWidth;if(over>0)box.style.left=(r.left+scrollX-over-8)+'px'}
function acHide(){const b=$('#acBox');if(b)b.style.display='none';AC=null}
function dirOwnerOf(car){return(Store.dir||[]).find(d=>d.kind==='owner'&&AN(d.name)===AN(car.owner)&&(!dgt(car.ownerPhone)||!dgt(d.phone)||dgt(d.phone)===dgt(car.ownerPhone)))}
function acPick(i){if(!AC)return;const d=AC.L[i],c=AC.c;acHide();if(!d)return;
 if(c.c==='s'){const set=(p,v)=>{if(v!=null&&String(v).trim()!=='')setP(S,p,String(v))};
  if(c.k==='renter'){setP(S,'info.renter',d.name);set('info.phone',d.phone)}
  if(c.k==='owner'){setP(S,'ops.owner',d.name);set('ops.ownerPhone',d.phone);set('ops.comm',d.comm)}
  if(c.k==='car'){setP(S,'info.make',d.make||'');setP(S,'info.model',d.model||'');setP(S,'info.plate',d.plate||'');if(d.owner){setP(S,'ops.owner',d.owner);set('ops.ownerPhone',d.ownerPhone);const o=dirOwnerOf(d);if(o){set('ops.ownerPhone',o.phone);set('ops.comm',o.comm)}}}
  dirty=true;render();toast(c.k==='car'?'اتملت بيانات السيارة والمالك':'اتملت البيانات');return}
 if(c.c==='tk'&&TK){TK.renter=d.name;const ri=$('#tkr');if(ri)ri.value=d.name;return}
 if(c.c==='cx'&&CX){CX.renter=d.name;const ri=$('#cxr');if(ri)ri.value=d.name}}
document.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('#acBox'))e.preventDefault()});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-aci]');if(b){e.preventDefault();acPick(+b.dataset.aci)}});
document.addEventListener('focusout',()=>setTimeout(()=>{const a=document.activeElement;if(!a||!AC||a!==AC.el)acHide()},180));
window.addEventListener('resize',()=>acHide());
const DV={k:'renter',q:''};
const dirMatch=(d,q)=>{const t=AN(d.kind==='car'?[d.make,d.model,d.plate,d.owner].join(' '):d.name),qd=q.replace(/\D/g,'');return t.startsWith(q)||t.split(' ').some(w=>w.startsWith(q))||(qd.length>=3&&dgt(d.phone).includes(qd))||(d.kind==='car'&&normO(q).length>=2&&normO(d.plate).includes(normO(q)))};
function dirCard(){return`<div class="card"><div class="fs one" style="margin-top:0"><div class="f"><label for="dvq">بحث في ${DIRK[DV.k]}</label><input id="dvq" data-dv="q" value="${esc(DV.q)}" placeholder="${DV.k==='car'?'الماركة أو الموديل أو اللوحة':'أول حروف الاسم أو الرقم'}" autocomplete="off" style="font-size:17px"></div></div>
 <div class="bar" style="margin-top:10px">${Object.entries(DIRK).map(([k,l])=>`<button class="btn sm ${DV.k===k?'p':'g'}" data-act="dvk" data-k="${k}">${l} <span style="opacity:.7">${(Store.dir||[]).filter(d=>d.kind===k).length}</span></button>`).join('')}</div><div id="dvT"></div>
 <p class="hint" style="margin-top:12px">بيتسجلوا لوحدهم أول مرة يتكتبوا في تسوية أو جدول التسليمات أو شاشة المندوب. اضغط على أي اسم لتعديله أو حذفه.</p></div>`}
function drawDir(){const el=$('#dvT');if(!el)return;if(Store.dirErr==='permission-denied'){el.innerHTML='<div class="msg e">قاعدة البيانات محتاجة تحديث قواعد الحماية في Firebase.</div>';return}
 const all=(Store.dir||[]).filter(d=>d.kind===DV.k),q=AN(DV.q),LIM=q?50:30;let L,head;
 if(q){L=all.filter(d=>dirMatch(d,q)).sort((a,b)=>dirLabel(a).localeCompare(dirLabel(b),'ar'));head=L.length?`${L.length} نتيجة${L.length>LIM?' — كمّل كتابة عشان تضيّق البحث':''}`:'مفيش نتايج'}
 else{L=all.slice().sort((a,b)=>(b.upd||b.at||0)-(a.upd||a.at||0));head=`إجمالي ${all.length} — ${all.length>LIM?'ظاهر آخر '+LIM+' اتسجلوا، اكتب للبحث':'آخر اللي اتسجلوا'}`}
 el.innerHTML=`<div class="hint" style="margin:12px 0 6px">${head}</div>${L.length?`<div class="dl">${L.slice(0,LIM).map(d=>`<button type="button" data-act="dvedit" data-id="${esc(d.id)}"><span class="dn">${esc(dirLabel(d))}</span><span class="ds bidi">${esc(dirSub(d))}</span><span class="de" aria-hidden="true">✎</span></button>`).join('')}</div>`:''}`}
function dirEditDlg(id){const d=(Store.dir||[]).find(x=>x.id===id);if(!d)return;const fl=d.kind==='car'?[['make','الماركة'],['model','الموديل'],['plate','رقم اللوحة'],['owner','اسم المالك'],['ownerPhone','رقم المالك']]:d.kind==='owner'?[['name','الاسم'],['phone','رقم الواتساب'],['comm','نسبة العمولة %']]:[['name','الاسم'],['phone','رقم الواتساب']];
 modal(`<h3 style="margin-top:0">تعديل — ${esc(dirLabel(d))}</h3><div class="fs">${fl.map(([k,l])=>`<div class="f"><label>${l}</label><input data-dve="${k}" value="${esc(d[k]||'')}"${/phone|comm|plate/i.test(k)?' dir="ltr"':''}></div>`).join('')}</div><div class="bar"><button class="btn y" id="dveOk">حفظ</button><button class="btn g" data-act="close">إلغاء</button>${Store.role==='courier'?'':`<button class="btn sm r" data-act="dvdel" data-id="${esc(d.id)}" style="margin-inline-start:auto">حذف</button>`}</div>`);
 $('#dveOk').onclick=async()=>{const n=clone(d);$('#mbox').querySelectorAll('[data-dve]').forEach(i=>n[i.dataset.dve]=i.value.trim());n.upd=Date.now();n.by=Store.uid||'';try{await Store.putDir(n);closeModal();toast('اتحفظ');drawDir()}catch(e){toast(e&&e.code==='permission-denied'?'لا توجد صلاحية':'تعذر الحفظ')}}}

/* ---------- courier custody ---------- */
const CXC={renter:{fuel:'بنزين (توصيل محافظات)',toll:'كارتات مطار / طريق',trans:'مواصلات',other:'مصروف آخر'},owner:{fuel:'بنزين للسيارة',wash:'غسيل السيارة',transD:'مواصلات تسليم',transP:'مواصلات استلام',other:'مصروف آخر'}};
const CXT={d:'تسليم',p:'استلام'};
const ODO=[['ownOut','استلام السيارة من المالك'],['rOut','تسليم السيارة للمستأجر'],['rIn','استلام السيارة من المستأجر'],['ownIn','تسليم السيارة للمالك']];
const CIMG={},CILOAD=new Set();
async function cimgGet(id){if(!id)return null;if(CIMG[id])return CIMG[id];try{if(Store.db){const d=await Store.db.doc('cimg/'+id).get();if(d.exists)CIMG[id]=d.data().data}else{const v=lsGet('innvii_cimg_'+id);if(v)CIMG[id]=v}}catch(e){}return CIMG[id]||null}
function cxOdo(order){const o=normO(order),r={};if(!o)return r;(Store.cexp||[]).filter(d=>normO(d.order)===o).sort((a,b)=>(a.at||0)-(b.at||0)).forEach(d=>{for(const[k] of ODO){const v=(d.odo||{})[k];if(v&&(String(v.km||'').trim()||v.img))r[k]=Object.assign({doc:d.id,by:d.name||cxName(d.by)},v)}});return r}
async function cxLoadOdo(order){await Promise.all(Object.values(cxOdo(order)).map(v=>cimgGet(v.img)))}
function cxPrefill(){if(isLocked()||Store.role==='courier')return;const od=cxOdo(S.info.order);let ch=false;if(od.rOut&&String(S.km.out).trim()===''&&String(od.rOut.km||'').trim()){S.km.out=String(od.rOut.km).trim();ch=true}if(od.rIn&&String(S.km.in).trim()===''&&String(od.rIn.km||'').trim()){S.km.in=String(od.rIn.km).trim();ch=true}if(ch)dirty=true}
// Accident / damage reports logged by the courier for this booking: shown in the matching section, one tap copies them into the settlement.
function cxReps(order,k){const o=normO(order);if(!o)return[];return(Store.cexp||[]).filter(d=>normO(d.order)===o&&d.rep&&d.rep[k]).map(d=>({d,r:d.rep[k]}))}
function repBox(k){const L=cxReps(S.info.order,k);if(!L.length)return'';const miss=L.flatMap(x=>x.r.imgs||[]).filter(id=>id&&!CIMG[id]&&!CILOAD.has(id));if(miss.length){miss.forEach(id=>CILOAD.add(id));Promise.all(miss.map(cimgGet)).then(()=>{if(view==='editor'&&step===2)render()})}
 const done=(S.ops.repIn||{});return L.map(({d,r})=>{const key=d.id+':'+k,inn=!!done[key];return`<div class="msg w" style="margin-bottom:10px"><b>${k==='acc'?'🚨 تقرير حادث':'🔧 تقرير تلفيات'} من ${esc(d.name||cxName(d.by))}</b> · ${fd(d.date)}<div style="margin:6px 0;white-space:pre-wrap">${esc(r.desc||'')}</div>
  <div class="att">${(r.imgs||[]).map(id=>{const src=CIMG[id];return src&&/^data:image\//.test(src)?`<div class="th"><img src="${src}" alt="" data-act="ciview" data-id="${esc(id)}" style="cursor:zoom-in"></div>`:'<div class="th doc">…</div>'}).join('')}</div>
  ${isLocked()?'':inn?'<div class="hint">✓ اتضاف للتسوية</div>':`<button class="btn sm p" data-act="repin" data-k="${k}" data-id="${esc(d.id)}">➕ أضف للتسوية</button>`}</div>`}).join('')}
function odoBox(){const od=cxOdo(S.info.order),ks=ODO.filter(([k])=>od[k]);if(!ks.length)return'';const miss=ks.map(([k])=>od[k].img).filter(id=>id&&!CIMG[id]&&!CILOAD.has(id));if(miss.length){miss.forEach(id=>CILOAD.add(id));Promise.all(miss.map(cimgGet)).then(()=>{const a=document.activeElement;if(view==='editor'&&step===2&&!(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)))render()})}
 const cur={rOut:S.km.out,rIn:S.km.in};
 return`<div style="margin-top:14px;padding-top:12px;border-top:1px dashed var(--line)"><div class="hint" style="margin-bottom:6px"><b>قراءات العداد من المندوب</b> — قراءة «التسليم للمستأجر» و«الاستلام من المستأجر» بتتنقل لخانات الحساب فوق. لو فيه خطأ عدّل الخانة فوق — تعديلك هو اللي بيتحسب.</div><div style="display:flex;flex-wrap:wrap;gap:12px">${ks.map(([k,l])=>{const v=od[k],src=CIMG[v.img],c=cur[k],diff=c!=null&&String(c).trim()!==''&&num(c)!==num(v.km);return`<div class="f" style="min-width:170px;flex:1;border:1px solid var(--line);border-radius:12px;padding:10px"><label>${l} — ${esc(v.by||'')}</label><div dir="ltr" style="font-weight:700;text-align:end">${fmtN(num(v.km))} km</div>${diff?`<span class="hint" style="color:var(--red)">المحتسب في التسوية: ${fmtN(num(c))} km</span>`:''}${src&&/^data:image\//.test(src)?`<div class="th" style="margin-top:6px;cursor:zoom-in" data-act="ciview" data-id="${esc(v.img)}"><img src="${src}" alt=""></div>`:v.img?'<div class="th doc">…</div>':''}</div>`}).join('')}</div><div class="bar">${[...new Set(ks.map(([k])=>od[k].doc))].map(id=>{const d=(Store.cexp||[]).find(z=>z.id===id);return d?`<span style="display:inline-flex;gap:6px;align-items:center;flex-wrap:wrap"><b>${esc(d.name||cxName(d.by))}</b> ${cxStChip(d)}<button class="btn sm g" data-act="cxfix" data-id="${esc(id)}">تعديل</button>${cxSt(d)==='done'?`<button class="btn sm r" data-act="cxret" data-id="${esc(id)}">رجّعه للمندوب</button>`:''}</span>`:''}).join('')}</div></div>`}
function cxFixDlg(id){const d=(Store.cexp||[]).find(z=>z.id===id);if(!d)return;const w=clone(d);w.rows=Object.assign({fuel:{},toll:{},trans:{}},w.rows||{});w.owner=Object.assign({fuel:'',wash:'',transD:'',transP:''},w.owner||{});w.extra=w.extra||[];w.odo=w.odo||{};
 const inp=(p,v)=>`<input data-fx="${p}" inputmode="decimal" dir="ltr" value="${esc(v??'')}" style="text-align:end;width:100%;box-sizing:border-box;border:1px solid #d3d3ce;border-radius:8px;padding:8px 10px;min-height:42px;font-size:16px">`;
 modal(`<h3 style="margin-top:0">تعديل تسجيل المندوب ${esc(d.name||cxName(d.by))} — حجز ${esc(d.order)}</h3><p class="hint">التعديل بيغيّر رصيد عهدة المندوب وبيتسجل باسمك.${d.editedBy?' آخر تعديل: '+esc(d.editedBy):''}</p>
 <div class="scroll"><table class="t"><thead><tr><th>البند</th><th>تسليم</th><th>استلام</th></tr></thead><tbody>${[['fuel','بنزين (توصيل محافظات)'],['toll','كارتات'],['trans','مواصلات']].map(([k,l])=>`<tr><td>${l}</td><td>${inp(`rows.${k}.d`,w.rows[k].d)}</td><td>${inp(`rows.${k}.p`,w.rows[k].p)}</td></tr>`).join('')}${w.extra.map((x,i)=>`<tr><td>${esc(x.desc||'مصروف آخر')}</td><td>${inp(`extra.${i}.d`,x.d)}</td><td>${inp(`extra.${i}.p`,x.p)}</td></tr>`).join('')}</tbody></table></div>
 <div class="fs" style="margin-top:10px"><div class="f"><label>بنزين للسيارة (على المالك)</label>${inp('owner.fuel',w.owner.fuel)}</div><div class="f"><label>غسيل السيارة (على المالك)</label>${inp('owner.wash',w.owner.wash)}</div><div class="f"><label>مواصلات تسليم (على المالك)</label>${inp('owner.transD',w.owner.transD)}</div><div class="f"><label>مواصلات استلام (على المالك)</label>${inp('owner.transP',w.owner.transP)}</div>${ODO.filter(([k])=>w.odo[k]).map(([k,l])=>`<div class="f"><label>عداد: ${l}</label>${inp(`odo.${k}.km`,w.odo[k].km)}</div>`).join('')}</div>
 <div class="bar"><button class="btn y" id="fxOk">حفظ التعديل</button><button class="btn g" data-act="close">إلغاء</button></div>`,true);
 $('#mbox').querySelectorAll('[data-fx]').forEach(el=>el.oninput=()=>setP(w,el.dataset.fx,cleanNum(el.value)));
 $('#fxOk').onclick=async()=>{w.editedBy=Store.uid||'';w.editedAt=Date.now();$('#fxOk').disabled=true;try{await Store.putCx(w);closeModal();toast('تم تعديل تسجيل المندوب');if(view==='editor')render();else cxRefresh(true)}catch(x){$('#fxOk').disabled=false;toast(x&&x.code==='permission-denied'?'لا توجد صلاحية — حدّث قواعد الحماية':'تعذر الحفظ')}}}
const normO=v=>String(v||'').replace(/[\s#]/g,'').toUpperCase();
const cxAmt=x=>RND(P(x&&x.amount));
const cxLbl=x=>((CXC[x.side]||{})[x.cat]||'مصروف')+(x.desc?' — '+x.desc:'');
function oOrder(o){return(typeof S!=='undefined'&&S&&o===S.ops)?(S.info||{}).order:(o&&o.order)}
function cxEntries(d){if(!d)return[];if(!d.rows&&!d.owner&&!d.extra)return[Object.assign({},d,{doc:d.id})];const out=[],base={doc:d.id,by:d.by,name:d.name,order:d.order,date:d.date,at:d.at};
 for(const k of ['fuel','toll','trans']){const r=(d.rows||{})[k]||{};for(const t of ['d','p']){const a=RND(P(r[t]));if(a)out.push(Object.assign({},base,{side:'renter',cat:k,task:t,amount:String(a/100)}))}}
 (d.extra||[]).forEach(x=>{for(const t of ['d','p']){const a=RND(P(x[t]));if(a)out.push(Object.assign({},base,{side:'renter',cat:'other',task:t,desc:String(x.desc||'').trim(),amount:String(a/100)}))}});
 for(const k of ['fuel','wash','transD','transP']){const a=RND(P((d.owner||{})[k]));if(a)out.push(Object.assign({},base,{side:'owner',cat:k,task:'',amount:String(a/100)}))}
 return out}
const cxAll=()=>(Store.cexp||[]).flatMap(cxEntries);
const cxDocTot=d=>cxEntries(d).reduce((t,e)=>t+cxAmt(e),0);
const cxSt=d=>(d&&d.status)||'open';
const CXST={open:['مفتوح عند المندوب','review'],done:['اكتمل — عند الحسابات','paid'],returned:['رجع للمندوب للتعديل','await_refund']};
const cxStChip=d=>{const [l,c]=CXST[cxSt(d)]||CXST.open;return`<span class="chip ${c}">${l}</span>`};
function cxMine(order){const o=normO(order);return o?(Store.cexp||[]).find(d=>d.by===Store.uid&&normO(d.order)===o):null}
async function cxLoad(d){const bl=cxBlank();CX=Object.assign(bl,{order:d.order||'',renter:d.renter||'',date:d.date||bl.date,rows:Object.assign(bl.rows,clone(d.rows||{})),extra:clone(d.extra||[]),owner:Object.assign(bl.owner,clone(d.owner||{})),notes:d.notes||'',odo:Object.assign(bl.odo,clone(d.odo||{})),imgs:clone(d.imgs||(d.img?[d.img]:[])).filter(im=>/^data:image\//.test(im)),edit:d.id});for(const k of ['acc','dmg']){const r=(d.rep||{})[k];if(r&&(r.desc||(r.imgs||[]).length))CX.rep[k]={on:true,desc:r.desc||'',imgs:(r.imgs||[]).slice()}}await Promise.all(Object.values(CX.odo).map(v=>cimgGet(v.img)).concat(['acc','dmg'].flatMap(k=>CX.rep[k].imgs.map(cimgGet))))}
function cxOpen(d,quiet){if(cxSt(d)==='done'){toast('الريكوست ده اكتمل واتقفل — لو محتاج تعديل كلم الحسابات يرجّعوهولك');return false}return cxLoad(d).then(()=>{renderCourier();const o=$('#cxo');if(o)o.scrollIntoView({behavior:'smooth',block:'start'});if(!quiet)toast('فتحت الريكوست المحفوظ — كمّل عليه');return true})}
function cxFor(order,side){const o=normO(order);if(!o)return[];return cxAll().filter(x=>normO(x.order)===o&&(!side||x.side===side))}
function cxCell(order,k,t){return cxFor(order,'renter').filter(e=>e.cat===k&&e.task===t).reduce((s,e)=>s+cxAmt(e),0)}
function cxOther(order){return cxFor(order,'renter').filter(e=>!['fuel','toll','trans'].includes(e.cat))}
function cxName(em){return((FB.roles&&FB.roles.names)||{})[em]||String(em||'').split('@')[0]}
function couriers(){const s=new Set(Object.entries((FB.roles&&FB.roles.emails)||{}).filter(([e,r])=>r==='courier').map(([e])=>e));(Store.cexp||[]).forEach(x=>s.add(x.by));(Store.cust||[]).forEach(x=>s.add(x.courier));return[...s].filter(Boolean).sort((a,b)=>cxName(a).localeCompare(cxName(b),'ar'))}
function cxBal(em){const c=(Store.cust||[]).filter(x=>x.courier===em),docs=(Store.cexp||[]).filter(x=>x.by===em),e=docs.flatMap(cxEntries);const got=c.reduce((t,x)=>t+RND(P(x.amount))*(x.type==='ret'?-1:1),0),spent=e.reduce((t,x)=>t+cxAmt(x),0);const last=c.filter(x=>x.type!=='ret').sort((a,b)=>(b.at||0)-(a.at||0))[0]||null;const since=last?e.filter(x=>(x.at||0)>=(last.at||0)).reduce((t,x)=>t+cxAmt(x),0):spent;return{got,spent,bal:got-spent,last,since,c,e,docs}}
function cxRefresh(force){if(Store.role==='courier'){const a=document.activeElement;if(!force&&a&&a.closest&&a.closest('#view')&&/INPUT|SELECT|TEXTAREA/.test(a.tagName))return;if(view==='courier')renderCourier();else if(view==='mycust')renderMyCust();return}regBadge();if(view==='register')renderRegTable();else if(view==='custody')drawCust();else if(view==='owners')drawOwners();else if(view==='reports')drawReport()}
let CX=null,CU={sel:'',mode:'all',month:'',from:'',to:'',q:''};
const REPK={acc:['🚨 حادث','وصف الحادث','إزاي حصل الحادث، مكانه، الأضرار اللي في العربية والطرف التاني لو فيه'],dmg:['🔧 تلفيات','وصف التلفيات','مكان التلف في العربية ونوعه (خدش، كسر، فتحة…) وإمتى اتلاحظ']};
function cxRepUI(){return`<div style="margin-top:14px;padding-top:12px;border-top:1px dashed var(--line)"><b>فيه حادث أو تلفيات في الريكوست ده؟</b><div class="bar" style="margin-top:6px">${Object.entries(REPK).map(([k,[l]])=>`<button class="btn sm ${CX.rep[k].on?'p':'g'}" data-act="cxrep" data-k="${k}">${l}${CX.rep[k].on?' ✓':''}</button>`).join('')}</div>
 ${Object.entries(REPK).filter(([k])=>CX.rep[k].on).map(([k,[l,dl,ph]])=>{const ex=CX.rep[k].imgs,nw=CX.repNew[k],n=ex.length+nw.length;return`<div class="f" style="border:1px solid var(--line);border-radius:12px;padding:10px;margin-top:10px"><label><b>${l}</b></label>
  <label for="cxr_${k}" class="hint" style="margin-top:6px">${dl} <span class="req">*</span></label><textarea id="cxr_${k}" data-cxrep="${k}" style="min-height:80px" placeholder="${ph}">${esc(CX.rep[k].desc||'')}</textarea>
  <div class="hint" style="margin-top:8px">الصور (${n}/6)</div><div class="att" style="margin-top:4px">${ex.map(id=>{const src=CIMG[id];return`<div class="th">${src&&/^data:image\//.test(src)?`<img src="${src}" alt="">`:'…'}<button data-act="cxrepx" data-k="${k}" data-id="${esc(id)}" aria-label="حذف الصورة">×</button></div>`}).join('')}${nw.map((src,i)=>`<div class="th"><img src="${src}" alt=""><button data-act="cxrepx" data-k="${k}" data-i="${i}" aria-label="حذف الصورة">×</button></div>`).join('')}
  ${n<6?`<label class="btn sm g">📷 صوّر<input type="file" accept="image/*" capture="environment" data-cxrepf="${k}" hidden></label><label class="btn sm g">🖼️ من الصور<input type="file" accept="image/*" multiple data-cxrepf="${k}" hidden></label>`:''}</div></div>`}).join('')}</div>`}
const cxBlank=()=>({odo:Object.fromEntries(ODO.map(([k])=>[k,{km:'',img:''}])),odoImg:{},odoDel:[],order:'',renter:'',date:iso(new Date()),rows:{fuel:{d:'',p:''},toll:{d:'',p:''},trans:{d:'',p:''}},extra:[],owner:{fuel:'',wash:'',transD:'',transP:''},notes:'',imgs:[],rep:{acc:{on:false,desc:'',imgs:[]},dmg:{on:false,desc:'',imgs:[]}},repNew:{acc:[],dmg:[]},repDel:[],edit:null});
const cxInp=(p,ph)=>`<input data-cx="${p}" inputmode="decimal" dir="ltr" style="text-align:end;width:100%;min-width:0;box-sizing:border-box;border:1px solid #d3d3ce;border-radius:8px;padding:8px 10px;min-height:42px;font-size:16px;background:#fff" value="${esc(getP(CX,p)??'')}" placeholder="${ph||'0'}">`;
function cxCalc(){const d={id:'_',by:Store.uid,order:CX.order,rows:CX.rows,extra:CX.extra,owner:CX.owner};const e=cxEntries(d),r=e.filter(x=>x.side==='renter').reduce((t,x)=>t+cxAmt(x),0),o=e.filter(x=>x.side==='owner').reduce((t,x)=>t+cxAmt(x),0);return{r,o,t:r+o}}
function cxTot(){const el=$('#cxTot');if(!el)return;const c=cxCalc(),b=cxBal(Store.uid),old=CX.edit?cxDocTot((Store.cexp||[]).find(x=>x.id===CX.edit)):0,after=b.bal+old-c.t;el.innerHTML=`على المستأجر: <b>${fmt(c.r)}</b> · على المالك: <b>${fmt(c.o)}</b><br><b>يُخصم من العهدة: ${fmt(c.t)} EGP</b> · الرصيد بعد الحفظ: <b style="color:${after<0?'var(--red)':'var(--grn)'}" dir="ltr">${fmtS(after)}</b>`}
// Job order data for a booking (from the delivery schedule): shown to the courier in the request and used to pre-fill the settlement.
function jobOf(order){const o=normO(order);if(!o)return null;const L=(Store.tasks||[]).filter(t=>normO(t.order)===o);if(!L.length)return null;const d=L.find(t=>t.type==='d'),p=L.find(t=>t.type==='p');
 return Object.assign({},...L.map(t=>t.info||{}),{renter:(L.find(t=>t.renter)||{}).renter||'',dAt:d&&d.at||'',pAt:p&&p.at||'',dPlace:d&&d.place||'',pPlace:p&&p.place||'',dCour:d&&d.courier||'',pCour:p&&p.courier||''})}
const jobWhen=v=>{const m=/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(v||'');if(!m)return esc(v||'');let h=+m[4];const ap=h>=12?'PM':'AM';h=h%12||12;return`${m[3]}/${m[2]}/${m[1]} ${String(h).padStart(2,'0')}:${m[5]} ${ap}`};
// Shown exactly like the job order: same sections, labels and values as written (no translation).
function jobCard(J){if(!J)return'';const f=(l,v)=>v?`<div class="jr"><span>${l}</span><b>${v}</b></div>`:'',sec=(h,b)=>b.replace(/\s/g,'')?`<div class="jobs"><div class="jobs-h">${h}</div>${b}</div>`:'',ph=v=>v?`<a class="jph" href="${waUrl(waNum(v))}" target="_blank" rel="noopener"><bdi dir="ltr">${esc(v)}</bdi> <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="#1f8f4e" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-3.1-.7-2.6-1-4.3-3.7-4.4-3.9-.1-.2-1-1.4-1-2.7s.7-1.9.9-2.2c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.2 1.3z"/></svg></a>`:'';
 return`<div class="jobc" dir="ltr"><div class="jobc-h">Job <span style="color:#c9a000">Order</span></div>
 ${sec('OWNER INFORMATION',f('FULL NAME',`<bdi>${esc(J.owner||'')}</bdi>`.replace('<bdi></bdi>',''))+f('MOBILE NUMBER',ph(J.ownerPhone)))}
 ${sec('RENTER INFORMATION',f('FULL NAME',J.renter?`<bdi>${esc(J.renter)}</bdi>`:'')+f('MOBILE NUMBER',ph(J.renterPhone)))}
 ${sec('VEHICLE INFORMATION',f('VEHICLE MODEL',esc(J.car||''))+f('COLOR',esc(J.color||''))+f('LICENSE PLATE NUMBER',J.plate?`<bdi>${esc(J.plate)}</bdi>`:''))}
 ${sec('TRIP DETAILS',f('TRIP START DATE &amp; TIME',jobWhen(J.dAt))+f('TRIP END DATE &amp; TIME',jobWhen(J.pAt))+f('PICKUP LOCATION',esc(J.dPlace||''))+f('DROP-OFF LOCATION',esc(J.pPlace||'')))}</div>`}
// Fill empty settlement fields from the job order of the booking.
function jobFill(t,order){const J=jobOf(order);if(!J)return 0;let n=0;const put=(o,k,v)=>{if(v&&!String(o[k]??'').trim()){o[k]=v;n++}};
 put(t.info,'renter',J.renter);put(t.info,'phone',J.renterPhone);if(J.car){const w=String(J.car).trim().split(/\s+/);put(t.info,'make',w[0]);put(t.info,'model',w.slice(1).join(' '))}put(t.info,'plate',J.plate);
 put(t.info,'start',J.dAt);put(t.info,'end',J.pAt);t.ops=t.ops||{};put(t.ops,'owner',J.owner);put(t.ops,'ownerPhone',J.ownerPhone);
 if(J.owner&&!String(t.ops.comm??'').trim()){const o=(Store.dir||[]).find(d=>d.kind==='owner'&&AN(d.name)===AN(J.owner)&&String(d.comm||'').trim());if(o){t.ops.comm=o.comm;n++}}return n}
// ---- monthly target ----
const monthName=m=>{const d=pd(m+'-01');return d?d.toLocaleDateString('ar-EG',{month:'long',year:'numeric'}):m};
const tgtOf=m=>TGT[m]||{};
const tgtN=n=>Number.isInteger(n)?String(n):String(n).replace('.5','½').replace(/^0½$/,'½');
function tgtCard(){const m=curMonth(),T=tgtOf(m),n=tgtCount((Store.cexp||[]).filter(d=>d.by===Store.uid),m),st=tgtState(n,T.n),rw=RND(P(T.reward));
 if(!st.target)return`<div class="card tgt"><div class="tgt-h">🏁 ${esc(monthName(m))}</div><div>سلّمت <b>${tgtN(n)}</b> ريكوست الشهر ده.</div></div>`;
 const msg=st.hit?`🎉 <b>برافو! حققت التارجت</b>${rw?` وتستحق مكافأة <b dir="ltr">${fmt(rw)} EGP</b>`:''}`:st.left<=Math.max(1,Math.ceil(st.target*0.2))?`🔥 قربت جدًا! فاضلك <b>${tgtN(st.left)}</b> ريكوست وتاخد المكافأة${rw?` <b dir="ltr">${fmt(rw)} EGP</b>`:''}`:`💪 فاضلك <b>${tgtN(st.left)}</b> ريكوست علشان تحقق التارجت${rw?` وتاخد مكافأة <b dir="ltr">${fmt(rw)} EGP</b>`:''}`;
 return`<div class="card tgt${st.hit?' hit':''}"><div class="tgt-h">🏁 تارجت ${esc(monthName(m))}</div><div class="tgt-n"><b>${tgtN(n)}</b> / ${st.target} ريكوست</div><div class="tgt-bar"><i style="width:${st.pct}%"></i></div><div class="tgt-m">${msg}</div></div>`}
function celebrate(key,title,body){try{if(localStorage.getItem(key))return;localStorage.setItem(key,'1')}catch(e){return}
 const o=document.createElement('div');o.className='cel';o.innerHTML=`<div class="cel-c">${Array.from({length:40},(_,i)=>`<i style="left:${Math.random()*100}%;animation-delay:${(Math.random()*1.2).toFixed(2)}s;background:${['#FFC800','#111','#2e9e5b','#e2483d','#3b82f6'][i%5]}"></i>`).join('')}</div><div class="cel-b"><div class="cel-e">👏👏👏</div><h2>${title}</h2><p>${body}</p><button class="btn y" type="button">شكرًا 🎉</button></div>`;
 document.body.appendChild(o);const close=()=>o.remove();o.querySelector('button').onclick=close;setTimeout(close,9000);try{navigator.vibrate&&navigator.vibrate([120,80,120,80,200])}catch(e){}}
function tgtCelebrate(){const m=curMonth(),T=tgtOf(m),n=tgtCount((Store.cexp||[]).filter(d=>d.by===Store.uid),m),st=tgtState(n,T.n);if(!st.hit)return;const rw=RND(P(T.reward));
 celebrate('innvii_cel_'+Store.uid+'_'+m,`مبروك يا ${esc(cxName(Store.uid))}!`,`حققت تارجت ${esc(monthName(m))}${rw?`<br>وتستحق مكافأة <b dir="ltr">${fmt(rw)} EGP</b>`:''}`)}
// Accountant: settlements approved this month vs the accountant target.
function aTgtCard(){const m=curMonth(),T=tgtOf(m),n=aTgtCount(Store.list,Store.uid,m),st=tgtState(n,T.an),rw=RND(P(T.ar));
 if(!st.target)return`<div class="card tgt"><div class="tgt-h">🏁 ${esc(monthName(m))}</div><div>اتعتمدلك <b>${n}</b> تسوية الشهر ده.</div></div>`;
 const msg=st.hit?`🎉 <b>برافو! حققت التارجت</b>${rw?` وتستحق مكافأة <b dir="ltr">${fmt(rw)} EGP</b>`:''}`:st.left<=Math.max(1,Math.ceil(st.target*0.2))?`🔥 قربت جدًا! فاضلك <b>${st.left}</b> تسوية وتاخد المكافأة${rw?` <b dir="ltr">${fmt(rw)} EGP</b>`:''}`:`💪 فاضلك <b>${st.left}</b> تسوية معتمدة علشان تحقق التارجت${rw?` وتاخد مكافأة <b dir="ltr">${fmt(rw)} EGP</b>`:''}`;
 return`<div class="card tgt${st.hit?' hit':''}"><div class="tgt-h">🏁 تارجت ${esc(monthName(m))}</div><div class="tgt-n"><b>${n}</b> / ${st.target} تسوية معتمدة</div><div class="tgt-bar"><i style="width:${st.pct}%"></i></div><div class="tgt-m">${msg}</div></div>`}
function aTgtCelebrate(){const m=curMonth(),T=tgtOf(m),st=tgtState(aTgtCount(Store.list,Store.uid,m),T.an);if(!st.hit)return;const rw=RND(P(T.ar));
 celebrate('innvii_acel_'+Store.uid+'_'+m,`مبروك يا ${esc(myName())}!`,`حققت تارجت التسويات لشهر ${esc(monthName(m))}${rw?`<br>وتستحق مكافأة <b dir="ltr">${fmt(rw)} EGP</b>`:''}`)}
// Staff: monthly target per courier (the reviewer sets one target and reward for all couriers).
let TGM='';
function tgtStaff(){const m=TGM||curMonth(),T=tgtOf(m),cs=couriers(),ed=Store.canApprove;
 const rows=cs.map(em=>{const n=tgtCount((Store.cexp||[]).filter(d=>d.by===em),m),st=tgtState(n,T.n);return{em,n,st}}).sort((a,b)=>b.n-a.n),rw=RND(P(T.reward));
 return`<div class="card"><h2 style="margin-top:0">🏁 تارجت المناديب</h2><div class="fs"><div class="f"><label for="tgm">الشهر</label><input id="tgm" type="month" value="${esc(m)}"></div>
 <div class="f"><label for="tgn">التارجت (عدد الريكوستات)</label><input id="tgn" type="number" inputmode="numeric" min="0" value="${esc(T.n||'')}"${ed?'':' disabled'}></div>
 <div class="f"><label for="tgr">المكافأة (EGP)</label><input id="tgr" type="number" inputmode="numeric" min="0" value="${esc(T.reward||'')}"${ed?'':' disabled'}></div></div>
 ${ed?'<div class="bar"><button class="btn y" data-act="tgsave">حفظ التارجت</button></div>':'<p class="hint">التارجت والمكافأة بيحددهم المراجع.</p>'}
 ${rows.length?`<div class="scroll"><table class="t stack"><thead><tr><th>المندوب</th><th>سلّم</th><th>التارجت</th><th>الحالة</th></tr></thead><tbody>${rows.map(r=>`<tr><td data-l="المندوب"><b>${esc(cxName(r.em))}</b></td><td data-l="سلّم">${tgtN(r.n)}</td><td data-l="التارجت">${r.st.target||'—'}</td><td data-l="الحالة">${!r.st.target?'<span class="hint">لم يُحدد تارجت</span>':r.st.hit?`<span class="chip paid">✅ حقق التارجت</span>${rw?` <b>يستحق مكافأة ${fmt(rw)} EGP</b>`:' <b>يستحق مكافأة</b>'}`:`<span class="chip review">فاضله ${tgtN(r.st.left)}</span>`}</td></tr>`).join('')}</tbody></table></div><p class="hint">الريكوست بيتحسب لما المندوب يضغط «اكتملت المهمة بنجاح»، في شهر تاريخ بداية الريكوست. المحول لإكماله بيتحسب نص ريكوست لكل مندوب.</p>`:''}</div>`}
// ---- payroll (reviewer/admin only): Firestore pay/emp {emps:{email:{base,ins}},insPct} and pay/m-YYYY-MM {ded:{email:[{desc,amount}]}} ----
let PAY={emp:null,m:{}},PYM='';
async function payLoad(m){try{if(!PAY.emp){if(Store.db){const d=await Store.db.doc('pay/emp').get();PAY.emp=d.exists?d.data():{}}else PAY.emp=lsGet('innvii_payemp')||{}}
 if(!PAY.m[m]){if(Store.db){const d=await Store.db.doc('pay/m-'+m).get();PAY.m[m]=d.exists?d.data():{}}else PAY.m[m]=(lsGet('innvii_paym')||{})[m]||{}}}catch(e){PAY.err=(e&&e.code)||'err'}}
async function paySave(m){if(Store.db){await Store.db.doc('pay/emp').set(clone(PAY.emp||{}));if(m)await Store.db.doc('pay/m-'+m).set(clone(PAY.m[m]||{}))}else{lsSet('innvii_payemp',PAY.emp||{});const all=lsGet('innvii_paym')||{};if(m)all[m]=PAY.m[m]||{};lsSet('innvii_paym',all)}}
const payEmps=()=>Object.entries((FB.roles&&FB.roles.emails)||{}).filter(([e,r])=>['cfo','accountant','reviewer','courier'].includes(r)).map(([e,r])=>({em:e,role:r})).sort((a,b)=>a.role.localeCompare(b.role)||cxName(a.em).localeCompare(cxName(b.em),'ar'));
const payPct=()=>{const v=(PAY.emp||{}).insPct;return v===undefined||v===''?11:Number(v)};
// Courier tips of a month, by the delivery date; a request shared with a colleague gives each one his half.
function tipDate(s){const o=normO((s.info||{}).order),d=(Store.tasks||[]).find(t=>normO(t.order)===o&&t.type==='d');return String((d&&d.at)||(s.info||{}).start||(s.info||{}).issue||'').slice(0,10)}
function tipWho(order,amt){const ts=tipSplit(order,amt);if(ts)return ts;const o=normO(order),D=(Store.cexp||[]).filter(d=>normO(d.order)===o),a=(D.find(d=>(d.odo||{}).rOut)||{}).by,b=(D.find(d=>(d.odo||{}).rIn)||{}).by;
 if(a&&b&&a!==b){const[h,r]=tipShares(amt,true);return{k:'part',l:[{em:a,amt:h},{em:b,amt:r}]}}const e=a||b||(D[0]||{}).by;return e?{k:'base',l:[{em:e,amt}]}:null}
function tipsOf(em,m){const out=[];for(const s of Store.list){const amt=RND(P((s.tip||{}).amount));if(!amt||tipDate(s).slice(0,7)!==m)continue;const w=tipWho((s.info||{}).order,amt);if(!w)continue;for(const x of w.l)if(x.em===em)out.push({order:(s.info||{}).order,amt:x.amt,shared:w.k==='part'})}return out}
function payOf(em,role,m){const E=((PAY.emp||{}).emps||{})[em]||{},T=tgtOf(m),tips=role==='courier'?tipsOf(em,m):[],tipT=tips.reduce((t,x)=>t+x.amt,0);
 let hit=false,bonus='',tgtTxt='';if(role==='courier'){const n=tgtCount((Store.cexp||[]).filter(d=>d.by===em),m),st=tgtState(n,T.n);hit=st.hit;tgtTxt=st.target?`${tgtN(n)} / ${st.target} ريكوست`:'';if(hit)bonus=T.reward}
 else if(role==='accountant'){const n=aTgtCount(Store.list,em,m),st=tgtState(n,T.an);hit=st.hit;tgtTxt=st.target?`${n} / ${st.target} تسوية`:'';if(hit)bonus=T.ar}
 const ded=(((PAY.m[m]||{}).ded)||{})[em]||[];
 const r=payCalc({base:E.base,insWage:E.ins,insPct:payPct(),bonus,tips:tipT,tipsNote:tips.length?`${tips.length} ريكوست${tips.some(x=>x.shared)?' — منها '+tips.filter(x=>x.shared).length+' بالمشاركة (النص)':''}`:'',ded});
 return Object.assign(r,{E,tips,hit,tgtTxt,ded})}
function payText(em,role,m,r){const L=r.lines;return['*Innvii — بيان مرتب شهر '+monthName(m)+'*','الاسم: '+cxName(em),'الوظيفة: '+(ROLE[role]||role),'',...L.filter(l=>l.sign>0).map(l=>'➕ '+l.ar+': '+fmt(l.v)+' ج'+(l.d?' ('+l.d+')':'')),...L.filter(l=>l.sign<0).map(l=>'➖ '+l.ar+': '+fmt(l.v)+' ج'+(l.d?' ('+l.d+')':'')),'','*صافي المرتب: '+fmt(r.net)+' ج*'].join('\n')}
async function renderPay(){const m=PYM||curMonth();$('#view').innerHTML=`<div class="hl"><h1>المرتبات<small>المرتب الأساسي والأجر التأميني بيتكتبوا مرة واحدة لكل موظف، والإكراميات والمكافآت بتتحسب لوحدها كل شهر</small></h1></div><div id="payT"><div class="card empty">جارٍ التحميل…</div></div>`;await payLoad(m);drawPay()}
function drawPay(){const el=$('#payT');if(!el)return;const m=PYM||curMonth();if(PAY.err==='permission-denied'){el.innerHTML='<div class="msg e">قسم المرتبات محتاج تحديث قواعد الحماية في Firebase.</div>';return}if(!PAY.emp||!PAY.m[m]){payLoad(m).then(drawPay);return}
 const T=tgtOf(m),ems=payEmps(),EM=(PAY.emp.emps=PAY.emp.emps||{});
 const rows=ems.map(x=>({x,r:payOf(x.em,x.role,m)}));
 el.innerHTML=`<div class="card"><div class="fs"><div class="f"><label for="pym">الشهر</label><input id="pym" type="month" value="${esc(m)}"></div><div class="f"><label for="pyp">نسبة تأمينات الموظف من الأجر التأميني (%)</label><input id="pyp" type="number" inputmode="decimal" min="0" value="${esc(payPct())}"></div></div></div>
 <div class="card"><h2 style="margin-top:0">🏁 تارجت المحاسبين — ${esc(monthName(m))}</h2><div class="fs"><div class="f"><label for="tan">عدد التسويات المعتمدة</label><input id="tan" type="number" inputmode="numeric" min="0" value="${esc(T.an||'')}"></div><div class="f"><label for="tar">المكافأة (EGP)</label><input id="tar" type="number" inputmode="numeric" min="0" value="${esc(T.ar||'')}"></div></div><div class="bar"><button class="btn y" data-act="atgsave">حفظ تارجت المحاسبين</button></div><p class="hint">التسوية بتتحسب للمحاسب اللي بعتها، في شهر اعتماد المراجع ليها. تارجت المناديب من «عُهد المناديب».</p></div>
 <div class="card"><h2 style="margin-top:0">بيانات المرتبات الثابتة</h2>${ems.length?`<div class="scroll"><table class="t stack"><thead><tr><th>الموظف</th><th>المرتب الأساسي</th><th>الأجر التأميني</th></tr></thead><tbody>${ems.map(({em,role})=>{const E=EM[em]||{};return`<tr><td data-l="الموظف"><b>${esc(cxName(em))}</b> <span class="hint">${esc(ROLE[role]||role)}</span></td><td data-l="المرتب الأساسي"><input type="number" inputmode="numeric" min="0" data-pe="${esc(em)}" data-k="base" placeholder="المرتب الأساسي" value="${esc(E.base||'')}"></td><td data-l="الأجر التأميني"><input type="number" inputmode="numeric" min="0" data-pe="${esc(em)}" data-k="ins" placeholder="الأجر التأميني" value="${esc(E.ins||'')}"></td></tr>`}).join('')}</tbody></table></div><div class="bar"><button class="btn y" data-act="pesave">حفظ البيانات الثابتة</button></div>`:'<p class="hint">ضيف الموظفين الأول من الإعدادات ← المستخدمين.</p>'}</div>
 <h2 style="margin:16px 4px 8px">بيان مرتبات ${esc(monthName(m))}</h2>
 ${rows.map(({x,r})=>{const ph=((FB.roles||{}).phones||{})[x.em]||'';return`<div class="card pay"><div class="pay-h"><b>${esc(cxName(x.em))}</b> <span class="hint">${esc(ROLE[x.role]||x.role)}</span>${x.role!=='reviewer'?(r.hit?' <span class="chip paid">✅ حقق التارجت</span>':r.tgtTxt?` <span class="chip review">${esc(r.tgtTxt)}</span>`:''):''}</div>
  ${r.lines.length?`<table class="t pay-t"><tbody>${r.lines.map(l=>`<tr><td>${l.sign>0?'➕':'➖'} ${esc(l.ar)}${l.d?`<div class="hint">${esc(l.d)}</div>`:''}</td><td class="n" dir="ltr" style="color:${l.sign>0?'var(--grn)':'var(--red)'}">${l.sign>0?'':'−'}${fmt(l.v)}</td></tr>`).join('')}<tr class="tot"><td><b>صافي المرتب</b></td><td class="n" dir="ltr"><b>${fmt(r.net)}</b></td></tr></tbody></table>`:'<p class="hint">مفيش بنود — اكتب المرتب الأساسي فوق.</p>'}
  ${r.tips.length?`<details><summary class="hint">تفاصيل الإكراميات (${r.tips.length})</summary><div class="hint">${r.tips.map(t=>`حجز <bdi dir="ltr">${esc(t.order)}</bdi>: ${fmt(t.amt)}${t.shared?' (النص)':''}`).join(' · ')}</div></details>`:''}
  <div class="pay-d">${r.ded.map((d,i)=>`<div class="fs" style="grid-template-columns:2fr 1fr auto;align-items:end"><div class="f"><label>سبب الخصم</label><input data-pd="${esc(x.em)}" data-i="${i}" data-k="desc" value="${esc(d.desc||'')}"></div><div class="f"><label>المبلغ</label><input type="number" inputmode="numeric" min="0" data-pd="${esc(x.em)}" data-i="${i}" data-k="amount" value="${esc(d.amount||'')}"></div><button class="x" data-act="pdrm" data-e="${esc(x.em)}" data-i="${i}" aria-label="حذف الخصم">×</button></div>`).join('')}</div>
  <div class="bar"><button class="btn sm g" data-act="pdadd" data-e="${esc(x.em)}">+ خصم الشهر ده</button>${r.ded.length?`<button class="btn sm y" data-act="pdsave">حفظ الخصومات</button>`:''}${r.lines.length?(ph?`<a class="btn sm p" href="${waUrl(waNum(ph),payText(x.em,x.role,m,r))}" target="_blank" rel="noopener">📤 ابعت البيان واتساب</a>`:'<span class="hint">ضيف رقم الموبايل من الإعدادات ← المستخدمين علشان تبعت البيان واتساب</span>'):''}</div></div>`}).join('')}`}
// ---- Accounts «الحسابات»: monthly ledger (Firestore acc/m-YYYY-MM). Accountant prepares → reviewer approves and closes the month. ----
let ACC={all:null,err:null,sub:false,m:'',pend:{},t:{}};
const accCat=k=>(ACAT.find(x=>x[0]===k)||ACAT[ACAT.length-1])[1];
const accKind=k=>(AKIND.find(x=>x[0]===k)||AKIND[0])[1];
const accNew=()=>'a'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const accM=()=>ACC.m||curMonth();
const accDoc=m=>{const A=ACC.all||(ACC.all={});return A[m]||(A[m]={m,inc:[],exp:[],st:'open',log:[]})};
const accSrc=m=>Object.keys(ACC.all||{}).filter(k=>k<m&&((ACC.all[k].exp||[]).length)).sort().pop()||'';
const accHas=m=>!!(ACC.all&&ACC.all[m]&&((ACC.all[m].inc||[]).length||(ACC.all[m].exp||[]).length||ACC.all[m].st!=='open'||ACC.all[m].ob!==undefined));
function accLoad(){if(ACC.sub)return;ACC.sub=true;
 if(!Store.db){ACC.all=lsGet('innvii_acc')||{};return}
 Store.db.collection('acc').onSnapshot(sn=>{const all={};sn.docs.forEach(d=>{const x=d.data();if(x&&x.m)all[x.m]=x});for(const m of Object.keys(ACC.pend))if(ACC.all&&ACC.all[m])all[m]=ACC.all[m];ACC.all=all;ACC.err=null;if(view==='acc'&&!accTyping())drawAcc()},err=>{ACC.err=(err&&err.code)||'err';ACC.all=ACC.all||{};if(view==='acc')drawAcc()})}
const accTyping=()=>{const a=document.activeElement;return!!(a&&a.closest&&a.closest('#accT')&&/INPUT|SELECT|TEXTAREA/.test(a.tagName))};
async function accPut(m){const M=clone(accDoc(m));M.m=m;M.updated=Date.now();M.by=Store.uid||'';
 if(Store.db)await Store.db.doc('acc/m-'+m).set(M);else{const all=lsGet('innvii_acc')||{};all[m]=M;lsSet('innvii_acc',all)}}
// save shortly after the last change, so typing in several cells sends one write
function accSaveSoon(m){ACC.pend[m]=1;clearTimeout(ACC.t[m]);ACC.t[m]=setTimeout(async()=>{try{await accPut(m);delete ACC.pend[m];const s=$('#accSv');if(s)s.textContent='✓ اتحفظ'}catch(e){delete ACC.pend[m];toast(e&&e.code==='permission-denied'?'لا توجد صلاحية — الشهر مقفول أو قواعد الحماية محتاجة تحديث':'تعذر الحفظ — تحقق من الاتصال')}},700);const s=$('#accSv');if(s)s.textContent='جارٍ الحفظ…'}
const accCanEdit=M=>{const st=(M&&M.st)||'open';return st==='open'?Store.role!=='courier':st==='review'?!!Store.canApprove:false};
const ACST={open:['مفتوح — بيتسجل','draft'],review:['بانتظار المراجع','review'],closed:['معتمد ومقفول','closed']};
function accOpsNet(m){try{return opsAll().filter(x=>String(x.date||'').slice(0,7)===m).reduce((t,x)=>t+opsCalc(x).net,0)}catch(e){return 0}}
function accChainNow(){return accChain(ACC.all||{},m=>(ACC.all[m]||{}).opsAuto===false?0:accOpsNet(m))}
// approved settlements of the month whose booking is not in the ledger yet
function accMissing(m){const inL=new Set();for(const M of Object.values(ACC.all||{}))for(const x of M.inc||[])if(x.k!=='ops')inL.add(accO(x.order));
 const out=[],seen=new Set();for(const s of Store.list){if(!LOCKED.includes(s.status))continue;const I=s.info||{},o=accO(I.order),d=String(I.start||'').slice(0,10)||I.issue||'';if(!o||seen.has(o)||inL.has(o)||d.slice(0,7)!==m)continue;seen.add(o);
  out.push({order:String(I.order).trim(),date:d,desc:[[I.make,I.model].filter(Boolean).join(' '),I.plate?'( '+I.plate+' )':'',I.renter].filter(Boolean).join(' ')})}return out.sort((a,b)=>a.date.localeCompare(b.date))}
function renderAcc(){accLoad();$('#view').innerHTML=`<div class="hl"><h1>الحسابات<small>إيرادات ومصروفات الشركة شهر بشهر — خاصة بالمدير المالي</small></h1></div><div id="accT"><div class="card empty">جارٍ التحميل…</div></div>`;drawAcc()}
function drawAcc(){const el=$('#accT');if(!el)return;if(!ACC.all){el.innerHTML='<div class="card empty">جارٍ التحميل…</div>';return}
 if(ACC.err==='permission-denied'){el.innerHTML='<div class="msg e">صفحة الحسابات محتاجة تحديث قواعد الحماية في Firebase — الإعدادات ← «نسخ قواعد الحماية المحدّثة» وبعدين انشرها في Firebase.</div>';return}
 const m=accM(),M=accDoc(m),st=M.st||'open',ed=accCanEdit(M),ch=accChainNow(),C=ch[m]||{open:0,close:0,s:accSum(M,0)},opsAuto=M.opsAuto!==false,opsN=opsAuto?accOpsNet(m):0,S=accSum(M,opsN);
 const open=C.open,close=open+S.cash,checks=accCheck(m,ACC.all,{monthName,opsNet:opsN,chain:ch}),bad=new Set(),warn=new Set();checks.forEach(c=>{if(c.side==='exp'||c.lvl==='i')return;(c.ref||[]).forEach(i=>(c.lvl==='e'?bad:warn).add(i))});
 const miss=ed?accMissing(m):[],last=(M.log||[]).slice(-1)[0],inp=(a,i,k,v,o)=>`<input data-${a}="${i}" data-k="${k}" value="${esc(v??'')}"${o||''}${ed?'':' disabled'}>`;
 const tile=(l,v,c)=>`<div class="akp${c?' '+c:''}"><span>${l}</span><b dir="ltr">${fmtS(v)}</b></div>`;
 let h=`<div class="card"><div class="fs"><div class="f"><label for="accm">الشهر</label><input id="accm" type="month" value="${esc(m)}"></div>
  <div class="f"><label>حالة الشهر</label><div style="min-height:44px;display:flex;align-items:center;gap:8px;flex-wrap:wrap"><span class="chip ${ACST[st][1]}">${ACST[st][0]}</span>${M.imp?'<span class="chip">مستورد من Excel</span>':''}<span class="hint" id="accSv"></span></div></div>
  ${Store.canApprove?`<div class="f"><label for="accob">رصيد أول الشهر (لو عايز تحدده يدوي)</label><input id="accob" type="number" inputmode="numeric" placeholder="تلقائي: ${esc(fmt(C.carry??0))}" value="${esc(M.ob??'')}"${ed?'':' disabled'}></div>`:''}</div>
  ${M.note&&st==='open'?`<div class="msg w" style="margin-top:10px">↩️ المراجع رجّع الشهر: ${esc(M.note)}</div>`:''}
  ${last?`<p class="hint" style="margin:8px 0 0">آخر حركة: ${esc({sent:'اتبعت للمراجع',closed:'اتعتمد واتقفل',returned:'اترجع للمحاسب',reopened:'اتفتح تاني',imported:'اتستورد من Excel'}[last.a]||last.a)} — ${esc(cxName(last.by))} — ${esc(new Date(last.at).toLocaleString('ar-EG',{dateStyle:'short',timeStyle:'short'}))}</p>`:''}
  <div class="bar">${st==='open'&&Store.role!=='courier'?`<button class="btn y" data-act="lgsend">إرسال للمراجع</button>`:''}${st!=='closed'&&Store.canApprove?`<button class="btn p" data-act="lgclose">اعتماد وقفل الشهر</button>`:''}${st==='review'&&Store.canApprove?`<button class="btn g" data-act="lgret">إرجاع للمحاسب</button>`:''}${st==='closed'&&Store.canApprove?`<button class="btn g" data-act="lgreopen">فتح الشهر للتعديل</button>`:''}${ed&&accSrc(m)?`<button class="btn g" data-act="lgcopy">انسخ المصروفات الثابتة من ${esc(monthName(accSrc(m)))}</button>`:''}<button class="btn g" data-act="lgcsv">تصدير Excel</button>${Store.canApprove?`<button class="btn g" data-act="lgimp">استيراد ملفات Excel القديمة</button>`:''}</div></div>
 <div class="akps">${tile('رصيد أول الشهر',open)}${tile('الإيرادات',S.income,'g')}${tile('المصروفات',S.exp,'r')}${S.adv?tile('سلف للموظفين',S.adv):''}${tile('صافي ربح الشهر',S.net,S.net<0?'r':'g')}${tile('رصيد آخر الشهر',close,'b')}</div>`;
 if(checks.length)h+=`<div class="card"><h2 style="margin-top:0">🔎 مراجعة تلقائية</h2>${checks.map(c=>`<div class="msg ${c.lvl==='e'?'e':c.lvl==='w'?'w':'o'}" style="margin:6px 0">${c.lvl==='e'?'⛔':c.lvl==='w'?'⚠️':'ℹ️'} ${esc(c.t)}</div>`).join('')}</div>`;
 else if(S.income||S.exp)h+=`<div class="msg o">✅ المراجعة التلقائية: مفيش ملاحظات على الشهر ده.</div>`;
 // income
 const inc=M.inc||[];
 h+=`<div class="card"><h2 style="margin-top:0">الإيرادات <span class="hint">${S.n} حجز</span></h2>
 ${miss.length?`<div class="msg w">📋 ${miss.length} حجز ليهم تسوية معتمدة الشهر ده ومش متسجلين في الحسابات: ${miss.slice(0,12).map(x=>esc(x.order)).join('، ')}${miss.length>12?'…':''} <button class="btn sm y" data-act="lgmiss">أضفهم</button></div>`:''}
 <div class="scroll"><table class="t stack atab"><thead><tr><th>رقم الحجز</th><th>تاريخ البداية</th><th>البيان (السيارة — المستأجر)</th><th>النوع</th><th class="n">المبلغ</th><th></th></tr></thead><tbody>
 ${inc.map((x,i)=>`<tr${bad.has(i)?' class="abad"':warn.has(i)?' class="awarn"':''}><td data-l="رقم الحجز">${inp('ai',i,'order',x.order,' dir="ltr" inputmode="numeric"')}</td><td data-l="تاريخ البداية"><input type="date" data-ai="${i}" data-k="date" value="${esc(x.date||'')}"${ed?'':' disabled'}></td><td data-l="البيان" class="wide">${inp('ai',i,'desc',x.desc)}</td><td data-l="النوع"><select data-ai="${i}" data-k="k"${ed?'':' disabled'}>${AKIND.map(([k,l])=>`<option value="${k}"${(x.k||'rent')===k?' selected':''}>${l}</option>`).join('')}</select></td><td data-l="المبلغ">${inp('ai',i,'amount',x.amount,' type="number" inputmode="numeric" min="0"')}</td><td>${ed?`<button class="x" data-act="lgrm" data-s="inc" data-i="${i}" aria-label="حذف السطر">×</button>`:''}</td></tr>`).join('')}
 ${opsAuto?`<tr class="b"><td data-l="">تلقائي</td><td></td><td class="wide">صافي التسليم والاستلام (من صفحة التسليم والاستلام)</td><td></td><td data-l="المبلغ" class="n"><b dir="ltr">${fmtS(opsN)}</b></td><td></td></tr>`:''}
 </tbody></table></div>${!inc.length&&!opsAuto?'<p class="hint">مفيش إيرادات متسجلة.</p>':''}
 ${ed?`<div class="bar"><button class="btn sm g" data-act="lgadd" data-s="inc">+ إيراد</button></div>`:''}</div>`;
 // expenses
 const exp=M.exp||[];
 h+=`<div class="card"><h2 style="margin-top:0">المصروفات</h2><div class="scroll"><table class="t stack atab"><thead><tr><th>البند</th><th class="n">المبلغ</th><th></th></tr></thead><tbody>
 ${exp.map((x,i)=>`<tr${x.cat==='adv'?' class="b"':''}><td data-l="البند" class="wide">${(()=>{const d=String(x.desc||'').trim(),inL=AITEMS.includes(d),oth=!inL&&(d||x.oth);return`<select data-ae="${i}" data-k="item"${ed?'':' disabled'}><option value="" disabled${!inL&&!oth?' selected':''}>— اختار البند —</option>${AITEMS.map(t=>`<option value="${esc(t)}"${t===d?' selected':''}>${esc(t)}</option>`).join('')}<option value="__oth"${oth?' selected':''}>بند آخر (اكتبه)</option></select>${oth?`<div style="margin-top:6px">${inp('ae',i,'desc',x.desc,' placeholder="اكتب البند"')}</div>`:''}`})()}</td><td data-l="المبلغ">${inp('ae',i,'amount',x.amount,' type="number" inputmode="numeric" min="0"')}</td><td>${ed?`<button class="x" data-act="lgrm" data-s="exp" data-i="${i}" aria-label="حذف السطر">×</button>`:''}</td></tr>`).join('')}
 </tbody></table></div>${exp.length?'':'<p class="hint">مفيش مصروفات متسجلة.</p>'}
 ${ed?`<div class="bar"><button class="btn sm g" data-act="lgadd" data-s="exp">+ مصروف</button></div>`:''}
 <p class="hint">السلف بتطلع من الخزنة بس مش مصروف — بتتخصم من مرتب الموظف (المرتبات ← خصم الشهر). البنود زي ملف الإكسيل بالظبط، ولو البند مش في القايمة اختار «بند آخر» واكتبه.</p></div>`;
 // by category
 const cats=ACAT.filter(([k])=>S.by[k]);
 if(cats.length)h+=`<div class="card"><h2 style="margin-top:0">المصروفات حسب التصنيف</h2><table class="t"><tbody>${cats.map(([k,l])=>`<tr><td>${l}${k==='adv'?' <span class="hint">(مش ضمن المصروفات)</span>':''}</td><td class="n" dir="ltr">${fmt(S.by[k])}</td><td class="n hint">${k!=='adv'&&S.exp?Math.round(S.by[k]/S.exp*100)+'%':''}</td></tr>`).join('')}${S.income&&S.by.ads?`<tr><td colspan="3" class="hint">الإعلانات = ${Math.round(S.by.ads/S.income*100)}% من الإيراد</td></tr>`:''}</tbody></table></div>`;
 // year summary
 const y=m.slice(0,4),ys=Object.keys(ACC.all).filter(k=>k.slice(0,4)===y&&accHas(k)).sort();
 if(ys.length){let ti=0,te=0;h+=`<div class="card"><h2 style="margin-top:0">ملخص سنة ${y}</h2><div class="scroll"><table class="t"><thead><tr><th>الشهر</th><th class="n">الإيرادات</th><th class="n">المصروفات</th><th class="n">صافي الربح</th><th class="n">رصيد آخر الشهر</th><th>الحالة</th></tr></thead><tbody>
 ${ys.map(k=>{const c=ch[k],s=c.s,ne=accCheck(k,ACC.all,{chain:ch}).filter(z=>z.lvl==='e').length;ti+=s.income;te+=s.exp;return`<tr class="click${k===m?' b':''}" data-act="lggo" data-m="${k}"><td>${esc(monthName(k))}${ne?` <span class="nb">${ne}</span>`:''}</td><td class="n">${fmt(s.income)}</td><td class="n">${fmt(s.exp)}</td><td class="n" style="color:${s.net<0?'var(--red)':'var(--grn)'}">${fmtS(s.net)}</td><td class="n">${fmtS(c.close)}</td><td><span class="chip ${ACST[(ACC.all[k].st)||'open'][1]}">${ACST[(ACC.all[k].st)||'open'][0]}</span></td></tr>`}).join('')}
 <tr class="tot"><td><b>الإجمالي</b></td><td class="n"><b>${fmt(ti)}</b></td><td class="n"><b>${fmt(te)}</b></td><td class="n"><b>${fmtS(ti-te)}</b></td><td></td><td></td></tr></tbody></table></div><p class="hint">الرقم الأحمر جنب الشهر = أخطاء لازم تتصلح (زي حجز متسجل مرتين).</p></div>`}
 el.innerHTML=h}
function accLog(M,a,note){(M.log=M.log||[]).push(Object.assign({a,by:Store.uid||'',at:Date.now()},note?{note}:{}))}
async function accAct(a,b){const m=accM(),M=accDoc(m);
 if(a==='lggo'){ACC.m=b.dataset.m;drawAcc();window.scrollTo(0,0);return}
 if(a==='lgadd'){if(!accCanEdit(M))return;const s=b.dataset.s;(M[s]=M[s]||[]).push(s==='inc'?{id:accNew(),order:'',date:'',desc:'',amount:'',k:'rent'}:{id:accNew(),cat:'other',desc:'',amount:''});drawAcc();const L=document.querySelectorAll(`[data-${s==='inc'?'ai':'ae'}="${M[s].length-1}"]`);if(L[0])L[0].focus();return}
 if(a==='lgrm'){if(!accCanEdit(M))return;const s=b.dataset.s,i=+b.dataset.i,x=(M[s]||[])[i];if(!x)return;if((x.amount||x.desc||x.order)&&!await confirmDlg('حذف السطر ده؟','حذف',true))return;M[s].splice(i,1);accSaveSoon(m);drawAcc();return}
 if(a==='lgmiss'){if(!accCanEdit(M))return;const L=accMissing(m);M.inc=M.inc||[];L.forEach(x=>M.inc.push({id:accNew(),order:x.order,date:x.date,desc:x.desc,amount:'',k:'rent'}));accSaveSoon(m);drawAcc();toast(`اتضاف ${L.length} حجز — اكتب مبلغ إيراد Innvii لكل واحد`);return}
 if(a==='lgcopy'){if(!accCanEdit(M))return;const P0=(ACC.all[accSrc(m)]||{}).exp||[],have=new Set((M.exp||[]).map(x=>accNorm(x.desc)));const add=P0.filter(x=>x.cat!=='adv'&&x.cat!=='refund'&&String(x.desc||'').trim()&&!have.has(accNorm(x.desc)));if(!add.length){toast('كل البنود الثابتة موجودة بالفعل');return}
  M.exp=(M.exp||[]).concat(add.map(x=>({id:accNew(),cat:x.cat,desc:String(x.desc).replace(/\s*\(\s*باق[ىي].*?\)\s*/g,' ').trim(),amount:''})));accSaveSoon(m);drawAcc();toast(`اتضاف ${add.length} بند — اكتب مبالغ الشهر ده`);return}
 if(a==='lgsend'){const e=accCheck(m,ACC.all,{chain:accChainNow()}).filter(c=>c.lvl==='e');if(e.length&&!await confirmDlg(`فيه ${e.length} خطأ في المراجعة التلقائية (زي حجز متسجل مرتين). تبعت للمراجع برضه؟`,'إرسال برضه'))return;M.st='review';delete M.note;accLog(M,'sent');try{await accPut(m);toast('اتبعت للمراجع');drawAcc()}catch(x){M.st='open';toast('تعذر الإرسال')}return}
 if(a==='lgclose'){const e=accCheck(m,ACC.all,{chain:accChainNow()}).filter(c=>c.lvl==='e');if(!await confirmDlg(e.length?`لسه فيه ${e.length} خطأ في المراجعة التلقائية. تعتمد وتقفل ${monthName(m)} برضه؟`:`اعتماد وقفل ${monthName(m)}؟ بعد القفل المحاسب مش هيقدر يعدّل.`,'اعتماد وقفل'))return;const old=M.st;M.st='closed';delete M.note;accLog(M,'closed');try{await accPut(m);toast('اتعتمد الشهر واتقفل');drawAcc()}catch(x){M.st=old;toast('تعذر الحفظ')}return}
 if(a==='lgret'){modal(`<h3 style="margin-top:0">إرجاع ${esc(monthName(m))} للمحاسب</h3><div class="fs one"><div class="f"><label for="accrn">المطلوب تعديله</label><textarea id="accrn" style="min-height:90px"></textarea></div></div><div class="bar"><button class="btn y" id="accrok">إرجاع</button><button class="btn g" onclick="closeModal()">إلغاء</button></div>`);
  $('#accrok').onclick=async()=>{const n=$('#accrn').value.trim();M.st='open';M.note=n||'راجع الملاحظات';accLog(M,'returned',n);try{await accPut(m);closeModal();toast('اترجع للمحاسب');drawAcc()}catch(x){toast('تعذر الحفظ')}};return}
 if(a==='lgreopen'){if(!await confirmDlg(`فتح ${monthName(m)} للتعديل تاني؟`,'فتح الشهر'))return;M.st='open';accLog(M,'reopened');try{await accPut(m);drawAcc()}catch(x){M.st='closed';toast('تعذر الحفظ')}return}
 if(a==='lgcsv'){const S=accSum(M,M.opsAuto===false?0:accOpsNet(m)),q=v=>'"'+String(v??'').replace(/"/g,'""')+'"',R=[['النوع','رقم الحجز','التاريخ','البيان','التصنيف','إيراد','مصروف']];
  (M.inc||[]).forEach(x=>R.push([accKind(x.k),x.order,x.date,x.desc,'',fmt(accAmt(x)).replace(/,/g,''),'']));if(M.opsAuto!==false&&S.ops)R.push(['صافي التسليم والاستلام','','','تلقائي من النظام','',fmt(S.ops).replace(/,/g,''),'']);
  (M.exp||[]).forEach(x=>R.push(['مصروف','','',x.desc,accCat(x.cat),'',fmt(accAmt(x)).replace(/,/g,'')]));R.push([]);R.push(['الإجمالي','','','','',fmt(S.income).replace(/,/g,''),fmt(S.exp+S.adv).replace(/,/g,'')]);R.push(['صافي ربح الشهر','','','','',fmt(S.net).replace(/,/g,''),'']);
  const blob=new Blob(['﻿'+R.map(r=>r.map(q).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}),u=URL.createObjectURL(blob),l=document.createElement('a');l.href=u;l.download=`Innvii حسابات ${m}.csv`;document.body.appendChild(l);l.click();setTimeout(()=>{URL.revokeObjectURL(u);l.remove()},1000);return}
 if(a==='lgimp'){accImport();return}}
function accInput(el){const m=accM(),M=accDoc(m);if(!accCanEdit(M))return false;
 if(el.id==='accob'){if(el.value==='')delete M.ob;else M.ob=el.value;accSaveSoon(m);return true}
 const ai=el.dataset.ai,ae=el.dataset.ae;if(ai===undefined&&ae===undefined)return false;
 const L=ai!==undefined?M.inc:M.exp,x=L&&L[+(ai??ae)];if(!x)return true;
 if(ae!==undefined&&el.dataset.k==='item'){if(el.value==='__oth'){x.oth=true;if(AITEMS.includes(String(x.desc||'').trim()))x.desc=''}else{x.desc=el.value;delete x.oth}x.cat=accGuess(x.desc);delete x.catSet;accSaveSoon(m);accRedraw();return true}
 x[el.dataset.k]=el.value;
 if(ae!==undefined&&el.dataset.k==='desc'&&!x.catSet){const g=accGuess(el.value);if(g!==x.cat){x.cat=g;const s=document.querySelector(`select[data-ae="${ae}"][data-k="cat"]`);if(s)s.value=g}}
 if(ae!==undefined&&el.dataset.k==='cat')x.catSet=true;
 accSaveSoon(m);return true}
// Import the old Excel ledgers (one sheet per month). Months that already exist are skipped unless the reviewer chooses to replace them.
async function accImport(){modal(`<h3 style="margin-top:0">استيراد ملفات الحسابات القديمة</h3><p class="hint">اختار ملف أو أكتر (مثلًا «ايرادات ومصروفات شركة انفى 2025.xlsx»). كل شيت = شهر. الأرصدة والإجماليات مش بتتنقل — النظام بيحسبها لوحده.</p><div class="fs one"><div class="f"><label for="accf">ملفات Excel</label><input id="accf" type="file" accept=".xlsx,.xls" multiple></div></div><label style="display:flex;gap:10px;align-items:center;min-height:44px"><input type="checkbox" id="accrep" style="width:22px;height:22px"> استبدال الشهور الموجودة بالفعل</label><div id="accip"></div><div class="bar"><button class="btn y" id="accgo">قراءة الملفات</button><button class="btn g" onclick="closeModal()">إلغاء</button></div>`);
 $('#accgo').onclick=async()=>{const fs=[...($('#accf').files||[])];if(!fs.length){toast('اختار الملفات الأول');return}const box=$('#accip');box.innerHTML='<p class="hint">جارٍ القراءة…</p>';
  try{if(!window.XLSX)await loadJS('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js')}catch(e){box.innerHTML='<div class="msg e">تعذر تحميل قارئ ملفات Excel — تحقق من الاتصال.</div>';return}
  const got={};for(const f of fs){try{const wb=XLSX.read(await f.arrayBuffer(),{type:'array',cellDates:true});let first=true;for(const n of wb.SheetNames){const rows=XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:true,defval:null});const r=accParseSheet(rows,n,accNew);if(!r)continue;if(!first)r.ob=null;if(!r.inc.length&&!r.exp.length&&r.ob===null)continue;if(first){if(r.ob===null)r.ob=0;first=false}got[r.m]=r}}catch(e){box.innerHTML=`<div class="msg e">تعذر قراءة ${esc(f.name)}</div>`;return}}
  const ms=Object.keys(got).sort();if(!ms.length){box.innerHTML='<div class="msg w">مالقيتش شهور في الملفات دي.</div>';return}
  const rep=$('#accrep').checked,ex=ms.filter(accHas),todo=rep?ms:ms.filter(k=>!accHas(k));
  box.innerHTML=`<div class="msg o">لقيت ${ms.length} شهر (${esc(monthName(ms[0]))} ← ${esc(monthName(ms[ms.length-1]))}).${ex.length?` منهم ${ex.length} موجودين بالفعل${rep?' وهيتستبدلوا':' وهيتسابوا زي ما هم'}.`:''}</div><div class="bar"><button class="btn p" id="accsave"${todo.length?'':' disabled'}>حفظ ${todo.length} شهر</button></div>`;
  $('#accsave').onclick=async()=>{const b=$('#accsave');b.disabled=true;b.textContent='جارٍ الحفظ…';let n=0;
   for(const k of todo){const r=got[k],M={m:k,inc:r.inc,exp:r.exp,st:k<prevMonth(prevMonth(prevMonth(curMonth())))?'closed':'open',imp:true,opsAuto:false,log:[]};if(r.ob!==null)M.ob=String(Math.round(r.ob));accLog(M,'imported');ACC.all[k]=M;try{await accPut(k);n++}catch(e){toast(e&&e.code==='permission-denied'?'لا توجد صلاحية — حدّث قواعد الحماية':'تعذر حفظ '+monthName(k));break}}
   closeModal();toast(`اتحفظ ${n} شهر`);ACC.m=todo[todo.length-1]||ACC.m;drawAcc()}}}
// redraw after a cell loses focus (totals and checks refresh) while keeping the cursor where the user moved to
function accRedraw(){clearTimeout(ACC.rt);ACC.rt=setTimeout(()=>{if(view!=='acc')return;const a=document.activeElement,sel=a&&a.closest&&a.closest('#accT')?(a.dataset.ai!==undefined?`[data-ai="${a.dataset.ai}"][data-k="${a.dataset.k}"]`:a.dataset.ae!==undefined?`[data-ae="${a.dataset.ae}"][data-k="${a.dataset.k}"]`:a.id?'#'+a.id:null):null,y=window.scrollY;drawAcc();window.scrollTo(0,y);if(sel){const n=document.querySelector(sel);if(n){n.focus();try{if(n.type!=='number'&&n.type!=='date'&&n.setSelectionRange)n.setSelectionRange(n.value.length,n.value.length)}catch(e){}}}},120)}
// The courier's custody page: balance and history of custody and request expenses.
function renderMyCust(){const em=Store.uid,b=cxBal(em);
 const docs=b.docs.slice().sort((p,q)=>(q.at||0)-(p.at||0));
 const mv=[...b.c.map(x=>({t:'c',x})),...docs.map(x=>({t:'d',x}))].sort((p,q)=>String(q.x.date).localeCompare(String(p.x.date))||(q.x.at||0)-(p.x.at||0)).slice(0,80);
 $('#view').innerHTML=`<div class="hl"><h1>العهدة</h1></div>
 ${Store.cxErr==='permission-denied'?'<div class="msg e">لا توجد صلاحية للوصول للعهدة — اطلب من المسؤول تحديث قواعد الحماية.</div>':''}
 <div class="card" style="background:#111;color:#fff;border-color:#111"><div style="color:#bbb;font-size:14px">رصيد العهدة الحالي</div><div dir="ltr" style="text-align:right;font-size:34px;font-weight:800;color:${b.bal<0?'#ff7b7b':'var(--y)'}">${fmtS(b.bal)} <span style="font-size:16px">EGP</span></div><div style="display:flex;gap:18px;flex-wrap:wrap;margin-top:6px;font-size:14px"><span>العهدة المستلمة: <b dir="ltr">${fmt(b.got)}</b></span><span>المصروف: <b dir="ltr">${fmt(b.spent)}</b></span>${b.last?`<span>آخر تجديد: ${fd(b.last.date)} (${fmt(RND(P(b.last.amount)))})</span>`:''}</div></div>
 <div class="card"><h2>سجل التسليمات والعهدة</h2>${mv.length?`<div class="scroll"><table class="t"><thead><tr><th>التاريخ</th><th>البيان</th><th class="n">المبلغ</th><th></th></tr></thead><tbody>${mv.map(m=>{if(m.t==='c')return`<tr><td>${fd(m.x.date)}</td><td><b>${m.x.type==='ret'?'استرداد من العهدة':'تجديد عهدة'}</b>${m.x.note?` <span class="hint">${esc(m.x.note)}</span>`:''}</td><td class="n" style="color:${m.x.type==='ret'?'var(--red)':'var(--grn)'};font-weight:700">${m.x.type==='ret'?'−':'+'}${fmt(RND(P(m.x.amount)))}</td><td></td></tr>`;const e=cxEntries(m.x),r=e.filter(z=>z.side==='renter').reduce((t,z)=>t+cxAmt(z),0),o=e.filter(z=>z.side==='owner').reduce((t,z)=>t+cxAmt(z),0),st=cxSt(m.x),ok=st!=='done';return`<tr><td>${fd(m.x.date)}</td><td>حجز <b dir="ltr">${esc(m.x.order)}</b> ${cxStChip(m.x)}<div class="hint">${r?'على المستأجر '+fmt(r):''}${r&&o?' · ':''}${o?'على المالك '+fmt(o):''}${m.x.odo&&Object.keys(m.x.odo).length?' · قراءات العداد':''}${m.x.editedBy?' · عدّلته الحسابات':''}</div></td><td class="n">−${fmt(r+o)}</td><td>${ok?`<div class="bar" style="margin:0;flex-wrap:nowrap"><button class="btn sm g" data-act="cxedit" data-id="${esc(m.x.id)}">فتح</button></div>`:''}</td></tr>`}).join('')}</tbody></table></div>`:'<p class="hint">لا توجد حركات بعد.</p>'}</div>`}
function renderCourier(){if(!CX)CX=cxBlank();const em=Store.uid,b=cxBal(em);
 const docs=b.docs.slice().sort((p,q)=>(q.at||0)-(p.at||0));
 const mv=[...b.c.map(x=>({t:'c',x})),...docs.map(x=>({t:'d',x}))].sort((p,q)=>String(q.x.date).localeCompare(String(p.x.date))||(q.x.at||0)-(p.x.at||0)).slice(0,80);
 $('#view').innerHTML=`<div class="hl"><h1>أهلاً بيك يا <span style="background:var(--y);color:#111;padding:2px 14px;border-radius:10px;white-space:nowrap">${esc(cxName(em))}</span> 👋<small style="font-size:14px;margin-top:6px">الوظيفة: ${ROLE.courier}</small></h1></div>
 ${tgtCard()}${courierTasks()}
 <div class="card"><h2>${CX.edit?'ريكوست حجز '+esc(CX.order):'تسجيل تسليم أو استلام'}</h2>${(()=>{const d=CX.edit&&(Store.cexp||[]).find(z=>z.id===CX.edit);if(!d)return'';return cxSt(d)==='returned'?`<div class="msg e"><b>رجّعه المحاسب للتعديل:</b> ${esc(d.retNote||'—')}<br>عدّل المطلوب واضغط «حفظ التعديلات» — هيتقفل ويرجع للحسابات على طول.</div>`:'<div class="msg o">الريكوست ده محفوظ ولسه مفتوح. كمّل المرحلة التانية، ولما تخلص اضغط «اكتملت المهمة بنجاح».</div>'})()}
 <div class="fs"><div class="f"><label for="cxo">رقم الحجز <span class="req">*</span></label><input id="cxo" data-cx="order" dir="ltr" value="${esc(CX.order)}"></div><div class="f"><label for="cxr">اسم المستأجر</label><input id="cxr" data-cx="renter" autocomplete="off" value="${esc(CX.renter||'')}" placeholder="اكتب أول حرف واختار"></div><div class="f"><label for="cxd">تاريخ بداية الريكوست</label><input id="cxd" type="date" data-cx="date" value="${esc(CX.date)}"></div></div>
 <h3 style="margin:18px 0 4px">قراءات عداد الكيلومتر</h3><p class="hint">في كل مرحلة بتعملها: اكتب قراءة العداد وارفع صورة واضحة للعداد. سيب المراحل اللي ماعملتهاش فاضية.</p>
 ${xfWho(CX.order)}${jobCard(jobOf(CX.order))}
 <div class="fs">${ODO.map(([k,l])=>{const v=CX.odo[k]||{},src=CX.odoImg[k]||CIMG[v.img];return`<div class="f" style="border:1px solid var(--line);border-radius:12px;padding:10px"><label><b>${k==='ownOut'||k==='rOut'?'المرحلة 1':'المرحلة 2'}</b> · ${l}</label><input data-cx="odo.${k}.km" inputmode="numeric" dir="ltr" placeholder="قراءة العداد (كم)" value="${esc(v.km||'')}" style="text-align:end">${src&&/^data:image\//.test(src)?`<div class="th" style="margin-top:6px"><img src="${src}" alt=""><button data-act="cxodox" data-k="${k}" aria-label="حذف الصورة">×</button></div>`:`<div class="bar" style="margin-top:6px"><label class="btn sm g">📷 صوّر العداد<input type="file" accept="image/*" capture="environment" data-cxodo="${k}" hidden></label>${SET.galleryOdo===false?'':`<label class="btn sm g">🖼️ من الصور<input type="file" accept="image/*" data-cxodo="${k}" hidden></label>`}</div>`}</div>`}).join('')}</div>
 <h3 style="margin:18px 0 4px">على المستأجر — مصاريف التسليم والاستلام</h3><p class="hint">اترك أي خانة فارغة إن لم توجد.</p>
 <div class="scroll"><table class="t" style="min-width:0;width:100%;table-layout:fixed"><colgroup><col style="width:34%"><col><col><col style="width:48px"></colgroup><thead><tr><th>البند</th><th>تسليم</th><th>استلام</th><th></th></tr></thead><tbody>
 ${OPSR.filter(([k])=>k!=='tip').map(([k,l])=>`<tr><td>${esc(l)}</td><td>${cxInp(`rows.${k}.d`)}</td><td>${cxInp(`rows.${k}.p`)}</td><td></td></tr>`).join('')}
 ${CX.extra.map((x,i)=>`<tr><td><input data-cx="extra.${i}.desc" placeholder="وصف المصروف" style="box-sizing:border-box;min-width:0;width:100%;border:1px solid #d3d3ce;border-radius:8px;padding:8px 10px;min-height:42px;font-size:16px" value="${esc(x.desc||'')}"></td><td>${cxInp(`extra.${i}.d`)}</td><td>${cxInp(`extra.${i}.p`)}</td><td><button class="x" data-act="cxexdel" data-i="${i}" aria-label="حذف">×</button></td></tr>`).join('')}
 </tbody></table></div><div class="bar"><button class="btn sm g" data-act="cxexadd">+ مصروف آخر</button></div>
 <h3 style="margin:18px 0 4px">على مالك السيارة — يُخصم من مستحقاته قبل التحويل</h3>
 <div class="fs"><div class="f"><label>بنزين للسيارة (EGP)</label>${cxInp('owner.fuel')}</div><div class="f"><label>غسيل السيارة (EGP)</label>${cxInp('owner.wash')}</div><div class="f"><label>مواصلات تسليم (EGP)</label>${cxInp('owner.transD')}</div><div class="f"><label>مواصلات استلام (EGP)</label>${cxInp('owner.transP')}</div></div>
${cxRepUI()}
 <div class="fs one" style="margin-top:12px"><div class="f"><label for="cxn">ملاحظات</label><textarea id="cxn" data-cx="notes" style="min-height:70px">${esc(CX.notes||'')}</textarea></div></div>
 <div class="att" style="margin-top:10px">${(CX.imgs||[]).map((im,i)=>`<div class="th"><img src="${im}" alt=""><button data-act="cximgx" data-i="${i}" aria-label="حذف الصورة">×</button></div>`).join('')}${(CX.imgs||[]).length<3?`<label class="btn sm g">+ صورة إيصال<input type="file" accept="image/*" multiple id="cxf" hidden></label>`:''}</div>
 <div class="calc" id="cxTot" style="margin-top:12px"></div>
 ${(()=>{const d=CX.edit&&(Store.cexp||[]).find(z=>z.id===CX.edit);if(d&&cxSt(d)==='returned')return`<div class="bar"><button class="btn y" data-act="cxsave">حفظ التعديلات وإرسالها للحسابات</button><button class="btn g" data-act="cxcancel">رجوع</button></div>`;return`<div class="bar"><button class="btn g" data-act="cxsave">💾 حفظ (الريكوست يفضل مفتوح)</button><button class="btn y" data-act="cxsave" data-done="1">✅ اكتملت المهمة بنجاح</button>${CX.edit?'<button class="btn g" data-act="cxcancel">ريكوست تاني</button>':''}</div>`})()}
 <p class="hint">احفظ بعد المرحلة الأولى (الاستلام من المالك والتسليم للمستأجر)، والريكوست هيفضل مفتوح. بعد المرحلة التانية اضغط «اكتملت المهمة بنجاح»، فيتقفل ويروح للحسابات، ومش هتقدر تعدّله إلا لو المحاسب رجّعهولك.</p></div>
`;cxTot();cxSub();tgtCelebrate()}
function cxRowHTML(k,l,inp){const o=S.info.order,c=t=>{const v=cxCell(o,k,t);return v?`<div style="text-align:end;font-weight:700;padding:0 10px" dir="ltr">${fmt(v)}</div><div class="hint" style="text-align:end;padding:0 10px">من المندوب</div>`:inp(`ops.rows.${k}.${t}`)};return`<tr><td>${esc(l)}</td><td>${c('d')}</td><td>${c('p')}</td><td></td></tr>`}
function cxEditorList(){const l=cxFor(S.info.order);if(!l.length)return'';const docs=[...new Set(l.map(e=>e.doc))].map(id=>(Store.cexp||[]).find(d=>d.id===id)).filter(Boolean);const oth=l.filter(e=>e.side==='renter'&&e.cat==='other'),own=l.filter(e=>e.side==='owner');
 return`<div class="msg o" style="margin-top:12px">سجّل المندوب ${[...new Set(docs.map(d=>esc(d.name||cxName(d.by))))].join('، ')} مصروفات لهذا الحجز — ظاهرة في الجدول بعلامة «من المندوب» ومخصومة من عهدته. كمّل الخانات الفاضية والمبلغ المحصّل والإكرامية. ${docs.map(d=>`<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:8px"><b>${esc(d.name||cxName(d.by))}</b> ${cxStChip(d)}<button class="btn sm g" data-act="cxfix" data-id="${esc(d.id)}">تعديل${d.editedBy?' (معدّل)':''}</button>${cxSt(d)==='done'?`<button class="btn sm r" data-act="cxret" data-id="${esc(d.id)}">رجّعه للمندوب للتعديل</button>`:''}</div>`).join('')}${docs.some(d=>(d.imgs||[]).length||d.img)?` ${docs.filter(d=>(d.imgs||[]).length||d.img).map(d=>`<button class="btn sm g" data-act="cximg" data-id="${esc(d.id)}">إيصالات ${esc(d.name||cxName(d.by))}</button>`).join(' ')}`:''}${docs.some(d=>String(d.notes||'').trim())?`<div style="margin-top:6px">ملاحظات المندوب: ${docs.map(d=>esc(d.notes||'')).filter(Boolean).join(' / ')}</div>`:''}</div>
 ${oth.length?`<div class="scroll"><table class="t"><tbody>${oth.map(e=>`<tr><td>${esc(cxLbl(e))} <span class="hint">من المندوب</span></td><td class="n">${e.task==='d'?fmt(cxAmt(e)):'—'}</td><td class="n">${e.task==='p'?fmt(cxAmt(e)):'—'}</td></tr>`).join('')}</tbody></table></div>`:''}
 ${own.length?`<div class="hint" style="margin-top:6px">على المالك (تُخصم من مستحقاته): ${own.map(e=>esc(CXC.owner[e.cat]||'مصروف')+' '+fmt(cxAmt(e))).join(' · ')}</div>`:''}`}
function cuSub(){const L=Store.cxErr==='permission-denied'?[]:couriers();if(CU.sel&&!L.includes(CU.sel))CU.sel='';
 {const sn=$('#subNav');if(sn){sn.innerHTML=L.length?[['','الكل'],...L.map(em=>[em,cxName(em)])].map(([em,l])=>`<button class="${CU.sel===em?'on':''}" data-act="cusel" data-e="${esc(em)}">${esc(l)}</button>`).join(''):'';sn.style.display=L.length?'':'none';const on=sn.querySelector('.on');if(on&&on.scrollIntoView)try{on.scrollIntoView({block:'nearest',inline:'center'})}catch(e){}}}}
function renderCust(){cuSub();
 $('#view').innerHTML=`<div class="hl"><h1>عُهد المناديب<small>العهدة المستلمة والمصروف منها ورصيد كل مندوب — المصروف على المستأجر يظهر في خانات التسليم والاستلام، وعلى المالك يُخصم من مستحقاته</small></h1></div><div id="tgT"></div><div id="cuT"></div>`;drawCust()}
const cuKp=(l,v,c,big)=>`<div class="card" style="margin:0;padding:12px 14px;${big?'background:var(--y);border-color:var(--y)':''}"><div class="hint"${big?' style="color:#111"':''}>${l}</div><div class="num" dir="ltr" style="text-align:end;font-size:20px;font-weight:700;${c?`color:${c}`:''}">${v}</div></div>`;
const cuGrid=a=>`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px">${a}</div>`;
function drawCust(){const el=$('#cuT');if(!el)return;{const tg=$('#tgT');if(tg)tg.innerHTML=tgtStaff()}if(view==='custody')cuSub();
 if(Store.cxErr==='permission-denied'){el.innerHTML='<div class="msg e">قسم العُهد يحتاج تحديث قواعد الحماية في Firebase — من «الإعدادات» اضغط «نسخ قواعد الحماية المحدّثة» والصقها في Firebase ثم Publish.</div>';return}
 const L=couriers();if(!L.length){el.innerHTML='<div class="card"><p class="hint">لا يوجد مناديب بعد. أضف المندوب من «الإعدادات» ← المستخدمون والصلاحيات، واختر صلاحية «مندوب».</p></div>';return}
 const rows=L.map(em=>Object.assign({em},cxBal(em))),tot=k=>rows.reduce((t,x)=>t+x[k],0),last=x=>x.last?fd(x.last.date)+' — '+fmt(RND(P(x.last.amount))):'—';
 const x=CU.sel&&rows.find(r=>r.em===CU.sel);
 if(!x){el.innerHTML=`<div class="card"><h2>كل المناديب</h2>${cuGrid(cuKp('إجمالي العهد المستلمة',fmt(tot('got')))+cuKp('إجمالي المصروف',fmt(tot('spent')))+cuKp('إجمالي الأرصدة',fmtS(tot('bal')),tot('bal')<0?'var(--red)':'',1))}</div>`+
  rows.map(x=>`<div class="card"><div style="display:flex;flex-wrap:wrap;gap:4px 12px;align-items:baseline;margin-bottom:10px"><h2 style="margin:0">${esc(cxName(x.em))}</h2><span class="hint" dir="ltr">${esc(x.em)}</span></div>${cuGrid(cuKp('العهدة المستلمة',fmt(x.got))+cuKp('المصروف',fmt(x.spent))+cuKp('الرصيد الحالي',fmtS(x.bal),x.bal<0?'var(--red)':''))}<p class="hint" style="margin:10px 0 0">آخر تجديد: ${last(x)}</p><div class="bar"><button class="btn sm g" data-act="cusel" data-e="${esc(x.em)}">البنود والحركات</button><button class="btn sm y" data-act="curenew" data-e="${esc(x.em)}">تجديد العهدة</button></div></div>`).join('');return}
 el.innerHTML=`<div class="card"><div style="display:flex;flex-wrap:wrap;gap:4px 12px;align-items:baseline;margin-bottom:10px"><h2 style="margin:0">${esc(cxName(x.em))}</h2><span class="hint" dir="ltr">${esc(x.em)}</span></div>${cuGrid(cuKp('العهدة المستلمة',fmt(x.got))+cuKp('المصروف',fmt(x.spent))+cuKp('المصروف منذ آخر تجديد',fmt(x.since))+cuKp('الرصيد الحالي',fmtS(x.bal),x.bal<0?'var(--red)':'',1))}<p class="hint" style="margin:10px 0 0">آخر تجديد: ${last(x)}</p><div class="bar"><button class="btn y" data-act="curenew" data-e="${esc(x.em)}">تجديد العهدة / استرداد</button></div></div>
 <div class="card"><h2>البنود المخصومة من العهدة</h2><div class="fs">${fHTML(CU,'cu')}</div><div id="cuI"></div></div>`;drawCuItems()}
function drawCuItems(){const el=$('#cuI');if(!el)return;const x=CU.sel&&Object.assign({em:CU.sel},cxBal(CU.sel));if(!x)return;
 const sum=a=>a.reduce((t,e)=>t+cxAmt(e),0),srt=(a,b)=>String(b.date).localeCompare(String(a.date))||(b.at||0)-(a.at||0);
 const ex=x.e.filter(e=>fIn(CU,e.date,e.order)).sort(srt),cu=CU.mode==='order'?[]:x.c.filter(c=>fIn(CU,c.date,'')).sort(srt),hasImg=id=>{const d=(Store.cexp||[]).find(z=>z.id===id);return d&&((d.imgs||[]).length||d.img)};
 el.innerHTML=`<h3 style="margin:14px 0 8px">${fTxt(CU)}</h3>${cuGrid(cuKp('على المستأجرين',fmt(sum(ex.filter(e=>e.side!=='owner'))))+cuKp('على الملاك',fmt(sum(ex.filter(e=>e.side==='owner'))))+cuKp('إجمالي المصروف',fmt(sum(ex)),'',1))}
 ${ex.length?(()=>{const G=[];for(const e of ex){let g=G.find(x=>x.doc===e.doc);if(!g)G.push(g={doc:e.doc,order:e.order,date:e.date,items:[]});g.items.push(e)}
  return`<div class="cxg-l">${G.map(g=>`<div class="cxg"><div class="cxg-h"><b>حجز <span dir="ltr">${esc(g.order)}</span></b><span class="hint">${fd(g.date)}</span><b class="cxg-t" dir="ltr">${fmt(g.items.reduce((t,e)=>t+cxAmt(e),0))}</b></div>
   ${g.items.map(e=>`<div class="cxg-r"><span>${esc(cxLbl(e))}</span><span class="hint">${CXT[e.task]||''}${e.side==='owner'?' · على المالك':''}</span><b dir="ltr">${fmt(cxAmt(e))}</b></div>`).join('')}
   <div class="cxg-b">${hasImg(g.doc)?`<button class="btn sm g" data-act="cximg" data-id="${esc(g.doc)}">الإيصال</button>`:''}<button class="btn sm p" data-act="cxfix" data-id="${esc(g.doc)}">مراجعة / تعديل</button></div></div>`).join('')}</div>`})():'<p class="hint" style="margin-top:12px">لا توجد مصروفات بهذا الاختيار.</p>'}
 ${CU.mode==='order'?'':`<h3 style="margin-top:18px">تجديدات العهدة</h3>${cu.length?`<table class="t stack"><thead><tr><th>النوع</th><th>التاريخ</th><th class="n">المبلغ</th><th>ملاحظة</th><th></th></tr></thead><tbody>${cu.map(c=>`<tr><td>${c.type==='ret'?'استرداد من المندوب':'تجديد / إضافة'}</td><td>${fd(c.date)}</td><td class="n" style="font-weight:700;color:${c.type==='ret'?'var(--red)':'var(--grn)'}">${c.type==='ret'?'−':'+'}${fmt(RND(P(c.amount)))}</td><td>${esc(c.note||'')}</td><td><div class="bar" style="margin:0"><button class="btn sm g" data-act="cuedit" data-id="${esc(c.id)}">تعديل</button><button class="btn sm r" data-act="cudel" data-id="${esc(c.id)}">حذف</button></div></td></tr>`).join('')}</tbody></table>`:'<p class="hint">لا توجد حركات بهذا الاختيار.</p>'}`}`}
function cuRenewDlg(em,eid){const E=eid&&(Store.cust||[]).find(z=>z.id===eid),b0=cxBal(em),ev=E?RND(P(E.amount))*(E.type==='ret'?-1:1):0,b={bal:b0.bal-ev,since:b0.since};modal(`<h3 style="margin-top:0">${E?'تعديل حركة عهدة':'تجديد عهدة'} ${esc(cxName(em))}</h3><div class="kv"><span>الرصيد الحالي</span><b dir="ltr">${fmtS(b.bal)}</b><span>المصروف منذ آخر تجديد</span><b dir="ltr">${fmt(b.since)}</b></div>
 <div class="fs" style="margin-top:12px"><div class="f"><label for="cuk">النوع</label><select id="cuk"><option value="add"${E&&E.type!=='ret'?' selected':''}>تجديد / إضافة للعهدة</option><option value="ret"${E&&E.type==='ret'?' selected':''}>استرداد نقدية من المندوب</option></select></div><div class="f"><label for="cua">المبلغ (EGP)</label><input id="cua" inputmode="decimal" dir="ltr" value="${E?esc(String(RND(P(E.amount))/100)):b.since?b.since/100:''}"></div><div class="f"><label for="cud">التاريخ</label><input id="cud" type="date" value="${esc(E?E.date:iso(new Date()))}"></div></div>
 <div class="fs one" style="margin-top:10px"><div class="f"><label for="cun">ملاحظة</label><input id="cun" value="${esc(E?E.note||'':'')}"></div></div>${E&&(E.hist||[]).length?`<p class="hint">اتعدّلت قبل كده: ${(E.hist||[]).map(h=>`${fmt(RND(P(h.amount)))} ← ${esc(cxName(h.by))} ${fd(iso(new Date(h.at)))}`).join(' · ')}</p>`:''}<p class="hint" id="cuh" style="font-weight:600"></p><div class="bar"><button class="btn y" id="cuOk">حفظ</button><button class="btn g" data-act="close">إلغاء</button></div>`);
 const upd=()=>{const a=RND(P($('#cua').value))*($('#cuk').value==='ret'?-1:1);$('#cuh').textContent='رصيد العهدة بعد الحفظ: '+fmtS(b.bal+a)+' EGP'};$('#cua').oninput=upd;$('#cuk').onchange=upd;upd();
 $('#cuOk').onclick=async()=>{const a=RND(P($('#cua').value));if(!(a>0)){toast('اكتب المبلغ');return}const doc=E?Object.assign(clone(E),{type:$('#cuk').value,amount:String(a/100),date:$('#cud').value||E.date,note:$('#cun').value.trim(),editedBy:Store.uid||'',editedAt:Date.now(),hist:(E.hist||[]).concat({amount:E.amount,type:E.type,date:E.date,by:Store.uid||'',at:Date.now()})}):{id:'CU-'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),courier:em,type:$('#cuk').value,amount:String(a/100),date:$('#cud').value||iso(new Date()),note:$('#cun').value.trim(),by:Store.uid||'',at:Date.now()};closeModal();try{await Store.putCust(doc);toast('تم — رصيد العهدة الجديد '+fmtS(cxBal(em).bal)+' جنيه');drawCust()}catch(e){toast(e&&e.code==='permission-denied'?'لا توجد صلاحية — حدّث قواعد الحماية':'تعذر الحفظ')}}}

/* ---------- delivery schedule & push notifications ---------- */
const TKT={d:'تسليم للمستأجر',p:'استلام من المستأجر'};
// Transfers between couriers: a task can carry xf={k:'full'|'part',from,orig,at}. full = the whole request moved
// (tip in full to the delivery courier); part = the first courier did the delivery and a colleague completes the pickup (tip split).
const XFK={full:'محول بالكامل',part:'محول لإكماله'};
const xfChip=t=>t&&t.xf?`<span class="chip review">🔁 ${XFK[t.xf.k]||'محول'} من ${esc(cxName(t.xf.from))}</span>`:'';
let XFT='own';
const tkGrp=t=>{const g=t.grp||t.id;return(Store.tasks||[]).filter(x=>(x.grp||x.id)===g)};
function xfScope(t){const od=cxOdo(t.order),legs=tkGrp(t).filter(x=>x.courier===Store.uid),p=legs.find(x=>x.type==='p'),d=legs.find(x=>x.type==='d');
 const part=(t.xf&&t.xf.k==='part')||!!od.rOut,dBy=(t.xf&&t.xf.dBy)||(od.rOut?Store.uid:'');
 const ok=legs.length&&legs.some(x=>x.status!=='done')&&!od.rIn&&(part?!!p:true);return{ok,k:part?'part':'full',dBy,legs}}
function xfDlg(id){const t=(Store.tasks||[]).find(x=>x.id===id);if(!t)return;const sc=xfScope(t);if(!sc.ok){toast('الريكوست ده مينفعش يتحول دلوقتي');return}
 const ex=new Set([Store.uid,t.xf&&t.xf.from].filter(Boolean)),L=couriers().filter(e=>!ex.has(e));if(!L.length){toast('مفيش مناديب تانيين تحوّل لهم');return}
 modal(`<h3 style="margin-top:0">حوّل ريكوست حجز <bdi>${esc(t.order)}</bdi> لزميل</h3><div class="msg o">${sc.k==='full'?'الريكوست كله هيتحول لزميلك (<b>محول بالكامل</b>)، والإكرامية كاملة ليه.':'الريكوست هيتحول لزميلك <b>لإكماله</b>: هو يكمّل بيانات الاستلام ومصاريفه. اللي سجلته في التسليم ومصاريفه بيفضلوا باسمك، والإكرامية بتتقسم بينكم بالنص.'}</div><div class="f"><label for="xfTo">الزميل</label><select id="xfTo"><option value="">— اختار —</option>${L.map(e=>`<option value="${esc(e)}">${esc(cxName(e))}</option>`).join('')}</select></div><div class="bar"><button class="btn y" id="xfOk">🔁 حوّل</button><button class="btn g" data-act="close">إلغاء</button></div>`);
 $('#xfOk').onclick=async e=>{const to=$('#xfTo').value;if(!to){toast('اختار الزميل');return}e.target.disabled=true;const orig=t.xf?(t.xf.orig||t.xf.from):Store.uid,at=Date.now();
  try{for(const x of sc.legs){const n=Object.assign(clone(x),{courier:to,xf:{k:sc.k,from:Store.uid,orig,at},sent:{},updated:at});if(sc.dBy)n.xf.dBy=sc.dBy;
    if(sc.k==='part'&&x.type==='d'){n.status='done';n.doneAt=x.doneAt||at}else{n.status='open';delete n.doneAt}delete n.xfBack;delete n.prevCourier;await Store.putTask(n)}
   if(sc.k==='part'){const md=cxMine(t.order);if(md&&cxSt(md)!=='done'){try{await Store.putCx(Object.assign(clone(md),{xfOut:'part',updated:Date.now()}))}catch(e){}}}
   closeModal();toast('تم التحويل لـ '+cxName(to)+' — هيوصله إشعار. اقفل ريكوستك بـ«اكتملت المهمة» علشان يتحسب في التارجت');cxRefresh(true)}
  catch(y){e.target.disabled=false;toast(y&&y.code==='permission-denied'?'لا توجد صلاحية — المسؤول محتاج يحدّث قواعد الحماية':'تعذر التحويل')}}}
async function xfBack(id){const t=(Store.tasks||[]).find(x=>x.id===id);if(!t||!t.xf)return;const from=t.xf.from;
 if(!await confirmDlg(`إلغاء التحويل ورجوع الريكوست لـ ${cxName(from)}؟`,'إلغاء التحويل',true))return;const at=Date.now();
 try{for(const x of tkGrp(t).filter(x=>x.courier===Store.uid&&x.xf&&x.xf.from===from)){const n=Object.assign(clone(x),{courier:from,xfBack:{by:Store.uid,at},sent:{},updated:at});const o=x.xf.orig||from;if(o!==from){n.xf={k:x.xf.k,from:o,orig:o,at};if(x.xf.dBy&&x.xf.dBy!==from)n.xf.dBy=x.xf.dBy}else delete n.xf;delete n.prevCourier;await Store.putTask(n)}toast('رجع الريكوست لـ '+cxName(from));cxRefresh(true)}
 catch(y){toast(y&&y.code==='permission-denied'?'لا توجد صلاحية — المسؤول محتاج يحدّث قواعد الحماية':'تعذر الإلغاء')}}
function xfWho(order){const o=normO(order);if(!o)return'';const T=(Store.tasks||[]).filter(t=>normO(t.order)===o),x=(T.find(t=>t.xf)||{}).xf;if(!x)return'';
 if(x.k==='part'){const p=(T.find(t=>t.type==='p')||{}).courier||Store.uid;return`<div class="msg o">🔁 <b>محول لإكماله من ${esc(cxName(x.from))}</b><br>مرحلة التسليم (من المالك وللمستأجر): نفذها <b>${esc(cxName(x.dBy||x.orig))}</b><br>مرحلة الاستلام (من المستأجر وللمالك): <b>${esc(cxName(p))}</b> — سجّل قراءاتها ومصاريفها هنا</div>`}
 return`<div class="msg o">🔁 <b>محول بالكامل من ${esc(cxName(x.from))}</b> — الريكوست كله عليك.</div>`}
// Who gets the courier tip of a booking: part transfer → half each (delivery / pickup); otherwise all to the delivery courier.
function tipSplit(order,amt){const o=normO(order);if(!o)return null;const T=(Store.tasks||[]).filter(t=>normO(t.order)===o),d=T.find(t=>t.type==='d'),p=T.find(t=>t.type==='p'),part=T.find(t=>t.xf&&t.xf.k==='part'),full=T.find(t=>t.xf&&t.xf.k==='full');
 if(part){const a=part.xf.dBy||part.xf.orig,b=(p&&p.courier)||part.courier;if(a&&b&&a!==b){const[h,r]=tipShares(amt,true);return{k:'part',from:part.xf.orig,l:[{em:a,amt:h,w:'التسليم'},{em:b,amt:r,w:'الاستلام'}]}}}
 const e=(d&&d.courier)||(p&&p.courier);if(!e)return null;return{k:full?'full':'base',from:full&&full.xf.orig,l:[{em:e,amt,w:'كاملة'}]}}
function tipSplitHTML(){const amt=RND(P((S.tip||{}).amount)),ts=tipSplit(S.info.order,amt);if(!ts)return'';const kl={base:'ريكوست أساسي',full:'محول بالكامل من '+cxName(ts.from),part:'محول لإكماله من '+cxName(ts.from)}[ts.k];
 return`<div class="msg o" style="margin-top:8px"><b>${esc(kl)}</b> — ${ts.k==='part'?'اشتغل عليه مندوبين، والإكرامية بتتقسم بالنص:':'الإكرامية كاملة لمندوب التسليم:'}<br>${ts.l.map(x=>`<b>${esc(cxName(x.em))}</b> (${x.w==='كاملة'?'كاملة':x.w})${amt?': '+fmt(x.amt)+' EGP':''}`).join(' · ')}</div>`}
const PLACES=['مطار القاهرة الدولي','مطار سفنكس الدولي','مطار برج العرب','مطار الإسكندرية','عنوان العميل'];
let TK=null;const TF={show:'next',courier:''};
const tkLeg=()=>({id:'',at:'',place:'',courier:''});
const tkBlank=()=>({grp:'',order:'',renter:'',notes:'',info:{},same:true,d:tkLeg(),p:tkLeg()});
const tkMs=t=>{const d=pd(t&&t.at);return d?d.getTime():0};
function tkState(t){if(t.status==='done')return['done','تم'];const ms=tkMs(t);if(ms&&ms<Date.now())return['late','فات الميعاد'];return['open','قادم']}
const tkChip=t=>{const [k,l]=tkState(t);return`<span class="chip ${k==='done'?'paid':k==='late'?'await_refund':'review'}">${l}</span>`};
function tkWhen(t){const d=pd(t.at);if(!d)return'—';return d.toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'})+' — الساعة '+d.toLocaleTimeString('ar-EG',{hour:'numeric',minute:'2-digit'})}
function tkRenter(order){const s=Store.list.find(x=>normO((x.info||{}).order)===normO(order));return s?String((s.info||{}).renter||'').trim():''}
function tkOrders(){const s=new Set();Store.list.forEach(x=>{const o=String((x.info||{}).order||'').trim();if(o)s.add(o)});cxPending().forEach(x=>s.add(x.order));return[...s]}
function renderSched(){if(!TK)TK=tkBlank();$('#view').innerHTML=`<div class="hl"><h1>جدول التسليمات والاستلامات<small>وزّع التسليم والاستلام على المناديب — بيوصلهم إشعار وقت التوزيع وقبل كل ميعاد بيوم</small></h1><button class="btn y" data-act="tknew">+ ريكوست جديد</button></div><div id="tkF"></div>
 <div class="card"><div class="fs"><div class="f"><label for="tfs">العرض</label><select id="tfs" data-tf="show">${(()=>{const now=Date.now(),A=Store.tasks||[],n={next:A.filter(t=>t.status!=='done'&&tkMs(t)>=now).length,late:A.filter(t=>t.status!=='done'&&tkMs(t)<now).length,done:A.filter(t=>t.status==='done').length,all:A.length};return[['next','تسليمات قادمة'],['late','تسليمات متأخرة'],['done','تسليمات تمت'],['all','الكل']].map(([k,l])=>`<option value="${k}"${TF.show===k?' selected':''}>${l} (${n[k]})</option>`).join('')})()}</select></div><div class="f"><label for="tfc">المندوب</label><select id="tfc" data-tf="courier"><option value="">كل المناديب</option>${couriers().map(e=>`<option value="${esc(e)}"${TF.courier===e?' selected':''}>${esc(cxName(e))}</option>`).join('')}</select></div></div></div><div id="tkT"></div>`;drawTkForm();drawSched()}
// Reads an uploaded job order: PDF text via pdf.js, photo via OCR (Tesseract, Arabic + English); both from CDN, loaded on first use.
const PDFJS='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/';
function loadJs(src){return new Promise((res,rej)=>{if(document.querySelector(`script[src="${src}"]`)){res();return}const sc=document.createElement('script');sc.src=src;sc.onload=res;sc.onerror=()=>rej(new Error('libs'));document.head.appendChild(sc)})}
async function jobRead(file){let items=[],W=600;
 if(file.type==='application/pdf'||/\.pdf$/i.test(file.name||'')){const pj=await import(PDFJS+'pdf.min.mjs');pj.GlobalWorkerOptions.workerSrc=PDFJS+'pdf.worker.min.mjs';const doc=await pj.getDocument({data:new Uint8Array(await file.arrayBuffer())}).promise,pg=await doc.getPage(1),vp=pg.getViewport({scale:1}),tc=await pg.getTextContent();W=vp.width;items=tc.items.map(t=>({s:t.str,x:t.transform[4],y:vp.height-t.transform[5],h:Math.abs(t.transform[3])||10}))}
 else{await loadJs('https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js');const r=await window.Tesseract.recognize(file,'eng+ara');const ws=(r.data&&r.data.words)||[];
  const img=await new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=URL.createObjectURL(file)});W=img?img.naturalWidth:Math.max(...ws.map(w=>w.bbox.x1),600);
  items=ws.map(w=>({s:w.text,x:w.bbox.x0,y:w.bbox.y0,h:w.bbox.y1-w.bbox.y0}))}
 return Object.assign(parseJob(items,W),{order:jobOrderNo(file.name)})}
function drawTkForm(){const el=$('#tkF');if(!el)return;if(!TK){el.innerHTML='';return}const cs=couriers();
 const csel=(path,val)=>`<select id="tk_${path.replace('.','_')}" data-tk="${path}"><option value="">— لم يُحدد بعد —</option>${cs.map(e=>`<option value="${esc(e)}"${val===e?' selected':''}>${esc(cxName(e))}</option>`).join('')}</select>`;
 const ji=TK.info||{};el.innerHTML=`<div class="card" style="border-color:var(--y)"><h2>${TK.grp?'تعديل ريكوست':'إضافة ريكوست'}</h2>
 <div class="bar" style="margin:0 0 10px"><label class="btn p">📄 ارفع أمر الشغل<input type="file" accept="application/pdf,image/*" id="jobUp" hidden></label><span class="hint">PDF أو صورة — البيانات بتتملى لوحدها، ورقم الحجز من اسم الملف</span></div>
<div class="fs">
 <div class="f"><label for="tko">رقم الحجز <span class="req">*</span></label><input id="tko" data-tk="order" dir="ltr" list="tkol" value="${esc(TK.order)}" autocomplete="off"><datalist id="tkol">${tkOrders().map(o=>`<option value="${esc(o)}">`).join('')}</datalist></div>
 <div class="f"><label for="tkr">اسم المستأجر</label><input id="tkr" data-tk="renter" value="${esc(TK.renter)}" autocomplete="off"></div></div>
 <div class="fs" style="margin-top:12px"><div class="f"><label for="tk_d_at">🚗 تاريخ وساعة التسليم للمستأجر <span class="req">*</span></label><input id="tk_d_at" type="datetime-local" data-tk="d.at" value="${esc(TK.d.at)}"></div>
 <div class="f"><label for="tk_p_at">🔑 تاريخ وساعة الاستلام من المستأجر</label><input id="tk_p_at" type="datetime-local" data-tk="p.at" value="${esc(TK.p.at)}"></div></div>
 <details class="jobd"${Object.values(ji).some(Boolean)||TK.d.place||TK.p.place?' open':''}><summary>📄 بيانات أمر الشغل <span class="hint" style="font-weight:400">— بتظهر للمندوب في الريكوست</span></summary><div class="fs">
 ${[['info.renterPhone','رقم المستأجر','tel'],['info.owner','اسم المالك',''],['info.ownerPhone','رقم المالك','tel'],['info.car','السيارة (الماركة والموديل والسنة)',''],['info.color','اللون',''],['info.plate','رقم اللوحة',''],['d.place','📍 مكان التسليم للمستأجر',''],['p.place','📍 مكان الاستلام من المستأجر','']].map(([k,l,t])=>{const v=k.startsWith('info.')?ji[k.slice(5)]||'':TK[k[0]].place||'';return`<div class="f"><label for="tkj_${k.replace('.','_')}">${l}</label><input id="tkj_${k.replace('.','_')}" data-tk="${k}"${t==='tel'?' dir="ltr" inputmode="tel"':''} value="${esc(v)}" autocomplete="off"></div>`}).join('')}</div></details>
 <div class="fs" style="margin-top:12px"><div class="f"><label for="tk_d_courier">المندوب <span class="hint">(اختياري — تقدر تحدده بعدين)</span></label>${csel('d.courier',TK.d.courier)}</div>${TK.same?'':`<div class="f"><label for="tk_p_courier">مندوب الاستلام</label>${csel('p.courier',TK.p.courier)}</div>`}</div>
 <label style="display:flex;gap:10px;align-items:center;min-height:40px;margin-top:8px;cursor:pointer"><input type="checkbox" data-tk="same" ${TK.same?'checked':''} style="width:20px;height:20px"> نفس المندوب في التسليم والاستلام</label>
 ${cs.length?'':'<p class="hint">ضيف المناديب من الإعدادات ← المستخدمون والصلاحيات</p>'}
 <p class="hint">المندوب بيوصله إشعار وقت التوزيع، وقبل ميعاد التسليم بيوم، وقبل ميعاد الاستلام بيوم.</p>
 <div class="bar"><button class="btn y" data-act="tksave">حفظ وإرسال للمندوب</button><button class="btn g" data-act="tkcancel">${TK.grp?'إلغاء التعديل':'مسح الخانات'}</button>${TK.grp?'<button class="btn r" data-act="tkdelgrp">حذف الريكوست</button>':''}</div></div>`}
function drawSched(){const el=$('#tkT');if(!el)return;let L=(Store.tasks||[]).slice();
 if(Store.tkErr==='permission-denied'){el.innerHTML='<div class="msg e">الجدول محتاج تحديث قواعد الحماية في Firebase.</div>';return}
 if(TF.courier)L=L.filter(t=>t.courier===TF.courier);
 {const now=Date.now();if(TF.show==='next')L=L.filter(t=>t.status!=='done'&&tkMs(t)>=now);else if(TF.show==='late')L=L.filter(t=>t.status!=='done'&&tkMs(t)<now);else if(TF.show==='done')L=L.filter(t=>t.status==='done')}
 L.sort((a,b)=>TF.show==='done'?tkMs(b)-tkMs(a):tkMs(a)-tkMs(b));
 if(!L.length){el.innerHTML=`<div class="card empty">${{next:'مفيش تسليمات قادمة.',late:'مفيش تسليمات متأخرة 👍',done:'لسه مفيش تسليمات تمت.',all:'لسه مفيش ريكوستات. ضيف أول ريكوست من النموذج اللي فوق.'}[TF.show]||''}</div>`;return}
 const days=[...new Set(L.map(t=>String(t.at||'').slice(0,10)))];
 el.innerHTML=days.map(d=>{const g=L.filter(t=>String(t.at||'').slice(0,10)===d),dd=pd(d);return`<div class="card"><h3>${dd?dd.toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long',year:'numeric'}):'بدون تاريخ'} <span class="chip">${g.length}</span></h3><div class="scroll"><table class="t stack"><thead><tr><th>الساعة</th><th>النوع</th><th>الحجز</th><th>المستأجر</th><th>المكان</th><th>المندوب</th><th>الحالة</th><th>الإشعارات</th><th></th></tr></thead><tbody>${g.map(t=>{const s=t.sent||{},dt=pd(t.at);return`<tr><td data-l="الساعة" dir="ltr">${dt?p2(dt.getHours())+':'+p2(dt.getMinutes()):''}</td><td data-l="النوع">${TKT[t.type]||''}</td><td data-l="الحجز" dir="ltr"><b>${esc(t.order)}</b></td><td data-l="المستأجر">${esc(t.renter||tkRenter(t.order))}</td><td data-l="المكان">${esc(t.place||'')}</td><td data-l="المندوب">${t.courier?esc(cxName(t.courier)):'<span class="chip await_refund">لم يُحدد</span>'}${t.xf?'<br>'+xfChip(t):''}</td><td data-l="الحالة">${tkChip(t)}</td><td data-l="الإشعارات" class="hint">${[['assign','التوزيع'],['d1','قبلها بيوم']].map(([k,l])=>(s[k]?'✓ ':'○ ')+l).join(' · ')}</td><td><div class="bar" style="margin:0;flex-wrap:nowrap">${t.status!=='done'?`<button class="btn sm g" data-act="tkdone" data-id="${esc(t.id)}">تم</button>`:''}<button class="btn sm g" data-act="tkedit" data-id="${esc(t.id)}">تعديل</button><button class="x" data-act="tkdel" data-id="${esc(t.id)}" aria-label="حذف">×</button></div></td></tr>`}).join('')}</tbody></table></div></div>`}).join('')}
const tkShort=v=>{const d=pd(v);return d?d.toLocaleDateString('ar-EG',{weekday:'short',day:'numeric',month:'short'})+' · '+d.toLocaleTimeString('ar-EG',{hour:'numeric',minute:'2-digit'}):'—'};
// The courier sees one short card per request (booking, renter, owner, delivery and pickup dates); details are inside the request.
function cxGroups(){const mine=(Store.tasks||[]).filter(t=>t.courier===Store.uid),G={};for(const t of mine){const g=t.grp||t.id;(G[g]||(G[g]=[])).push(t)}
 return Object.values(G).filter(l=>l.some(t=>t.status!=='done')).map(l=>({l,d:l.find(t=>t.type==='d'),p:l.find(t=>t.type==='p'),xf:(l.find(t=>t.xf)||{}).xf,ms:Math.min(...l.filter(t=>t.status!=='done').map(tkMs).filter(Boolean),Infinity)})).sort((a,b)=>a.ms-b.ms)}
const XFTB=[['own','ريكوستاتي'],['full','محولة بالكامل'],['part','محولة لإكمالها']],kOf=r=>r.xf?(r.xf.k==='part'?'part':'full'):'own';
// Courier task filter in the horizontal bar under the top menu.
function cxSub(){const sn=$('#subNav');if(!sn||view!=='courier')return;const R=cxGroups();if(!XFTB.some(x=>x[0]===XFT))XFT='own';sn.innerHTML=XFTB.map(([k,l])=>{const n=R.filter(r=>kOf(r)===k).length;return`<button class="${XFT===k?'on':''}" data-act="cxtab" data-t="${k}">${l}${n?` <span class="nb${k==='own'?' g':''}">${n}</span>`:''}</button>`}).join('');sn.style.display=''}
function courierTasks(){const now=Date.now(),R=cxGroups();
 if(!XFTB.some(x=>x[0]===XFT))XFT='own';const L=R.filter(r=>kOf(r)===XFT);
 const row=(l,t)=>t?`<div class="tkr"><span>${l}</span><b>${tkShort(t.at)}</b>${t.status==='done'?' <span class="chip paid">تم</span>':''}</div>`:'';
 return`<div class="card"><h2 style="margin:0 0 8px">المهام</h2>${L.length?L.map(r=>{const t=r.l.find(x=>x.status!=='done')||r.l[0],late=r.ms<now,i=t.info||{},rn=t.renter||tkRenter(t.order),cd=cxMine(t.order),can=xfScope(t).ok;
  return`<div class="tkc${late?' late':''}"><div class="tkc-h"><b>حجز <bdi dir="ltr">${esc(t.order)}</bdi></b>${late?'<span class="chip await_refund">فات الميعاد</span>':''}${cd?cxStChip(cd):''}</div>
  ${rn?`<div class="tkr"><span>المستأجر</span><b>${esc(rn)}</b></div>`:''}${i.owner?`<div class="tkr"><span>المالك</span><b>${esc(i.owner)}</b></div>`:''}${row('التسليم',r.d)}${row('الاستلام',r.p)}
  ${r.xf?`<div style="margin-top:6px">${xfChip(t)}</div>`:''}
  <div class="bar"><button class="btn sm y" data-act="tkuse" data-o="${esc(t.order)}">افتح الريكوست</button>${can?`<button class="btn sm g" data-act="xfto" data-id="${esc(t.id)}">🔁 حوّل لزميل</button>`:''}${r.xf?`<button class="btn sm r" data-act="xfback" data-id="${esc(t.id)}">إلغاء التحويل</button>`:''}</div></div>`}).join(''):`<p class="hint">${XFT==='full'?'مفيش ريكوستات محولة ليك بالكامل.':XFT==='part'?'مفيش ريكوستات محولة ليك لإكمالها.':'لسه مفيش مهام يا '+esc(cxName(Store.uid))+'.'}</p>`}</div>`}
const isIOS=/iP(hone|ad|od)/.test(navigator.userAgent);
function pushOn(){try{return typeof Notification!=='undefined'&&Notification.permission==='granted'&&!!lsGet('innvii_push')}catch(e){return false}}
function pushBtn(){if(window.claude||!Store.db)return'';return pushOn()?'<span class="chip paid">🔔 الإشعارات شغالة</span>':'<button class="btn sm p" data-act="pushon">🔔 فعّل الإشعارات</button>'}
const b64uBytes=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');const r=atob(s+'==='.slice((s.length+3)%4));return Uint8Array.from(r,c=>c.charCodeAt(0))};
const strHash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(Math.imul(h,33)^s.charCodeAt(i))>>>0;return h.toString(36)};
async function pushEnable(quiet){const say=m=>{if(!quiet)toast(m)};
 if(!('serviceWorker' in navigator)||!('PushManager' in window)||typeof Notification==='undefined'){say(isIOS?'على الآيفون: ضيف البرنامج للشاشة الرئيسية الأول (زرار المشاركة ← Add to Home Screen) وافتحه من الأيقونة':'المتصفح ده مش بيدعم الإشعارات — استخدم Chrome');return}
 try{const perm=await Notification.requestPermission();if(perm!=='granted'){say('لازم تسمح بالإشعارات — من إعدادات المتصفح للموقع ده');return}
  const reg=await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready;
  const cfg=await Store.db.doc('config/push').get(),key=cfg.exists&&cfg.data().vapidPublic;if(!key){say('الإشعارات لسه بتتجهز — جرّب كمان ساعة');return}
  let sub=await reg.pushManager.getSubscription();if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64uBytes(key)});
  const j=sub.toJSON();await Store.db.doc('push/'+String(Store.uid).replace(/[^\w.@-]/g,'_')+'_'+strHash(j.endpoint)).set({by:Store.uid,sub:j,ua:navigator.userAgent.slice(0,150),at:Date.now()});
  lsSet('innvii_push',1);lsSet('innvii_notif_off',0);say('تم تفعيل الإشعارات على الجهاز ده ✓');if(!quiet)render();return true}catch(e){say('تعذر تفعيل الإشعارات'+(e&&e.code==='permission-denied'?' — حدّث قواعد الحماية':''))}}

const notifOff=()=>{try{return!!lsGet('innvii_notif_off')}catch(e){return false}};
async function pushDisable(){lsSet('innvii_notif_off',1);lsSet('innvii_push',0);
 try{const reg=await navigator.serviceWorker.getRegistration();const sub=reg&&await reg.pushManager.getSubscription();if(sub){const j=sub.toJSON();try{await Store.db.doc('push/'+String(Store.uid).replace(/[^\w.@-]/g,'_')+'_'+strHash(j.endpoint)).delete()}catch(e){}await sub.unsubscribe()}}catch(e){}
 toast('اتقفلت الإشعارات على الجهاز ده');render()}
// Notifications are on by default: once logged in, keep this device subscribed unless the user turned them off in Settings.
let notifAsked=false;
async function notifAuto(){if(notifAsked||window.claude||!Store.db||!Store.uid||notifOff())return;notifAsked=true;if(!('serviceWorker' in navigator)||!('PushManager' in window)||typeof Notification==='undefined')return;
 if(Notification.permission==='granted'){pushEnable(true);return}
 if(Notification.permission==='default')setTimeout(()=>{if($('#mbox')&&$('#mbox').offsetParent)return;modal(`<h3 style="margin-top:0">🔔 الإشعارات</h3><p>الإشعارات شغالة لحسابك عشان يوصلك ${Store.role==='courier'?'المهام الجديدة والتذكير قبل كل ميعاد':'التسويات اللي محتاجة مراجعة أو رجعت أو اتعتمدت، وتنبيهات التسليم والاستلام'}. اضغط «تمام» واختار «سماح».</p><p class="hint">تقدر تقفلها في أي وقت من الإعدادات ← الإشعارات.</p><div class="bar"><button class="btn y" id="ntOk">تمام</button><button class="btn g" id="ntLater">بعدين</button></div>`);$('#ntOk').onclick=async()=>{closeModal();await pushEnable()};$('#ntLater').onclick=()=>closeModal()},1500)}
function notifCard(){const sup=('serviceWorker' in navigator)&&('PushManager' in window)&&typeof Notification!=='undefined',perm=sup?Notification.permission:'unsupported',on=!notifOff()&&perm==='granted'&&!!lsGet('innvii_push');
 const what=Store.role==='courier'?['ريكوست جديد اتوزع عليك','تذكير قبل ميعاد التسليم أو الاستلام بيوم','ريكوست رجعلك من الحسابات للتعديل']:[Store.canApprove?'تسوية جديدة محتاجة مراجعة':'تسوية رجعتلك للتعديل أو اتعتمدت','ريكوست مندوب اكتمل','ريكوست لسه مالوش مندوب قبل ميعاده بيوم','قراءة عداد ناقصة بعد الميعاد بـ 3 ساعات'];
 return`<div class="card"><label class="ntog"><span><b>الإشعارات</b><small>${on?'شغالة على الجهاز ده':notifOff()?'مقفولة على الجهاز ده':perm==='denied'?'المتصفح مانع الإشعارات':'مش متفعّلة لسه على الجهاز ده'}</small></span><input type="checkbox" data-act="ntog"${on?' checked':''}${sup?'':' disabled'}><i></i></label>
 ${!sup?`<p class="msg o">${isIOS?'على الآيفون: ضيف التطبيق للشاشة الرئيسية الأول (زرار المشاركة ← Add to Home Screen) وافتحه من الأيقونة.':'المتصفح ده مش بيدعم الإشعارات — استخدم Chrome.'}</p>`:perm==='denied'?`<p class="msg o">المتصفح مانع الإشعارات للموقع ده. افتح إعدادات الموقع في Chrome (القفل جنب اللينك ← الأذونات ← الإشعارات ← سماح) وبعدين شغّلها من هنا.</p>`:''}
 <h3 style="margin:14px 0 6px">هيوصلك</h3><ul class="hint" style="margin:0;padding-inline-start:18px;line-height:1.9">${what.map(x=>`<li>${x}</li>`).join('')}</ul>
 <p class="hint" style="margin-top:10px">الإشعار بيظهر فورًا لو التطبيق مفتوح، وخلال ساعة لو مقفول. الإعداد ده خاص بالجهاز ده — لو بتستخدم أكتر من جهاز شغّلها على كل واحد.</p></div>`}
/* ---------- settings ---------- */
const SV={t:''};
function setTabs(){const T=[];if(Store.role!=='courier'&&(isAdm()||canPage('db')))T.push(['db','قاعدة البيانات']);if(Store.db&&!window.claude)T.push(['notif','الإشعارات']);if(isAdm()){if(fbCfg()&&!window.claude&&(Store.role==='admin'||Store.role==='cfo'))T.push(['users','المستخدمون']);if((Store.role==='admin'||Store.role==='cfo')&&FB.roles)T.push(['perms','صلاحيات الصفحات']);T.push(['cour','المناديب'],['look','الشكل والتقارير'],['sys','النظام'])}return T}
function renderSettings(){const T=setTabs();if(!T.length){view=Store.role==='courier'?'courier':'register';return render()}if(!T.some(([k])=>k===SV.t))SV.t=T[0][0];
 {const sn=$('#subNav');if(sn){sn.innerHTML=T.map(([k,l])=>`<button class="${SV.t===k?'on':''}" data-act="svt" data-k="${k}">${l}</button>`).join('');sn.style.display=''}}
 const sec={cour:()=>`<div class="card"><label class="ntog"><span><b>رفع صورة العداد من الصور</b><small>${SET.galleryOdo===false?'مقفول — المندوب يصوّر العداد بالكاميرا بس':'مسموح — المندوب يقدر يختار صورة العداد من معرض الصور'}</small></span><input type="checkbox" data-act="galtog"${SET.galleryOdo===false?'':' checked'}><i></i></label><p class="hint" style="margin-top:10px">شغّله مؤقتًا لما المناديب يسجّلوا ريكوستات قديمة، واقفله بعدها عشان صور العداد تبقى متصورة وقت الريكوست. التغيير بيظهر عند المندوب أول ما يفتح التطبيق تاني.</p></div>`,notif:()=>notifCard(),db:()=>dirCard(),users:()=>fbCard('users'),perms:()=>permCard(),look:()=>` <div class="card"><h2>شعار Innvii الرسمي</h2><p class="hint">ارفع الشعار الرسمي (PNG بخلفية شفافة أو بيضاء). يظهر في رأس التقرير. لا يبتكر النظام شعارًا بديلًا؛ بدون شعار يُكتب اسم Innvii نصًا.</p>
 <div class="logo-pv" style="margin-top:12px">${/^data:image\//.test(SET.logo||'')?`<img src="${SET.logo}" alt="Innvii">`:'<span class="hint">لم يتم رفع شعار.</span>'}<label class="btn y">رفع الشعار<input type="file" accept="image/png,image/jpeg,image/svg+xml,image/webp" id="logoUp" hidden></label>${SET.logo?'<button class="btn r sm" data-act="rmlogo">إزالة</button>':''}</div></div>
 <div class="card"><h2>رابط تقييم التجربة</h2><div class="fs one" style="margin-top:0"><div class="f"><label for="rate">رابط التقييم (مثلًا رابط تقييم Google)</label><input id="rate" dir="ltr" value="${esc(SET.rateUrl||'')}" placeholder="https://g.page/r/..."><span class="hint">يُضاف في رسالة واتساب للمستأجر. لو تركته فارغًا، تطلب الرسالة تقييمًا من 1 إلى 5 بالرد.</span></div></div></div>
 <div class="card"><h2>لون العلامة</h2><div class="fs"><div class="f"><label for="clr">الأصفر الخاص بـ Innvii</label><input type="color" id="clr" value="${esc(SET.color||'#FFC800')}" style="padding:4px;height:48px"></div></div><p class="hint" style="margin-top:8px">عدّله ليطابق كود اللون الرسمي في دليل العلامة.</p></div>`,sys:()=>` <div class="card"><h2>تثبيت البرنامج على الكمبيوتر</h2><p class="hint">يعمل كبرنامج مستقل بنافذة وأيقونة خاصة على ويندوز وماك، بنفس البيانات المحفوظة. التثبيت متاح من تطبيق Claude للكمبيوتر.</p><div class="bar" id="instBox"><span class="hint">جارٍ التحقق…</span></div></div>
 ${fbCard('sys')}<div class="card"><h2>الحفظ والصلاحيات</h2><div class="kv"><span>طريقة الحفظ</span><b>${Store.mode==='firebase'?'قاعدة البيانات المشتركة (Firebase)':Store.mode==='cloud'?'قاعدة بيانات النظام (خاصة بمن تشاركه النظام)':'هذا المتصفح على هذا الجهاز فقط — صدّر نسخة احتياطية بانتظام'}</b><span>صلاحية الاعتماد</span><b>${Store.canApprove?'متاحة':'غير متاحة (إعداد فقط)'}</b></div></div>
 <div class="card"><h2>اختبار النظام</h2><p class="hint">يشغّل حالات الاختبار الأربع ويتحقق من الحسابات وإخفاء البنود الفارغة في التقرير.</p><div class="bar"><button class="btn g" data-act="selftest">تشغيل الاختبارات</button></div><div id="stOut"></div></div>`};
 $('#view').innerHTML=`<div class="hl"><h1>الإعدادات<small>${esc((T.find(([k])=>k===SV.t)||[])[1]||'')}</small></h1></div>${sec[SV.t]()}`;if(SV.t==='sys')setTimeout(checkInstall,0);if(SV.t==='db')setTimeout(drawDir,0)}
async function checkInstall(){const box=$('#instBox');if(!box)return;const d=await use('desktop');let st=null;try{st=d&&d.install?await d.install.state():null}catch(e){}
 if(d&&d.fs){box.innerHTML='<div class="msg o">البرنامج مثبّت ويعمل الآن كتطبيق على الكمبيوتر.</div>';return}
 if(st==='available'){box.innerHTML='<button class="btn y" data-act="install">تثبيت كبرنامج على الكمبيوتر</button>';return}
 if(!window.claude){box.closest('.card').style.display='none';return}
 box.innerHTML='<p class="hint">التثبيت غير متاح من هذا العرض. افتح النظام من تطبيق Claude على الكمبيوتر (ويندوز أو ماك) ثم ادخل الإعدادات واضغط «تثبيت».</p>'}

/* ---------- self test ---------- */
function selfTest(){const mk=f=>{const t=blank();t.info.order='T-1';t.info.renter='اختبار';t.info.deposit='20000';f(t);return t};
 const cases=[['الحالة 1: غسيل + مخالفة',mk(t=>{t.wash=[{desc:'',amount:'350'}];t.fines=[{date:'',type:'',amount:'600',notes:''}]}),95000,1905000,'refund',['wash','fine']],
 ['الحالة 2: تحمل حادث + توقف',mk(t=>{t.acc=[Object.assign(clone(TPL.acc),{excess:'15000',dtDays:'10',dtRate:'1000'})]}),2500000,-500000,'pay',['excess','down']],
 ['الحالة 3: بدون استقطاعات',mk(()=>{}),0,2000000,'refund',[]],
 ['الحالة 4: صافي صفر',mk(t=>{t.damage=[{desc:'',amount:'20000'}]}),2000000,0,'even',['damage']]];
 const out=cases.map(([n,s,g,net,st,keys])=>{const r=calc(s),h=reportHTML(s,'ar'),d=document.createElement('div');d.innerHTML=h;
  const shown=[...d.querySelectorAll('.sh-row[data-k]')].map(e=>e.dataset.k).filter(k=>!['dep','cr','disc'].includes(k)&&!k.startsWith('sum'));
  const okRows=shown.length===keys.length&&keys.every(k=>shown.includes(k));const noZero=!/(^|[^\d,.])0(\s|<)/.test(d.textContent.replace(/\s+/g,' '))||st==='even';
  const okNone=keys.length?!d.querySelector('.sh-none'):!!d.querySelector('.sh-none');
  const pass=r.gross===g&&r.net===net&&r.state===st&&okRows&&okNone;
  return`<tr><td>${n}</td><td class="n">${fmt(r.gross)}</td><td class="n">${fmt(Math.abs(r.net))}</td><td>${NETL[r.state][0]}</td><td>${shown.map(k=>K[k][0]).join('، ')||'—'}</td><td>${pass?'✔ ناجح':'✘ فشل'}</td></tr>`}).join('');
 $('#stOut').innerHTML=`<div class="scroll" style="margin-top:12px"><table class="t"><thead><tr><th>الحالة</th><th class="n">الاستقطاعات</th><th class="n">الصافي</th><th>النتيجة</th><th>البنود الظاهرة في التقرير</th><th>الاختبار</th></tr></thead><tbody>${out}</tbody></table></div>`}

/* ---------- export ---------- */
async function libs(){for(let i=0;i<100&&!(window.html2canvas&&window.jspdf);i++)await new Promise(r=>setTimeout(r,100));if(!(window.html2canvas&&window.jspdf))throw new Error('libs')}
async function capture(html){busy(1);try{return await capture0(html)}finally{busy(0)}}
function busy(on){let b=$('#busy');if(on){if(!b){b=document.createElement('div');b.id='busy';b.className='busy';b.innerHTML='<img src="assets/v-load.gif" alt=""><p>جارٍ التجهيز…</p>';document.body.appendChild(b)}b.style.display='flex'}else if(b)b.style.display='none'}
async function capture0(html){await libs();try{await document.fonts.ready}catch(e){}const host=$('#cap');host.innerHTML=html;const el=host.firstElementChild;
 await Promise.all([...el.querySelectorAll('img')].map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r})));
 const canvas=await window.html2canvas(el,{scale:2,backgroundColor:'#ffffff',logging:false,useCORS:false});
 const breaks=[...el.querySelectorAll('[data-b]')].map(b=>{let y=0,n=b;while(n&&n!==el){y+=n.offsetTop;n=n.offsetParent}return(y+b.offsetHeight)*2});host.innerHTML='';return{canvas,breaks}}
function toPDF({canvas,breaks},land){const{jsPDF}=window.jspdf;const pdf=new jsPDF({unit:'pt',format:'a4',compress:true,orientation:land?'landscape':'portrait'});const W=canvas.width,pageH=Math.floor(land?W*210/297:W*297/210),PW=land?841.89:595.28,mg=Math.round(W*0.05);let y=0,first=true;
 while(y<canvas.height-4){const top=first?0:mg,avail=pageH-top-mg;let end=Math.min(canvas.height,y+avail);if(end<canvas.height){const c=breaks.filter(b=>b>y+avail*0.3&&b<=end);if(c.length)end=Math.max(...c)}
  const pc=document.createElement('canvas');pc.width=W;pc.height=pageH;const ctx=pc.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,W,pageH);ctx.drawImage(canvas,0,y,W,end-y,0,top,W,end-y);
  if(!first)pdf.addPage();pdf.addImage(pc.toDataURL('image/jpeg',0.93),'JPEG',0,0,PW,PW*pageH/W);y=end;first=false}
 return pdf.output('blob')}
async function saveFile(name,blob,fallbackImg){if(!window.claude){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast('تم تحميل الملف');return}
 if(!DL)DL=await use('downloads');
 if(DL){try{await DL.save({filename:name,data:blob});toast('تم تجهيز الملف للتحميل');return}catch(e){const c=e&&e.code;if(c==='declined'){toast('تم إلغاء التحميل');return}if(c==='rate_limited'){toast('انتظر لحظة ثم أعد المحاولة');return}}}
 if(fallbackImg){const u=URL.createObjectURL(blob);modal(`<h3 style="margin-top:0">الصورة جاهزة</h3><p class="hint">التحميل المباشر غير متاح في هذا العرض. اضغط مطولًا على الصورة (أو زر الفأرة الأيمن) واختر «حفظ الصورة».</p><img src="${u}" style="width:100%;border:1px solid #ddd;border-radius:8px;margin-top:10px" alt=""><div class="bar"><button class="btn p" data-act="close">إغلاق</button></div>`,true)}
 else modal(`<h3 style="margin-top:0">التحميل غير متاح هنا</h3><p>لا يسمح هذا العرض بتحميل الملفات. افتح النظام من متصفح الكمبيوتر أو من claude.ai ثم أعد المحاولة، أو استخدم «تحميل PNG».</p><div class="bar"><button class="btn p" data-act="close">حسنًا</button></div>`)}
const fname=(ext,suf='')=>`Innvii-Settlement-${String(S.info.order||'').replace(/[^\w-]/g,'')||'draft'}${suf}.${ext}`;
async function doExport(kind){if(!LOCKED.includes(S.status)){toast('لا يمكن التصدير قبل اعتماد المراجع');return}const r=calc(S);if(r.err.length&&!await confirmDlg('توجد أخطاء في التسوية لم تُصلح بعد. هل تريد المتابعة في التصدير؟','متابعة'))return;
 toast('جارٍ تجهيز الملف…');try{
  if(kind==='accpdf'){const c=await capture(reportHTML(S,S.lang,{mode:'acc'}));return saveFile(fname('pdf','-accident'),toPDF(c))}
  const c=await capture(reportHTML(S,S.lang,{withAcc:S.incAcc,withDmg:S.incDmg}));
  if(kind==='png'){const b=await new Promise(res=>c.canvas.toBlob(res,'image/png'));return saveFile(fname('png'),b,true)}
  await saveFile(fname('pdf',kind==='print'?'-A4':''),toPDF(c));if(kind==='print')toast('افتح ملف PDF واطبعه على ورق A4')}
 catch(e){toast(e&&e.message==='libs'?'تعذر تحميل مكتبة التصدير — تحقق من الاتصال وأعد المحاولة':'تعذر إنشاء الملف')}}

/* ---------- actions ---------- */
async function freeId(){let id=nextId();if(Store.db){for(let k=0;k<30;k++){let ex=false;try{const d=await Store.db.doc('settlements/'+id).get();ex=!!d.exists}catch(e){break}if(!ex)break;const m=/^(STL-\d{4}-)(\d+)$/.exec(id);id=m[1]+String(+m[2]+1).padStart(4,'0')}}return id}
async function doSave(silent){if(!S.id){S.id=await freeId();S.created=Date.now();S.log=S.log||[];S.log.unshift({at:Date.now(),by:Store.uid||'',a:'created'})}else if(dirty&&!((S.log||[]).length&&Date.now()-S.log[S.log.length-1].at<3000))log('saved');S.updated=Date.now();
 try{for(const id of PEND){if(ATT[id])await Store.putAtt(id,Object.assign({sid:S.id},ATT[id]))}PEND.clear();for(const id of DELQ)await Store.delAtt(id);DELQ.clear();
  await Store.put(S);
  dirSaveS(S).catch(()=>{});
  try{const oc=opsCalc(S.ops);if(oc.any||oc.tS||evIds(S.ops).length||S.ops.owner||S.ops.ownerPhone||String(S.ops.comm).trim()||Store.opsList.some(x=>x.id===S.id)){const I=S.info;const od=Object.assign(clone(S.ops),{id:S.id,order:String(I.order||'').trim(),renter:String(I.renter||'').trim(),car:[I.make,I.model].filter(Boolean).join(' '),date:String(I.start||'').slice(0,10)||S.ops.date||I.issue||'',stTip:oc.tS||'',updated:Date.now(),by:Store.uid||''});const cur=Store.opsList.find(x=>x.id===S.id);if(cur&&cur.ownerPay)od.ownerPay=cur.ownerPay;else delete od.ownerPay;if(od.ownerPay)S.ops.ownerPay=od.ownerPay;else delete S.ops.ownerPay;await Store.putOps(od)}}catch(e){toast(e&&e.code==='permission-denied'?'تم حفظ التسوية، لكن قسم التسليم والاستلام لم يُحفظ — حدّث قواعد الحماية من الإعدادات':'تعذر حفظ بيانات التسليم والاستلام');dirty=false;render();return true}
  dirty=false;lsDel('innvii_draft');if(!silent)toast('تم حفظ التسوية');render();return true}
 catch(e){if(e&&e.code==='permission-denied'){toast('ليست لديك صلاحية لهذا الإجراء — ربما اعتمد المراجع التسوية. افتحها من السجل مجددًا.');return false}toast(e&&(e.code==='quota'||e.code==='quota_exceeded')?'مساحة الحفظ ممتلئة — احذف مرفقات أو تسويات قديمة أو صدّر نسخة احتياطية':'تعذر الحفظ — أعد المحاولة');return false}}
async function guard(){if(!dirty)return true;return new Promise(res=>{modal(`<h3 style="margin:0 0 6px">التسوية المفتوحة فيها تعديلات لم تُحفظ</h3><p class="hint" style="margin:0 0 12px">${esc(S.info.order?'حجز '+S.info.order:'تسوية جديدة')} — احفظ قبل الانتقال حتى لا تضيع التعديلات.</p><div class="bar"><button class="btn y" id="gS">حفظ ثم متابعة</button><button class="btn r" id="gD">متابعة بدون حفظ</button><button class="btn g" id="gC">إلغاء</button></div>`);
 $('#gS').onclick=async()=>{closeModal();res(await doSave(true))};$('#gD').onclick=()=>{closeModal();dirty=false;lsDel('innvii_draft');res(true)};$('#gC').onclick=()=>{closeModal();res(false)}})}
async function guardOld(){if(!dirty)return true;return confirmDlg('توجد تعديلات غير محفوظة على التسوية الحالية. هل تريد تجاهلها؟','تجاهل التعديلات',true)}
async function openS(id){const s=Store.list.find(x=>x.id===id);if(!s)return;if(!await guard())return;S=merge(blank(),clone(s));S.ops=merge(blankOps(),clone(Store.opsList.find(x=>x.id===id)||{}));dirty=false;waEdited=false;PEND.clear();DELQ.clear();
 const ids=S.acc.concat(S.damage).flatMap(a=>a.files||[]).concat(S.fines.flatMap(f=>f.files||[])).concat(evIds(S.ops)).concat(S.transfer.receipt?[S.transfer.receipt]:[]).filter(i=>!ATT[i]);for(const i of ids){const a=await Store.getAtt(i);if(a)ATT[i]=a}await cxLoadOdo(S.info.order);
 view='editor';step=LOCKED.includes(S.status)?4:1;render()}
function compress(file){return new Promise((res,rej)=>{const fr=new FileReader();fr.onerror=rej;fr.onload=()=>{if(!/^image\//.test(file.type)||file.type==='image/svg+xml'){res(fr.result);return}
 const img=new Image();img.onload=()=>{let q=0.78,max=1400,out;for(let k=0;k<5;k++){const sc=Math.min(1,max/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.round(img.width*sc);c.height=Math.round(img.height*sc);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);out=c.toDataURL('image/jpeg',q);if(out.length<230000)break;max*=0.8;q-=0.08}res(out)};img.onerror=rej;img.src=fr.result};fr.readAsDataURL(file)})}

document.addEventListener('click',async e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(/^lg/.test(a)){await accAct(a,b);return}
 if(a==='cxexadd'){CX.extra.push({desc:'',d:'',p:''});renderCourier();return}
 if(a==='cxexdel'){CX.extra.splice(+b.dataset.i,1);renderCourier();return}
 if(a==='repin'){const k=b.dataset.k,d=(Store.cexp||[]).find(z=>z.id===b.dataset.id),r=d&&d.rep&&d.rep[k];if(!r)return;const ids=[],fc={};
  for(const cid of r.imgs||[]){const data=await cimgGet(cid);if(!data||!/^data:image\//.test(data))continue;const id='att_'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);ATT[id]={name:(k==='acc'?'حادث':'تلفيات')+'-'+(ids.length+1)+'.jpg',type:'image/jpeg',data};PEND.add(id);ids.push(id);fc[id]='photo'}
  if(k==='acc'){if(!S.acc.length)S.acc.push(clone(TPL.acc));const A=S.acc[S.acc.length-1];if(!String(A.desc||'').trim())A.desc=r.desc;else if(!String(A.desc).includes(r.desc))A.desc+='\n'+r.desc;A.files=(A.files||[]).concat(ids);A.fc=Object.assign({},A.fc||{},fc)}
  else S.damage.push({desc:r.desc,amount:'',files:ids,fc});
  S.ops.repIn=Object.assign({},S.ops.repIn||{},{[d.id+':'+k]:Date.now()});dirty=true;render();toast(k==='acc'?'اتضاف للحادث — كمّل التحملات وأيام التوقف':'اتضاف بند تلفيات — اكتب المبلغ');return}
 if(a==='cxrep'){const k=b.dataset.k,r=CX.rep[k];if(r.on&&(String(r.desc||'').trim()||r.imgs.length||CX.repNew[k].length)&&!await confirmDlg('تشيل '+REPK[k][0]+' من الريكوست؟ الوصف والصور هيتمسحوا.','شيل'))return;if(r.on){CX.repDel.push(...r.imgs);CX.rep[k]={on:false,desc:'',imgs:[]};CX.repNew[k]=[]}else r.on=true;renderCourier();return}
 if(a==='cxrepx'){const k=b.dataset.k;if(b.dataset.id){CX.rep[k].imgs=CX.rep[k].imgs.filter(x=>x!==b.dataset.id);CX.repDel.push(b.dataset.id)}else CX.repNew[k].splice(+b.dataset.i,1);renderCourier();return}
 if(a==='cximgx'){CX.imgs.splice(+b.dataset.i,1);renderCourier();return}
 if(a==='cxodox'){const k=b.dataset.k;delete CX.odoImg[k];if(CX.odo[k].img){CX.odoDel.push(CX.odo[k].img);CX.odo[k].img=''}renderCourier();return}
 if(a==='ciview'){const s=CIMG[b.dataset.id];if(s&&/^data:image\//.test(s))modal(`<img src="${s}" alt="" style="max-width:100%;border-radius:10px"><div class="bar"><button class="btn p" data-act="close">إغلاق</button></div>`,true);return}
 if(a==='cxfix'){cxFixDlg(b.dataset.id);return}
 if(a==='cxret'){const d=(Store.cexp||[]).find(z=>z.id===b.dataset.id);if(!d)return;modal(`<h3 style="margin-top:0">رجّع ريكوست حجز ${esc(d.order)} لـ ${esc(d.name||cxName(d.by))}</h3><div class="f"><label for="crn">المطلوب تعديله</label><textarea id="crn" style="min-height:100px"></textarea></div><p class="hint">المندوب هيقدر يعدّل، وأول ما يحفظ هيتقفل ويرجعلك. وهيوصله إشعار.</p><div class="bar"><button class="btn r" id="crOk">رجّعه للمندوب</button><button class="btn g" data-act="close">إلغاء</button></div>`);
  $('#crOk').onclick=async()=>{const n=$('#crn').value.trim();if(!n){toast('اكتب المطلوب تعديله');return}const w=Object.assign(clone(d),{status:'returned',retNote:n,retBy:Store.uid||'',retAt:Date.now()});if(w.nt)delete w.nt.ret;try{await Store.putCx(w);closeModal();toast('رجع للمندوب ✓');if(view==='editor')render();else cxRefresh(true)}catch(x){toast('تعذر الحفظ')}};return}
 if(a==='cxcancel'){CX=cxBlank();renderCourier();return}
 if(a==='cxedit'){const d=(Store.cexp||[]).find(z=>z.id===b.dataset.id);if(!d)return;await cxOpen(d,true);return}
 if(a==='cxsave'){const wantDone=b.dataset.done==='1',o=String(CX.order).trim(),c=cxCalc();if(!o){toast('اكتب رقم الحجز');return}
  const old=CX.edit?(Store.cexp||[]).find(z=>z.id===CX.edit):cxMine(o);if(old&&cxSt(old)==='done'){toast('الريكوست ده اكتمل واتقفل — لو محتاج تعديل كلم الحسابات');return}
  const odoK=ODO.filter(([k])=>String((CX.odo[k]||{}).km||'').trim()!==''||CX.odoImg[k]||(CX.odo[k]||{}).img);for(const[k,l] of odoK){const v=CX.odo[k]||{};if(String(v.km||'').trim()===''){toast('اكتب قراءة العداد — '+l);return}if(!CX.odoImg[k]&&!v.img){toast('ارفع صورة العداد — '+l);return}}
  const repOn=['acc','dmg'].filter(k=>CX.rep[k].on);for(const k of repOn){if(!String(CX.rep[k].desc||'').trim()){toast('اكتب '+REPK[k][1]);return}}
  if(!(c.t>0)&&!odoK.length&&!repOn.length){toast('اكتب مبلغ مصروف أو قراءة عداد واحدة على الأقل');return}if(CX.extra.some(x=>(RND(P(x.d))||RND(P(x.p)))&&!String(x.desc||'').trim())){toast('اكتب وصف «المصروف الآخر»');return}
  const wasRet=old&&cxSt(old)==='returned',done=wantDone||wasRet;
  if(wantDone){const has=k=>odoK.some(([x])=>x===k),my=(Store.tasks||[]).filter(t=>t.courier===Store.uid&&normO(t.order)===normO(o)&&!(t.type==='d'&&t.xf&&t.xf.k==='part')),need=old&&old.xfOut==='part'?['rOut']:my.length?[...new Set(my.map(t=>t.type==='d'?'rOut':'rIn'))]:['rOut','rIn'],miss=need.filter(k=>!has(k));if(miss.length){toast('قبل ما تقفل الريكوست لازم قراءة العداد وصورته '+miss.map(k=>k==='rOut'?'عند التسليم للمستأجر':'عند الاستلام من المستأجر').join(' و'));return}
   if(!await confirmDlg('تأكيد: الريكوست هيتقفل ويروح للحسابات، ومش هتقدر تعدّله تاني إلا لو المحاسب رجّعهولك.','اكتملت المهمة بنجاح'))return}
  const doc=Object.assign({},old?clone(old):{},{id:old?old.id:'CX-'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),by:Store.uid||'',name:cxName(Store.uid),order:o,renter:String(CX.renter||'').trim(),date:CX.date||iso(new Date()),rows:clone(CX.rows),extra:CX.extra.filter(x=>RND(P(x.d))||RND(P(x.p))).map(x=>({desc:String(x.desc).trim(),d:x.d,p:x.p})),owner:clone(CX.owner),notes:String(CX.notes||'').trim(),imgs:CX.imgs||[],odo:{},at:old?(old.at||Date.now()):Date.now(),updated:Date.now(),status:done?'done':'open'});
  if(done){doc.doneAt=Date.now();if(doc.nt)delete doc.nt.done}
  doc.share=(doc.xfOut==='part'||(Store.tasks||[]).some(t=>t.courier===Store.uid&&normO(t.order)===normO(o)&&t.xf&&t.xf.k==='part'))?0.5:1;
  b.disabled=true;try{for(const[k] of odoK){const v=CX.odo[k];let img=v.img||'';if(CX.odoImg[k]){img='CI-'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);await Store.putCimg(img,{by:Store.uid||'',order:o,data:CX.odoImg[k],at:Date.now()});CIMG[img]=CX.odoImg[k];if(v.img)CX.odoDel.push(v.img)}doc.odo[k]={km:String(v.km).trim(),img}}
   doc.rep={};for(const k of repOn){const ids=CX.rep[k].imgs.slice();for(const data of CX.repNew[k]){const id='CI-'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);await Store.putCimg(id,{by:Store.uid||'',order:o,data,at:Date.now()});CIMG[id]=data;ids.push(id)}doc.rep[k]={desc:String(CX.rep[k].desc).trim(),imgs:ids}}if(!repOn.length)delete doc.rep;
   await Store.putCx(doc);for(const id of (CX.odoDel||[]).concat(CX.repDel||[]))Store.delCimg(id);if(doc.renter)dirAdd('renter',{name:doc.renter}).catch(()=>{});
   if(done)for(const t of (Store.tasks||[]).filter(t=>t.courier===Store.uid&&t.status!=='done'&&normO(t.order)===normO(o))){try{await Store.putTask(Object.assign(clone(t),{status:'done',doneAt:Date.now()}))}catch(e){}}
   if(done){CX=cxBlank();toast(wasRet&&!wantDone?'تم حفظ التعديلات ورجع للحسابات ✓':'✅ اكتملت المهمة بنجاح — الريكوست راح للحسابات')}else{await cxLoad(doc);toast('تم الحفظ — الريكوست لسه مفتوح، كمّل عليه بعد الاستلام')}
   renderCourier()}catch(x){b.disabled=false;toast(x&&x.code==='permission-denied'?'لا توجد صلاحية — يمكن الريكوست اتقفل، أو قواعد الحماية محتاجة تحديث':'تعذر الحفظ — تحقق من الاتصال')}return}
 if(a==='cxdel'){const x=(Store.cexp||[]).find(z=>z.id===b.dataset.id);if(!x)return;if(!await confirmDlg(`حذف مصروفات الحجز ${x.order} (${fmt(cxDocTot(x))} جنيه)؟ سيرجع المبلغ لرصيد العهدة.`,'حذف',true))return;try{await Store.delCx(x.id);for(const v of Object.values(x.odo||{}))if(v&&v.img)Store.delCimg(v.img);toast('تم الحذف');if(CX&&CX.edit===x.id)CX=cxBlank();cxRefresh(true)}catch(y){toast(y&&y.code==='permission-denied'?'الريكوست ده مش ممكن يتحذف دلوقتي — كلم الحسابات':'تعذر الحذف')}return}
 if(a==='cximg'){const x=(Store.cexp||[]).find(z=>z.id===b.dataset.id);const ims=x?(x.imgs||(x.img?[x.img]:[])):[];if(ims.length)modal(`${ims.filter(im=>/^data:image\//.test(im)).map(im=>`<img src="${im}" alt="" style="max-width:100%;border-radius:10px;margin-bottom:8px">`).join('')}<div class="bar"><button class="btn p" data-act="close">إغلاق</button></div>`,true);return}
 if(a==='cusel'){CU.sel=b.dataset.e||'';renderCust();window.scrollTo(0,0);return}
 if(a==='curenew'){cuRenewDlg(b.dataset.e);return}
 if(a==='cuedit'){const x=(Store.cust||[]).find(z=>z.id===b.dataset.id);if(x)cuRenewDlg(x.courier,x.id);return}
 if(a==='cudel'){const x=(Store.cust||[]).find(z=>z.id===b.dataset.id);if(!x)return;if(!await confirmDlg(`حذف حركة العهدة (${fmt(RND(P(x.amount)))} جنيه)؟`,'حذف',true))return;try{await Store.delCust(x.id);drawCust()}catch(y){toast('تعذر الحذف')}return}
 if(a==='pmreset'){if(!isAdm())return;await permSave(b.dataset.e,null);return}
 if(a==='svt'){SV.t=b.dataset.k;renderSettings();scrollTo(0,0);return}
 if(a==='dvk'){DV.k=b.dataset.k;renderSettings();return}
 if(a==='dvedit'){dirEditDlg(b.dataset.id);return}
 if(a==='dvdel'){const d=(Store.dir||[]).find(x=>x.id===b.dataset.id);if(!d)return;if(!await confirmDlg('حذف «'+dirLabel(d)+'» من قاعدة البيانات؟ التسويات القديمة مش هتتأثر.','حذف'))return;try{await Store.delDir(d.id);closeModal();toast('اتحذف');renderSettings()}catch(e){toast(e&&e.code==='permission-denied'?'لا توجد صلاحية':'تعذر الحذف')}return}
 if(a==='accxadd'){const A=S.acc[+b.dataset.i];if(!A)return;A.ex=A.ex||[];A.ex.push({desc:'',amount:''});dirty=true;render();return}
 if(a==='accxdel'){const A=S.acc[+b.dataset.i];if(!A||!A.ex)return;A.ex.splice(+b.dataset.j,1);dirty=true;render();return}
 if(a==='rgt'){RG.t=b.dataset.k;renderRegTable();scrollTo(0,0);return}
 if(a==='cxstart'){if(!await guard())return;S=blank();S.info.order=b.dataset.o;if(b.dataset.d)S.ops.date=b.dataset.d;{const o=normO(b.dataset.o),cd=(Store.cexp||[]).find(d=>normO(d.order)===o&&d.renter),tk=(Store.tasks||[]).find(t=>normO(t.order)===o&&t.renter);const rn=(cd&&cd.renter)||(tk&&tk.renter)||'';if(rn){S.info.renter=rn;const r=(Store.dir||[]).find(d=>d.kind==='renter'&&AN(d.name)===AN(rn)&&d.phone);if(r)S.info.phone=r.phone}}jobFill(S,b.dataset.o);dirty=true;waEdited=false;PEND.clear();DELQ.clear();await cxLoadOdo(b.dataset.o);view='editor';step=1;render();scrollTo(0,0);toast('بدأت تسوية الحجز '+b.dataset.o+' — كمّل البيانات واحفظ');return}
 if(a==='tknew'){TK=tkBlank();drawTkForm();const o=$('#tko');if(o){o.scrollIntoView({behavior:'smooth',block:'center'});o.focus()}return}
 if(a==='tkcancel'){TK=tkBlank();drawTkForm();return}
 if(a==='tkedit'){const t=(Store.tasks||[]).find(x=>x.id===b.dataset.id);if(!t)return;const g=t.grp||t.id,legs=(Store.tasks||[]).filter(x=>(x.grp||x.id)===g);const d=legs.find(x=>x.type==='d'),p=legs.find(x=>x.type==='p');
  const L=x=>x?{id:x.id,at:x.at||'',place:x.place||'',courier:x.courier||''}:tkLeg();
  TK={grp:g,order:t.order||'',renter:t.renter||tkRenter(t.order),notes:t.notes||'',info:clone(t.info||{}),d:L(d),p:L(p)};TK.same=!p||!d||p.courier===d.courier;drawTkForm();scrollTo(0,0);return}
 if(a==='tksave'){const T=TK;if(!T)return;const order=String(T.order).trim();if(!order){toast('اكتب رقم الحجز');return}if(!T.d.at&&!T.p.at){toast('حدد ميعاد التسليم أو الاستلام');return}
  const dc=T.d.courier,pcour=T.same?dc:T.p.courier;
  const grp=T.grp||'TG-'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),base={grp,order,renter:String(T.renter||'').trim(),notes:String(T.notes||'').trim(),info:clone(T.info||{}),updated:Date.now(),by:Store.uid||''};
  b.disabled=true;try{for(const k of ['d','p']){const L=T[k],cour=k==='p'?pcour:dc,old=L.id&&(Store.tasks||[]).find(x=>x.id===L.id);
    if(!L.at){if(old)await Store.delTask(old.id);continue}
    const doc=Object.assign({},old||{},base,{id:L.id||'TK-'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)+k,type:k,at:L.at,place:String(L.place||'').trim(),courier:cour});
    if(!old){doc.created=Date.now();doc.sent={};doc.status='open'}else if(old.courier!==doc.courier||old.at!==doc.at){if(old.courier&&old.courier!==doc.courier)doc.prevCourier=old.courier;else if(old.courier===doc.courier)delete doc.prevCourier;doc.sent={};doc.status='open'}
    await Store.putTask(doc)}
   {const ji=T.info||{};if(String(T.renter||'').trim())dirAdd('renter',{name:String(T.renter).trim(),phone:ji.renterPhone||''}).catch(()=>{});if(ji.owner)dirAdd('owner',{name:ji.owner,phone:ji.ownerPhone||''}).catch(()=>{});if(ji.car||ji.plate){const w=String(ji.car||'').trim().split(/\s+/);dirAdd('car',{make:w[0]||'',model:w.slice(1).join(' '),plate:ji.plate||'',owner:ji.owner||'',ownerPhone:ji.ownerPhone||''}).catch(()=>{})}}
   TK=tkBlank();toast((dc||pcour)?'تم الحفظ — الإشعار هيوصل للمندوب خلال ساعة':'تم الحفظ — حدد المندوب بعدين من «تعديل»');renderSched()}catch(x){b.disabled=false;toast(x&&x.code==='permission-denied'?'لا توجد صلاحية — حدّث قواعد الحماية':'تعذر الحفظ')}return}
 if(a==='tkdelgrp'){if(!TK||!TK.grp)return;if(!await confirmDlg(`حذف التسليم والاستلام لحجز ${TK.order}؟`,'حذف',true))return;try{for(const t of (Store.tasks||[]).filter(x=>(x.grp||x.id)===TK.grp))await Store.delTask(t.id);TK=tkBlank();renderSched()}catch(x){toast('تعذر الحذف')}return}
 if(a==='tkdone'){const t=(Store.tasks||[]).find(x=>x.id===b.dataset.id);if(!t)return;try{await Store.putTask(Object.assign(clone(t),{status:'done',doneAt:Date.now()}));toast('تمام ✓');if(view==='sched')drawSched();else cxRefresh(true)}catch(x){toast('تعذر الحفظ')}return}
 if(a==='tkdel'){const t=(Store.tasks||[]).find(x=>x.id===b.dataset.id);if(!t)return;if(!await confirmDlg(`حذف ${TKT[t.type]||''} حجز ${t.order}؟`,'حذف',true))return;try{await Store.delTask(t.id);drawSched()}catch(x){toast('تعذر الحذف')}return}
 if(a==='tgsave'){if(!Store.canApprove)return;const m=$('#tgm').value||curMonth(),n=Math.max(0,Math.round(num($('#tgn').value))),r=String($('#tgr').value||'').trim();TGT[m]=Object.assign({},TGT[m]||{},{n,reward:r});if(!n){delete TGT[m].n;delete TGT[m].reward}if(!Object.keys(TGT[m]).length)delete TGT[m];try{await Store.putTgt();toast('تم حفظ تارجت '+monthName(m));drawCust()}catch(x){toast(x&&x.code==='permission-denied'?'لا توجد صلاحية — المسؤول محتاج يحدّث قواعد الحماية':'تعذر الحفظ')}return}
 if(a==='atgsave'){const m=PYM||curMonth(),n=Math.max(0,Math.round(num($('#tan').value))),r=String($('#tar').value||'').trim();TGT[m]=Object.assign({},TGT[m]||{},{an:n,ar:r});if(!n){delete TGT[m].an;delete TGT[m].ar}if(!Object.keys(TGT[m]).length)delete TGT[m];try{await Store.putTgt();toast('تم حفظ تارجت المحاسبين');drawPay()}catch(x){toast(x&&x.code==='permission-denied'?'لا توجد صلاحية — حدّث قواعد الحماية':'تعذر الحفظ')}return}
 if(a==='pesave'||a==='pdsave'){const m=PYM||curMonth();const p=$('#pyp');if(p)PAY.emp.insPct=p.value===''?11:Number(p.value);try{await paySave(m);toast('تم الحفظ');drawPay()}catch(x){toast(x&&x.code==='permission-denied'?'لا توجد صلاحية — حدّث قواعد الحماية':'تعذر الحفظ')}return}
 if(a==='pdadd'){const m=PYM||curMonth(),M=PAY.m[m]=PAY.m[m]||{},D=(M.ded=M.ded||{});(D[b.dataset.e]=D[b.dataset.e]||[]).push({desc:'',amount:''});drawPay();return}
 if(a==='pdrm'){const m=PYM||curMonth(),D=((PAY.m[m]||{}).ded||{})[b.dataset.e];if(D){D.splice(+b.dataset.i,1);try{await paySave(m)}catch(x){}}drawPay();return}
 if(a==='cxtab'){XFT=b.dataset.t;cxRefresh(true);return}
 if(a==='xfto'){xfDlg(b.dataset.id);return}
 if(a==='xfback'){await xfBack(b.dataset.id);return}
 if(a==='tkuse'){const d=cxMine(b.dataset.o);if(d){await cxOpen(d,true);return}CX=cxBlank();CX.order=b.dataset.o;{const t=(Store.tasks||[]).find(x=>normO(x.order)===normO(b.dataset.o)&&x.renter);if(t)CX.renter=t.renter}renderCourier();const o=$('#cxo');if(o)o.scrollIntoView({behavior:'smooth',block:'start'});return}
 if(a==='pushon'){await pushEnable();return}
 if(a==='galtog'){if(!isAdm())return;SET.galleryOdo=!!b.checked;try{await Store.putSet();toast(b.checked?'المناديب يقدروا يرفعوا صورة العداد من الصور':'اتقفل رفع صورة العداد من الصور')}catch(x){toast('تعذر الحفظ — متاح للمسؤول فقط')}renderSettings();return}
 if(a==='ntog'){if(b.checked){const ok=await pushEnable();if(!ok)b.checked=false;renderSettings()}else{await pushDisable();renderSettings()}return}
 if(a==='close'){closeModal();return}
 if(a==='step'){step=+b.dataset.s;render();scrollTo(0,0);return}
 if(a==='view'){view=b.dataset.v;render();return}
 if(a==='new'){if(!await guard())return;S=blank();dirty=false;waEdited=false;PEND.clear();DELQ.clear();lsDel('innvii_draft');view='editor';step=1;render();return}
 if(a==='add'){const k=b.dataset.k;S[k].push(clone(TPL[k]));dirty=true;render();return}
 if(a==='del'){const k=b.dataset.k,i=+b.dataset.i;if(k==='fines'||k==='damage')(S[k][i].files||[]).forEach(id=>{PEND.delete(id);DELQ.add(id)});if(k==='acc'){if(!await confirmDlg('حذف هذا الحادث وكل مرفقاته؟','حذف',true))return;(S.acc[i].files||[]).forEach(id=>{PEND.delete(id);DELQ.add(id)})}S[k].splice(i,1);dirty=true;render();return}
 if(a==='rmev'){const k=b.dataset.k,id=b.dataset.id;S.ops.ev[k]=(S.ops.ev[k]||[]).filter(x=>x!==id);PEND.delete(id);DELQ.add(id);dirty=true;render();return}
 if(a==='evshare'){const kk=b.dataset.kind;if(!(calc(S).by[kk]>0)){toast('اكتب مبلغ البند الأول');return}await evShare(kk,b.dataset.who);return}
 if(a==='rmfatt'){const i=+b.dataset.i,id=b.dataset.id;S.fines[i].files=(S.fines[i].files||[]).filter(x=>x!==id);PEND.delete(id);DELQ.add(id);dirty=true;render();return}
 if(a==='rmatt2'){const it=(S[b.dataset.k]||[])[+b.dataset.i],id=b.dataset.id;if(!it)return;it.files=(it.files||[]).filter(x=>x!==id);if(it.fc)delete it.fc[id];PEND.delete(id);DELQ.add(id);dirty=true;render();return}
 if(a==='rmatt'){const i=+b.dataset.i,id=b.dataset.id;S.acc[i].files=S.acc[i].files.filter(x=>x!==id);PEND.delete(id);DELQ.add(id);dirty=true;render();return}
 if(a==='save'){await doSave();return}
 if(a==='rptype'){if(!myPerm().reports.includes(b.dataset.k))return;RP.type=b.dataset.k;renderReports();return}
 if(a==='rppdf'){if(RP.type==='ops'){await exportInternal(opsReportHTML(),`Innvii-Delivery-Report-${RP.mode==='month'?(RP.month||curMonth()):RP.mode}.pdf`,true);return}const d=rpBuild();await exportInternal(reportSheetHTML(),`Innvii-Report-${RP.type}-${RP.mode==='month'?(RP.month||curMonth()):RP.mode}.pdf`,!!d.wide);return}
 if(a==='ownsend'){await ownSend(b.dataset.b,b.dataset.id);return}
 if(a==='ownpay'){const x=ownerData().rows.find(y=>y.id===b.dataset.id);if(x)ownPayDlg([x.id],`${x.owner} — حجز ${x.order} — ${fmt(x.due)} EGP`);return}
 if(a==='ownpayall'){const g=ownerData().groups.find(y=>y.n===b.dataset.n);if(!g)return;const ids=g.g.filter(x=>!x.pay).map(x=>x.id);ownPayDlg(ids,`${g.n} — ${ids.length} ريكوست — ${fmt(g.due-g.paid)} EGP`);return}
 if(a==='ownunpay'){if(!await confirmDlg('إلغاء تسجيل التحويل لهذا الريكوست؟','إلغاء التحويل',true))return;const cur=Store.opsList.find(x=>x.id===b.dataset.id);if(cur){const n=clone(cur);delete n.ownerPay;try{await Store.putOps(n);drawOwners()}catch(e){toast('تعذر الحفظ')}}return}
 if(a==='ownpdf'){await exportInternal(ownerReportHTML(),`Innvii-Owner-Dues-${iso(new Date())}.pdf`);return}
 if(a==='addop'){S.ops.extra.push({desc:'',d:'',p:''});dirty=true;render();return}
 if(a==='delop'){S.ops.extra.splice(+b.dataset.i,1);dirty=true;render();return}
 if(a==='opsform'){await exportInternal(opsFormHTML(),`Innvii-Delivery-${String(S.info.order||'').replace(/[^\w-]/g,'')||'request'}.pdf`);return}
 if(a==='rulescopy'){const t=RULES(FB.roles.admin);try{await navigator.clipboard.writeText(t);toast('تم نسخ قواعد الحماية — الصقها في Firebase واضغط Publish')}catch(x){modal(`<h3 style="margin-top:0">قواعد الحماية</h3><textarea style="width:100%;min-height:300px;font-size:12px" dir="ltr" readonly>${esc(t)}</textarea><div class="bar"><button class="btn p" data-act="close">إغلاق</button></div>`,true)}return}
 if(a==='return'){modal(`<h3 style="margin-top:0">إعادة التسوية للمحاسب</h3><div class="f"><label for="rnote">سبب الإعادة / المطلوب تعديله</label><textarea id="rnote" style="min-height:110px"></textarea></div><div class="bar"><button class="btn r" id="rOk">إعادة للتعديل</button><button class="btn g" data-act="close">إلغاء</button></div>`);
  $('#rOk').onclick=async()=>{const n=$('#rnote').value.trim();if(!n){toast('اكتب سبب الإعادة');return}closeModal();S.status='returned';S.reviewNote=n;S.reviewed=false;log('returned',{note:n});dirty=true;await doSave(true);toast('تمت إعادة التسوية للمحاسب')};return}
 if(a==='logout'){try{await FB.auth.signOut()}catch(x){}location.reload();return}
 if(a==='fbdisc'){if(!await confirmDlg('فصل هذا الجهاز عن قاعدة البيانات المشتركة؟ البيانات المشتركة لن تُحذف.','فصل'))return;try{await FB.auth.signOut()}catch(x){}lsDel('innvii_fb');location.reload();return}
 if(a==='fbrules'){const em=($('#fbAdm').value||'').trim().toLowerCase();if(!/^[^@\s'"]+@[^@\s'"]+\.[^@\s'"]+$/.test(em)){toast('اكتب بريد المسؤول بشكل صحيح');return}const t=RULES(em);try{await navigator.clipboard.writeText(t);toast('تم نسخ قواعد الحماية')}catch(x){modal(`<h3 style="margin-top:0">قواعد الحماية</h3><textarea style="width:100%;min-height:300px;font-size:12px" dir="ltr" readonly>${esc(t)}</textarea><div class="bar"><button class="btn p" data-act="close">إغلاق</button></div>`,true)}return}
 if(a==='fbsave'){const c=parseCfg($('#fbTxt').value);if(!c){toast('لم أتعرف على الإعدادات — انسخ كتلة firebaseConfig كاملة');return}lsSet('innvii_fb',c);location.reload();return}
 if(a==='uadd'){const em=($('#uE').value||'').trim().toLowerCase(),pw=$('#uP').value,rl=$('#uR').value;if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){toast('اكتب بريدًا صحيحًا');return}
  try{if(pw){const sec=firebase.apps.find(x=>x.name==='sec')||firebase.initializeApp(fbCfg(),'sec');try{await sec.auth().createUserWithEmailAndPassword(em,pw)}catch(x){if(!/email-already-in-use/.test(x.code||''))throw x}try{await sec.auth().signOut()}catch(x){}}
   const r2=clone(FB.roles);r2.emails=r2.emails||{};r2.emails[em]=rl;{const nm=(($('#uN')||{}).value||'').trim();if(nm){r2.names=r2.names||{};r2.names[em]=nm}const ph=(($('#uT')||{}).value||'').trim();if(ph){r2.phones=r2.phones||{};r2.phones[em]=ph}}await FB.db.doc('config/roles').set(r2);FB.roles=r2;toast('تمت إضافة '+em);renderSettings()}catch(x){toast(authErr(x))}return}
 if(a==='uedit'){const old=b.dataset.e,R=FB.roles||{},rl0=(R.emails||{})[old],nm0=(R.names||{})[old]||'',ph0=(R.phones||{})[old]||'';
  modal(`<h3 style="margin-top:0">تعديل المستخدم</h3><div class="fs"><div class="f"><label for="ueE">البريد الإلكتروني</label><input id="ueE" type="email" dir="ltr" value="${esc(old)}"></div><div class="f"><label for="ueN">اسم الموظف</label><input id="ueN" value="${esc(nm0)}"></div><div class="f"><label for="ueT">رقم الموبايل (واتساب)</label><input id="ueT" type="tel" dir="ltr" value="${esc(ph0)}"></div><div class="f"><label for="ueR">الصلاحية</label><select id="ueR">${['accountant','reviewer','cfo','courier'].map(k=>`<option value="${k}"${k===rl0?' selected':''}>${ROLE[k]}</option>`).join('')}</select></div><div class="f"><label for="ueP">كلمة مرور للبريد الجديد</label><input id="ueP" type="text" dir="ltr" placeholder="مطلوبة فقط لو غيّرت البريد"></div></div><p class="hint">لو غيّرت البريد: يُنشأ حساب دخول بالبريد الجديد وكلمة المرور دي، ويتنقل له الاسم والصلاحية${rl0==='courier'?' وكل حركات العهدة':''}، والبريد القديم يتشال من النظام.</p><div class="bar"><button class="btn y" id="ueOk">حفظ</button><button class="btn g" data-act="close">إلغاء</button></div>`);
  $('#ueOk').onclick=async()=>{const em=$('#ueE').value.trim().toLowerCase(),nm=$('#ueN').value.trim(),ph=$('#ueT').value.trim(),rl=$('#ueR').value,pw=$('#ueP').value;if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){toast('اكتب بريدًا صحيحًا');return}if(em===String(R.admin||'').toLowerCase()){toast('ده بريد المسؤول');return}if(em!==old&&(R.emails||{})[em]){toast('البريد ده مضاف بالفعل');return}
   const ch=em!==old;if(ch&&pw&&pw.length<6){toast('كلمة المرور 6 أحرف على الأقل');return}
   $('#ueOk').disabled=true;try{if(ch&&pw){const sec=firebase.apps.find(x=>x.name==='sec')||firebase.initializeApp(fbCfg(),'sec');try{await sec.auth().createUserWithEmailAndPassword(em,pw)}catch(x){if(!/email-already-in-use/.test(x.code||''))throw x}try{await sec.auth().signOut()}catch(x){}}
    const r2=clone(R);r2.emails=r2.emails||{};r2.names=r2.names||{};r2.phones=r2.phones||{};if(ch){delete r2.emails[old];delete r2.names[old];delete r2.phones[old]}r2.emails[em]=rl;if(nm)r2.names[em]=nm;else delete r2.names[em];if(ph)r2.phones[em]=ph;else delete r2.phones[em];
    await FB.db.doc('config/roles').set(r2);FB.roles=r2;
    if(ch){let n=0;for(const d of (Store.cexp||[]).filter(x=>x.by===old)){await Store.putCx(Object.assign(clone(d),{by:em,name:nm||d.name}));n++}for(const c of (Store.cust||[]).filter(x=>x.courier===old)){await Store.putCust(Object.assign(clone(c),{courier:em}));n++}}
    closeModal();toast(ch?(pw?'تم تعديل البريد':'تم تعديل البريد — لو الحساب الجديد مالوش كلمة مرور، استخدم «نسيت كلمة المرور»'):'تم الحفظ');renderSettings()}catch(x){$('#ueOk').disabled=false;toast(authErr(x))}};return}
 if(a==='uadmname'){const R=FB.roles||{},cur=(R.names||{})[R.admin]||'';modal(`<h3 style="margin-top:0">اسم المسؤول</h3><div class="f"><label for="anm">الاسم اللي يظهر في البرنامج</label><input id="anm" value="${esc(cur)}"></div><div class="bar"><button class="btn y" id="anOk">حفظ</button><button class="btn g" data-act="close">إلغاء</button></div>`);
  $('#anOk').onclick=async()=>{const nm=$('#anm').value.trim();const r2=clone(R);r2.names=r2.names||{};if(nm)r2.names[R.admin]=nm;else delete r2.names[R.admin];try{await FB.db.doc('config/roles').set(r2);FB.roles=r2;closeModal();toast('تم الحفظ');render()}catch(x){toast('تعذر الحفظ')}};return}
 if(a==='udel'){const em=b.dataset.e;if(!await confirmDlg(`إزالة صلاحيات ${em}؟ لن يستطيع الدخول للنظام.`,'إزالة',true))return;const r2=clone(FB.roles);delete r2.emails[em];try{await FB.db.doc('config/roles').set(r2);FB.roles=r2;renderSettings()}catch(x){toast('تعذر الحفظ')}return}
 if(a==='migrate'){const L=lsGet('innvii_stl')||[];if(!await confirmDlg(`رفع ${L.length} تسوية من هذا الجهاز إلى القاعدة المشتركة؟ التسويات المعتمدة ستُرفع كمسودات لإعادة مراجعتها${Store.canApprove?' (إلا إذا كنت مراجعًا)':''}.`,'رفع'))return;let n=0;
  for(const x of L){try{const o=merge(blank(),clone(x));if(Store.list.some(y=>y.id===o.id))o.id=nextId();if(!Store.canApprove&&LOCKED.includes(o.status))o.status='draft';const ids=o.acc.concat(o.damage).flatMap(q=>q.files||[]).concat(o.fines.flatMap(q=>q.files||[])).concat(o.transfer.receipt?[o.transfer.receipt]:[]);
   for(const id of ids){let v=null;try{v=await IDB.op('readonly',q=>q.get(id))}catch(e){}v=v||lsGet('innvii_att_'+id);if(v)await Store.putAtt(id,v)}await Store.put(o);n++}catch(e){}}
  if(n===L.length)lsSet('innvii_stl',[]);toast(`تم رفع ${n} من ${L.length}`);renderSettings();return}
 if(a==='dlrc'){const f=ATT[S.transfer.receipt];if(!f)return;const [hd,b64]=f.data.split(',');const bin=atob(b64);const u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);const blob=new Blob([u8],{type:(hd.match(/data:([^;]+)/)||[])[1]||''});const ext=(/^data:image\/(\w+)/.exec(f.data)||[])[1]||'pdf';await saveFile(`Innvii-${String(S.info.order||'').replace(/[^\w-]/g,'')||'Settlement'}-receipt.${ext==='jpeg'?'jpg':ext}`,blob,ext!=='pdf');return}
 if(a==='rmrc'){const id=S.transfer.receipt;PEND.delete(id);DELQ.add(id);S.transfer.receipt='';dirty=true;autoTr();render();return}
 if(a==='submit'){const r=calc(S);if(r.req.length||r.err.length){toast('أكمل الحقول المطلوبة وأصلح الأخطاء أولًا');return}S.status='review';delete S.reviewNote;log('submitted');dirty=true;await doSave();toast('تم الإرسال للمراجع');return}
 if(a==='approve'){const r=calc(S);if(r.req.length||r.err.length||!S.reviewed||!Store.canApprove)return;
  if(!await confirmDlg(`اعتماد التسوية؟ ${NETL[r.state][0]}${r.state==='even'?'':': '+fmt(Math.abs(r.net))+' EGP'}`,'اعتماد'))return;
  S.status='approved';S.approvedAt=Date.now();S.approvedBy=Store.uid||'';log('approved',{net:r.net});dirty=true;if(await doSave(true)){step=4;render();toast('تم اعتماد التسوية')}return}
 if(a==='unlock'){if(!await confirmDlg('إعادة فتح التسوية المعتمدة للتعديل؟ ستعود الحالة إلى «قيد المراجعة» ويلزم اعتمادها مجددًا، ويُسجَّل ذلك في سجل التعديلات.','إعادة الفتح'))return;
  log('reopened',{net:calc(S).net});S.status='review';S.reviewed=false;dirty=true;await doSave(true);step=2;render();return}
 if(a==='preview'){modal(`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><b>معاينة التسوية</b><button class="btn sm g" data-act="close">إغلاق</button></div><div class="pvw" id="pvw"><div id="pv"></div></div>`,true);drawPreview();return}
 if(['pdf','png','print','accpdf'].includes(a)){await doExport(a);return}
 if(a==='repx'){if(!LOCKED.includes(S.status)){toast('اعتمد التسوية أولًا');return}if(dirty&&!await doSave(true))return;const m=b.dataset.m,f=b.dataset.f,wa=f.startsWith('wa-'),png=f.endsWith('png'),lbl=m==='dmg'?'تقرير التلفيات':'تقرير الحادث',suf=m==='dmg'?'-damage':'-accident';
  let blob,name;try{const c=await capture(reportHTML(S,S.lang,{mode:m}));if(png){blob=await new Promise(res=>c.canvas.toBlob(res,'image/png'));name=fname('png',suf)}else{blob=toPDF(c);name=fname('pdf',suf)}}catch(e){toast(e&&e.message==='libs'?'تعذر تحميل مكتبة التصدير — تحقق من الاتصال':'تعذر إنشاء الملف');return}
  if(!wa){await saveFile(name,blob,png);return}
  const text=S.lang==='en'?`Dear ${S.info.renter||''},\nPlease find attached the ${m==='dmg'?'damage':'accident'} report for booking No. ${S.info.order||''}.\nInnvii team`:`السيد/ ${S.info.renter||''}\nمرفق ${lbl} الخاص بالحجز رقم ${S.info.order||''}.\nفريق Innvii`;
  const file=new File([blob],name,{type:png?'image/png':'application/pdf'});let shared=false;
  try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],text});shared=true}}catch(e){if(e&&e.name==='AbortError'){toast('تم إلغاء الإرسال');return}}
  if(!shared){try{await navigator.clipboard.writeText(text)}catch(e){}await saveFile(name,blob,png);const a2=$('#waLink');if(a2){if(isAndroid)location.href=a2.href;else window.open(a2.href,'_blank')}toast('تم تحميل الملف ونسخ الرسالة — أرفقه في محادثة واتساب')}return}
 if(a==='share'){const r=calc(S);if(!LOCKED.includes(S.status)){toast('اعتمد التسوية أولًا');return}if(r.state==='refund'&&!S.transfer.receipt){toast('ارفع إيصال التحويل أولًا');return}if(dirty&&!await doSave(true))return;
  const text=$('#wa')?$('#wa').value:waText(S,S.lang,S.waSum),fmtF=b.dataset.f;toast('جارٍ تجهيز الملف…');let blob,name;
  try{const c=await capture(reportHTML(S,S.lang,{withAcc:S.incAcc,withDmg:S.incDmg}));if(fmtF==='png'){blob=await new Promise(res=>c.canvas.toBlob(res,'image/png'));name=fname('png')}else{blob=toPDF(c);name=fname('pdf')}}catch(e){toast(e&&e.message==='libs'?'تعذر تحميل مكتبة التصدير — تحقق من الاتصال':'تعذر إنشاء الملف');return}
  const file=new File([blob],name,{type:fmtF==='png'?'image/png':'application/pdf'});let shared=false;
  try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],text});shared=true}}catch(e){if(e&&e.name==='AbortError'){toast('تم إلغاء الإرسال');return}}
  if(!shared){try{await navigator.clipboard.writeText(text)}catch(e){}await saveFile(name,blob,fmtF==='png');const a2=$('#waLink');if(a2){if(isAndroid)location.href=a2.href;else window.open(a2.href,'_blank')}toast('تم تحميل الملف ونسخ الرسالة — أرفق الملف في محادثة واتساب')}
  const nst=r.state==='refund'?'refunded':(['paid','closed'].includes(S.status)?S.status:'sent');if(S.status!==nst&&LOCKED.includes(nst)){S.status=nst;log('status',{st:nst});dirty=true;await doSave(true)}return}
 if(a==='copywa'){const t=$('#wa').value;try{await navigator.clipboard.writeText(t);toast('تم نسخ الرسالة')}catch(err){const w=$('#wa');w.focus();w.select();try{document.execCommand('copy');toast('تم نسخ الرسالة')}catch(x){toast('حدد النص وانسخه يدويًا')}}return}
 if(a==='regen'){waEdited=false;$('#wa').value=waText(S,S.lang,S.waSum);updWaLink();return}
 if(a==='open'){e.preventDefault();if(e.target.closest('[data-act="delS"]'))return;await openS(b.dataset.id);return}
 if(a==='delS'){e.stopPropagation();const id=b.dataset.id;if(!canDelS(Store.list.find(x=>x.id===id))){toast('الحذف متاح للمسودات بس');return}if(!await confirmDlg(`حذف تسوية الحجز ${(Store.list.find(x=>x.id===id)||{info:{}}).info.order||''} نهائيًا؟ لا يمكن التراجع عن هذا الإجراء.`,'حذف نهائي',true))return;try{await Store.del(id);if(S.id===id){S=blank();dirty=false}toast('تم الحذف');renderRegTable()}catch(x){toast('تعذر الحذف')}return}
 if(a==='backup'){const atts={},bids=new Set();for(const s of Store.list)for(const id of (s.acc||[]).concat(s.damage||[]).flatMap(ac=>ac.files||[]).concat((s.fines||[]).flatMap(fi=>fi.files||[])).concat(s.transfer&&s.transfer.receipt?[s.transfer.receipt]:[]))bids.add(id);for(const o of Store.opsList){evIds(o).forEach(i=>bids.add(i));if(o.ownerPay&&o.ownerPay.receipt)bids.add(o.ownerPay.receipt)}toast('جارٍ تجهيز النسخة الاحتياطية…');const cim={};for(const dd of Store.cexp||[])for(const v of Object.values(dd.odo||{}))if(v&&v.img){const x=await cimgGet(v.img);if(x)cim[v.img]=x}for(const id of bids){const x=ATT[id]||await Store.getAtt(id);if(x)atts[id]=x}
  const data=JSON.stringify({app:'innvii-settlements',version:1,exported:new Date().toISOString(),settings:SET,settlements:Store.list,ops:Store.opsList,cexp:Store.cexp||[],custody:Store.cust||[],cimg:cim,attachments:atts});
  await saveFile(`innvii-settlements-backup-${iso(new Date())}.json`,new Blob([data],{type:'application/json'}));return}
 if(a==='rmlogo'){SET.logo='';try{await Store.putSet()}catch(x){toast('تعذر الحفظ — متاح للمسؤول فقط')}render();return}
 if(a==='selftest'){selfTest();return}
 if(a==='install'){const ds=await use('desktop');try{await ds.install.request()}catch(x){toast('لم يكتمل التثبيت')}checkInstall();return}
});

document.addEventListener('input',e=>{const el=e.target;if(acCtx(el))acShow(el);else if(AC)acHide();
 if(view==='acc'&&el.closest&&el.closest('#accT')){if(el.id==='accm'){ACC.m=el.value||curMonth();drawAcc();return}if(accInput(el))return}
 if(el.dataset.dv){DV[el.dataset.dv]=el.value;drawDir();return}
 if(el.dataset.cxrep){CX.rep[el.dataset.cxrep].desc=el.value;return}
 if(el.dataset.cx){setP(CX,el.dataset.cx,el.value);cxTot();return}
 if(el.dataset.cu){CU[el.dataset.cu]=el.value;if(el.dataset.cu==='mode'){if(CU.mode==='month'&&!CU.month)CU.month=curMonth();drawCust()}else drawCuItems();return}
 if(el.dataset.tk){if(!TK)return;const k=el.dataset.tk;if(k.startsWith('info.')&&!TK.info)TK.info={};setP(TK,k,el.type==='checkbox'?el.checked:el.value);
  if(k==='order'&&!String(TK.renter||'').trim()){const r=tkRenter(el.value);if(r){TK.renter=r;const ri=$('#tkr');if(ri)ri.value=r}}
  if(k==='same'||(k==='d.courier'&&TK.same))drawTkForm();return}
 if(el.dataset.tf){TF[el.dataset.tf]=el.value;drawSched();return}
 if(el.dataset.flt){renderRegTable();return}
 if(el.dataset.ow){OW[el.dataset.ow]=el.value;if(el.dataset.ow==='mode'){OW.q='';renderOwners()}else drawOwners();return}
 if(el.dataset.rp){RP[el.dataset.rp]=el.value;if(el.dataset.rp==='mode'){if(RP.mode==='month'&&!RP.month)RP.month=curMonth();renderReports()}else drawReport();return}

 if(el.id==='wa'){waEdited=true;updWaLink();return}
 if(el.id==='pym'){PYM=el.value;drawPay();return}
 if(el.id==='pyp'){PAY.emp.insPct=el.value===''?11:Number(el.value);clearTimeout(el._t);el._t=setTimeout(drawPay,600);return}
 if(el.dataset&&el.dataset.pe){const E=(PAY.emp.emps=PAY.emp.emps||{}),o=(E[el.dataset.pe]=E[el.dataset.pe]||{});o[el.dataset.k]=el.value;return}
 if(el.dataset&&el.dataset.pd){const m=PYM||curMonth(),D=(((PAY.m[m]||{}).ded)||{})[el.dataset.pd];if(D&&D[+el.dataset.i])D[+el.dataset.i][el.dataset.k]=el.value;return}
 if(el.id==='tgm'){TGM=el.value;drawCust();return}
 if(el.id==='rate'){SET.rateUrl=el.value.trim();clearTimeout(el._t);el._t=setTimeout(()=>Store.putSet().catch(()=>toast('تعذر حفظ الرابط — متاح للمسؤول فقط')),800);return}
 if(el.id==='clr'){SET.color=el.value;document.documentElement.style.setProperty('--y',el.value);clearTimeout(el._t);el._t=setTimeout(()=>Store.putSet().catch(()=>toast('تعذر حفظ اللون — متاح للمسؤول فقط')),600);return}
 const p=el.dataset.p;if(!p)return;let v=el.type==='checkbox'?el.checked:el.value;
 if(el.dataset.n){const c=cleanNum(v);if(c!==v){el.value=c;v=c}}
 if(p==='status'){const old=S.status;if((v==='refunded'||v==='paid')&&!S.transfer.date){toast('سجّل تاريخ التحويل وطريقته أولًا');el.value=old;return}S.status=v;log('status',{st:v})}
 setP(S,p,v);dirty=true;
 if((p==='transfer.date'||p==='transfer.method')&&step===4){autoTr();render();return}
 if(p==='info.order'&&jobFill(S,v)){render();toast('اتملت بيانات الحجز من أمر الشغل');return}
 if(p==='info.order'&&!String(S.info.renter||'').trim()){const o=normO(v),src=o&&((Store.tasks||[]).find(t=>normO(t.order)===o&&t.renter)||(Store.cexp||[]).find(d=>normO(d.order)===o&&d.renter));if(src){S.info.renter=src.renter;const r=(Store.dir||[]).find(d=>d.kind==='renter'&&AN(d.name)===AN(src.renter)&&d.phone);if(r&&!String(S.info.phone||'').trim())S.info.phone=r.phone;const ri=$('#f_info_renter'),pi=$('#f_info_phone');if(ri)ri.value=S.info.renter;if(pi)pi.value=S.info.phone||'';toast('اتملى اسم المستأجر من بيانات الحجز')}}
 if(['lang','incAcc','waSum'].includes(p))waEdited=false;
 if(el.dataset.rr){render();return}
 refresh()});

document.addEventListener('change',async e=>{const el=e.target;
 if(view==='acc'&&el.closest&&el.closest('#accT')&&el.id!=='accm'){accRedraw();return}
 if(el.dataset.pm){if(!isAdm())return;const e2=el.dataset.pm,r=((FB.roles||{}).emails||{})[e2],P=permOf(e2,r),k=el.dataset.pk,v=el.dataset.pv,L=new Set(P[k]);el.checked?L.add(v):L.delete(v);P[k]=(k==='pages'?PAGES:RTYPES).map(([x])=>x).filter(x=>L.has(x));await permSave(e2,P);return}
 if(el.dataset.cx){setP(CX,el.dataset.cx,el.value);cxTot();if(el.dataset.cx==='order'&&!CX.edit){const d=cxMine(el.value);if(d){await cxOpen(d);return}const J=jobOf(el.value);if(J){if(!String(CX.renter||'').trim()&&J.renter)CX.renter=J.renter;renderCourier()}}return}
 if(el.dataset.cxodo){const k=el.dataset.cxodo,f=el.files[0];if(f){try{CX.odoImg[k]=await compress(f)}catch(x){toast('تعذر قراءة الصورة')}}renderCourier();return}
 if(el.id==='jobUp'){const f=el.files[0];if(!f||!TK)return;toast('بيقرا أمر الشغل…');busy(1);let J;try{J=await jobRead(f)}catch(x){busy(0);toast(x&&x.message==='libs'?'تعذر تحميل أداة القراءة — تأكد من الإنترنت':'تعذر قراءة الملف');return}busy(0);
  const got=Object.values(J).filter(Boolean).length;if(got<2){toast('ماقدرتش أقرا بيانات من الملف ده — اكتبها بإيدك');return}
  if(J.order)TK.order=J.order;if(J.renter)TK.renter=J.renter;if(J.start)TK.d.at=J.start;if(J.end)TK.p.at=J.end;if(J.from)TK.d.place=J.from;if(J.to)TK.p.place=J.to;
  TK.info=Object.assign({},TK.info||{},Object.fromEntries(['owner','ownerPhone','renterPhone','car','color','plate'].filter(k=>J[k]).map(k=>[k,J[k]])));drawTkForm();
  toast(J.order?'اتملت البيانات — اختار المندوب واحفظ':'اتملت البيانات — اكتب رقم الحجز واختار المندوب');return}
 if(el.dataset.cxrepf){const k=el.dataset.cxrepf;for(const f of el.files){if(CX.rep[k].imgs.length+CX.repNew[k].length>=6){toast('6 صور كحد أقصى');break}try{CX.repNew[k].push(await compress(f))}catch(x){toast('تعذر قراءة الصورة')}}renderCourier();return}
 if(el.id==='cxf'){for(const f of el.files){if((CX.imgs||[]).length>=3){toast('3 صور كحد أقصى');break}try{CX.imgs=(CX.imgs||[]).concat(await compress(f))}catch(x){toast('تعذر قراءة الصورة')}}renderCourier();return}
 if(el.dataset.ev){const k=el.dataset.ev;S.ops.ev=S.ops.ev||{};for(const f of el.files){try{const data=await compress(f);const id='att_'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);ATT[id]={name:f.name,type:f.type,data};PEND.add(id);S.ops.ev[k]=(S.ops.ev[k]||[]).concat(id);dirty=true}catch(x){toast('تعذر قراءة الصورة')}}render();return}
 if(el.dataset.upf!=null){const i=+el.dataset.upf;for(const f of el.files){if(f.type==='application/pdf'&&f.size>170000){toast(`الملف ${f.name} أكبر من 170KB — ارفعه كصورة (لقطة شاشة) ليظهر في التقرير`);continue}
  try{const data=await compress(f);const id='att_'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);ATT[id]={name:f.name,type:f.type,data};PEND.add(id);S.fines[i].files=(S.fines[i].files||[]).concat(id);dirty=true}catch(x){toast('تعذر قراءة الملف '+f.name)}}render();return}
 if(el.dataset.up2){const[k,ii,c]=el.dataset.up2.split(':'),it=(S[k]||[])[+ii];if(!it)return;for(const f of el.files){if(f.type==='application/pdf'&&f.size>170000){toast(`الملف ${f.name} أكبر من 170KB — ارفعه كصورة (لقطة شاشة) ليظهر في التقرير`);continue}
  try{const data=await compress(f);const id='att_'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);ATT[id]={name:f.name,type:f.type,data};PEND.add(id);it.files=(it.files||[]).concat(id);it.fc=Object.assign({},it.fc||{},{[id]:c});dirty=true}catch(x){toast('تعذر قراءة الملف '+f.name)}}render();return}
 if(el.dataset.up!=null){const i=+el.dataset.up;for(const f of el.files){if(f.type==='application/pdf'&&f.size>170000){toast(`الملف ${f.name} أكبر من الحد المسموح (170KB) — احتفظ به خارج النظام أو ارفعه كصورة`);continue}
  try{const data=await compress(f);const id='att_'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);ATT[id]={name:f.name,type:f.type,data};PEND.add(id);S.acc[i].files=(S.acc[i].files||[]).concat(id);dirty=true}catch(x){toast('تعذر قراءة الملف '+f.name)}}render();return}
 if(el.id==='rcUp'){const f=el.files[0];if(!f)return;if(f.type==='application/pdf'&&f.size>170000){toast('ملف PDF أكبر من 170KB — ارفع الإيصال كصورة');return}
  try{const data=await compress(f);const id='att_'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);if(S.transfer.receipt){PEND.delete(S.transfer.receipt);DELQ.add(S.transfer.receipt)}ATT[id]={name:f.name,type:f.type,data};PEND.add(id);S.transfer.receipt=id;log('transfer');dirty=true;autoTr();render();toast('تم إرفاق الإيصال — اضغط «حفظ الحالة»')}catch(x){toast('تعذر قراءة الملف')}return}
 if(el.id==='logoUp'){const f=el.files[0];if(!f)return;const fr=new FileReader();fr.onload=()=>{if(f.type==='image/svg+xml'){SET.logo=fr.result;Store.putSet().then(render).catch(()=>toast('تعذر حفظ الشعار'));return}
  const img=new Image();img.onload=()=>{const sc=Math.min(1,700/img.width);const c=document.createElement('canvas');c.width=Math.round(img.width*sc);c.height=Math.round(img.height*sc);c.getContext('2d').drawImage(img,0,0,c.width,c.height);SET.logo=c.toDataURL('image/png');Store.putSet().then(()=>{toast('تم حفظ الشعار');render()}).catch(()=>toast('تعذر حفظ الشعار'))};img.src=fr.result};fr.readAsDataURL(f);return}
 if(el.id==='imp'){const f=el.files[0];if(!f)return;try{const d=JSON.parse(await f.text());if(d.app!=='innvii-settlements'||!Array.isArray(d.settlements))throw 0;
  if(!await confirmDlg(`استيراد ${d.settlements.length} تسوية؟ التسويات التي تحمل نفس الرقم ستُستبدل.`,'استيراد'))return;
  for(const [id,a] of Object.entries(d.attachments||{})){ATT[id]=a;await Store.putAtt(id,a)}for(const s of d.settlements)if(s&&s.id)await Store.put(merge(blank(),s));for(const o of d.ops||[])if(o&&o.id)await Store.putOps(o);for(const o of d.cexp||[])if(o&&o.id)await Store.putCx(o);for(const o of d.custody||[])if(o&&o.id)await Store.putCust(o);for(const [id,dat] of Object.entries(d.cimg||{})){CIMG[id]=dat;await Store.putCimg(id,{by:'',order:'',data:dat,at:Date.now()})}
  if(d.settings&&d.settings.logo&&!SET.logo){SET=Object.assign(SET,d.settings);await Store.putSet()}toast('تم الاستيراد');render()}catch(x){toast('ملف النسخة الاحتياطية غير صالح')}}
});
document.getElementById('modal').addEventListener('click',e=>{if(e.target.id==='modal')closeModal()});

/* ---------- boot ---------- */
// Show a neutral splash until the signed-in user's role is known, so a courier never sees the staff screens flash.
{const n=document.querySelector('.nav');if(n)n.style.visibility='hidden';$('#view').innerHTML='<div class="boot"><img src="assets/v-load.gif" alt=""></div>'}
function stackLabels(){document.querySelectorAll('table.stack').forEach(t=>{const hs=[...t.querySelectorAll('thead th')].map(h=>h.textContent.trim());t.querySelectorAll('tbody tr').forEach(tr=>[...tr.children].forEach((td,i)=>{if(!td.hasAttribute('data-l')&&hs[i])td.setAttribute('data-l',hs[i])}))})}
new MutationObserver(stackLabels).observe($('#view'),{childList:true,subtree:true});
function navFocus(){const on=document.querySelector('.nav button.on'),n=document.querySelector('.nav');if(on&&n&&n.scrollWidth>n.clientWidth){n.scrollLeft+=on.getBoundingClientRect().left-n.getBoundingClientRect().left-(n.clientWidth-on.offsetWidth)/2}}
if(!window.claude&&'serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
Store.init().then(()=>{setTimeout(notifAuto,800);setTimeout(trBackfill,2500);{let n=0;const iv=setInterval(()=>{if(++n>30||dirFilled){clearInterval(iv);return}dirBackfill()},2000)}{const n=document.querySelector('.nav');if(n)n.style.visibility=''}if(Store.role==='courier'){view='courier';lsDel('innvii_draft');render();return}const d=lsGet('innvii_draft');if(d&&d.id){lsDel('innvii_draft')}else if(d&&d.info&&(d.info.renter||d.info.order)){S=merge(blank(),d);dirty=true;toast('تم استرجاع آخر تعديلات غير محفوظة')}render()});
}
