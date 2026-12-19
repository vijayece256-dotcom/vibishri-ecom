// Paste into a private, spreadsheet-bound Apps Script project.
const TZ='Asia/Kolkata'
const STATES=['Submitted','Confirmed','Delivered','Cancelled']
const NAMES={1:'Chilli Powder',2:'Chicken 65 Masala',3:'Chicken Masala',4:'Curry Masala',5:'Garam Masala',6:'Kulambu Milagau Powder',7:'Biryani Masala',8:'Coriander Powder',9:'Turmeric Powder',10:'Mango Pickle',11:'Health Mix',13:'Ellu Powder',15:'Murungakai Rice Mix',oil:'Cooking Oil'}
const PRICES={50:45,150:119,250:249,500:499}
const OIL={500:190,1000:399}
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
function parseOrder(data){
 const {id,visitor,items}=data
 if(typeof id!=='string'||!/^VBS-[A-F0-9]{20}$/.test(id)||typeof visitor!=='string'||!/^[A-F0-9]{20}$/.test(visitor))throw Error('ID')
 if(!Array.isArray(items)||!items.length||items.length>14)throw Error('Items')
 let total=0,packs=0
 const seen=new Set()
 const labels=items.map(({id,size,qty})=>{
   if(!(id==='oil'||Number.isInteger(id))||!NAMES[id]||seen.has(id))throw Error('Product')
   seen.add(id)
   const price=(id==='oil'?OIL:PRICES)[size]
   if(!Number.isInteger(size)||!price||!Number.isInteger(qty)||qty<1||qty>999)throw Error('Size or quantity')
   total+=price*qty
   packs+=qty
   return NAMES[id]+' '+size+(id==='oil'?' ml':' g')+' × '+qty
 })
 return [new Date(),id,'B-'+visitor,labels.join('\n'),total,'Submitted',packs]
}
function reply(id){
 return ContentService.createTextOutput(JSON.stringify({id})).setMimeType(ContentService.MimeType.JSON)
}
function doPost(e){
 const lock=LockService.getScriptLock()
 try{
   if(e.postData.contents.length>4096)return reply(null)
   const row=parseOrder(JSON.parse(e.postData.contents))
   lock.waitLock(10000)
   const sheet=SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('book')).getSheetByName('Orders')
   const old=sheet.getRange('B:B').createTextFinder(row[1]).matchEntireCell(true).findNext()
   if(old)return reply(sheet.getRange(old.getRow(),4).getValue()===row[3]?row[1]:null)
   sheet.appendRow(row)
   sheet.getRange(sheet.getLastRow(),6).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(STATES,true).setAllowInvalid(false).build())
   SpreadsheetApp.flush()
   return reply(row[1])
 }catch{return reply(null)}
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
