import {useEffect,useRef,useState} from 'react'

const endpoint=import.meta.env.VITE_ORDER_WEB_APP_URL?.trim() || 'https://script.google.com/macros/s/AKfycbwoSNfgE3UB5AubcuEs9zZOG4HHBezD-9BNEb9s3XfnxJLQzW5fjh0uYyNY74Imblan/exec'
const key='vibi-submission'
function identifier(){
 const bytes=crypto.getRandomValues(new Uint8Array(10))
 return Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('').toUpperCase()
}

export function useSubmission(cart,lines,clear){
 const items=lines.map(p=>({id:p.id,size:p.size,qty:cart[p.id]}))
 const signature=JSON.stringify(items)
 const [record,setRecord]=useState(()=>JSON.parse(sessionStorage.getItem(key)||'null'))
 const [stage,setStage]=useState(()=>record?.pending&&record.signature===signature?'ask':'')
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState('')
 const lock=useRef(false)
 const [draft,setDraft]=useState(identifier)
 const id=record?.signature===signature||stage==='done'?record.id:'VBS-'+draft

 useEffect(()=>{
   if(record&&record.signature!==signature&&stage!=='done'){
     sessionStorage.removeItem(key)
     setRecord(null)
     setDraft(identifier())
     setError('')
   }
 },[record,signature,stage])

 function launch(){
   const next={id,signature,pending:true}
   sessionStorage.setItem(key,JSON.stringify(next))
   setRecord(next)
   setError('')
   setStage('ask')
 }
 function dismiss(){
   if(stage==='done'){
     setRecord(null)
     setDraft(identifier())
   }
   setStage('')
 }
 async function confirm(){
   if(lock.current)return
   lock.current=true
   setBusy(true)
   setError('')
   try{
     if(endpoint){
       let visitor=localStorage.getItem('vibi-visitor')
       if(!visitor){
         visitor=identifier()
         localStorage.setItem('vibi-visitor',visitor)
       }
       const response=await fetch(endpoint,{
         method:'POST',body:JSON.stringify({id,visitor,items}),
         credentials:'omit',signal:AbortSignal.timeout(15000)
       })
       if(!response.ok||(await response.json()).id!==id)throw Error('Unconfirmed')
     }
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
 return {tracking:Boolean(endpoint),id,stage,busy,error,launch,confirm,dismiss,edit:()=>setStage('')}
}


