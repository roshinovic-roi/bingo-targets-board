import{useState,useEffect,useRef,useCallback}from'react'
import{createClient}from'@supabase/supabase-js'
import html2canvas from'html2canvas'
const sb=createClient('https://ftfaporbookulrspamjn.supabase.co','eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ0ZmFwb3Jib29rdWxyc3BhbWpuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI5MjY0MTQsImV4cCI6MjA5ODUwMjQxNH0.g8Vso3wfdYGwALUB9hFkzqX1gXMcLrz8yPGBGWOhXEw')
async function sget(k){const{data}=await sb.from('bingo_kv').select('value').eq('key',k).maybeSingle();return data?.value??null}
async function sset(k,v){const{error}=await sb.from('bingo_kv').upsert({key:k,value:v,updated_at:new Date().toISOString()});return!error}
async function slist(p){const{data}=await sb.from('bingo_kv').select('key').like('key',`${p}%`);return(data||[]).map(d=>d.key)}
async function sdel(pref){const{error}=await sb.from('bingo_kv').delete().like('key',`${pref}%`);return!error}
const DP=['\u05d1\u05e0\u05e7\u05d0\u05d9 1','\u05d1\u05e0\u05e7\u05d0\u05d9 2','\u05d1\u05e0\u05e7\u05d0\u05d9 3']
const MASTER='ROI-2103'
const C={bg:'#0E1B2E',panel:'#13253C',panel2:'#0B1626',board:'#F6F2E7',ink:'#16283C',sub:'#66788A',gold:'#C7A24A',goldSoft:'#E7D7A6',line:'#263B54',boardLine:'#E0D8C4',pendBg:'#F4E0DC',pendBd:'#E3B6AE',pend:'#B8433A',doneBg:'#DCEEDF',doneBd:'#A4D2AF',done:'#2E9E5B',white:'#FBF9F3'}
const uid=()=>Math.random().toString(36).slice(2,9)
const ts=()=>{const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jerusalem',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());const g=t=>p.find(x=>x.type===t).value;return`${g('year')}-${g('month')}-${g('day')}`}
const kf=(b,d)=>`b:${b}:board:${d}`
const kq=(b,y,q)=>`b:${b}:q:${y}-Q${q}`
const qOf=d=>{const[y,m]=d.split('-').map(Number);const q=Math.floor((m-1)/3)+1;return{y,q}}
const qLabel=(y,q)=>{const names={1:'ינואר–מרץ',2:'אפריל–יוני',3:'יולי–ספטמבר',4:'אוקטובר–דצמבר'};return`רבעון ${q} ${y} · ${names[q]}`}
const qShift=(y,q,d)=>{let nq=q+d,ny=y;if(nq>4){nq=1;ny++}if(nq<1){nq=4;ny--}return{y:ny,q:nq}}
const pctOf=(a,t)=>{const A=parseInt(a,10)||0,T=parseInt(t,10)||0;return T>0?Math.round(A/T*100):0}
const qNames=(board,data)=>{const fromBoard=(board?.rows||[]).map(r=>(r.name||'').trim()).filter(Boolean);const extra=(data?.names||[]).filter(Boolean);return[...new Set([...fromBoard,...extra])]}
const qSorted=(names,data)=>{const T=data?.targets||{},A=data?.actuals||{};return[...names].sort((a,b)=>{const pa=pctOf(A[a],T[a]),pb=pctOf(A[b],T[b]);if(pb!==pa)return pb-pa;const va=parseInt(A[a],10)||0,vb=parseInt(A[b],10)||0;if(vb!==va)return vb-va;return a.localeCompare(b,'he')})}
const pk=b=>`b:${b}:pool`
const mk=b=>`b:${b}:meta`
const bp=b=>`b:${b}:board:`
const BASECOLS=[['credit','אשראי'],['recruit','גיוס'],['biz','יוזמות'],['mng','ניהול קשר']]
const ri=(C,ff)=>({width:'100%',boxSizing:'border-box',background:C.panel2,color:C.white,border:`1px solid ${C.line}`,borderRadius:12,padding:'12px 14px',fontFamily:ff,fontSize:15,outline:'none',marginTop:10,direction:'rtl'})
const getBranch=()=>{const m=(typeof location!=='undefined'?location.pathname:'').match(/\/s\/([^/?#]+)/);return m?decodeURIComponent(m[1]):null}
const hd=s=>{try{const[y,m,d]=s.split('-');const dt=new Date(+y,+m-1,+d);const dn=['\u05e8\u05d0\u05e9\u05d5\u05df','\u05e9\u05e0\u05d9','\u05e9\u05dc\u05d9\u05e9\u05d9','\u05e8\u05d1\u05d9\u05e2\u05d9','\u05d7\u05de\u05d9\u05e9\u05d9','\u05e9\u05d9\u05e9\u05d9','\u05e9\u05d1\u05ea'];return`\u05d9\u05d5\u05dd ${dn[dt.getDay()]}, ${+d}.${+m}.${y}`}catch{return s}}
const wd=s=>{try{return hd(s).split(',')[0]}catch{return s}}
const SCHED_START=9*60
const schedStart=m=>m==='half'?9*60+30:9*60
const schedDur=m=>m==='90'?75:m==='half'?90:60
const schedBase=m=>m==='90'?5:m==='half'?4:6
const fmtMin=m=>`${Math.floor(m/60)}:${String(m%60).padStart(2,'0')}`
const schedSlots=(mode,extra)=>{const d=schedDur(mode);const st=schedStart(mode);const n=schedBase(mode)+(extra||0);return Array.from({length:n},(_,i)=>{const s=st+i*d;return{i,label:`${fmtMin(s)}-${fmtMin(s+d)}`}})}
const schBucket=(sc,mode)=>({assign:(sc&&sc.assign&&sc.assign[mode])||{},times:(sc&&sc.times&&sc.times[mode])||{},extra:(sc&&sc.extra&&sc.extra[mode])||0})
const _pad2=n=>String(n).padStart(2,'0')
const weekDates=d=>{const[y,m,dd]=d.split('-').map(Number);const dt=new Date(Date.UTC(y,m-1,dd));const dow=dt.getUTCDay();const sun=new Date(dt);sun.setUTCDate(dt.getUTCDate()-dow);const out=[];for(let i=0;i<5;i++){const x=new Date(sun);x.setUTCDate(sun.getUTCDate()+i);out.push(`${x.getUTCFullYear()}-${_pad2(x.getUTCMonth()+1)}-${_pad2(x.getUTCDate())}`)}return out}
const dshort=s=>{const[,m,dd]=s.split('-');return`${+dd}.${+m}`}
const datesBetween=(a,b)=>{let f=a,t=b;if(f>t){f=b;t=a}const[y,m,d]=f.split('-').map(Number);const[Y,M,D]=t.split('-').map(Number);const end=Date.UTC(Y,M-1,D);let cur=new Date(Date.UTC(y,m-1,d));const out=[];let guard=0;while(cur.getTime()<=end&&guard<400){out.push(`${cur.getUTCFullYear()}-${_pad2(cur.getUTCMonth()+1)}-${_pad2(cur.getUTCDate())}`);cur.setUTCDate(cur.getUTCDate()+1);guard++}return out}

function EL({value,onSave,disabled,style}){
  const[ed,setEd]=useState(false);const[dr,setDr]=useState(value);const r=useRef()
  useEffect(()=>{setDr(value)},[value]);useEffect(()=>{if(ed)r.current?.select()},[ed])
  const cm=()=>{setEd(false);const v=dr.trim()||value;setDr(v);onSave(v)}
  if(ed)return<input ref={r} value={dr} onChange={e=>setDr(e.target.value)} onBlur={cm} onKeyDown={e=>{if(e.key==='Enter')cm();if(e.key==='Escape'){setDr(value);setEd(false)}}} style={{width:'100%',background:'#fff',color:C.ink,border:'2px solid '+C.gold,borderRadius:7,padding:'4px 6px',fontSize:12,fontWeight:700,textAlign:'center',fontFamily:'inherit',outline:'none'}}/>
  return<div onClick={()=>{if(!disabled){setDr(value);setEd(true)}}} title={disabled?undefined:'\u05dc\u05d7\u05e5 \u05dc\u05e2\u05e8\u05d9\u05db\u05d4'} style={{cursor:disabled?'default':'text',padding:'4px 3px',borderRadius:7,userSelect:'none',...style}} onMouseEnter={e=>{if(!disabled)e.currentTarget.style.background='rgba(199,162,74,.12)'}} onMouseLeave={e=>{e.currentTarget.style.background='transparent'}}>{value}</div>
}

function Landing({C,df,ff}){
  const[mode,setMode]=useState('home')
  const[num,setNum]=useState('');const[name,setName]=useState('');const[code,setCode]=useState('')
  const[q,setQ]=useState('');const[a,setA]=useState('')
  const[err,setErr]=useState('');const[busy,setBusy]=useState(false);const[created,setCreated]=useState(null);const[help,setHelp]=useState(false);const[vid,setVid]=useState(false)
  const wrap={minHeight:'100vh',background:C.bg,color:C.white,fontFamily:ff,display:'flex',alignItems:'center',justifyContent:'center',padding:20}
  const card={width:'100%',maxWidth:440,background:C.panel,border:`1px solid ${C.line}`,borderRadius:20,padding:24,boxSizing:'border-box'}
  const inp={width:'100%',boxSizing:'border-box',background:C.panel2,color:C.white,border:`1px solid ${C.line}`,borderRadius:12,padding:'13px 14px',fontFamily:ff,fontSize:15,outline:'none',marginTop:10,direction:'rtl'}
  const btn=v=>({width:'100%',background:v?C.gold:'transparent',color:v?C.panel2:C.goldSoft,border:`1.5px solid ${C.gold}`,borderRadius:12,padding:13,fontWeight:800,fontSize:15,cursor:'pointer',fontFamily:ff,marginTop:12})
  const go=n=>{location.href='/s/'+encodeURIComponent(n)}
  async function create(){setErr('');const nn=num.replace(/\D/g,'');if(!nn){setErr('הזן מספר סניף (ספרות)');return}if(!name.trim()){setErr('הזן שם סניף');return}if(code.length<3){setErr('קוד אדמין — לפחות 3 תווים');return}setBusy(true);const ex=await sget(mk(nn));if(ex){setBusy(false);setErr('סניף '+nn+' כבר תפוס — בחר מספר אחר');return}const rec=String(Math.floor(10000000+Math.random()*90000000));const ok=await sset(mk(nn),{name:name.trim(),code,createdAt:new Date().toISOString(),setup:true,q:q.trim(),a:a.trim(),rec});setBusy(false);if(!ok){setErr('שגיאת שמירה, נסה שוב');return}setCreated({num:nn,rec})}
  function enter(){const nn=num.replace(/\D/g,'');if(!nn){setErr('הזן מספר סניף');return}go(nn)}
  const title=<><div style={{fontFamily:df,fontWeight:800,fontSize:26,textAlign:'center'}}>{'🎯 לוח היעדים'}</div><div style={{color:C.sub,fontSize:13,textAlign:'center',marginTop:6,marginBottom:16}}>{'לוח יעדים יומי לסניף · בינגו ביצועים'}</div></>
  if(created)return(<div style={wrap}><div style={card}>{title}
    <div style={{fontSize:40,textAlign:'center'}}>{'✅'}</div>
    <div style={{textAlign:'center',fontWeight:800,fontSize:18,marginTop:6}}>{'סניף '+created.num+' נוצר!'}</div>
    <div style={{background:C.panel2,border:`1px solid ${C.gold}`,borderRadius:12,padding:14,marginTop:14,textAlign:'center'}}>
      <div style={{color:C.sub,fontSize:12}}>{'קוד שחזור (לאיפוס הקוד אם תשכח):'}</div>
      <div style={{fontSize:26,fontWeight:800,letterSpacing:3,color:C.gold,marginTop:6,direction:'ltr'}}>{created.rec}</div>
      <div style={{color:C.sub,fontSize:12,marginTop:6}}>{'שמור אותו במקום בטוח — הוא לא יוצג שוב.'}</div>
    </div>
    <button style={btn(true)} onClick={()=>go(created.num)}>{'המשך להגדרת הבנקאים'}</button>
  </div></div>)
  return(<div style={wrap}><div style={card}>{title}
    {mode==='home'&&<><button style={btn(true)} onClick={()=>{setErr('');setMode('create')}}>{'➕ צור סניף חדש'}</button><button style={btn(false)} onClick={()=>{setErr('');setMode('enter')}}>{'🔑 כניסה לסניף קיים'}</button>
      <button onClick={()=>setVid(true)} style={{width:'100%',boxSizing:'border-box',background:C.panel2,color:C.goldSoft,border:`1px solid ${C.gold}`,borderRadius:12,padding:12,fontWeight:800,fontSize:14,cursor:'pointer',fontFamily:ff,marginTop:12,display:'flex',alignItems:'center',justifyContent:'center',gap:6}}>{'🎬 צפו בסרטון הדרכה'}</button>
      <div onClick={()=>setHelp(true)} style={{color:C.goldSoft,fontSize:13,textAlign:'center',marginTop:16,cursor:'pointer',textDecoration:'underline'}}>{'ℹ️ איך זה עובד?'}</div>
      {help&&<div onClick={()=>setHelp(false)} style={{position:'fixed',inset:0,background:'rgba(0,0,0,.65)',display:'flex',alignItems:'flex-start',justifyContent:'center',padding:20,overflowY:'auto',zIndex:50}}>
        <div onClick={e=>e.stopPropagation()} style={{width:'100%',maxWidth:440,background:C.panel,border:`1px solid ${C.line}`,borderRadius:20,padding:22,margin:'24px 0',boxSizing:'border-box',direction:'rtl',textAlign:'right'}}>
          <div style={{fontFamily:df,fontWeight:800,fontSize:20,marginBottom:2}}>{'ℹ️ איך זה עובד?'}</div>
          <div style={{color:C.gold,fontWeight:800,fontSize:15,marginTop:14}}>{'🆕 כניסה ראשונה — יצירת סניף'}</div>
          <div style={{color:C.white,fontSize:14,lineHeight:1.7,marginTop:6,display:'flex',flexDirection:'column',gap:3}}>
            <div>{'1. לחצו "צור סניף חדש".'}</div>
            <div>{'2. הזינו מספר סניף (יופיע בקישור), שם הסניף, וקוד אדמין אישי.'}</div>
            <div>{'3. אפשר להוסיף שאלת שחזור — לא חובה.'}</div>
            <div>{'4. תקבלו קוד שחזור חד-פעמי — שמרו אותו! (לאיפוס הקוד אם תשכחו).'}</div>
            <div>{'5. הגדירו את שמות הבנקאים בסניף.'}</div>
            <div>{'6. תקבלו קישור ייעודי — הפיצו אותו לצוות.'}</div>
          </div>
          <div style={{color:C.gold,fontWeight:800,fontSize:15,marginTop:16}}>{'🔁 כניסה חוזרת — כבר יש לי סניף'}</div>
          <div style={{color:C.white,fontSize:14,lineHeight:1.7,marginTop:6,display:'flex',flexDirection:'column',gap:3}}>
            <div>{'• הכי פשוט: פִּתחו את הקישור של הסניף שקיבלתם.'}</div>
            <div>{'• אין קישור? "כניסה לסניף קיים" → הזינו את מספר הסניף.'}</div>
            <div>{'• לעריכת יעדים/שמות: כפתור "אדמין" בתוך הלוח + קוד האדמין.'}</div>
            <div>{'• שכחתם קוד? "שכחתי את הקוד" במסך הכניסה — שחזור דרך שאלה או קוד שחזור.'}</div>
          </div>
          <button onClick={()=>setHelp(false)} style={{width:'100%',marginTop:18,background:C.gold,color:C.panel2,border:'none',borderRadius:12,padding:12,fontWeight:800,fontSize:15,cursor:'pointer',fontFamily:ff}}>{'הבנתי'}</button>
        </div>
      </div>}
      {vid&&<div onClick={()=>setVid(false)} style={{position:'fixed',inset:0,background:'rgba(0,0,0,.88)',display:'flex',alignItems:'center',justifyContent:'center',padding:16,zIndex:60}}>
        <div onClick={e=>e.stopPropagation()} style={{width:'100%',maxWidth:440,display:'flex',flexDirection:'column',alignItems:'center'}}>
          <div style={{width:'100%',display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:10}}>
            <div style={{fontFamily:df,fontWeight:800,fontSize:17}}>{'🎬 סרטון הדרכה'}</div>
            <div onClick={()=>setVid(false)} style={{cursor:'pointer',color:C.goldSoft,fontSize:24,lineHeight:1,padding:'0 8px'}}>{'✕'}</div>
          </div>
          <video src="/tutorial.mp4" controls playsInline autoPlay style={{width:'100%',maxHeight:'76vh',borderRadius:14,background:'#000',border:`1px solid ${C.line}`}}/>
          <button onClick={()=>setVid(false)} style={{...btn(false),marginTop:14}}>{'סגור'}</button>
        </div>
      </div>}
    </>}
    {mode==='create'&&<>
      <input style={inp} value={num} onChange={e=>setNum(e.target.value)} inputMode="numeric" placeholder="מספר סניף (למשל 4021)"/>
      <input style={inp} value={name} onChange={e=>setName(e.target.value)} placeholder="שם הסניף (יופיע בכותרת)"/>
      <input style={inp} value={code} onChange={e=>setCode(e.target.value)} placeholder="קוד אדמין (לעריכה)"/>
      <div style={{color:C.sub,fontSize:12,marginTop:16,marginBottom:-2,textAlign:'right'}}>{'שאלת שחזור (לא חובה — לאיפוס הקוד אם תשכח):'}</div>
      <input style={inp} value={q} onChange={e=>setQ(e.target.value)} placeholder="שאלה (למשל: שם החיה הראשונה)"/>
      <input style={inp} value={a} onChange={e=>setA(e.target.value)} placeholder="תשובה"/>
      {err&&<div style={{color:'#F0A9A0',fontSize:13,marginTop:10,textAlign:'center'}}>{err}</div>}
      <button style={btn(true)} disabled={busy} onClick={create}>{busy?'יוצר…':'צור והמשך'}</button>
      <button style={{...btn(false),marginTop:8}} onClick={()=>{setErr('');setMode('home')}}>{'חזרה'}</button>
    </>}
    {mode==='enter'&&<>
      <input style={inp} value={num} onChange={e=>setNum(e.target.value)} inputMode="numeric" placeholder="מספר סניף"/>
      {err&&<div style={{color:'#F0A9A0',fontSize:13,marginTop:10,textAlign:'center'}}>{err}</div>}
      <button style={btn(true)} onClick={enter}>{'כניסה'}</button>
      <button style={{...btn(false),marginTop:8}} onClick={()=>{setErr('');setMode('home')}}>{'חזרה'}</button>
    </>}
  </div></div>)
}

function NotFound({C,df,ff,branch}){
  return(<div style={{minHeight:'100vh',background:C.bg,color:C.white,fontFamily:ff,display:'flex',alignItems:'center',justifyContent:'center',padding:20}}>
    <div style={{maxWidth:420,textAlign:'center'}}>
      <div style={{fontSize:44}}>{'\ud83d\uddfa\ufe0f'}</div>
      <div style={{fontFamily:df,fontWeight:800,fontSize:22,marginTop:8}}>{`\u05e1\u05e0\u05d9\u05e3 ${branch} \u05dc\u05d0 \u05e7\u05d9\u05d9\u05dd`}</div>
      <div style={{color:C.sub,fontSize:14,marginTop:8}}>{'\u05d4\u05e7\u05d9\u05e9\u05d5\u05e8 \u05d0\u05d9\u05e0\u05d5 \u05de\u05d7\u05d5\u05d1\u05e8 \u05dc\u05e1\u05e0\u05d9\u05e3 \u05e4\u05e2\u05d9\u05dc.'}</div>
      <button onClick={()=>location.href='/'} style={{marginTop:18,background:C.gold,color:C.panel2,border:'none',borderRadius:12,padding:'12px 20px',fontWeight:800,fontSize:15,cursor:'pointer',fontFamily:ff}}>{'\u05dc\u05d3\u05e3 \u05d4\u05e8\u05d0\u05e9\u05d9'}</button>
    </div>
  </div>)
}

function Setup({C,df,ff,branch,meta,onDone}){
  const[names,setNames]=useState(['','','',''])
  const[busy,setBusy]=useState(false);const[err,setErr]=useState('')
  const inp={flex:1,boxSizing:'border-box',background:C.panel2,color:C.white,border:`1px solid ${C.line}`,borderRadius:12,padding:'12px 14px',fontFamily:ff,fontSize:15,outline:'none',direction:'rtl'}
  async function finish(){
    const clean=names.map(n=>n.trim()).filter(Boolean)
    if(clean.length<1){setErr('הזן לפחות שם בנקאי אחד');return}
    setBusy(true)
    const okP=await sset(pk(branch),clean)
    const board={targets:[{id:uid(),label:'יעד 1'},{id:uid(),label:'יעד 2'},{id:uid(),label:'יעד 3'}],rows:clean.map(n=>({id:uid(),name:n})),cells:{}}
    const okB=await sset(kf(branch,ts()),board)
    const okM=await sset(mk(branch),{...meta,setup:false})
    setBusy(false)
    if(!(okP&&okB&&okM)){setErr('שגיאת שמירה, נסה שוב');return}
    onDone()
  }
  return(<div style={{minHeight:'100vh',background:C.bg,color:C.white,fontFamily:ff,display:'flex',alignItems:'flex-start',justifyContent:'center',padding:'40px 20px'}}>
    <div style={{width:'100%',maxWidth:460,background:C.panel,border:`1px solid ${C.line}`,borderRadius:20,padding:24,boxSizing:'border-box'}}>
      <div style={{fontFamily:df,fontWeight:800,fontSize:24,textAlign:'center'}}>{`👥 בנקאי ${meta.name}`}</div>
      <div style={{color:C.sub,fontSize:13,textAlign:'center',marginTop:6,marginBottom:18}}>{'הגדירו את שמות הבנקאים בסניף. תמיד אפשר לשנות בהמשך במצב אדמין.'}</div>
      <div style={{display:'flex',flexDirection:'column',gap:9}}>
        {names.map((n,i)=>(<div key={i} style={{display:'flex',gap:8,alignItems:'center'}}>
          <input style={inp} value={n} autoFocus={i===0} placeholder={'בנקאי '+(i+1)} onChange={e=>setNames(a=>a.map((x,j)=>j===i?e.target.value:x))}/>
          {names.length>1&&<button onClick={()=>setNames(a=>a.filter((_,j)=>j!==i))} style={{flexShrink:0,width:42,height:42,background:'transparent',color:'#F0C4BE',border:`1px solid ${C.line}`,borderRadius:10,fontSize:22,fontWeight:800,cursor:'pointer',lineHeight:1}}>{'−'}</button>}
        </div>))}
        <button onClick={()=>setNames(a=>[...a,''])} style={{background:'transparent',color:C.gold,border:`1.5px dashed ${C.gold}`,borderRadius:10,padding:11,fontWeight:700,fontSize:14,cursor:'pointer',fontFamily:ff}}>{'＋ הוסף בנקאי'}</button>
      </div>
      {err&&<div style={{color:'#F0A9A0',fontSize:13,marginTop:12,textAlign:'center'}}>{err}</div>}
      <button onClick={finish} disabled={busy} style={{width:'100%',marginTop:16,background:C.gold,color:C.panel2,border:'none',borderRadius:12,padding:14,fontWeight:800,fontSize:15,cursor:'pointer',fontFamily:ff}}>{busy?'שומר…':'שמור והתחל'}</button>
    </div>
  </div>)
}

function SuperAdmin({C,df,ff}){
  const[ok,setOk]=useState(false);const[code,setCode]=useState('');const[err,setErr]=useState('');const[list,setList]=useState(null)
  async function load(){setList(null);const keys=await slist('b:');const mkeys=keys.filter(k=>k.endsWith(':meta'));const items=[];for(const k of mkeys){const num=k.replace('b:','').replace(':meta','');const m=await sget(k);if(!m)continue;const days=(await slist(`b:${num}:board:`)).length;items.push({num,meta:m,days})}items.sort((a,b)=>String(a.meta.createdAt||'').localeCompare(String(b.meta.createdAt||'')));setList(items)}
  function enter(){if(code===MASTER){setOk(true);load()}else setErr('קוד שגוי')}
  async function del(num,name){if(!confirm(`למחוק לצמיתות את "${name}" (סניף ${num}) וכל הנתונים שלו? פעולה זו בלתי הפיכה.`))return;const okd=await sdel(`b:${num}:`);if(!okd){await sset(mk(num),null)}load()}
  const wrap={minHeight:'100vh',background:C.bg,color:C.white,fontFamily:ff,padding:'30px 16px'}
  if(!ok)return(<div style={{...wrap,display:'flex',alignItems:'center',justifyContent:'center'}}>
    <div style={{width:'100%',maxWidth:380,background:C.panel,border:`1px solid ${C.line}`,borderRadius:20,padding:24,boxSizing:'border-box'}}>
      <div style={{fontFamily:df,fontWeight:800,fontSize:22,textAlign:'center'}}>{'🛡️ אדמין-על'}</div>
      <input type="password" value={code} onChange={e=>setCode(e.target.value)} onKeyDown={e=>e.key==='Enter'&&enter()} placeholder="קוד אדמין-על" style={{width:'100%',boxSizing:'border-box',marginTop:16,background:C.panel2,color:C.white,border:`1px solid ${C.line}`,borderRadius:12,padding:'13px',fontFamily:ff,fontSize:15,outline:'none',textAlign:'center',direction:'rtl'}}/>
      {err&&<div style={{color:'#F0A9A0',fontSize:13,marginTop:10,textAlign:'center'}}>{err}</div>}
      <button onClick={enter} style={{width:'100%',marginTop:12,background:C.gold,color:C.panel2,border:'none',borderRadius:12,padding:13,fontWeight:800,cursor:'pointer',fontFamily:ff}}>{'כניסה'}</button>
    </div>
  </div>)
  return(<div style={{...wrap}}><div style={{maxWidth:760,margin:'0 auto'}}>
    <div style={{fontFamily:df,fontWeight:800,fontSize:24,marginBottom:4}}>{'🛡️ ניהול סניפים'}</div>
    <div style={{color:C.sub,fontSize:13,marginBottom:16}}>{list?`${list.length} סניפים במערכת`:'טוען…'}</div>
    {list&&list.map(it=>(<div key={it.num} style={{background:C.panel,border:`1px solid ${C.line}`,borderRadius:14,padding:14,marginBottom:10,display:'flex',alignItems:'center',gap:10,flexWrap:'wrap'}}>
      <div style={{flex:1,minWidth:150}}>
        <div style={{fontWeight:800,fontSize:16}}>{`${it.meta.name||'—'} · #${it.num}`}</div>
        <div style={{color:C.sub,fontSize:12,marginTop:3}}>{`קוד: ${it.meta.code||'—'} · ${it.days} ימים · ${String(it.meta.createdAt||'').slice(0,10)}`}</div>
      </div>
      <a href={`/s/${it.num}`} style={{background:C.panel2,color:C.goldSoft,border:`1px solid ${C.line}`,borderRadius:10,padding:'8px 12px',fontSize:13,fontWeight:700,textDecoration:'none'}}>{'פתח'}</a>
      <button onClick={()=>del(it.num,it.meta.name)} style={{background:'transparent',color:'#F0A9A0',border:'1px solid #7A3A34',borderRadius:10,padding:'8px 12px',fontSize:13,fontWeight:700,cursor:'pointer',fontFamily:ff}}>{'מחק'}</button>
    </div>))}
  </div></div>)
}

export default function App(){
  const[date,setDate]=useState(ts());const[pool,setPool]=useState(DP);const[board,setBoard]=useState(null)
  const[loading,setLoading]=useState(true);const[saveErr,setSaveErr]=useState(false)
  const[admin,setAdmin]=useState(false);const[codeOpen,setCodeOpen]=useState(false)
  const[code,setCode]=useState('');const[codeErr,setCodeErr]=useState(false)
  const[recMode,setRecMode]=useState(false);const[recAns,setRecAns]=useState('');const[recCode,setRecCode]=useState('');const[recNew,setRecNew]=useState('');const[recErr,setRecErr]=useState('')
  const[showPanel,setShowPanel]=useState(false);const[copyFrom,setCopyFrom]=useState('');const[helpOpen,setHelpOpen]=useState(false)
  const[celebrate,setCelebrate]=useState(null);const pbr=useRef(new Set());const skr=useRef(false)
  const branch=getBranch()
  const[meta,setMeta]=useState(undefined)
  const[needsSetup,setNeedsSetup]=useState(false)

  const lp=useCallback(async()=>{const p=await sget(pk(branch));if(p&&Array.isArray(p)&&p.length)setPool(p)},[branch])
  const lb=useCallback(async(d,s)=>{
    if(!s)setLoading(true)
    let b=await sget(kf(branch,d))
    if(!b&&d>=ts()){const ks=await slist(bp(branch));const ds=ks.map(k=>k.replace(bp(branch),'')).filter(x=>x<d).sort();const pv=ds.length?await sget(kf(branch,ds[ds.length-1])):null;if(pv){b={targets:pv.targets.map(t=>({...t})),rows:pv.rows.map(r=>({...r})),cells:{}}}else{const pn=(await sget(pk(branch)))||DP;b={targets:[{id:uid(),label:'\u05d9\u05e2\u05d3 1'},{id:uid(),label:'\u05d9\u05e2\u05d3 2'},{id:uid(),label:'\u05d9\u05e2\u05d3 3'}],rows:pn.map(n=>({id:uid(),name:n})),cells:{}}}}
    setBoard(b);if(!s)setLoading(false)
  },[branch])

  useEffect(()=>{if(!branch)return;const ch=sb.channel('bg-'+branch).on('postgres_changes',{event:'*',schema:'public',table:'bingo_kv'},pl=>{if(skr.current)return;const k=pl.new?.key||pl.old?.key;if(k===pk(branch))lp();if(k===kf(branch,date))lb(date,true)}).subscribe();return()=>sb.removeChannel(ch)},[date,lp,lb,branch])
  useEffect(()=>{if(!branch||branch==='admin'){setMeta(null);return}sget(mk(branch)).then(m=>{setMeta(m||null);setNeedsSetup(!!(m&&m.setup))})},[branch]);useEffect(()=>{if(branch&&meta&&!needsSetup)lp()},[lp,branch,meta,needsSetup]);useEffect(()=>{if(branch&&meta&&!needsSetup)lb(date,false)},[date,lb,branch,meta,needsSetup])
  useEffect(()=>{if(!board)return;const nb=new Set();board.rows.forEach(r=>{if(board.targets.length>0&&board.targets.every(t=>board.cells[`${r.id}::${t.id}`]))nb.add(r.id)});for(const rid of nb){if(!pbr.current.has(rid)){setCelebrate(rid);setTimeout(()=>setCelebrate(null),2500);break}};pbr.current=nb},[board])

  async function tc(ri,ti){if(date<ts()&&!admin)return;skr.current=true;const lt=(await sget(kf(branch,date)))||board;const ck=`${ri}::${ti}`;const cells={...(lt.cells||{})};if(cells[ck])delete cells[ck];else cells[ck]=true;const nx={...lt,cells};setBoard(nx);const ok=await sset(kf(branch,date),nx);setSaveErr(!ok);setTimeout(()=>{skr.current=false},1000)}
  async function cm(fn){skr.current=true;const lt=(await sget(kf(branch,date)))||board;const nx=fn(JSON.parse(JSON.stringify(lt)));setBoard(nx);const ok=await sset(kf(branch,date),nx);setSaveErr(!ok);setTimeout(()=>{skr.current=false},1000)}
  function repChange(rid,field,val){if(!admin&&((date<ts())||(meta&&meta.repLock)))return;const v=(val||'').replace(/[^0-9]/g,'').slice(0,9);setBoard(b=>{const reports={...(b.reports||{})};reports[rid]={...(reports[rid]||{}),[field]:v};return {...b,reports}})}
  function repSave(){if(!admin&&((date<ts())||(meta&&meta.repLock)))return;setBoard(b=>{if(b){skr.current=true;sset(kf(branch,date),b).then(ok=>{setSaveErr(!ok);setTimeout(()=>{skr.current=false},800)})}return b})}
  function patchMeta(p){setMeta(m=>{const nm={...m,...p};skr.current=true;sset(mk(branch),nm).then(ok=>{setSaveErr(!ok);setTimeout(()=>{skr.current=false},600)});return nm})}
  function repAddCol(){if(!admin)return;const cols=[...(meta.repCols||[])];if(cols.length>=6)return;cols.push({id:'c'+uid(),label:'עמודה חדשה'});patchMeta({repCols:cols})}
  function repRenameCol(id,label){if(!admin)return;patchMeta({repCols:(meta.repCols||[]).map(c=>c.id===id?{...c,label:(label||'').trim()||c.label}:c)})}
  function repRemoveCol(id){if(!admin)return;patchMeta({repCols:(meta.repCols||[]).filter(c=>c.id!==id)})}
  function repToggleLock(){if(!admin)return;patchMeta({repLock:!(meta&&meta.repLock)})}
  const[qy,setQy]=useState(()=>qOf(ts()).y);const[qq,setQq]=useState(()=>qOf(ts()).q)
  const[qData,setQData]=useState(null);const[qLoading,setQLoading]=useState(false);const[qTick,setQTick]=useState(0)
  useEffect(()=>{let dead=false;setQLoading(true);sget(kq(branch,qy,qq)).then(v=>{if(dead)return;setQData(v&&typeof v==='object'?{targets:v.targets||{},actuals:v.actuals||{},names:Array.isArray(v.names)?v.names:[]}:{targets:{},actuals:{},names:[]});setQLoading(false);setQTick(t=>t+1)}).catch(()=>{if(!dead){setQData({targets:{},actuals:{},names:[]});setQLoading(false)}})
    return()=>{dead=true}},[branch,qy,qq])
  function qChange(name,field,val){if(!admin)return;const v=(val||'').replace(/[^0-9]/g,'').slice(0,9);setQData(d=>{const nd={targets:{...(d?.targets||{})},actuals:{...(d?.actuals||{})},names:[...(d?.names||[])]};nd[field==='target'?'targets':'actuals'][name]=v;return nd})}
  function qSave(){if(!admin)return;setQData(d=>{if(d)sset(kq(branch,qy,qq),d).then(ok=>setSaveErr(!ok));return d});setQTick(t=>t+1)}
  function qAddName(name){if(!admin||!name)return;setQData(d=>{const nd={targets:{...(d?.targets||{})},actuals:{...(d?.actuals||{})},names:[...(d?.names||[])]};if(!nd.names.includes(name))nd.names.push(name);sset(kq(branch,qy,qq),nd).then(ok=>setSaveErr(!ok));return nd});setQTick(t=>t+1)}
  function qRemoveName(name){if(!admin)return;setQData(d=>{const nd={targets:{...(d?.targets||{})},actuals:{...(d?.actuals||{})},names:(d?.names||[]).filter(x=>x!==name)};delete nd.targets[name];delete nd.actuals[name];sset(kq(branch,qy,qq),nd).then(ok=>setSaveErr(!ok));return nd});setQTick(t=>t+1)}
  const at=()=>cm(b=>{b.targets.push({id:uid(),label:`\u05d9\u05e2\u05d3 ${b.targets.length+1}`});return b})
  const rt=tid=>cm(b=>{b.targets=b.targets.filter(t=>t.id!==tid);Object.keys(b.cells).forEach(k=>{if(k.endsWith(`::${tid}`))delete b.cells[k]});return b})
  const rnt=(tid,l)=>cm(b=>{const t=b.targets.find(x=>x.id===tid);if(t)t.label=l;return b})
  const ar=()=>cm(b=>{const u=new Set(b.rows.map(r=>r.name));const f=pool.find(n=>!u.has(n))||pool[0]||'\u05d1\u05e0\u05e7\u05d0\u05d9';b.rows.push({id:uid(),name:f});return b})
  const rr=rid=>cm(b=>{b.rows=b.rows.filter(r=>r.id!==rid);Object.keys(b.cells).forEach(k=>{if(k.startsWith(`${rid}::`))delete b.cells[k]});return b})
  const srn=(rid,n)=>cm(b=>{const r=b.rows.find(x=>x.id===rid);if(r)r.name=n;return b})
  const cd=()=>cm(b=>{b.cells={};return b})
  const ep=(i,v)=>{const n=[...pool];n[i]=v;setPool(n)}
  const cp=()=>{const nx=pool.filter(x=>x.trim()!=='');setPool(nx);sset(pk(branch),nx)}
  const pAdd=()=>setPool(p=>[...p,''])
  const pDel=i=>{const n=pool.filter((_,x)=>x!==i);setPool(n);sset(pk(branch),n)}
  async function csf(sd){if(!sd)return;const src=await sget(kf(branch,sd));if(!src)return;await cm(b=>{b.targets=src.targets.map(t=>({...t}));b.rows=src.rows.map(r=>({...r}));b.cells={};return b})}
  const schMode=m=>{if(date<ts()&&!admin)return;cm(b=>{const sc=b.schedule||{};b.schedule={...sc,mode:m};return b})}
  const schAssign=(i,rid)=>{if(date<ts()&&!admin)return;cm(b=>{const sc=b.schedule||{};const mode=sc.mode||'60';const assign={...(sc.assign||{})};const m={...(assign[mode]||{})};m[i]=rid;assign[mode]=m;b.schedule={...sc,mode,assign};return b})}
  const schAdd=()=>{if(date<ts()&&!admin)return;cm(b=>{const sc=b.schedule||{};const mode=sc.mode||'60';const extra={...(sc.extra||{})};extra[mode]=(extra[mode]||0)+1;b.schedule={...sc,mode,extra};return b})}
  const schRemove=i=>{if(date<ts()&&!admin)return;cm(b=>{const sc=b.schedule||{};const mode=sc.mode||'60';const extra={...(sc.extra||{})};extra[mode]=Math.max(0,(extra[mode]||0)-1);const assign={...(sc.assign||{})};const am={...(assign[mode]||{})};delete am[i];assign[mode]=am;const times={...(sc.times||{})};const tm={...(times[mode]||{})};delete tm[i];times[mode]=tm;b.schedule={...sc,mode,extra,assign,times};return b})}
  function schTimeChange(i,val){if(date<ts()&&!admin)return;setBoard(b=>{const sc=b.schedule||{};const mode=sc.mode||'60';const times={...(sc.times||{})};const tm={...(times[mode]||{})};tm[i]=val;times[mode]=tm;return{...b,schedule:{...sc,mode,times}}})}
  function schTimeSave(i){if(date<ts()&&!admin)return;setBoard(b=>{if(!b)return b;let nb=b;const sc=b.schedule||{};const mode=sc.mode||'60';if(i!=null){const times={...(sc.times||{})};const tm={...(times[mode]||{})};if(!String(tm[i]??'').trim()){delete tm[i];times[mode]=tm;nb={...b,schedule:{...sc,mode,times}}}}skr.current=true;sset(kf(branch,date),nb).then(ok=>{setSaveErr(!ok);setTimeout(()=>{skr.current=false},800)});return nb})}
  const schReset=()=>{if(date<ts()&&!admin)return;cm(b=>{const sc=b.schedule||{};const mode=sc.mode||'60';const assign={...(sc.assign||{})};assign[mode]={};const times={...(sc.times||{})};times[mode]={};const extra={...(sc.extra||{})};extra[mode]=0;b.schedule={...sc,mode,assign,times,extra};return b})}
  function tu(){if(meta&&code===meta.code){setAdmin(true);setCodeOpen(false);setCode('');setCodeErr(false)}else setCodeErr(true)}
  function doReset(){const ansOk=meta.a&&recAns.trim()&&recAns.trim().toLowerCase()===String(meta.a).trim().toLowerCase();const codeOk=recCode&&(recCode===meta.rec||recCode===MASTER);if(!(ansOk||codeOk)){setRecErr('תשובה או קוד שחזור שגויים');return}if(recNew.length<3){setRecErr('קוד חדש — לפחות 3 תווים');return}sset(mk(branch),{...meta,code:recNew}).then(ok=>{if(!ok){setRecErr('שגיאת שמירה');return}setMeta(m=>({...m,code:recNew}));setAdmin(true);setCodeOpen(false);setRecMode(false);setCode('');setRecAns('');setRecCode('');setRecNew('');setRecErr('')})}

  const st=board?(()=>{const tot=board.rows.length*board.targets.length;const dn=Object.keys(board.cells).length;const fl=board.rows.filter(r=>board.targets.length>0&&board.targets.every(t=>board.cells[`${r.id}::${t.id}`])).length;return{tot,dn,fl,pct:tot?Math.round((dn/tot)*100):0}})():null
  const df=`'Frank Ruhl Libre','Heebo',Georgia,serif`;const ff=`'Heebo','Segoe UI',system-ui,Arial,sans-serif`
  const past=date<ts();const locked=past&&!admin

  const boardRef=useRef(null)
  const capRef=useRef(null)
  const capSRef=useRef(null)
  const[capturing,setCapturing]=useState(false)
  const[capS,setCapS]=useState(false)
  const NOOP=()=>{}
  const[sumOpen,setSumOpen]=useState(false);const[sumText,setSumText]=useState('');const[copied,setCopied]=useState(false);const[tab,setTab]=useState('board')
  const[weekOpen,setWeekOpen]=useState(false);const[weekLoading,setWeekLoading]=useState(false);const[weekData,setWeekData]=useState(null)
  const[shotMenu,setShotMenu]=useState(false)
  const[rangeOpen,setRangeOpen]=useState(false);const[rangeFrom,setRangeFrom]=useState('');const[rangeTo,setRangeTo]=useState('')
  const[capW,setCapW]=useState(false);const capWRef=useRef(null);const[capWeekData,setCapWeekData]=useState(null)
  const[capQ,setCapQ]=useState(false);const capQRef=useRef(null);const[capQData,setCapQData]=useState(null)
  async function quotaShot(){
    const uniq=qSorted(qNames(board,qData),qData)
    const T=qData?.targets||{},A=qData?.actuals||{}
    const list=uniq.map(n=>({name:n,target:parseInt(T[n],10)||0,actual:parseInt(A[n],10)||0,pct:pctOf(A[n],T[n])}))
    const tt=list.reduce((a,x)=>a+x.target,0),ta=list.reduce((a,x)=>a+x.actual,0)
    setCapQData({list,totals:{target:tt,actual:ta,pct:pctOf(ta,tt)},label:qLabel(qy,qq)})
    setCapQ(true);await new Promise(r=>setTimeout(r,200))
    try{const el=capQRef.current;if(!el)throw new Error('render');const canvas=await html2canvas(el,{backgroundColor:'#0E1B2E',scale:2,useCORS:true});canvas.toBlob(async blob=>{if(!blob)return;const fn=`quota-${qy}Q${qq}.png`;const file=new File([blob],fn,{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:`יעדי גיוס ${qy} Q${qq}`});return}catch(e){if(e.name==='AbortError')return}}const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=fn;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)},'image/png')}catch(e){alert('שגיאה בצילום המסך: '+e.message)}finally{setCapQ(false)}
  }
  async function aggregateDays(days){
    const boards=await Promise.all(days.map(d=>sget(kf(branch,d)).catch(()=>null)))
    const order=[];const map={}
    ;(board?.rows||[]).forEach(r=>{const nm=(r.name||'').trim();if(nm&&!(nm in map)){map[nm]={credit:0,recruit:0,days:0};order.push(nm)}})
    boards.forEach(b=>{if(!b||!Array.isArray(b.rows))return;const rep=b.reports||{};b.rows.forEach(r=>{const nm=(r.name||'').trim();if(!nm)return;const rr=rep[r.id]||{};const c=parseInt(rr.credit,10)||0;const g=parseInt(rr.recruit,10)||0;if(!(nm in map)){map[nm]={credit:0,recruit:0,days:0};order.push(nm)}map[nm].credit+=c;map[nm].recruit+=g;if(c>0||g>0)map[nm].days+=1})})
    const list=order.map(nm=>({name:nm,...map[nm]}))
    const totals={credit:list.reduce((a,x)=>a+x.credit,0),recruit:list.reduce((a,x)=>a+x.recruit,0)}
    return {list,totals}
  }
  async function computeWeekly(){const days=weekDates(date);const{list,totals}=await aggregateDays(days);return {range:`${dshort(days[0])}\u2013${dshort(days[days.length-1])}`,list,totals}}
  async function openWeekly(){setWeekOpen(true);setWeekLoading(true);setWeekData(null);const d=await computeWeekly();setWeekData(d);setWeekLoading(false)}
  async function captureWeek(data,fname,shareTitle){setCapWeekData(data);setCapW(true);await new Promise(r=>setTimeout(r,200));try{const el=capWRef.current;if(!el)throw new Error('render');const canvas=await html2canvas(el,{backgroundColor:'#0E1B2E',scale:2,useCORS:true});canvas.toBlob(async blob=>{if(!blob)return;const file=new File([blob],fname,{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:shareTitle});return}catch(e){if(e.name==='AbortError')return}}const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=fname;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)},'image/png')}catch(e){alert('שגיאה בצילום המסך: '+e.message)}finally{setCapW(false)}}
  async function weekShot(){const d=await computeWeekly();await captureWeek({...d,headline:'📈 דיווח שבועי מצטבר',subline:`${meta.name} · שבוע ${d.range} · ראשון–חמישי`},`week-${date}.png`,`דיווח שבועי ${d.range}`)}
  function openRange(){const wk=weekDates(date);setRangeFrom(wk[0]);setRangeTo(date);setShotMenu(false);setRangeOpen(true)}
  async function rangeShot(){const f=rangeFrom<=rangeTo?rangeFrom:rangeTo,t=rangeFrom<=rangeTo?rangeTo:rangeFrom;const days=datesBetween(f,t);const{list,totals}=await aggregateDays(days);setRangeOpen(false);await captureWeek({list,totals,headline:'📅 דיווח לפי טווח תאריכים',subline:`${meta.name} · ${dshort(f)}\u2013${dshort(t)} (${days.length} ימים)`},`range-${f}_${t}.png`,`דיווח ${dshort(f)}-${dshort(t)}`)}
  function buildSummary(){if(!board)return'';const rows=board.rows,tg=board.targets;const tot=rows.length*tg.length;const dn=Object.keys(board.cells).filter(k=>board.cells[k]).length;const pct=tot?Math.round(dn/tot*100):0;const bingo=rows.filter(r=>tg.length>0&&tg.every(t=>board.cells[`${r.id}::${t.id}`]));let s=`🎯 סיכום יום · ${hd(date)}\n\n✅ הושלמו: ${dn}/${tot} (${pct}%)\n`;if(bingo.length)s+=`🎉 בינגו מלא: ${bingo.map(r=>r.name).join(', ')}\n`;s+=`\n👤 לפי בנקאי:\n`;rows.forEach(r=>{const c=tg.filter(t=>board.cells[`${r.id}::${t.id}`]).length;s+=`• ${r.name}: ${c}/${tg.length}${tg.length>0&&c===tg.length?' 🏆':''}\n`});s+=`\n🎯 לפי יעד:\n`;tg.forEach(t=>{const c=rows.filter(r=>board.cells[`${r.id}::${t.id}`]).length;s+=`• ${t.label}: ${c}/${rows.length}\n`});const rep=board.reports||{};const xtra=[['biz','יוזמות'],['mng','ניהול קשר'],...(((meta&&meta.repCols)||[]).map(c=>[c.id,c.label]))];const rl=rows.map(r=>{const rr=rep[r.id]||{};const c=parseInt(rr.credit,10)||0;const g=parseInt(rr.recruit,10)||0;const p=[];if(c>0)p.push(`${c} א ₪ אשראי`);if(g>0)p.push(g===1?'גיוס אחד':`${g} גיוסים`);xtra.forEach(([id,label])=>{const n=parseInt(rr[id],10)||0;if(n>0)p.push(`${label}: ${n}`)});return p.length?`• ${r.name}: ${p.join(' · ')}`:null}).filter(Boolean);if(rl.length)s+=`\n📊 דיווח ביצועים:\n`+rl.join('\n')+'\n';return s}
  function openSummary(){setSumText(buildSummary());setCopied(false);setSumOpen(true)}
  function copySummary(){try{navigator.clipboard.writeText(sumText);setCopied(true);setTimeout(()=>setCopied(false),1600)}catch(e){setCopied(false)}}
  async function shareSummary(){const iOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);try{if(navigator.share&&!iOS){await navigator.share({text:sumText});return}}catch(e){if(e.name==='AbortError')return}
    // ב-iOS תפריט השיתוף מצרף את כתובת הדף, ווואטסאפ מציג לינק במקום הטקסט.
    // לכן מעתיקים את הסיכום המדויק ופותחים את וואטסאפ עם הטקסט מוכן מראש.
    copySummary();try{window.open('https://wa.me/?text='+encodeURIComponent(sumText),'_blank')}catch(e){}}
  function shareLink(){const url=location.origin+'/s/'+branch;const msg=['לוח היעדים של '+(meta?meta.name:'')+' 🎯','מסמנים יעדים בזמן אמת ומדווחים ביצועים.','היכנסו כאן:',url].join(String.fromCharCode(10));window.open('https://wa.me/?text='+encodeURIComponent(msg),'_blank')}
  async function shot(){if(!board)return;setCapturing(true);await new Promise(r=>setTimeout(r,180));try{const el=capRef.current;if(!el)throw new Error('render');const canvas=await html2canvas(el,{backgroundColor:'#0E1B2E',scale:2,useCORS:true});canvas.toBlob(async blob=>{if(!blob)return;const file=new File([blob],`bingo-${date}.png`,{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:`לוח יעדים ${date}`});return}catch(e){if(e.name==='AbortError')return}}const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`bingo-${date}.png`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)},'image/png')}catch(e){alert('שגיאה בצילום המסך: '+e.message)}finally{setCapturing(false)}}
  async function schedShot(){if(!board)return;setCapS(true);await new Promise(r=>setTimeout(r,180));try{const el=capSRef.current;if(!el)throw new Error('render');const canvas=await html2canvas(el,{backgroundColor:'#0E1B2E',scale:2,useCORS:true});canvas.toBlob(async blob=>{if(!blob)return;const file=new File([blob],`loz-${date}.png`,{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:`לו״ז עמדה סגורה ${date}`});return}catch(e){if(e.name==='AbortError')return}}const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`loz-${date}.png`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)},'image/png')}catch(e){alert('שגיאה בצילום המסך: '+e.message)}finally{setCapS(false)}}


  /* ── עיצוב חדש (כיוון א׳): מצב מסכים, ניווט בין ימים, מספרי צוות ── */
  const[screen,setScreen]=useState('main') // 'main' | 'settings'
  const[gearOpen,setGearOpen]=useState(false)
  const[vidOpen,setVidOpen]=useState(false)
  const[poolOpen,setPoolOpen]=useState(false)
  const[codeBox,setCodeBox]=useState(false);const[newCode,setNewCode]=useState('');const[codeMsg,setCodeMsg]=useState('')
  const[clearAsk,setClearAsk]=useState(false)
  useEffect(()=>{if(admin)setScreen('settings');else setScreen('main')},[admin])
  const today=ts()
  function shiftDay(n){const[y,m,d]=date.split('-').map(Number);const x=new Date(Date.UTC(y,m-1,d+n));setDate(`${x.getUTCFullYear()}-${_pad2(x.getUTCMonth()+1)}-${_pad2(x.getUTCDate())}`)}
  function changeCode(){if(newCode.length<3){setCodeMsg('קוד חדש: לפחות 3 תווים');return}patchMeta({code:newCode});setNewCode('');setCodeMsg('הקוד הוחלף ✓')}
  function teamLink(){patchMeta({onb:{...((meta&&meta.onb)||{}),link:true}});shareLink()}
  function goTab(t){setScreen('main');setTab(t);window.scrollTo(0,0)}
  if(branch==='admin')return<SuperAdmin C={C} df={df} ff={ff}/>
  if(!branch)return<Landing C={C} df={df} ff={ff}/>
  if(meta===undefined)return<div style={{minHeight:'100vh',background:C.bg,color:C.sub,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:ff,fontSize:15}}>{'\u05d8\u05d5\u05e2\u05df\u2026'}</div>
  if(meta===null)return<NotFound C={C} df={df} ff={ff} branch={branch}/>
  if(needsSetup)return<Setup C={C} df={df} ff={ff} branch={branch} meta={meta} onDone={()=>location.reload()}/>
  const shotMode=new URLSearchParams(location.search).get('shot')==='1'
  if(shotMode)return<div style={{background:'#0E1B2E',minHeight:'100vh',fontFamily:ff}}><div id="shotwrap" style={{background:'#0E1B2E',padding:22,display:'inline-block',direction:'rtl'}}>{board?<><div style={{color:C.gold,fontFamily:df,fontWeight:800,fontSize:23,marginBottom:14,textAlign:'right'}}>{`\ud83c\udfaf \u05dc\u05d5\u05d7 \u05d9\u05e2\u05d3\u05d9\u05dd \u00b7 ${hd(date)}`}</div><Cap C={C} board={board} repCols={(meta&&meta.repCols)||[]}/></>:<div style={{color:C.sub,padding:20}}>{'\u05d8\u05d5\u05e2\u05df\u2026'}</div>}</div></div>
  /* ══ מסך ראשי · עיצוב חדש ══ */
  const isToday=date===today
  const wrap={maxWidth:520,margin:'0 auto',padding:'16px 14px 104px',boxSizing:'border-box'}
  const iconBtn={width:44,height:44,borderRadius:12,background:C.panel,border:`1px solid ${C.line}`,color:C.goldSoft,display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer',flexShrink:0,padding:0}
  const arrowBtn={width:44,height:40,border:'none',background:'transparent',color:C.goldSoft,cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}
  const pill={background:C.gold,color:C.panel2,fontSize:12,fontWeight:800,borderRadius:99,padding:'5px 11px',border:'none',fontFamily:ff,flexShrink:0}
  const kpi=board?(()=>{const rep=board.reports||{};let cr=0,rc=0;board.rows.forEach(r=>{const x=rep[r.id]||{};cr+=parseInt(x.credit,10)||0;rc+=parseInt(x.recruit,10)||0});return{cr,rc}})():{cr:0,rc:0}
  const TABS=[['board','grid','היום'],['report','bars','דיווח'],['sched','clock','עמדה סגורה'],['quota','target','יעדי רבעון']]
  const ringC=213.6
  const teamDone=!(pool.length===DP.length&&pool.every((n,i)=>n===DP[i]))
  const targetsDone=!!(board&&board.targets.some(t=>!/^יעד \d+$/.test(t.label)))
  const linkDone=!!(meta&&meta.onb&&meta.onb.link)
  const onbCount=[teamDone,targetsDone,linkDone].filter(Boolean).length

  const settingsView=(
    <div style={wrap}>
      <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:16}}>
        <button aria-label="חזרה ללוח" onClick={()=>setScreen('main')} style={iconBtn}><Ic n="chevR" s={20}/></button>
        <div>
          <h1 style={{fontFamily:df,fontWeight:900,fontSize:24,lineHeight:1.1,margin:0}}>ניהול הסניף</h1>
          <div style={{color:C.gold,fontSize:13,fontWeight:700,marginTop:2}}>{meta.name} · כל ההגדרות במקום אחד</div>
        </div>
      </div>

      <div style={{background:C.board,color:C.ink,borderRadius:18,padding:16,display:'flex',flexDirection:'column',gap:12,marginBottom:18}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8}}>
          <h2 style={{margin:0,fontSize:17,fontWeight:800}}>{onbCount===3?'הסניף מוכן לעבודה':'מנהל/ת חדש/ה? מתחילים כאן'}</h2>
          <span style={{fontSize:13,fontWeight:800,color:SUB}}>{onbCount} מתוך 3</span>
        </div>
        <Step n={1} done={teamDone} label="עדכנו את רשימת שמות הצוות" action="לעדכון" onAction={()=>setPoolOpen(true)}/>
        <Step n={2} done={targetsDone} label="קבעו את יעדי היום (לחיצה על שם יעד בלוח)" action="ללוח" onAction={()=>goTab('board')}/>
        <Step n={3} done={linkDone} label="שלחו לצוות את הקישור ללוח" action="שליחה" onAction={teamLink}/>
      </div>

      <SGroup title="הלוח היומי">
        <SRow title="בנקאים ויעדים בלוח" sub={`${board?board.rows.length:0} בנקאים · ${board?board.targets.length:0} יעדים · עורכים ישירות בלוח`} onClick={()=>goTab('board')}/>
        <SRow title="רשימת שמות הבנקאים" sub={`${pool.filter(Boolean).length} שמות · מופיעים בתפריט הבחירה בלוח`} onClick={()=>setPoolOpen(o=>!o)} open={poolOpen}/>
        {poolOpen&&<div style={{padding:'4px 14px 14px',display:'flex',flexDirection:'column',gap:8,borderBottom:`1px solid ${C.line}`}}>
          {pool.map((n,i)=>(
            <div key={i} style={{display:'flex',gap:8,alignItems:'center'}}>
              <input value={n} autoFocus={n===''} onChange={e=>ep(i,e.target.value)} onBlur={cp} placeholder="שם בנקאי" aria-label={`שם בנקאי ${i+1}`} style={{flex:1,minWidth:0,background:C.panel2,color:C.white,border:`1px solid ${C.line}`,borderRadius:10,padding:'11px 12px',fontFamily:ff,fontSize:15,outline:'none'}}/>
              {pool.length>1&&<button onClick={()=>pDel(i)} aria-label={`הסרת ${n||'שם'}`} style={{...iconBtn,background:'transparent',color:'#F0C4BE'}}><Ic n="x" s={18}/></button>}
            </div>
          ))}
          <button onClick={pAdd} style={{minHeight:44,background:'transparent',color:C.gold,border:`1.5px dashed ${C.gold}`,borderRadius:10,fontWeight:700,fontSize:14,cursor:'pointer',fontFamily:ff}}>+ הוספת שם</button>
        </div>}
        <SRow title="עמודות בדיווח הביצועים" sub={`${4+((meta.repCols||[]).length)} עמודות · מוסיפים ועורכים בלשונית דיווח`} onClick={()=>goTab('report')}/>
        <SRow title="יעדי גיוס לרבעון" sub="יעד וביצוע לכל בנקאי · עורכים בלשונית יעדי רבעון" onClick={()=>goTab('quota')} last/>
      </SGroup>

      <SGroup title="נעילות">
        <label style={{minHeight:60,display:'flex',alignItems:'center',gap:12,padding:'8px 14px',borderBottom:`1px solid ${C.line}`,cursor:'pointer'}}>
          <span style={{flex:1,display:'flex',flexDirection:'column',gap:2}}><span style={{fontSize:15,fontWeight:700}}>נעילת דיווח הביצועים</span><span style={{fontSize:13,color:MUTED}}>{meta.repLock?'נעול: הצוות רואה ולא יכול לערוך':'פתוח: כל הצוות יכול לעדכן'}</span></span>
          <input type="checkbox" checked={!!meta.repLock} onChange={repToggleLock} style={{width:24,height:24,accentColor:C.gold}}/>
        </label>
        <div style={{minHeight:60,display:'flex',flexDirection:'column',justifyContent:'center',gap:2,padding:'8px 14px'}}>
          <span style={{fontSize:15,fontWeight:700}}>ימים שעברו</span><span style={{fontSize:13,color:MUTED}}>נעולים לצוות · במצב ניהול אפשר לתקן בהם</span>
        </div>
      </SGroup>

      <SGroup title="שיתוף והדרכה">
        <SRow title="שליחת קישור לצוות" sub="הודעה מוכנה לוואטסאפ עם הקישור ללוח" onClick={teamLink}/>
        <SRow title="סרטון הדרכה" sub="דקה אחת שמראה את כל הלוח" onClick={()=>setVidOpen(true)}/>
        <SRow title="החלפת קוד המנהל" sub="הקוד שפותח את מסך הניהול" onClick={()=>{setCodeBox(o=>!o);setCodeMsg('')}} open={codeBox} last={!codeBox}/>
        {codeBox&&<div style={{padding:'4px 14px 14px',display:'flex',gap:8,alignItems:'center',flexWrap:'wrap'}}>
          <input type="password" value={newCode} onChange={e=>{setNewCode(e.target.value);setCodeMsg('')}} placeholder="קוד חדש" aria-label="קוד מנהל חדש" style={{flex:1,minWidth:140,background:C.panel2,color:C.white,border:`1px solid ${C.line}`,borderRadius:10,padding:'11px 12px',fontFamily:ff,fontSize:15,outline:'none'}}/>
          <button onClick={changeCode} style={{minHeight:44,background:C.gold,color:C.panel2,border:'none',borderRadius:10,padding:'0 16px',fontWeight:800,fontSize:14,cursor:'pointer',fontFamily:ff}}>שמירה</button>
          {codeMsg&&<div style={{width:'100%',fontSize:13,color:codeMsg.includes('✓')?'#7FCF9A':'#F0C4BE'}}>{codeMsg}</div>}
        </div>}
      </SGroup>

      <SGroup title="פעולות שדורשות זהירות" danger>
        <div style={{padding:'10px 14px',borderBottom:`1px solid ${C.line}`,display:'flex',flexDirection:'column',gap:8}}>
          <span style={{display:'flex',flexDirection:'column',gap:2}}><span style={{fontSize:15,fontWeight:700}}>העתקת מבנה מיום אחר</span><span style={{fontSize:13,color:MUTED}}>אותם בנקאים ויעדים ללוח של {wd(date)}, בלי סימונים</span></span>
          <div style={{display:'flex',gap:8}}>
            <input type="date" value={copyFrom} onChange={e=>setCopyFrom(e.target.value)} aria-label="תאריך להעתקה" style={{flex:1,minWidth:0,background:C.panel2,color:C.white,border:`1px solid ${C.line}`,borderRadius:10,padding:'10px 12px',fontFamily:ff,fontSize:14,outline:'none'}}/>
            <button onClick={()=>csf(copyFrom)} disabled={!copyFrom} style={{minHeight:44,background:copyFrom?C.gold:C.panel2,color:copyFrom?C.panel2:C.sub,border:'none',borderRadius:10,padding:'0 16px',fontWeight:800,fontSize:14,cursor:copyFrom?'pointer':'default',fontFamily:ff}}>העתקה</button>
          </div>
        </div>
        <SRow title="איפוס כל הסימונים של היום" sub={`כל התאים של ${wd(date)} יחזרו ל"עוד לא" · נבקש אישור`} onClick={()=>setClearAsk(true)} danger last/>
      </SGroup>

      <button onClick={()=>{setAdmin(false);setShowPanel(false)}} style={{width:'100%',minHeight:50,background:'transparent',color:C.gold,border:`1.5px solid ${C.gold}`,borderRadius:14,fontSize:15,fontWeight:800,cursor:'pointer',fontFamily:ff,marginTop:4}}>יציאה ממצב ניהול</button>
    </div>
  )

  return(
    <div dir="rtl" style={{minHeight:'100vh',background:C.bg,fontFamily:ff,color:C.white,overflowX:'hidden'}}>
      {screen==='settings'&&admin?settingsView:<>
      <div style={wrap}>
        <header style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:12,marginBottom:12}}>
          <div style={{minWidth:0}}>
            <h1 style={{fontFamily:df,fontWeight:900,fontSize:26,lineHeight:1.1,color:C.white,margin:0}}>לוח היעדים</h1>
            <div style={{color:C.gold,fontSize:13,fontWeight:700,marginTop:2,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{meta.name}</div>
          </div>
          <div style={{display:'flex',gap:8}}>
            {board&&!loading&&<button aria-label="שיתוף וצילום" onClick={()=>setShotMenu(true)} style={iconBtn}><Ic n="share" s={20}/></button>}
            <button aria-label={admin?'הגדרות':'עוד'} onClick={()=>admin?setScreen('settings'):setGearOpen(true)} style={iconBtn}><Ic n="gear" s={20}/></button>
          </div>
        </header>

        {tab!=='quota'&&<div style={{display:'flex',alignItems:'center',gap:6,background:C.panel,border:`1px solid ${C.line}`,borderRadius:14,padding:4,marginBottom:12}}>
          <button aria-label="יום קודם" onClick={()=>shiftDay(-1)} style={arrowBtn}><Ic n="chevR" s={20} w={2.2}/></button>
          <label style={{flex:1,position:'relative',textAlign:'center',fontWeight:700,fontSize:15,cursor:'pointer',padding:'9px 0',minWidth:0}}>
            {hd(date)}
            <input type="date" value={date} onChange={e=>e.target.value&&setDate(e.target.value)} aria-label="בחירת תאריך" style={{position:'absolute',inset:0,opacity:0,width:'100%',height:'100%',cursor:'pointer',border:'none'}}/>
          </label>
          {isToday?<span style={pill}>היום</span>:<button onClick={()=>setDate(today)} style={{...pill,cursor:'pointer'}}>להיום</button>}
          <button aria-label="יום הבא" onClick={()=>shiftDay(1)} style={arrowBtn}><Ic n="chevL" s={20} w={2.2}/></button>
        </div>}

        {admin&&<div style={{display:'flex',alignItems:'center',gap:8,background:'#2A2113',border:`1px solid ${C.gold}`,borderRadius:12,padding:'6px 8px 6px 12px',marginBottom:12}}>
          <span style={{flex:1,color:C.gold,fontSize:13,fontWeight:700}}>מצב ניהול · אפשר לערוך</span>
          <button onClick={()=>setScreen('settings')} style={{minHeight:36,background:C.gold,color:C.panel2,border:'none',borderRadius:9,padding:'0 12px',fontWeight:800,fontSize:13,cursor:'pointer',fontFamily:ff}}>הגדרות</button>
          <button onClick={()=>{setAdmin(false);setShowPanel(false)}} style={{minHeight:36,background:'transparent',color:C.gold,border:`1px solid ${C.gold}`,borderRadius:9,padding:'0 12px',fontWeight:700,fontSize:13,cursor:'pointer',fontFamily:ff}}>יציאה</button>
        </div>}

        {saveErr&&<div role="alert" style={{background:'#3A1A1A',border:'1px solid #7A3A34',color:'#F0C4BE',borderRadius:10,padding:'9px 12px',fontSize:13,marginBottom:12}}>שגיאת שמירה. בדקו חיבור לאינטרנט ונסו שוב.</div>}

        {tab!=='quota'&&board&&!loading&&past&&<div style={{background:locked?C.panel:'#2A2113',border:`1px solid ${locked?C.line:C.gold}`,color:locked?MUTED:C.gold,borderRadius:12,padding:'9px 12px',marginBottom:12,fontSize:13,fontWeight:600,textAlign:'center'}}>{locked?'יום שעבר · לצפייה בלבד':'יום שעבר · במצב ניהול אפשר לתקן'}</div>}

        {tab==='board'&&board&&!loading&&<div style={{display:'flex',alignItems:'center',gap:16,background:C.panel,border:`1px solid ${C.line}`,borderRadius:18,padding:'14px 16px',marginBottom:12}}>
          <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:4,flexShrink:0}}>
            <div style={{position:'relative',width:84,height:84}}>
              <svg width="84" height="84" viewBox="0 0 84 84" aria-hidden="true" style={{transform:'rotate(-90deg)'}}><circle cx="42" cy="42" r="34" fill="none" stroke={C.line} strokeWidth="9"/><circle cx="42" cy="42" r="34" fill="none" stroke={C.gold} strokeWidth="9" strokeLinecap="round" strokeDasharray={ringC} strokeDashoffset={ringC*(1-(st?st.pct:0)/100)} style={{transition:'stroke-dashoffset .5s'}}/></svg>
              <div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',fontSize:22,fontWeight:800}}>{st?st.pct:0}%</div>
            </div>
            <div style={{fontSize:12,color:C.goldSoft,fontWeight:700}}>{st&&st.fl?`בינגו: ${st.fl}`:'עוד אין בינגו'}</div>
          </div>
          <div style={{flex:1,minWidth:0,display:'flex',flexDirection:'column',gap:6}}>
            <Kpi label="יעדים שבוצעו" value={`${st?st.dn:0} מתוך ${st?st.tot:0}`}/>
            <Kpi label="אשראי היום" value={kpi.cr.toLocaleString('en-US')} unit="א׳"/>
            <Kpi label="גיוסים היום" value={kpi.rc} last/>
          </div>
        </div>}

        {tab==='quota'?<Quota board={board} pool={pool} admin={admin} data={qData} loading={qLoading} y={qy} q={qq} tick={qTick} onShift={dv=>{const n=qShift(qy,qq,dv);setQy(n.y);setQq(n.q)}} onChange={qChange} onSave={qSave} onAddName={qAddName} onRemoveName={qRemoveName}/>
        :loading?<div style={{textAlign:'center',padding:60,color:MUTED}}>טוען…</div>
        :!board?<div style={{background:C.board,borderRadius:18,color:C.ink,padding:40,textAlign:'center'}}><div style={{fontWeight:800,fontSize:17}}>אין לוח לתאריך הזה</div><div style={{color:SUB,fontSize:14,marginTop:6}}>זה יום שעבר ולא נפתח בו לוח.</div><button onClick={()=>setDate(today)} style={{marginTop:14,minHeight:44,background:C.ink,color:C.board,border:'none',borderRadius:10,padding:'0 18px',fontWeight:800,fontSize:14,cursor:'pointer',fontFamily:ff}}>חזרה להיום</button></div>
        :<div ref={boardRef}>{tab==='board'?<Bo board={board} admin={admin} locked={locked} pool={pool} celebrate={celebrate} onToggle={tc} onRenameTarget={rnt} onRemoveTarget={rt} onRemoveRow={rr} onSetRowName={srn} onAddTarget={at} onAddRow={ar}/>
          :tab==='report'?<Rep board={board} locked={locked} admin={admin} meta={meta} onChange={repChange} onSave={repSave} onWeekly={openWeekly} onAddCol={repAddCol} onRenameCol={repRenameCol} onRemoveCol={repRemoveCol}/>
          :<Sched board={board} locked={locked} onMode={schMode} onAssign={schAssign} onAddSlot={schAdd} onRemoveSlot={schRemove} onTimeChange={schTimeChange} onTimeSave={schTimeSave} onReset={schReset}/>}</div>}
      </div>

      <nav aria-label="לשוניות" style={{position:'fixed',left:0,right:0,bottom:0,zIndex:30,background:'#0B1626',borderTop:`1px solid ${C.line}`,paddingBottom:'env(safe-area-inset-bottom)'}}>
        <div style={{maxWidth:520,margin:'0 auto',display:'grid',gridTemplateColumns:'repeat(4,minmax(0,1fr))',height:66}}>
          {TABS.map(([id,ic,l])=><button key={id} onClick={()=>{setTab(id);window.scrollTo(0,0)}} aria-current={tab===id?'page':undefined} style={{background:'transparent',border:'none',color:tab===id?C.gold:MUTED,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:3,fontSize:12,fontWeight:tab===id?800:700,fontFamily:ff,cursor:'pointer'}}><Ic n={ic} s={23}/>{l}</button>)}
        </div>
      </nav>
      </>}

      {gearOpen&&<Ov onClose={()=>setGearOpen(false)}>
        <div style={{fontFamily:df,fontSize:20,fontWeight:800,marginBottom:14}}>עוד</div>
        <div style={{display:'flex',flexDirection:'column',gap:10}}>
          <SheetBtn icon="help" label="הוראות שימוש" onClick={()=>{setGearOpen(false);setHelpOpen(true)}}/>
          <SheetBtn icon="play" label="סרטון הדרכה" onClick={()=>{setGearOpen(false);setVidOpen(true)}}/>
          <SheetBtn icon="lock" label="כניסת מנהל" primary onClick={()=>{setGearOpen(false);setCodeOpen(true)}}/>
        </div>
      </Ov>}

      {shotMenu&&<Ov onClose={()=>setShotMenu(false)}>
        <div style={{fontFamily:df,fontSize:20,fontWeight:800,marginBottom:4}}>שיתוף</div>
        <div style={{color:MUTED,fontSize:13,marginBottom:14}}>תמונה או טקסט, מוכנים לוואטסאפ.</div>
        <div style={{display:'flex',flexDirection:'column',gap:9}}>
          <SheetBtn icon="grid" label="צילום הלוח של היום" primary onClick={()=>{setShotMenu(false);shot()}}/>
          <SheetBtn icon="doc" label="סיכום יום בטקסט" onClick={()=>{setShotMenu(false);openSummary()}}/>
          <SheetBtn icon="trend" label="דיווח שבועי מצטבר" onClick={()=>{setShotMenu(false);weekShot()}}/>
          <SheetBtn icon="cal" label="דיווח מתאריך עד תאריך" onClick={openRange}/>
          <SheetBtn icon="clock" label="לו״ז עמדה סגורה" onClick={()=>{setShotMenu(false);schedShot()}}/>
          <SheetBtn icon="target" label="יעדי גיוס לרבעון" onClick={()=>{setShotMenu(false);quotaShot()}}/>
          <SheetBtn icon="link" label="קישור ללוח לצוות" onClick={()=>{setShotMenu(false);shareLink()}}/>
        </div>
      </Ov>}

      {clearAsk&&<Ov onClose={()=>setClearAsk(false)}>
        <div style={{fontFamily:df,fontSize:20,fontWeight:800,marginBottom:8}}>לאפס את כל הסימונים?</div>
        <div style={{color:MUTED,fontSize:14,lineHeight:1.6,marginBottom:16}}>כל התאים של {hd(date)} יחזרו ל"עוד לא". הבנקאים והיעדים נשארים. אי אפשר לבטל את זה.</div>
        <div style={{display:'flex',gap:8}}>
          <button onClick={()=>{cd();setClearAsk(false)}} style={{flex:1,minHeight:48,background:'#B4453C',color:'#fff',border:'none',borderRadius:12,fontWeight:800,fontSize:15,cursor:'pointer',fontFamily:ff}}>כן, לאפס</button>
          <button onClick={()=>setClearAsk(false)} style={{flex:1,minHeight:48,background:'transparent',color:C.gold,border:`1.5px solid ${C.gold}`,borderRadius:12,fontWeight:700,fontSize:15,cursor:'pointer',fontFamily:ff}}>ביטול</button>
        </div>
      </Ov>}

      {vidOpen&&<div onClick={()=>setVidOpen(false)} style={{position:'fixed',inset:0,background:'rgba(0,0,0,.88)',display:'flex',alignItems:'center',justifyContent:'center',padding:16,zIndex:60}}>
        <div dir="rtl" onClick={e=>e.stopPropagation()} style={{width:'100%',maxWidth:440,display:'flex',flexDirection:'column',gap:12}}>
          <video src="/tutorial.mp4" controls playsInline autoPlay style={{width:'100%',maxHeight:'76vh',borderRadius:14,background:'#000',border:`1px solid ${C.line}`}}/>
          <button onClick={()=>setVidOpen(false)} style={{minHeight:46,background:C.gold,color:C.panel2,border:'none',borderRadius:12,fontWeight:800,fontSize:15,cursor:'pointer',fontFamily:ff}}>סגירה</button>
        </div>
      </div>}

      {capQ&&capQData&&<div ref={capQRef} aria-hidden dir="rtl" style={{position:'absolute',left:-99999,top:0,width:'fit-content',background:'#0E1B2E',padding:22,boxSizing:'border-box'}}>
        <div style={{color:C.gold,fontFamily:df,fontWeight:800,fontSize:23,marginBottom:4,textAlign:'right'}}>{'🎯 יעדי גיוס'}</div>
        <div style={{color:C.goldSoft,fontSize:14,marginBottom:14,textAlign:'right'}}>{`${meta.name} · ${capQData.label}`}</div>
        <CapQuota C={C} data={capQData}/>
      </div>}

      {rangeOpen&&<Ov onClose={()=>setRangeOpen(false)}>
        <div style={{fontFamily:df,fontSize:20,fontWeight:800,marginBottom:4}}>דיווח לפי טווח תאריכים</div>
        <div style={{color:MUTED,fontSize:13,marginBottom:16}}>סיכום מצטבר של אשראי וגיוסים בין שני התאריכים (כולל).</div>
        <div style={{display:'flex',gap:10,marginBottom:16}}>
          <label style={{flex:1,display:'flex',flexDirection:'column',gap:6}}>
            <span style={{color:C.goldSoft,fontSize:12,fontWeight:700}}>מתאריך</span>
            <input type="date" value={rangeFrom} max={rangeTo||undefined} onChange={e=>setRangeFrom(e.target.value)} style={{background:C.panel2,color:C.white,border:`1px solid ${C.line}`,borderRadius:10,padding:'11px 10px',fontFamily:ff,fontSize:14,fontWeight:700,outline:'none'}}/>
          </label>
          <label style={{flex:1,display:'flex',flexDirection:'column',gap:6}}>
            <span style={{color:C.goldSoft,fontSize:12,fontWeight:700}}>עד תאריך</span>
            <input type="date" value={rangeTo} min={rangeFrom||undefined} onChange={e=>setRangeTo(e.target.value)} style={{background:C.panel2,color:C.white,border:`1px solid ${C.line}`,borderRadius:10,padding:'11px 10px',fontFamily:ff,fontSize:14,fontWeight:700,outline:'none'}}/>
          </label>
        </div>
        <button onClick={rangeShot} disabled={!rangeFrom||!rangeTo} style={{width:'100%',minHeight:48,background:rangeFrom&&rangeTo?C.gold:C.panel2,color:rangeFrom&&rangeTo?C.panel2:C.sub,border:'none',borderRadius:12,fontWeight:800,fontSize:15,cursor:rangeFrom&&rangeTo?'pointer':'default',fontFamily:ff}}>צילום הדיווח</button>
        <button onClick={()=>{setRangeOpen(false);setShotMenu(true)}} style={{width:'100%',marginTop:10,minHeight:44,background:'transparent',color:C.gold,border:`1.5px solid ${C.gold}`,borderRadius:12,fontWeight:700,fontSize:14,cursor:'pointer',fontFamily:ff}}>חזרה</button>
      </Ov>}

      {capturing&&board&&<div ref={capRef} aria-hidden style={{position:'absolute',left:-99999,top:0,width:'fit-content',background:'#0E1B2E',padding:22,boxSizing:'border-box'}}>
        <div style={{color:C.gold,fontFamily:df,fontWeight:800,fontSize:23,marginBottom:14,textAlign:'right',direction:'rtl'}}>{`🎯 לוח יעדים · ${hd(date)}`}</div>
        <Cap C={C} board={board} repCols={(meta&&meta.repCols)||[]}/>
      </div>}

      {capW&&capWeekData&&<div ref={capWRef} aria-hidden dir="rtl" style={{position:'absolute',left:-99999,top:0,width:'fit-content',background:'#0E1B2E',padding:22,boxSizing:'border-box'}}>
        <div style={{color:C.gold,fontFamily:df,fontWeight:800,fontSize:23,marginBottom:4,textAlign:'right'}}>{capWeekData.headline}</div>
        <div style={{color:C.goldSoft,fontSize:14,marginBottom:14,textAlign:'right'}}>{capWeekData.subline}</div>
        <CapWeek C={C} data={capWeekData}/>
      </div>}

      {capS&&board&&<div ref={capSRef} aria-hidden dir="rtl" style={{position:'absolute',left:-99999,top:0,width:'fit-content',background:'#0E1B2E',padding:22,boxSizing:'border-box'}}>
        <div style={{color:C.gold,fontFamily:df,fontWeight:800,fontSize:23,marginBottom:4,textAlign:'right'}}>{`🪑 לו״ז עמדה סגורה`}</div>
        <div style={{color:C.goldSoft,fontSize:14,marginBottom:14,textAlign:'right'}}>{`${meta.name} · ${hd(date)}`}</div>
        <CapSched C={C} board={board}/>
      </div>}

      {helpOpen&&<Ov onClose={()=>setHelpOpen(false)}>
        <div style={{fontFamily:df,fontSize:20,fontWeight:800,marginBottom:14}}>הוראות שימוש</div>
        <div style={{display:'flex',flexDirection:'column',gap:10,fontSize:14,lineHeight:1.6}}>
          <div>• לוחצים על ריבוע כדי לסמן שהיעד בוצע. לחיצה נוספת מבטלת.</div>
          <div>• הכל נשמר לבד ומתעדכן אצל כל הצוות מיד.</div>
          <div>• כל היעדים של בנקאי בוצעו? בינגו!</div>
          <div>• החצים למעלה עוברים בין ימים. לחיצה על התאריך פותחת לוח שנה.</div>
          <div>• בסרגל למטה: היום, דיווח ביצועים, עמדה סגורה ויעדי רבעון.</div>
          <div>• כפתור השיתוף למעלה: צילום של הלוח או סיכום בטקסט לוואטסאפ.</div>
        </div>
        <button onClick={()=>setHelpOpen(false)} style={{width:'100%',marginTop:18,minHeight:46,background:C.gold,color:C.panel2,border:'none',borderRadius:12,fontWeight:800,fontSize:15,cursor:'pointer',fontFamily:ff}}>הבנתי</button>
      </Ov>}

      {codeOpen&&(<Ov onClose={()=>{setCodeOpen(false);setCode('');setCodeErr(false);setRecMode(false);setRecErr('')}}>
        {!recMode?<>
        <div style={{fontFamily:df,fontSize:21,fontWeight:800,marginBottom:8}}>כניסת מנהל</div>
        <div style={{color:MUTED,fontSize:13,marginBottom:16}}>הזינו את קוד המנהל כדי לפתוח את מסך הניהול.</div>
        <input autoFocus type="password" inputMode="numeric" value={code} onChange={e=>{setCode(e.target.value);setCodeErr(false)}} onKeyDown={e=>e.key==='Enter'&&tu()} placeholder="● ● ● ●" aria-label="קוד מנהל" style={{width:'100%',boxSizing:'border-box',background:C.panel2,color:C.white,border:`2px solid ${codeErr?C.pend:C.line}`,borderRadius:12,padding:'14px',fontSize:22,textAlign:'center',letterSpacing:10,outline:'none',fontFamily:ff}}/>
        {codeErr&&<div style={{color:'#F0C4BE',fontSize:13,marginTop:8,textAlign:'center'}}>קוד שגוי.</div>}
        <button onClick={tu} style={{width:'100%',marginTop:16,minHeight:48,background:C.gold,color:C.panel2,border:'none',borderRadius:12,fontWeight:800,fontSize:15,cursor:'pointer',fontFamily:ff}}>כניסה</button>
        <button onClick={()=>{setRecMode(true);setCodeErr(false)}} style={{display:'block',margin:'12px auto 0',minHeight:40,background:'transparent',border:'none',color:C.goldSoft,fontSize:13,cursor:'pointer',textDecoration:'underline',fontFamily:ff}}>שכחתי את הקוד</button>
        </>:<>
        <div style={{fontFamily:df,fontSize:21,fontWeight:800,marginBottom:8}}>איפוס קוד המנהל</div>
        <div style={{color:MUTED,fontSize:13,marginBottom:14}}>עונים על שאלת השחזור, או מזינים קוד שחזור, ובוחרים קוד חדש.</div>
        {meta.q?<><div style={{fontSize:14,fontWeight:700,marginBottom:2,textAlign:'right'}}>{meta.q}</div><input value={recAns} onChange={e=>{setRecAns(e.target.value);setRecErr('')}} placeholder="תשובה לשאלת השחזור" style={ri(C,ff)}/></>:<div style={{color:MUTED,fontSize:13,marginBottom:2,textAlign:'right'}}>(לא הוגדרה שאלת שחזור לסניף הזה)</div>}
        <input value={recCode} onChange={e=>{setRecCode(e.target.value);setRecErr('')}} placeholder="קוד שחזור" style={ri(C,ff)}/>
        <input type="password" value={recNew} onChange={e=>{setRecNew(e.target.value);setRecErr('')}} placeholder="קוד מנהל חדש" style={ri(C,ff)}/>
        {recErr&&<div style={{color:'#F0C4BE',fontSize:13,marginTop:8,textAlign:'center'}}>{recErr}</div>}
        <button onClick={doReset} style={{width:'100%',marginTop:14,minHeight:48,background:C.gold,color:C.panel2,border:'none',borderRadius:12,fontWeight:800,fontSize:15,cursor:'pointer',fontFamily:ff}}>איפוס וכניסה</button>
        <button onClick={()=>{setRecMode(false);setRecErr('')}} style={{display:'block',margin:'10px auto 0',minHeight:40,background:'transparent',border:'none',color:C.goldSoft,fontSize:13,cursor:'pointer',textDecoration:'underline',fontFamily:ff}}>חזרה</button>
        </>}
      </Ov>)}

      {sumOpen&&<Ov onClose={()=>setSumOpen(false)}>
        <div style={{fontFamily:df,fontSize:20,fontWeight:800,marginBottom:6}}>סיכום היום</div>
        <div style={{color:MUTED,fontSize:12,marginBottom:12}}>אפשר לערוך את הטקסט לפני השיתוף.</div>
        <textarea value={sumText} onChange={e=>setSumText(e.target.value)} aria-label="טקסט הסיכום" style={{width:'100%',height:250,background:C.panel2,color:C.white,border:`1px solid ${C.line}`,borderRadius:12,padding:12,fontFamily:ff,fontSize:13,lineHeight:1.7,resize:'vertical',boxSizing:'border-box',direction:'rtl',outline:'none'}}/>
        <div style={{display:'flex',gap:8,marginTop:14}}>
          <button onClick={shareSummary} style={{flex:1,minHeight:46,background:C.gold,color:C.panel2,border:'none',borderRadius:12,fontWeight:800,fontSize:14,cursor:'pointer',fontFamily:ff}}>שיתוף</button>
          <button onClick={copySummary} style={{flex:1,minHeight:46,background:'transparent',color:C.gold,border:`1.5px solid ${C.gold}`,borderRadius:12,fontWeight:700,fontSize:14,cursor:'pointer',fontFamily:ff}}>{copied?'✓ הועתק':'העתקה'}</button>
        </div>
      </Ov>}

      {weekOpen&&<Ov onClose={()=>setWeekOpen(false)}>
        <div style={{fontFamily:df,fontSize:20,fontWeight:800,marginBottom:2}}>דיווח שבועי מצטבר</div>
        <div style={{color:MUTED,fontSize:12,marginBottom:14}}>{weekData?`שבוע ${weekData.range} · ראשון–חמישי · אשראי (א׳) וגיוסים`:'טוען את נתוני השבוע…'}</div>
        {weekLoading&&<div style={{textAlign:'center',padding:'24px 0',color:C.goldSoft,fontSize:14}}>מסכם את כל ימי השבוע…</div>}
        {!weekLoading&&weekData&&(<div>
          <div style={{display:'grid',gridTemplateColumns:'minmax(70px,1fr) 78px 64px',gap:6,alignItems:'center'}}>
            <div style={{fontWeight:800,fontSize:12,color:C.goldSoft,textAlign:'right',paddingRight:4}}>בנקאי</div>
            <div style={{fontWeight:800,fontSize:12,color:C.goldSoft,textAlign:'center'}}>אשראי (א׳)</div>
            <div style={{fontWeight:800,fontSize:12,color:C.goldSoft,textAlign:'center'}}>גיוס</div>
            {weekData.list.map((x,i)=>(<RF key={i}>
              <div style={{background:C.panel2,borderRadius:9,padding:'11px 8px',textAlign:'right',fontWeight:700,fontSize:14,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{x.name}</div>
              <div style={{background:C.panel2,borderRadius:9,padding:'11px 4px',textAlign:'center',fontWeight:800,fontSize:15,color:x.credit?C.gold:C.sub}}>{x.credit||0}</div>
              <div style={{background:C.panel2,borderRadius:9,padding:'11px 4px',textAlign:'center',fontWeight:800,fontSize:15,color:x.recruit?'#7FCF9A':C.sub}}>{x.recruit||0}</div>
            </RF>))}
            <div style={{background:C.gold,color:C.panel2,borderRadius:9,padding:'12px 8px',textAlign:'right',fontWeight:800,fontSize:14,marginTop:4}}>סה״כ</div>
            <div style={{background:C.gold,color:C.panel2,borderRadius:9,padding:'12px 4px',textAlign:'center',fontWeight:800,fontSize:16,marginTop:4}}>{weekData.totals.credit}</div>
            <div style={{background:C.gold,color:C.panel2,borderRadius:9,padding:'12px 4px',textAlign:'center',fontWeight:800,fontSize:16,marginTop:4}}>{weekData.totals.recruit}</div>
          </div>
          <div style={{color:MUTED,fontSize:11,marginTop:12,textAlign:'center',lineHeight:1.6}}>מצטבר מכל דיווחי הביצועים בשבוע. תיקון של יום קודם: במצב ניהול.</div>
        </div>)}
        <button onClick={()=>setWeekOpen(false)} style={{width:'100%',marginTop:16,minHeight:46,background:'transparent',color:C.gold,border:`1.5px solid ${C.gold}`,borderRadius:12,fontWeight:700,fontSize:14,cursor:'pointer',fontFamily:ff}}>סגירה</button>
      </Ov>}
    </div>
  )
}

