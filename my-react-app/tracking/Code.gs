// Paste into a private, spreadsheet-bound Apps Script project.
const TZ='Asia/Kolkata'
const STATES=['Submitted','Confirmed','Delivered','Cancelled']
const FIRST_ORDER_MINIMUM=300
const REGULAR_ORDER_MINIMUM=250
const COMBO_PACK_SIZE=50
const COMBO_PACK_COUNT=3
const COMBOS={
 podi:['Podi Combo',[19,20,21,13,15,22,14,23,24,25]],
 masala:['Masala Combo',[4,5,6,8,9,17,18]],
 'non-veg':['Non-Veg Combo',[2,3,12,4,5,6,8,9],[3,2,12]]
}
const CHECKOUT_HOLD_MS=24*60*60*1000
// Orderable products and pack prices from src/data/shopCatalog.js.
const CATALOG={
 2:["Chicken 65 Masala",{"50":30,"100":60,"250":150}],
 3:["Chicken Masala",{"50":35,"100":70,"250":175}],
 4:["Kari Masala",{"50":38,"100":75,"250":185}],
 5:["Garam Masala",{"50":45,"100":90,"250":220}],
 6:["Kuzhambu Chilli Powder",{"50":38,"100":75,"250":185}],
 8:["Coriander Powder",{"50":17,"100":34,"250":85}],
 9:["Turmeric Powder",{"50":13,"100":26,"250":65}],
 12:["Mutton Masala",{"50":32,"100":64,"250":160}],
 17:["Rasam Powder",{"50":40,"100":80,"250":200}],
 18:["Kootu Powder",{"50":25,"100":50,"250":125}],
 19:["Idli Podi",{"50":30,"100":60,"250":150}],
 20:["Paruppu Sadham Podi",{"50":30,"100":60,"250":150}],
 21:["Curry Leaves Sadham Podi",{"50":28,"100":56,"250":140}],
 13:["Sesame Sadham Podi",{"50":28,"100":56,"250":140}],
 15:["Drumstick Sadham Podi",{"50":26,"100":52,"250":130}],
 22:["Moringa Leaves Sadham Podi",{"50":28,"100":56,"250":140}],
 23:["Vallarai Sadham Podi",{"50":28,"100":56,"250":140}],
 24:["Pirandai Sadham Podi",{"50":35,"100":70,"250":175}],
 25:["Mudakathan Keerai Sadham Podi",{"50":35,"100":70,"250":175}],
 26:["Multi Grains Mix",{"250":125,"500":250,"1000":500}],
 27:["Black Urad Mix",{"250":125,"500":250,"1000":500}],
 28:["Red Sorghum Koozh Mix",{"250":45,"500":90,"1000":180}],
 29:["White Sorghum Koozh Mix",{"250":45,"500":90,"1000":180}],
 30:["Multi Grains Dosa Mix",{"250":55,"500":110,"1000":220}],
 31:["Multi Grains Chapathi Mix",{"250":65,"500":130,"1000":260}],
 10:["Mango Pickle",{"200":100}],
 32:["Garlic Pickle",{"200":120}],
 33:["Onion Pickle",{"200":90}],
 34:["Nellikai Pickle",{"200":80}],
 35:["Banana Flower Pickle",{"200":75}],
 36:["Lemon Pickle",{"200":60}],
 37:["Vallarai Thokku",{"200":80}],
 38:["Pirandai Thokku",{"200":100}],
 39:["Curry Leaves Thokku",{"200":80}]
}
function setup(){
 const book=SpreadsheetApp.getActiveSpreadsheet()
 const email=Session.getEffectiveUser().getEmail()
 if(!email)throw Error('Run setup as the owner')
 PropertiesService.getScriptProperties().setProperties({book:book.getId(),email})
 book.setSpreadsheetTimeZone(TZ)
 const sheet=book.getSheetByName('Orders')||book.insertSheet('Orders')
 if(sheet.getLastRow()===0){
   sheet.appendRow(['Submitted IST','Order ID','Browser ID','Products','Subtotal INR','Status','Packs'])
   sheet.setFrozenRows(1)
   sheet.getRange('A1:G1').setBackground('#331c11').setFontColor('#ffffff').setFontWeight('bold')
   sheet.setColumnWidths(1,3,208)
   sheet.setColumnWidth(4,420)
   sheet.getRange('D:D').setWrap(true)
   sheet.getRange('A2:A').setNumberFormat('yyyy-mm-dd hh:mm:ss')
 }
 checkoutSheet(book,sheet)
 const dash=book.getSheetByName('Dashboard')||book.insertSheet('Dashboard')
 dash.getRange('A1:B8').setValues([
 ['All orders','Live totals'],['Order requests','=COUNTA(Orders!B2:B)'],
 ['Distinct browsers','=IFERROR(COUNTUNIQUE(FILTER(Orders!C2:C,Orders!C2:C<>"")),0)'],
 ...STATES.map(s=>[s,'=COUNTIF(Orders!F2:F,"'+s+'")']),
 ['Confirmed sales INR','=SUMIF(Orders!F2:F,"Confirmed",Orders!E2:E)+SUMIF(Orders!F2:F,"Delivered",Orders!E2:E)']
 ])
 dash.setColumnWidths(1,2,200)
 ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()==='dailyReport').forEach(t=>ScriptApp.deleteTrigger(t))
 ScriptApp.newTrigger('dailyReport').timeBased().everyDays(1).atHour(8).inTimezone(TZ).create()
}
function validOrderIdentity({id,visitor}){
 return typeof id==='string'&&/^VBS-[A-F0-9]{20}$/.test(id)&&typeof visitor==='string'&&/^[A-F0-9]{20}$/.test(visitor)
}
function parseCombo(type,products){
 if(!Object.prototype.hasOwnProperty.call(COMBOS,type))throw Error('Combo')
 if(!Array.isArray(products)||products.length!==COMBO_PACK_COUNT||new Set(products).size!==COMBO_PACK_COUNT)throw Error('Combo packs')
 const [name,allowedProducts,mainProducts]=COMBOS[type]
 if(mainProducts&&!products.some(id=>mainProducts.includes(id)))throw Error('Combo selection')
 const sorted=products.slice().sort((a,b)=>a-b)
 let price=0
 const names=sorted.map(id=>{
   if(!Number.isInteger(id)||!allowedProducts.includes(id)||!CATALOG[id]?.[1][COMBO_PACK_SIZE])throw Error('Combo product')
   price+=CATALOG[id][1][COMBO_PACK_SIZE]
   return CATALOG[id][0]
 })
 return {key:[type,...sorted].join(':'),price,label:name+' ('+COMBO_PACK_COUNT+' × '+COMBO_PACK_SIZE+' g: '+names.join(', ')+')'}
}
function parseOrder(data){
 const {id,visitor}=data
 const items=data.catalogItems===undefined?data.items:data.catalogItems
 if(!validOrderIdentity(data))throw Error('ID')
 if(!Array.isArray(items)||!items.length)throw Error('Items')
 let total=0,packs=0
 const seen=new Set()
 let hasRegularPacks=false
 const labels=items.map(({id,size,qty,combo,products})=>{
   if(!Number.isInteger(qty)||qty<1||qty>999)throw Error('Quantity')
   if(combo!==undefined){
     const box=parseCombo(combo,products)
     if(seen.has(box.key))throw Error('Duplicate combo')
     seen.add(box.key)
     total+=box.price*qty
     packs+=COMBO_PACK_COUNT*qty
     return box.label+' × '+qty
   }
   if(!Number.isInteger(id)||seen.has(id))throw Error('Product')
   const [name,prices]=CATALOG[id]||[]
   if(!name)throw Error('Product')
   seen.add(id)
   const price=prices[size]
   if(!Number.isInteger(size)||size<=COMBO_PACK_SIZE||!price)throw Error('Pack size')
   hasRegularPacks=true
   total+=price*qty
   packs+=qty
   return name+' '+size+' g × '+qty
 })
 if(hasRegularPacks&&total<=REGULAR_ORDER_MINIMUM)throw Error('Order minimum')
 return [new Date(),id,'B-'+visitor,labels.join('\n'),total,'Submitted',packs]
}
function reply(data){
 return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON)
}
function checkoutSheet(book,orders){
 if(!orders.getRange('H1').getValue()){
   orders.getRange('E1').setValue('Order Total INR')
   orders.getRange('H1:I1').setValues([['Mobile Key','Discount INR']])
 }
 const checkouts=book.getSheetByName('Pending WhatsApp')||book.insertSheet('Pending WhatsApp')
 if(checkouts.getLastRow()===0){
   checkouts.appendRow(['Order ID','Browser ID','Mobile Key','Products','Subtotal INR','Discount INR','Packs','Prepared IST'])
   checkouts.setFrozenRows(1)
 }
 return checkouts
}
function mobileKey(value,properties){
 if(typeof value!=='string'||!/^[6-9]\d{9}$/.test(value))throw Error('Mobile')
 let secret=properties.getProperty('mobileKeySecret')
 if(!secret){
   secret=Utilities.getUuid()+Utilities.getUuid()
   properties.setProperty('mobileKeySecret',secret)
 }
 return 'M-'+Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(value,secret))
}
function findRows(sheet,column,value){
 const last=sheet.getLastRow()
 if(last<2)return []
 return sheet.getRange(2,column,last-1,1).createTextFinder(value).matchCase(true).matchEntireCell(true).findAll().map(cell=>cell.getRow())
}
function firstOrderEligible(orders,checkouts,id,browser,key){
 if(findRows(orders,8,key).length)return false
 return !findRows(checkouts,3,key).some(index=>{
   const [pendingId,pendingBrowser,,,,,,prepared]=checkouts.getRange(index,1,1,8).getValues()[0]
   return (pendingId!==id||pendingBrowser!==browser)&&Date.now()-prepared.getTime()<CHECKOUT_HOLD_MS
 })
}
function appendOrder(sheet,row){
 sheet.appendRow(row)
 sheet.getRange(sheet.getLastRow(),6).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(STATES,true).setAllowInvalid(false).build())
}
function handleCheckout(data,orders,checkouts,properties){
 const {id,visitor,action}=data
 const browser='B-'+visitor
 const [saved]=findRows(orders,2,id)
 const [pending]=findRows(checkouts,1,id)
 const checkout=pending?checkouts.getRange(pending,1,1,8).getValues()[0]:null
 if(action==='confirm'){
   if(saved)return {id:orders.getRange(saved,3).getValue()===browser?id:null}
   if(!checkout||checkout[1]!==browser)throw Error('Checkout')
   const [,,key,labels,subtotal,discount,packs,prepared]=checkout
   if(discount&&Date.now()-prepared.getTime()>=CHECKOUT_HOLD_MS&&!firstOrderEligible(orders,checkouts,id,browser,key)){
     throw Error('Offer expired')
   }
   appendOrder(orders,[new Date(),id,browser,labels,Math.round((subtotal-discount)*100)/100,'Submitted',packs,key,discount])
   checkouts.deleteRow(pending)
   return {id}
 }
 const key=mobileKey(data.mobile,properties)
 const eligible=!saved&&firstOrderEligible(orders,checkouts,id,browser,key)
 if(action==='offer')return {eligible}
 if(action!=='prepare'||!Array.isArray(data.checkoutItems)||typeof data.applyOffer!=='boolean'||saved||(checkout&&checkout[1]!==browser)){
   throw Error('Checkout')
 }
 const [,,,labels,subtotal,,packs]=parseOrder({...data,catalogItems:data.checkoutItems})
 if(data.applyOffer&&(!eligible||subtotal<=FIRST_ORDER_MINIMUM))return {eligible:false}
 const discount=data.applyOffer?subtotal/10:0
 const row=[id,browser,key,labels,subtotal,discount,packs,new Date()]
 if(pending)checkouts.getRange(pending,1,1,row.length).setValues([row])
 else checkouts.appendRow(row)
 return {id,discount,total:Math.round((subtotal-discount)*100)/100}
}
function doPost(e){
 const lock=LockService.getScriptLock()
 try{
   if(e.postData.contents.length>4096)return reply({id:null})
   const data=JSON.parse(e.postData.contents)
   if(!validOrderIdentity(data))return reply({id:null})
   lock.waitLock(10000)
   const properties=PropertiesService.getScriptProperties()
   const book=SpreadsheetApp.openById(properties.getProperty('book'))
   const orders=book.getSheetByName('Orders')
   let result
   if(data.action){
     result=handleCheckout(data,orders,checkoutSheet(book,orders),properties)
   }else{
     const row=parseOrder(data)
     const [old]=findRows(orders,2,row[1])
     if(!old){
       if(data.mobile){
         checkoutSheet(book,orders)
         row.push(mobileKey(data.mobile,properties),0)
       }
       appendOrder(orders,row)
     }
     result={id:!old||orders.getRange(old,4).getValue()===row[3]?row[1]:null}
   }
   SpreadsheetApp.flush()
   return reply(result)
 }catch{return reply({id:null})}
 finally{if(lock.hasLock())lock.releaseLock()}
}
function dailyReport(){
 const {book,email}=PropertiesService.getScriptProperties().getProperties()
 const orders=SpreadsheetApp.openById(book)
 const day=d=>Utilities.formatDate(d,TZ,'yyyy-MM-dd')
 const yesterday=day(new Date(Date.now()-86400000))
 const all=orders.getSheetByName('Orders').getDataRange().getValues().slice(1)
 const rows=all.filter(r=>r[0] instanceof Date&&day(r[0])===yesterday)
 const sales=list=>list.reduce((n,r)=>n+(['Confirmed','Delivered'].includes(r[5])?r[4]:0),0)
 const body=['Orders submitted on '+yesterday+' IST, current status','Requests: '+rows.length,
 'Distinct browsers: '+new Set(rows.map(r=>r[2])).size,...STATES.map(s=>s+': '+rows.filter(r=>r[5]===s).length),
 'Confirmed sales for these orders: INR '+sales(rows),'All-time confirmed sales: INR '+sales(all),
 'Sales count confirmed and delivered orders once, excluding delivery.',
 'Verify submitted IDs against WhatsApp before confirming.',orders.getUrl()].join('\n')
 MailApp.sendEmail(email,'Vibisri order summary – '+yesterday,body)
}
