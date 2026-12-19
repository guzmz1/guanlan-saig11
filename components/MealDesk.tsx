"use client"
import React,{useState,useEffect} from 'react'
import {Soup,MessagesSquare,Check,Clock3,ShieldCheck,Send,ChevronRight,SlidersHorizontal,NotebookText,RefreshCw,Utensils,MapPin,Store,Coins,CircleCheck,ArrowRight} from 'lucide-react'
import {example,parseMeal,places,shops,type Command,type Meal,type Card} from '../lib/meal-engine'
const steps=['填写需求','附近询问','确认约定','取餐配送','当面交接','双方互评','已完成']
export type Draft={raw:string;card:Card;radius:number;minimum:number;fresh:boolean}
const samples=[example,'下午5点半前从樱园食堂带一份番茄炒蛋到图书馆正门，跑腿费6积分','中午12点前从桂园食堂带一碗牛肉粉到桂园1栋门口，跑腿费5积分']
export default function MealDesk({draft}:{draft:React.RefObject<Draft|null>}){
 const init=draft.current
 const [m,set]=useState<Meal|null>(null),[raw,input]=useState(init?.raw??example),[card,edit]=useState(init?.card??parseMeal(example))
 const [busy,lock]=useState(true),[err,error]=useState(''),[fresh,reset]=useState(init?.fresh??false)
 const [radius,R]=useState(init?.radius??650),[minimum,F]=useState(init?.minimum??1)
 const [question,ask]=useState<{text:string;cmd:Command}|null>(null)
 const dialog=React.useRef<HTMLDialogElement>(null)
 useEffect(()=>{if(question)dialog.current?.showModal()},[question])
 useEffect(()=>{draft.current={raw,card,radius,minimum,fresh}},[raw,card,radius,minimum,fresh,draft])
 function fill(x:string){input(x);edit(parseMeal(x));error('')}
 const [a,A]=useState(0),[b,B]=useState(0),[min,M]=useState('15'),[ok,O]=useState(true)
 async function refresh(){
 lock(true);error('')
 try {const r=await fetch('/api/meal',{cache:'no-store'}); if(!r.ok)throw Error()
 const {meal}=await r.json();set(meal);if(meal&&!['done','cancel'].includes(meal.phase))reset(false)
 }catch{error("读取任务失败，请重试")}finally{lock(false)}
 }
 useEffect(()=>{refresh()},[])
 async function doIt(cmd:Command){
 if(busy)return
 lock(true);error('')
 try{
 const r=await fetch('/api/meal',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...cmd,seq:m?.log.length,task:m?.id})})
 const j=await r.json()
 if(j.error)throw Error(j.error)
 set(j.meal);reset(false)
 if(innerWidth<901)document.getElementById("meal")?.scrollIntoView({block:"start"})
 }catch(e){error(String(e).replace(/^(Error: *)+/,''))}finally{lock(false)}
 }
 const phase=fresh||!m?'draft':m.phase
 const i=['draft','ask','offer','route','here','rate','done'].indexOf(phase)
 const k=i===0?card:m!.card
 const name=(id:string)=>id==='owner'?'发单主人':id==='STU-01'?'满崽豚':m?.peers.find(x=>x.id===id)?.name||id
 const w=name(m?.winner||'')
 const btn=(label:string,c:Command,q='',secondary=false)=><button type="button" disabled={busy} className={secondary?'sub':'primary'} onClick={()=>{if(q)ask({text:q,cmd:c});else doIt(c)}}>{label}{!secondary&&<ChevronRight size={16}/>}</button>
 const invalid=!k.food.trim()||!k.shop||!k.place||!k.time||!/^\d{1,2}(\.\d{1,2})?$/.test(k.fee)||+k.fee<1||+k.fee>50
 const problem=invalid?'请补全任务卡，跑腿费为 1～50 积分，最多两位小数。':/\d{4}|电话|宿舍|定位|微信|房号/.test(k.food)?'请移除餐品中的个人信息。':''
 const issue=err&&<div className="issue" role="alert">{err} <button onClick={refresh}>同步最新进度</button></div>
 const ticket=<div className="ticket">
 <div className="ticketTop"><strong>{k.food||'待填写餐品'}</strong><span><b>{k.fee||'—'}</b> 积分</span></div>
 <div className="line"><i>取</i><b>{k.shop||"请选择取餐点"}</b></div>
 <div className="line"><i>送</i><b>{k.place||"请选择交接点"}</b></div>
 <div className="deadline"><Clock3 size={16}/>{k.time||'--:--'} 前送达 <span>{i<3?'尚未冻结':i<5?'积分已冻结':'已放款'}</span></div>
 </div>
 const pick=(field:'shop'|'place',list:string[])=><select value={k[field]} onChange={e=>edit({...k,[field]:e.target.value})}><option value="">请选择</option>{list.map(l=><option key={l}>{l}</option>)}</select>
 return <div className="meal" id="meal" tabIndex={-1}>
 <dialog className="manual" ref={dialog} onClose={()=>ask(null)} aria-labelledby="ask">
 <h2 id="ask"><ShieldCheck/>请主人确认</h2><p>{question?.text}</p>{ticket}
 <div className="confirm"><button className="sub" onClick={()=>dialog.current?.close()}>返回检查</button><button className="primary" onClick={()=>{dialog.current?.close();if(question)doIt(question.cmd)}}>确认继续<ArrowRight size={17}/></button></div></dialog>
 <ol className="rail" aria-label="互助进度">{steps.map((t,n)=><li key={n} aria-current={i===n?'step':undefined} className={i===n?'now':n<i?'past':''}><i>{n<i||i===6?<Check size={15}/>:n+1}</i><span>{t}</span></li>)}</ol>
 <div className="mealgrid"><section>
 <h2><Soup/> {i<0?'本次已撤回':i===0?'想吃点什么？':steps[i]} {i===0?<button className="restore" onClick={()=>fill(example)}><RefreshCw size={13}/>恢复示例</button>:<small>{m?.order||'发单方 · 满崽豚'}</small>}</h2>
 {i===0?<><div className="textbox"><textarea maxLength={180} aria-label="一句话求助" value={raw} placeholder="例如，中午12点半从梅园二食堂带一份热干面到梅园3栋门口，跑腿费8积分" onChange={e=>fill(e.target.value)}/>
 <div className="sample">试试{samples.map((x,n)=><button key={x} aria-pressed={raw===x} onClick={()=>fill(x)}>{['热干面','番茄炒蛋','牛肉粉'][n]}</button>)}</div></div>
 <div className="parsed"><CircleCheck size={15}/>{invalid?'请检查下方信息':'已从求助中提取信息'}<span>可直接修改</span></div>
 <div className="fields"><label><Utensils/>餐品<input value={k.food} maxLength={24} placeholder="填写餐品" onChange={e=>edit({...k,food:e.target.value})}/></label>
 <label><Coins/>跑腿费（积分）<input type="number" min="1" max="50" step="0.01" value={k.fee} onChange={e=>edit({...k,fee:e.target.value})}/></label>
 <label><Store/>取餐点{pick('shop',shops)}</label><label><MapPin/>公共交接点{pick('place',places)}</label>
 <label><Clock3/>最晚送达<input type="time" value={k.time} onChange={e=>edit({...k,time:e.target.value})}/></label>
 <details><summary><SlidersHorizontal size={15}/>接单条件<span>{radius} 米内 · 至少 {minimum} 积分</span></summary>
 <p>给模拟接单人预设条件，仍会分别核对时间、意愿和信用。</p>
 <label>最远取餐距离<select value={radius} onChange={e=>R(+e.target.value)}>{[100,300,650].map(n=><option key={n} value={n}>{n} 米</option>)}</select></label>
 <label>最低跑腿费<select value={minimum} onChange={e=>F(+e.target.value)}>{[1,5,10].map(n=><option key={n} value={n}>{n} 积分</option>)}</select></label></details></div>
 </>:<>
 {ticket}

  {i===1&&<><p>现在请扮演接单方，选一位有空的同学同意接单，或逐个婉拒。</p>
 {m!.peers.filter(x=>x.result).slice(-3).map(p=><div className="peer" key={p.id}><b>{p.name} · {p.distance} 米</b>　{p.result}
 {p.rule!=='通过'?<p>{p.rule}</p>:p.result==='待主人确认'&&<div>{btn('同意接单并见面',{action:'accept',peer:p.id},p.name+'的主人，同意按以下条件接单和当面交接吗？')}{btn('婉拒',{action:'reject',peer:p.id},'',true)}</div>}</div>)}
 {!m!.peers.some(x=>x.result==='待主人确认')&&(m!.peers.some(x=>!x.result)?btn('同意询问下一组',{action:'next'},'向下一组发送相同的卡片？'):<p>所有候选均已询问，请撤回后调整条件。</p>)}</>}
 {i===2&&<><p>{w} 的主人已同意。现在请发单主人确认费用、时间和见面地点。</p>{btn('同意见面并冻结 '+k.fee+' 积分',{action:'confirm'},'确认当面交接并冻结以下跑腿费？')}</>}
 {(i===1||i===2)&&btn('撤回求助',{action:'cancel'},'',true)}
 {i===3&&<><p>已冻结积分。{w} 的主人到达约定地点后操作。</p>{btn('接单方 · 已送达',{action:'deliver'})}</>}
 {i===4&&<><p>请发单主人核对餐品。未收到请先不要放款。</p>{btn('确认收货并放款',{action:'pay'},'已收到餐品，确认将积分发给 '+w+'？')}</>}
 {i===5&&<>{[a,b].map((v,n)=><div key={n} className="stars"><p>{n?'接单主人评价发单方':'发单主人评价接单方'}</p>{[1,2,3,4,5].map(j=><button key={j} aria-label={(n?'接单方':'发单方')+j+'星'} onClick={()=>n?B(j):A(j)} style={{color:j<=v?'#d88909':'#94a6b8'}}>★</button>)}</div>)}
 <div className="fields"><label>模拟用时（分钟）<input type="number" value={min} onChange={e=>M(e.target.value)}/></label><label>交接情况<select onChange={e=>O(e.target.value==='准时')} value={ok?'准时':'迟到'}><option>准时</option><option>迟到</option></select></label></div>
 {btn('提交双方互评',{action:'rate',a,b,minutes:Number(min),onTime:ok})}</>}
 {i===6&&<><p>已完成放款与双向评价，信用已更新。</p></>}
 {(i===6||i<0)&&<button className="sub" onClick={()=>{reset(true);error('');A(0);B(0);M('15');O(true)}}>再发一单</button>}
 </>}
 {i!==0&&issue}
 </section>
 {i===0?<section id="messages" className="preview"><h2><NotebookText/>任务卡预览<small className="live">实时同步</small></h2>
 {ticket}
 <div className="advice"><ShieldCheck size={20}/><div><b>对方只会收到任务卡</b><p>原话不会发给同学。每轮最多询问 3 人，双方确认后才冻结跑腿费。</p></div></div>
 {problem&&<p className="issue">{problem}</p>}
 <button className="send" disabled={busy||!!problem} onClick={()=>ask({text:'允许向附近候选人展示这张任务卡吗？暂不冻结积分。',cmd:{action:'start',card:k,radius,minimum}})}><Send size={18}/>同意发送任务卡，询问附近豚豚</button>
 {issue}</section>:<section id="messages" tabIndex={-1}><h2><MessagesSquare/> 协商记录 <small>同屏模拟 · 第 {m?.round} 轮</small></h2>
 <div className="feed" aria-live="polite">{m!.log.slice().reverse().map(e=><article key={e.seq} className={e.from==='STU-01'||e.from==='owner'?'mine':''}><small>#{e.seq}　{name(e.from)} → {name(e.to)}　{new Date(e.at).toLocaleTimeString('zh-CN',{hour12:false})}</small><div>{e.text}</div></article>)}</div>
 <a download="带饭消息记录.json" href={'data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(m!.log,null,2))}>下载协议记录 JSON ↓</a>
 <details><summary>查看最新消息原文</summary><pre>{JSON.stringify(m!.log.at(-1),null,2)}</pre></details>
 </section>}</div></div>
}