/* ══ רכיבי עיצוב משותפים ══ */
const FF=`'Heebo','Segoe UI',system-ui,Arial,sans-serif`
const SUB='#5E6B78',MUTED='#A9B7C6',DONE='#2E7D46',DASH='#C9BEA4'
const IP={
  grid:<><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>,
  bars:<path d="M5 20V11M12 20V4M19 20v-6M2 20h20"/>,
  clock:<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  target:<><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/></>,
  share:<><path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><path d="M16 6l-4-4-4 4"/><path d="M12 2v13"/></>,
  gear:<><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1"/></>,
  chevR:<path d="M9 18l6-6-6-6"/>,
  chevL:<path d="M15 18l-6-6 6-6"/>,
  check:<path d="M5 12.5l4.5 4.5L19 7.5"/>,
  x:<path d="M6 6l12 12M18 6L6 18"/>,
  help:<><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14"/><path d="M12 17.5v.01"/></>,
  play:<><circle cx="12" cy="12" r="9"/><path d="M10 8.5l5 3.5-5 3.5z"/></>,
  lock:<><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></>,
  doc:<><path d="M7 3h7l4 4v14H7z"/><path d="M10 12h5M10 16h5"/></>,
  trend:<><path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/></>,
  cal:<><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></>,
  link:<><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></>,
  reset:<><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></>,
}
function Ic({n,s=22,w=2}){return<svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{IP[n]}</svg>}
function Kpi({label,value,unit,last}){return<div style={{display:'flex',alignItems:'baseline',justifyContent:'space-between',gap:8,borderBottom:last?'none':`1px solid ${C.line}`,paddingBottom:last?0:6}}><span style={{fontSize:13,color:MUTED}}>{label}</span><span style={{fontSize:18,fontWeight:800,whiteSpace:'nowrap'}}>{value}{unit&&<span style={{fontSize:13,color:MUTED,fontWeight:500}}> {unit}</span>}</span></div>}
function SheetBtn({icon,label,onClick,primary}){return<button onClick={onClick} style={{display:'flex',alignItems:'center',gap:12,minHeight:50,background:primary?C.gold:'#12243a',color:primary?C.panel2:C.goldSoft,border:primary?'none':`1px solid ${C.line}`,borderRadius:12,padding:'0 14px',fontWeight:800,fontSize:15,cursor:'pointer',fontFamily:FF,textAlign:'right'}}><Ic n={icon} s={20}/>{label}</button>}
function Step({n,done,label,action,onAction}){return<div style={{display:'flex',alignItems:'center',gap:10}}>
  {done?<span style={{width:28,height:28,borderRadius:99,background:DONE,color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}><Ic n="check" s={16} w={3}/></span>
  :<span style={{width:28,height:28,boxSizing:'border-box',borderRadius:99,border:`2px solid ${C.ink}`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:14,fontWeight:800,flexShrink:0}}>{n}</span>}
  <span style={{flex:1,fontSize:15,fontWeight:700,color:done?SUB:C.ink,textDecoration:done?'line-through':'none'}}>{label}</span>
  {!done&&<button onClick={onAction} style={{minHeight:44,background:C.ink,color:C.board,border:'none',borderRadius:10,padding:'0 14px',fontSize:13,fontWeight:800,cursor:'pointer',fontFamily:FF,flexShrink:0}}>{action}</button>}
</div>}
function SGroup({title,danger,children}){return<section style={{display:'flex',flexDirection:'column',gap:8,marginBottom:18}}>
  <h2 style={{margin:0,fontSize:13,fontWeight:800,color:danger?'#F0C4BE':C.goldSoft}}>{title}</h2>
  <div style={{background:C.panel,border:`1px solid ${danger?'#5A2E2A':C.line}`,borderRadius:16,overflow:'hidden'}}>{children}</div>
</section>}
function SRow({title,sub,onClick,last,open,danger}){return<button onClick={onClick} aria-expanded={open===undefined?undefined:open} style={{width:'100%',minHeight:60,background:'transparent',border:'none',borderBottom:last?'none':`1px solid ${C.line}`,color:danger?'#F0C4BE':C.white,display:'flex',alignItems:'center',gap:12,padding:'8px 14px',textAlign:'right',cursor:'pointer',fontFamily:FF}}>
  <span style={{flex:1,display:'flex',flexDirection:'column',gap:2}}><span style={{fontSize:15,fontWeight:700}}>{title}</span><span style={{fontSize:13,color:MUTED}}>{sub}</span></span>
  <span style={{color:MUTED,transform:open?'rotate(-90deg)':'none',display:'flex'}}><Ic n="chevL" s={18} w={2.2}/></span>
</button>}
const mini=(bg,fg)=>({flexShrink:0,width:24,height:24,borderRadius:99,background:bg,color:fg,border:'none',display:'flex',alignItems:'center',justifyContent:'center',cursor:'pointer',padding:0})

/* ══ לוח היעדים (בינגו) ══ */
function Bo({board,admin,locked,pool,celebrate,onToggle,onRenameTarget,onRemoveTarget,onRemoveRow,onSetRowName,onAddTarget,onAddRow}){
  const n=board.targets.length
  const cols=`minmax(112px,1fr) repeat(${n},60px)`
  return(
    <div>
      <div style={{background:C.board,borderRadius:20,padding:10,color:C.ink,boxShadow:'0 12px 36px rgba(0,0,0,.35)',overflowX:'auto',WebkitOverflowScrolling:'touch'}}>
        <div style={{display:'grid',gridTemplateColumns:cols,gap:6,minWidth:'fit-content'}}>
          <div style={{position:'sticky',right:0,zIndex:2,background:C.board,fontSize:12,fontWeight:700,color:SUB,alignSelf:'end',padding:'0 4px 8px'}}>בנקאי</div>
          {board.targets.map(t=>{
            const cf=board.rows.length>0&&board.rows.every(r=>board.cells[`${r.id}::${t.id}`])
            return(<div key={t.id} style={{display:'flex',flexDirection:'column',justifyContent:'flex-end',alignItems:'stretch',gap:4}}>
              {admin&&<button onClick={()=>onRemoveTarget(t.id)} aria-label={`הסרת היעד ${t.label}`} style={{...mini('#B4453C','#fff'),alignSelf:'center'}}><Ic n="x" s={12} w={3}/></button>}
              <EL value={t.label} disabled={!admin} onSave={l=>onRenameTarget(t.id,l)} style={{color:C.ink,fontSize:12,fontWeight:800,textAlign:'center',lineHeight:1.2,minHeight:34,display:'flex',alignItems:'flex-end',justifyContent:'center',borderBottom:`3px solid ${cf?DONE:C.boardLine}`,borderRadius:0,paddingBottom:4,wordBreak:'break-word'}}/>
            </div>)
          })}
          {board.rows.map(r=>{
            const d=board.targets.filter(t=>board.cells[`${r.id}::${t.id}`]).length
            const full=n>0&&d===n
            const glow=celebrate===r.id
            return(<RF key={r.id}>
              <div style={{position:'sticky',right:0,zIndex:2,background:C.board}}>
                <div style={{background:full?'#FBF3D9':'#fff',border:`1.5px solid ${full?C.gold:C.boardLine}`,borderRadius:12,padding:'7px 9px',minHeight:52,height:'100%',boxSizing:'border-box',display:'flex',flexDirection:'column',justifyContent:'center',gap:6,boxShadow:glow?`0 0 0 3px ${C.gold},0 0 16px ${C.gold}66`:'none',transition:'box-shadow .4s'}}>
                  <div style={{display:'flex',alignItems:'center',gap:6}}>
                    {admin&&<button onClick={()=>onRemoveRow(r.id)} aria-label={`הסרת ${r.name} מהלוח`} style={mini(C.pendBg,C.pend)}><Ic n="x" s={12} w={3}/></button>}
                    {admin?<select value={r.name} onChange={e=>onSetRowName(r.id,e.target.value)} aria-label="שם הבנקאי בשורה" style={{flex:1,minWidth:0,background:'transparent',color:C.ink,border:'none',fontFamily:FF,fontSize:14,fontWeight:800,outline:'none',cursor:'pointer',direction:'rtl',padding:0}}>
                      {!pool.includes(r.name)&&<option value={r.name}>{r.name}</option>}
                      {pool.filter(Boolean).map(p=><option key={p} value={p}>{p}</option>)}
                    </select>:<span style={{flex:1,minWidth:0,fontSize:15,fontWeight:800,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{r.name}</span>}
                    <span style={{fontSize:12,fontWeight:800,color:full?'#8A6B22':SUB,flexShrink:0}}>{d}/{n}</span>
                  </div>
                  <div style={{height:5,borderRadius:3,background:'#E4DCC8',overflow:'hidden'}}><div style={{height:5,borderRadius:3,width:`${n?Math.round(d/n*100):0}%`,background:full?'#A8842E':DONE,transition:'width .3s'}}/></div>
                </div>
              </div>
              {board.targets.map(t=>{
                const done=!!board.cells[`${r.id}::${t.id}`]
                const lbl=`${r.name} · ${t.label}`
                return done
                  ?<button key={t.id} disabled={locked} onClick={()=>onToggle(r.id,t.id)} aria-label={`${lbl} · בוצע`} aria-pressed="true" style={{minHeight:52,borderRadius:12,border:'none',background:DONE,color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',cursor:locked?'default':'pointer',padding:0}}><Ic n="check" s={24} w={3}/></button>
                  :<button key={t.id} disabled={locked} onClick={()=>onToggle(r.id,t.id)} aria-label={`${lbl} · עוד לא`} aria-pressed="false" style={{minHeight:52,borderRadius:12,border:`2px dashed ${DASH}`,background:locked?'#F1ECDF':'#fff',cursor:locked?'default':'pointer',padding:0}}/>
              })}
            </RF>)
          })}
        </div>
        <div style={{display:'flex',justifyContent:'center',gap:16,marginTop:10,fontSize:12,color:SUB,fontWeight:500,flexWrap:'wrap'}}>
          <span style={{display:'flex',alignItems:'center',gap:6}}><span style={{width:14,height:14,borderRadius:4,background:DONE}}/>בוצע</span>
          <span style={{display:'flex',alignItems:'center',gap:6}}><span style={{width:10,height:10,borderRadius:4,border:`2px dashed ${DASH}`,background:'#fff'}}/>{locked?'עוד לא':'עוד לא · לחיצה לסימון'}</span>
          {admin&&<span style={{color:'#8A6B22',fontWeight:700}}>לחיצה על שם יעד משנה אותו</span>}
        </div>
      </div>
      {admin&&<div style={{display:'flex',gap:8,marginTop:10}}>
        <button onClick={onAddRow} style={{flex:1,minHeight:46,background:'transparent',color:'#7FCF9A',border:'1.5px dashed #7FCF9A',borderRadius:12,fontWeight:800,fontSize:14,cursor:'pointer',fontFamily:FF}}>+ הוספת בנקאי</button>
        <button onClick={onAddTarget} style={{flex:1,minHeight:46,background:'transparent',color:C.gold,border:`1.5px dashed ${C.gold}`,borderRadius:12,fontWeight:800,fontSize:14,cursor:'pointer',fontFamily:FF}}>+ הוספת יעד</button>
      </div>}
    </div>
  )
}
const RF=({children})=><>{children}</>

/* ══ דיווח ביצועים ══ */
function Rep({board,locked,admin,meta,onChange,onSave,onWeekly,onAddCol,onRenameCol,onRemoveCol}){
  const rows=board.rows,rep=board.reports||{}
  const custom=(meta&&Array.isArray(meta.repCols))?meta.repCols:[]
  const cols=[...BASECOLS.map(([id,label])=>({id,label,base:true})),...custom.map(c=>({id:c.id,label:c.label,base:false}))]
  const repLock=!!(meta&&meta.repLock)
  const dis=!admin&&(locked||repLock)
  const totals=cols.map(c=>rows.reduce((a,r)=>a+(parseInt((rep[r.id]||{})[c.id],10)||0),0))
  const grid=`minmax(76px,1fr) repeat(${cols.length},58px)`
  const status=dis?(repLock?'נעול על ידי המנהל · צפייה בלבד':'יום שעבר · צפייה בלבד'):(admin&&repLock?'נעול לצוות · את/ה יכול/ה לערוך':'פתוח לעריכה · נשמר לבד')
  const open=!dis&&!(admin&&repLock)
  return(
    <div>
      <div style={{background:C.board,borderRadius:20,padding:12,color:C.ink,boxShadow:'0 12px 36px rgba(0,0,0,.35)'}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8,padding:'2px 4px 10px',flexWrap:'wrap'}}>
          <h2 style={{margin:0,fontSize:16,fontWeight:800}}>דיווח ביצועים</h2>
          <span style={{display:'flex',alignItems:'center',gap:6,fontSize:12,fontWeight:700,color:open?DONE:'#9A3A33'}}>{open?<span style={{width:8,height:8,borderRadius:99,background:DONE}}/>:<Ic n="lock" s={14}/>}{status}</span>
        </div>
        <div style={{overflowX:'auto',WebkitOverflowScrolling:'touch'}}>
          <div style={{display:'grid',gridTemplateColumns:grid,gap:6,minWidth:'fit-content',alignItems:'stretch'}}>
            <div style={{fontSize:12,fontWeight:700,color:SUB,alignSelf:'end',padding:'0 4px 4px'}}>בנקאי</div>
            {cols.map(c=>(admin&&!c.base)
              ?<div key={c.id} style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'flex-end',gap:2}}>
                <button onClick={()=>onRemoveCol(c.id)} aria-label={`הסרת העמודה ${c.label}`} style={mini(C.pendBg,C.pend)}><Ic n="x" s={12} w={3}/></button>
                <EL value={c.label} onSave={l=>onRenameCol(c.id,l)} style={{fontSize:12,fontWeight:800,textAlign:'center',lineHeight:1.2,color:C.ink}}/>
              </div>
              :<div key={c.id} style={{textAlign:'center',fontSize:12,fontWeight:800,lineHeight:1.2,alignSelf:'end',paddingBottom:4}}>{c.id==='credit'?<>אשראי<br/><span style={{fontWeight:500,color:SUB}}>א׳ ₪</span></>:c.label}</div>)}
            {rows.map(r=>{const v=rep[r.id]||{};return(<RF key={r.id}>
              <div style={{background:'#fff',border:`1.5px solid ${C.boardLine}`,borderRadius:12,padding:'0 10px',minHeight:50,display:'flex',alignItems:'center',fontSize:15,fontWeight:800,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{r.name}</div>
              {cols.map(c=><input key={c.id} type="tel" inputMode="numeric" disabled={dis} value={v[c.id]||''} onChange={e=>onChange(r.id,c.id,e.target.value)} onBlur={onSave} placeholder="0" aria-label={`${r.name} · ${c.label}`} style={{width:'100%',minHeight:50,boxSizing:'border-box',border:`1.5px solid ${C.boardLine}`,borderRadius:12,background:dis?'#F1ECDF':'#fff',textAlign:'center',fontFamily:FF,fontSize:17,fontWeight:800,color:C.ink,outline:'none',padding:'0 2px'}}/>)}
            </RF>)})}
            <div style={{background:C.ink,color:C.board,borderRadius:12,padding:'0 10px',minHeight:50,display:'flex',alignItems:'center',fontSize:15,fontWeight:800,marginTop:4}}>סה״כ</div>
            {totals.map((t,i)=><div key={i} style={{background:C.ink,color:C.goldSoft,borderRadius:12,minHeight:50,display:'flex',alignItems:'center',justifyContent:'center',fontSize:16,fontWeight:800,marginTop:4}}>{t.toLocaleString('en-US')}</div>)}
          </div>
        </div>
        {admin&&custom.length<6&&<button onClick={onAddCol} style={{width:'100%',marginTop:10,minHeight:44,background:'transparent',color:'#8A6B22',border:`1.5px dashed ${C.gold}`,borderRadius:12,fontWeight:800,fontSize:14,cursor:'pointer',fontFamily:FF}}>+ הוספת עמודה</button>}
      </div>
      <button onClick={onWeekly} style={{width:'100%',marginTop:12,minHeight:50,background:C.panel,color:C.goldSoft,border:`1.5px solid ${C.gold}`,borderRadius:14,fontWeight:800,fontSize:15,cursor:'pointer',fontFamily:FF,display:'flex',alignItems:'center',justifyContent:'center',gap:8}}><Ic n="trend" s={20}/>סיכום שבועי מצטבר</button>
    </div>
  )
}

/* ══ עמדה סגורה ══ */
function Sched({board,locked,onMode,onAssign,onAddSlot,onRemoveSlot,onTimeChange,onTimeSave,onReset}){
  const sc=board.schedule||{}
  const mode=sc.mode||'60'
  const bk=schBucket(sc,mode)
  const slots=schedSlots(mode,bk.extra)
  const rows=board.rows||[]
  const byId=Object.fromEntries(rows.map(r=>[r.id,r]))
  const filled=slots.filter(s=>byId[bk.assign[s.i]]).length
  const seg=on=>({minHeight:40,border:'none',borderRadius:10,background:on?C.gold:'transparent',color:on?C.panel2:C.goldSoft,fontSize:14,fontWeight:on?800:700,cursor:locked?'default':'pointer',fontFamily:FF,opacity:locked&&!on?.6:1})
  return(
    <div>
      <div role="group" aria-label="אורך משמרת" style={{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:4,background:C.panel,border:`1px solid ${C.line}`,borderRadius:14,padding:4,marginBottom:12}}>
        {[['60','שעה'],['90','שעה ורבע'],['half','שעה וחצי']].map(([m,l])=><button key={m} disabled={locked} aria-pressed={mode===m} onClick={()=>onMode(m)} style={seg(mode===m)}>{l}</button>)}
      </div>
      <div style={{background:C.board,borderRadius:20,padding:12,color:C.ink,boxShadow:'0 12px 36px rgba(0,0,0,.35)',display:'flex',flexDirection:'column',gap:8}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'2px 4px'}}>
          <h2 style={{margin:0,fontSize:16,fontWeight:800}}>מי בעמדה הסגורה</h2>
          <span style={{fontSize:13,fontWeight:700,color:SUB}}>{filled} מתוך {slots.length} משובצים</span>
        </div>
        {slots.map(sl=>{
          const val=bk.assign[sl.i]||''
          const who=byId[val]
          const tv=bk.times[sl.i]??sl.label
          const isLastExtra=sl.i===slots.length-1&&sl.i>=schedBase(mode)
          return(<div key={sl.i} style={{display:'flex',alignItems:'center',gap:8}}>
            <input disabled={locked} value={tv} onChange={e=>onTimeChange(sl.i,e.target.value)} onBlur={()=>onTimeSave(sl.i)} dir="ltr" aria-label="שעות" style={{width:108,flexShrink:0,minHeight:52,boxSizing:'border-box',background:locked?'#F1ECDF':'#fff',border:`1.5px solid ${C.boardLine}`,borderRadius:12,textAlign:'center',fontFamily:FF,fontWeight:800,fontSize:15,color:C.ink,outline:'none'}}/>
            <label style={{flex:1,minWidth:0,minHeight:52,boxSizing:'border-box',display:'flex',alignItems:'center',gap:10,padding:'0 10px',borderRadius:12,background:who?'#FBF3D9':(locked?'#F1ECDF':'#fff'),border:who?`1.5px solid ${C.gold}`:`2px dashed ${DASH}`,cursor:locked?'default':'pointer'}}>
              {who&&<span style={{width:32,height:32,borderRadius:99,background:C.ink,color:C.board,display:'flex',alignItems:'center',justifyContent:'center',fontSize:14,fontWeight:800,flexShrink:0}}>{(who.name||'?').charAt(0)}</span>}
              <select disabled={locked} value={who?val:''} onChange={e=>onAssign(sl.i,e.target.value)} aria-label={`שיבוץ ${tv}`} style={{flex:1,minWidth:0,background:'transparent',border:'none',fontFamily:FF,fontSize:15,fontWeight:who?800:700,color:who?C.ink:SUB,outline:'none',direction:'rtl',cursor:locked?'default':'pointer',padding:0}}>
                <option value="">+ שיבוץ בנקאי</option>
                {rows.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </label>
            {isLastExtra&&!locked&&<button onClick={()=>onRemoveSlot(sl.i)} aria-label="הסרת השעה האחרונה" style={{...mini('transparent','#B4453C'),width:44,height:44,border:`1px solid ${C.boardLine}`,borderRadius:10}}><Ic n="x" s={16} w={2.5}/></button>}
          </div>)
        })}
        {mode!=='60'&&!locked&&<button onClick={onAddSlot} style={{minHeight:46,background:'transparent',color:'#8A6B22',border:`1.5px dashed ${C.gold}`,borderRadius:12,fontWeight:800,fontSize:14,cursor:'pointer',fontFamily:FF}}>+ הוספת שעה</button>}
      </div>
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8,marginTop:8,padding:'0 4px'}}>
        <span style={{fontSize:13,color:MUTED}}>{locked?'יום שעבר · לצפייה בלבד':'לחיצה על שעה משנה אותה · נשמר לבד'}</span>
        {!locked&&<button onClick={onReset} style={{minHeight:44,background:'transparent',border:'none',color:C.goldSoft,fontSize:14,fontWeight:700,display:'flex',alignItems:'center',gap:6,cursor:'pointer',fontFamily:FF,flexShrink:0}}><Ic n="reset" s={18}/>איפוס</button>}
      </div>
    </div>
  )
}

/* ══ יעדי גיוס לרבעון ══ */
function Quota({board,pool,admin,data,loading,y,q,tick,onShift,onChange,onSave,onAddName,onRemoveName}){
  const all=qNames(board,data)
  const[order,setOrder]=useState([])
  useEffect(()=>{setOrder(qSorted(qNames(board,data),data))},[tick])
  const uniq=order.length?[...order.filter(n=>all.includes(n)),...all.filter(n=>!order.includes(n))]:all
  const T=data?.targets||{},A=data?.actuals||{}
  const boardNames=new Set((board?.rows||[]).map(r=>(r.name||'').trim()))
  const avail=(pool||[]).filter(n=>n&&!all.includes(n))
  const tot=uniq.reduce((a,n)=>a+(parseInt(T[n],10)||0),0)
  const act=uniq.reduce((a,n)=>a+(parseInt(A[n],10)||0),0)
  const totPct=pctOf(act,tot)
  const pcol=p=>p>=100?DONE:p>=50?'#8A6B22':'#B4453C'
  const arrow={width:44,height:40,border:'none',background:'transparent',color:C.goldSoft,cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}
  const inp={width:'100%',minHeight:44,boxSizing:'border-box',border:`1.5px solid ${C.boardLine}`,borderRadius:10,background:'#fff',textAlign:'center',fontFamily:FF,fontSize:16,fontWeight:800,color:C.ink,outline:'none'}
  return(
    <div>
      <div style={{display:'flex',alignItems:'center',gap:6,background:C.panel,border:`1px solid ${C.line}`,borderRadius:14,padding:4,marginBottom:12}}>
        <button onClick={()=>onShift(-1)} aria-label="רבעון קודם" style={arrow}><Ic n="chevR" s={20} w={2.2}/></button>
        <div style={{flex:1,textAlign:'center',fontWeight:700,fontSize:15}}>{qLabel(y,q)}</div>
        <button onClick={()=>onShift(1)} aria-label="רבעון הבא" style={arrow}><Ic n="chevL" s={20} w={2.2}/></button>
      </div>
      {loading&&<div style={{textAlign:'center',padding:40,color:MUTED}}>טוען…</div>}
      {!loading&&<>
        <div style={{background:C.panel,border:`1px solid ${C.line}`,borderRadius:18,padding:16,display:'flex',flexDirection:'column',gap:10,marginBottom:12}}>
          <div style={{display:'flex',alignItems:'baseline',justifyContent:'space-between'}}>
            <span style={{fontSize:14,color:MUTED}}>גיוסים של כל הצוות</span>
            <span style={{fontSize:28,fontWeight:800}}>{totPct}%</span>
          </div>
          <div style={{height:10,borderRadius:5,background:C.line,overflow:'hidden'}}><div style={{width:`${Math.min(totPct,100)}%`,height:10,borderRadius:5,background:C.gold}}/></div>
          <div style={{fontSize:15,fontWeight:700}}>{tot?`${act} מתוך ${tot}${tot>act?` · חסרים עוד ${tot-act}`:' · היעד הושג'}`:'עוד לא הוגדרו יעדים לרבעון הזה'}</div>
        </div>
        <div style={{background:C.board,borderRadius:20,padding:14,color:C.ink,display:'flex',flexDirection:'column',gap:14,boxShadow:'0 12px 36px rgba(0,0,0,.35)'}}>
          {uniq.length===0&&<div style={{textAlign:'center',color:SUB,fontSize:14,padding:'10px 0'}}>{admin?'אין בנקאים. מוסיפים מהרשימה למטה.':'אין בנקאים לרבעון הזה.'}</div>}
          {uniq.map(n=>{const p=pctOf(A[n],T[n]);const hasT=(parseInt(T[n],10)||0)>0;const extra=!boardNames.has(n);return(
            <div key={n} style={{display:'flex',flexDirection:'column',gap:6}}>
              <div style={{display:'flex',alignItems:'baseline',gap:8}}>
                {admin&&extra&&<button onClick={()=>onRemoveName(n)} aria-label={`הסרת ${n}`} style={{...mini(C.pendBg,C.pend),alignSelf:'center'}}><Ic n="x" s={12} w={3}/></button>}
                <span style={{flex:1,minWidth:0,fontSize:16,fontWeight:800,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{n}</span>
                <span style={{fontSize:14,fontWeight:700,color:SUB}}>{parseInt(A[n],10)||0} מתוך {parseInt(T[n],10)||0}</span>
                <span style={{minWidth:44,textAlign:'left',fontSize:15,fontWeight:800,color:hasT?pcol(p):SUB}}>{hasT?`${p}%`:'—'}</span>
              </div>
              <div style={{height:10,borderRadius:5,background:'#E4DCC8',overflow:'hidden'}}><div style={{height:10,borderRadius:5,width:`${Math.min(p,100)}%`,background:pcol(p)}}/></div>
              {admin&&<div style={{display:'flex',gap:8}}>
                <label style={{flex:1,display:'flex',alignItems:'center',gap:6,fontSize:13,fontWeight:700,color:SUB}}>יעד<input type="tel" inputMode="numeric" value={T[n]||''} onChange={e=>onChange(n,'target',e.target.value)} onBlur={onSave} placeholder="0" style={inp}/></label>
                <label style={{flex:1,display:'flex',alignItems:'center',gap:6,fontSize:13,fontWeight:700,color:SUB}}>ביצוע<input type="tel" inputMode="numeric" value={A[n]||''} onChange={e=>onChange(n,'actual',e.target.value)} onBlur={onSave} placeholder="0" style={inp}/></label>
              </div>}
            </div>)})}
          {admin&&avail.length>0&&<select value="" onChange={e=>{onAddName(e.target.value);e.target.value=''}} aria-label="הוספת בנקאי לרבעון" style={{minHeight:46,background:'#fff',border:`1.5px dashed ${C.gold}`,borderRadius:12,padding:'0 10px',fontFamily:FF,fontSize:14,fontWeight:700,color:C.ink,outline:'none',direction:'rtl',cursor:'pointer'}}>
            <option value="">+ הוספת בנקאי מהרשימה המלאה</option>
            {avail.map(x=><option key={x} value={x}>{x}</option>)}
          </select>}
        </div>
        <div style={{textAlign:'center',fontSize:13,color:MUTED,marginTop:10}}>{admin?'ממוין לפי אחוז ביצוע · נשמר לבד':'ממוין לפי אחוז ביצוע · עדכון היעדים במצב ניהול'}</div>
      </>}
    </div>
  )
}

/* ══ COMBINED CAPTURE TABLE (one continuous row per banker: name · targets · credit · recruit) ══ */
function Cap({C,board,repCols}){
  const f=`'Heebo','Segoe UI',system-ui,Arial,sans-serif`
  const NW=94,CW=58,RW=68
  const rcols=[...BASECOLS,...((Array.isArray(repCols)?repCols:[]).map(c=>[c.id,c.label]))]
  const cols=`${NW}px repeat(${board.targets.length},${CW}px) repeat(${rcols.length},${RW}px)`
  const rep=board.reports||{}
  const th=full=>({color:C.ink,fontSize:12,fontWeight:800,textAlign:'center',display:'flex',alignItems:'flex-end',justifyContent:'center',minHeight:46,lineHeight:1.2,paddingBottom:4,borderBottom:`2.5px solid ${full?C.done:C.boardLine}`})
  const repTh={color:'#8A6B22',fontSize:12,fontWeight:800,textAlign:'center',display:'flex',alignItems:'flex-end',justifyContent:'center',minHeight:46,lineHeight:1.2,paddingBottom:4,borderBottom:`2.5px solid ${C.gold}`}
  const repCell={height:54,borderRadius:12,background:'#FBF4E1',border:'2px solid #E7D9A8',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:f,fontWeight:800,fontSize:17,color:C.ink}
  return(
    <div style={{background:C.board,borderRadius:20,padding:12,boxShadow:'0 12px 36px rgba(0,0,0,.4)',width:'fit-content'}}>
      <div style={{display:'grid',gridTemplateColumns:cols,gap:5}}>
        <div/>
        {board.targets.map(t=>{const cf=board.rows.length>0&&board.rows.every(r=>board.cells[`${r.id}::${t.id}`]);return<div key={t.id} style={th(cf)}>{t.label}</div>})}
        {rcols.map(([id,label])=><div key={id} style={repTh}>{id==='credit'?'אשראי (א׳)':label}</div>)}
        {board.rows.map(r=>{
          const rf=board.targets.length>0&&board.targets.every(t=>board.cells[`${r.id}::${t.id}`])
          const rr=rep[r.id]||{}
          return(<RF key={r.id}>
            <div style={{display:'flex',alignItems:'center',gap:4,background:rf?'#FBF3D9':C.white,border:`1.5px solid ${rf?C.gold:C.boardLine}`,borderRadius:12,padding:'0 8px',height:54}}>
              <span style={{flex:1,color:C.ink,fontSize:13,fontWeight:800,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{r.name}</span>
              {rf&&<span style={{fontSize:13}}>{'🎉'}</span>}
            </div>
            {board.targets.map(t=>{const done=!!board.cells[`${r.id}::${t.id}`];return<div key={t.id} style={{height:54,borderRadius:12,background:done?C.doneBg:C.pendBg,border:`2px solid ${done?C.doneBd:C.pendBd}`,fontSize:22,display:'flex',alignItems:'center',justifyContent:'center'}}>{done?'✅':'❌'}</div>})}
            {rcols.map(([id])=>{const n=parseInt(rr[id],10)||0;return<div key={id} style={repCell}>{n>0?n:'—'}</div>})}
          </RF>)
        })}
      </div>
    </div>
  )
}

/* ══ QUARTERLY CAPTURE ══ */
function CapQuota({C,data}){
  const f=`'Heebo','Segoe UI',system-ui,Arial,sans-serif`
  const cell={padding:'12px 6px',fontFamily:f,fontWeight:800,fontSize:15,textAlign:'center'}
  const pcol=p=>p>=100?'#2E7D46':p>=50?'#8A6B22':'#B4453C'
  return(
    <div style={{background:C.board,borderRadius:20,padding:14,boxShadow:'0 12px 36px rgba(0,0,0,.4)',width:400}}>
      <div style={{display:'grid',gridTemplateColumns:'minmax(96px,1fr) 80px 80px 68px',gap:6,alignItems:'center'}}>
        <div style={{...cell,textAlign:'right',color:C.ink,fontSize:13,paddingBottom:2}}>{'בנקאי'}</div>
        <div style={{...cell,color:C.ink,fontSize:13,paddingBottom:2}}>{'יעד'}</div>
        <div style={{...cell,color:C.ink,fontSize:13,paddingBottom:2}}>{'ביצוע'}</div>
        <div style={{...cell,color:C.ink,fontSize:13,paddingBottom:2}}>{'%'}</div>
        {data.list.map((x,i)=>(<RF key={i}>
          <div style={{background:'#FBFAF3',border:`1px solid ${C.boardLine}`,borderRadius:10,...cell,textAlign:'right',color:C.ink,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{x.name}</div>
          <div style={{background:'#FBFAF3',border:`1px solid ${C.boardLine}`,borderRadius:10,...cell,color:C.ink}}>{x.target}</div>
          <div style={{background:'#FBFAF3',border:`1px solid ${C.boardLine}`,borderRadius:10,...cell,color:C.ink}}>{x.actual}</div>
          <div style={{background:'#FBFAF3',border:`1px solid ${C.boardLine}`,borderRadius:10,...cell,color:pcol(x.pct)}}>{x.pct}%</div>
        </RF>))}
        <div style={{background:C.gold,borderRadius:10,...cell,textAlign:'right',color:C.panel2}}>{'סה״כ'}</div>
        <div style={{background:C.gold,borderRadius:10,...cell,color:C.panel2}}>{data.totals.target}</div>
        <div style={{background:C.gold,borderRadius:10,...cell,color:C.panel2}}>{data.totals.actual}</div>
        <div style={{background:C.gold,borderRadius:10,...cell,color:C.panel2}}>{data.totals.pct}%</div>
      </div>
    </div>
  )
}

/* ══ SCHEDULE CAPTURE (screenshot layout) ══ */
function CapSched({C,board}){
  const f=`'Heebo','Segoe UI',system-ui,Arial,sans-serif`
  const sc=board.schedule||{}
  const mode=sc.mode||'60'
  const bk=schBucket(sc,mode)
  const slots=schedSlots(mode,bk.extra)
  const nameOf=id=>{const r=(board.rows||[]).find(x=>x.id===id);return r?r.name:''}
  const times=bk.times
  return(
    <div style={{background:C.board,borderRadius:20,padding:14,boxShadow:'0 12px 36px rgba(0,0,0,.4)',width:360}}>
      {slots.map(sl=>{const nm=nameOf(bk.assign[sl.i]);const tv=times[sl.i]??sl.label;return(
        <div key={sl.i} style={{display:'flex',alignItems:'stretch',gap:8,marginBottom:8}}>
          <div style={{flexShrink:0,width:126,background:'#FBFAF3',border:`1px solid ${C.boardLine}`,borderRadius:12,padding:'14px 8px',textAlign:'center',fontFamily:f,fontWeight:800,fontSize:16,color:C.ink,direction:'ltr'}}>{tv}</div>
          <div style={{flex:1,display:'flex',alignItems:'center',justifyContent:'center',background:nm?'#FBF3D9':'#fff',border:`1.5px solid ${nm?C.gold:C.boardLine}`,borderRadius:12,padding:'14px 12px',fontFamily:f,fontWeight:800,fontSize:16,color:nm?C.ink:C.sub,textAlign:'center'}}>{nm||'—'}</div>
        </div>)})}
    </div>
  )
}

/* ══ WEEKLY REPORT CAPTURE ══ */
function CapWeek({C,data}){
  const f=`'Heebo','Segoe UI',system-ui,Arial,sans-serif`
  const cell={padding:'12px 8px',fontFamily:f,fontWeight:800,fontSize:16,textAlign:'center'}
  return(
    <div style={{background:C.board,borderRadius:20,padding:14,boxShadow:'0 12px 36px rgba(0,0,0,.4)',width:380}}>
      <div style={{display:'grid',gridTemplateColumns:'minmax(90px,1fr) 96px 74px',gap:7,alignItems:'center'}}>
        <div style={{...cell,textAlign:'right',color:C.ink,fontSize:13,paddingBottom:2}}>{'בנקאי'}</div>
        <div style={{...cell,color:C.ink,fontSize:13,paddingBottom:2}}>{'אשראי (א׳)'}</div>
        <div style={{...cell,color:C.ink,fontSize:13,paddingBottom:2}}>{'גיוס'}</div>
        {data.list.map((x,i)=>(<RF key={i}>
          <div style={{background:'#FBFAF3',border:`1px solid ${C.boardLine}`,borderRadius:10,...cell,textAlign:'right',color:C.ink,fontSize:15,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{x.name}</div>
          <div style={{background:'#FBFAF3',border:`1px solid ${C.boardLine}`,borderRadius:10,...cell,color:x.credit?'#8A6B22':C.sub}}>{x.credit||0}</div>
          <div style={{background:'#FBFAF3',border:`1px solid ${C.boardLine}`,borderRadius:10,...cell,color:x.recruit?'#2E7D46':C.sub}}>{x.recruit||0}</div>
        </RF>))}
        <div style={{background:C.gold,borderRadius:10,...cell,textAlign:'right',color:C.panel2,fontSize:15}}>{'סה״כ'}</div>
        <div style={{background:C.gold,borderRadius:10,...cell,color:C.panel2}}>{data.totals.credit}</div>
        <div style={{background:C.gold,borderRadius:10,...cell,color:C.panel2}}>{data.totals.recruit}</div>
      </div>
    </div>
  )
}

function Ov({children,onClose}){return<div style={{position:'fixed',inset:0,zIndex:50,background:'rgba(0,0,0,.65)',display:'flex',alignItems:'center',justifyContent:'center',padding:16}} onClick={onClose}><div dir="rtl" onClick={e=>e.stopPropagation()} style={{width:'min(360px,94vw)',background:'#13253C',border:'1px solid #263B54',borderRadius:20,padding:24,maxHeight:'88vh',overflowY:'auto',boxSizing:'border-box',color:'#FBF9F3',fontFamily:`'Heebo','Segoe UI',system-ui,Arial,sans-serif`}}>{children}</div></div>}
