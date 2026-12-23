import {useEffect,useRef,useState} from 'react'

const endpoint=import.meta.env.VITE_ORDER_WEB_APP_URL?.trim() || 'https://script.google.com/macros/s/AKfycbzG_LPlDh8UsILcFHobOPZcGSJTUvGtu8jA8SjkkimNoS94wLYt4v8i0K025UDWKC-4/exec'
const key='vibi-submission'
export const FIRST_ORDER_MINIMUM=300
export const firstOrderDiscount=subtotal=>subtotal/10
export function normalizeMobile(value){
 if(!/^[+0-9 ()-]+$/.test(value))return ''
 return value.replace(/\D/g,'').match(/^(?:91|0)?([6-9]\d{9})$/)?.[1]||''
}
function identifier(){
 const bytes=crypto.getRandomValues(new Uint8Array(10))
 return Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('').toUpperCase()
}
function visitorId(){
 let visitor=localStorage.getItem('vibi-visitor')
 if(!visitor){
   visitor=identifier()
   localStorage.setItem('vibi-visitor',visitor)
 }
 return visitor
}
async function requestOrder(data,signal){
 const response=await fetch(endpoint,{
   method:'POST',body:JSON.stringify(data),credentials:'omit',signal
 })
 if(!response.ok)throw Error('Order service unavailable')
 return response.json()
}
export async function checkFirstOrderOffer(mobile,id,signal){
 const result=await requestOrder({action:'offer',id,visitor:visitorId(),mobile},signal)
 if(typeof result.eligible!=='boolean')throw Error('Offer check unavailable')
 return result.eligible
}

export function useSubmission(cart,lines,clear){
 const items=lines.map(p=>p.combo
   ? {combo:p.combo,products:p.products.map(product=>product.id),qty:cart[p.id]}
   : {id:p.id,size:p.size,qty:cart[p.id]})
 const signature=JSON.stringify(items)
 const [record,setRecord]=useState(()=>JSON.parse(sessionStorage.getItem(key)||'null'))
 const [stage,setStage]=useState(()=>record?.pending&&record.signature===signature?'ask':'')
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState('')
 const lock=useRef(false)
 const [draft,setDraft]=useState(identifier)
 const pending=Boolean(record?.pending && record.signature===signature && stage!=='done')
 const id=record && (pending||stage==='done')?record.id:'VBS-'+draft
 const awaitingReturn=useRef(false)
 useEffect(()=>{
   function resume(){
     if(!awaitingReturn.current||document.visibilityState==='hidden')return
     awaitingReturn.current=false
     setStage('ask')
   }
   window.addEventListener('focus',resume)
   window.addEventListener('pageshow',resume)
   document.addEventListener('visibilitychange',resume)
   return ()=>{
     window.removeEventListener('focus',resume)
     window.removeEventListener('pageshow',resume)
     document.removeEventListener('visibilitychange',resume)
   }
 },[])


 useEffect(()=>{
   if(record&&record.signature!==signature&&stage!=='done'){
     sessionStorage.removeItem(key)
     setRecord(null)
     setDraft(identifier())
     setError('')
   }
 },[record,signature,stage])

 async function prepare(mobile,applyOffer){
   return requestOrder({action:'prepare',id,visitor:visitorId(),mobile,applyOffer,checkoutItems:items},AbortSignal.timeout(15000))
 }
 function launch(prepared,mobile){
   const next={id,signature,pending:true,prepared:Boolean(prepared),total:prepared?.total}
   if(!prepared)next.mobile=mobile
   sessionStorage.setItem(key,JSON.stringify(next))
   awaitingReturn.current=true
   setRecord(next)
   setError('')
   setStage('ask')
 }
 function dismiss(){
   awaitingReturn.current=false
   if(stage==='done'){
     setRecord(null)
     setDraft(identifier())
   }
   setStage('')
 }
 async function confirm(){
   if(lock.current)return
   awaitingReturn.current=false
   lock.current=true
   setBusy(true)
   setError('')
   try{
     const payload=record?.prepared?{action:'confirm'}:{catalogItems:items,mobile:record?.mobile}
     const result=await requestOrder({...payload,id,visitor:visitorId()},AbortSignal.timeout(15000))
     if(result.id!==id)throw Error('Unconfirmed')
     sessionStorage.removeItem(key)
     sessionStorage.removeItem('vibi-bag')
     sessionStorage.removeItem('vibi-sizes')
     clear()
     setStage('done')
   }catch{
     setError('Could not verify the tracking entry. Retry saving with the same ID. No need to resend WhatsApp.')
   }finally{
     lock.current=false
     setBusy(false)
   }
 }
 function edit(){awaitingReturn.current=false;setStage('')}
 return {id,stage,busy,error,prepare,launch,confirm,dismiss,edit,pending,preparedTotal:pending?record.total:undefined,reopen:()=>setStage('ask')}
}


