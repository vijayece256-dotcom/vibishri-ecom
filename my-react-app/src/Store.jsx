import {flushSync} from 'react-dom'
import {useState,useEffect,useRef} from 'react'
import {ShoppingBag, ArrowRight,ArrowLeft, Leaf, Menu,X, Plus,Minus, CookingPot, Wheat, Droplet, Amphora, Flame, Sprout, Heart, RotateCcw, Phone, MapPin, Mail, ArrowUpRight} from 'lucide-react'
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome'
import {faWhatsapp} from '@fortawesome/free-brands-svg-icons'
import {products} from './data/mockProducts'
import spices from './blogpic/mainblogpic.jpg'
import curry from './blogpic/pic2.png'
import './store.css'
import {useSubmission} from './useSubmission'

const photos=['Chilli powder','Chicken 65','Chicken masala','Curry Masala','Garam Masala','Kulambu milagai',null,'Malli']
const categories=['All','Spices','Oil','Health Mix','Pickles']
const goods=products.filter(p=>p.availability).map(p=>({...p,group:({10:'Pickles',11:'Health Mix'})[p.id]||'Spices',photo:photos[p.id-1]}))
goods.push({id:'oil',name:'Cooking Oil',group:'Oil'})
const isOrder=()=>['/order','/cart'].includes(location.pathname.replace(/\/$/,''))
const notes={
 1:'Bring a deep red colour and a touch of heat to gravies and stir-fries.',
 2:'A punchy spice blend for crisp, South Indian-style Chicken 65.',
 3:'A warming masala for slow-simmered chicken curry.',
 4:'An everyday blend for vegetable curries and rich gravies.',
 5:'Finish a curry or dal with a fragrant pinch of garam masala.',
 6:'For tangy tamarind kuzhambu and traditional South Indian gravies.',
 7:'Aromatic spices for layered rice and biryani.',
 8:'Ground coriander adds a mellow, earthy note to curries.',
 9:'Golden turmeric for dal, rasam and vegetable dishes.',
 10:'A tangy accompaniment to curd rice and parathas.',
 11:'A pantry staple for a warm bowl of breakfast porridge.',
 13:'Sesame powder to enjoy with hot rice or idli.',
 15:'A drumstick rice mix for a quick lunch.',
 oil:'Choose a half-litre or one-litre bottle in View order.'
}
const gramPrices={50:45,150:119,250:249,500:499}
const oilPrices={500:190,1000:399}
function pricedPack(p,selected){
 const oil=p.id==='oil'
 const prices=oil?oilPrices:gramPrices
 const options=Object.keys(prices).map(Number)
 const size=options.includes(selected)?selected:options[0]
 const format=oil?n=>n===500?'½ litre (500 ml)':'1 litre':n=>n+' g'
 return {...p,name:packName(p)+' · '+format(size),title:packName(p),size,options,format,price:prices[size]}
}
function packName(p){return p.title||p.name.replace(/ - \d+g$/,'')}
const phone='https://wa.me/919566626399'
const photo=name=>'/images/products/'+name+'.png'
import dal from './blogpic/rec2.jpg'
const trio=goods.filter(p=>[1,5,8].includes(p.id)).map(p=>pricedPack(p))
const posts=[
 [dal,'A simple dal tempering','Have your cooked dal ready before you start. Warm a spoonful of ghee in a small pan and add cumin seeds. When they sizzle, stir in sliced garlic and let the edges turn pale brown. Take the pan off the heat before adding a pinch of chilli powder. Pour the tempering over the dal immediately and cover for a minute to keep the aroma in.'],
 [spices,'Keeping spices fragrant','Keep a small jar of each everyday spice near your prep area and store the rest in a cool, dark cupboard. Use a dry spoon and close the lid before you start cooking. Steam from a simmering pot can make the powder clump.'],
 [curry,'When to add garam masala','Once your curry has thickened, turn the heat down and stir in a pinch of garam masala. Cover for a minute so the aroma settles into the sauce. Taste with a spoonful of rice before deciding whether to add more.']
]
function Mill({done}){
 return <svg aria-hidden="true" className="mill" viewBox="0 0 400 500">
 <defs>
 <linearGradient id="copper"><stop stopColor="#351b0c"/><stop offset=".2" stopColor="#a34117"/><stop offset=".42" stopColor="#faf8f6"/><stop offset=".67" stopColor="#a34117"/><stop offset="1" stopColor="#351b0c"/></linearGradient>
 <radialGradient id="hub"><stop stopColor="#faf8f6"/><stop offset="1" stopColor="#351b0c"/></radialGradient>
 </defs>
 <g className="machine">
 <ellipse cx="200" cy="115" rx="101" ry="14" fill="#351b0c" stroke="#faf8f6" strokeWidth="4"/>
 {Array.from({length:39},(_,i)=><g key={i} className="ingredient" style={{animationDelay:i*.041+'s','--start':(i*97%210-105)+'px'}}>
 <g transform={'translate('+(135+i*37%130)+' 115) rotate('+i*57+')'}>
 {i%5===0?<><path d="M-20 -3Q-12 13 17 1Q-4 2 -9 -8Q-15 -13 -20 -3" fill="#ff8735" stroke="#ff8735"/><path d="M-16 -7l-7 -7" stroke="#a34117" strokeWidth="4"/></>:<ellipse rx="6" ry="4" fill={['#ff8735','#351b0c','#a34117','#a34117'][i%4]} stroke="#faf8f6"/>}
 </g></g>)}
 <g fill="url(#copper)" stroke="#faf8f6" strokeWidth="2">
 <path d="M100 115Q200 140 300 115L237 186H163Z"/>
 <rect x="120" y="176" width="160" height="83" rx="18"/>
 <path d="M164 259L184 286H216L236 259Z"/>
 </g>
 {[146,254].map(x=><g key={x} stroke="#351b0c" strokeWidth="4">{[200,212,224,236].map(y=><path key={y} d={'M'+(x-10)+' '+y+'h20'}/>)}</g>)}
 <circle cx="200" cy="217" r="43" fill="#351b0c" stroke="#faf8f6" strokeWidth="4"/>
 <g className="rotor">{Array.from({length:10},(_,i)=><path key={i} d="M200 217Q173 203 200 181Q190 202 207 213Z" transform={'rotate('+36*i+' 200 217)'} fill="#ff8735"/>)}</g>
 <circle cx="200" cy="217" r="12" fill="url(#hub)"/>
 </g>
 {Array.from({length:110},(_,i)=><circle className="powder" key={i} cx={188+i*7%25} cy="286" r={1+i%3} fill={['#ff8735','#ff8735','#a34117'][i%3]} style={{animationDelay:.86+i*.015+'s'}}/>)}
 <g className="packet">
 <path d="M146 341H254L247 476H153Z" fill="#faf8f6" stroke="#faf8f6" strokeWidth="3"/>
 <rect className="spiceFill" x="154" y="347" width="92" height="128" fill="#a34117"/>
 <image href="/images/logo.png" x="151" y="362" width="98" height="88"/>
 <image className="sealed" href={photo(photos[3])} x="113" y="320" width="174" height="174"/>
 </g>
 <rect width="1" height="1" opacity="0" className="finish" onAnimationEnd={done}/>
 </svg>
}
function Showcase({initial}){
 const [slide,set]=useState(0)
 const [playing,play]=useState(()=>initial&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
 return <div className="show">
 {playing&&<Mill done={()=>play(false)}/>}
 <div className="packs" hidden={playing} key={slide}>
 {[[4,3,1],[2,5,0],[7,1,4]][slide].map(i=><img key={i} src={photo(photos[i])} alt={photos[i]}/>)}
 </div>
 <div className="controls">{playing?<button className="replay" onClick={()=>play(false)}>Skip animation</button>:<><button aria-label="Previous spices" onClick={()=>set((slide+2)%3)}><ArrowLeft/></button>
 {[0,1,2].map(i=><span key={i} className={slide===i?'active':''}/>)}
 <button aria-label="Next spices" onClick={()=>set((slide+1)%3)}><ArrowRight/></button><button className="replay" onClick={()=>{set(0);play(true)}}><RotateCcw/> Replay</button></>}</div></div>
}
export default function Store(){
 const notesDialog=useRef(null)
 const [note,selectNote]=useState(posts[0])
 const initial=!location.hash&&location.pathname==='/'
 const [group,filter]=useState('All')
 const [menu,toggle]=useState(false)
 const [cart,save]=useState(()=>JSON.parse(sessionStorage.getItem('vibi-bag')||'{}'))
 const [customer,setCustomer]=useState({name:'',mobile:'',address:''})
 function updateCustomer(e){
   const {name,value}=e.target
   const digits=value.replace(/[^0-9]/g,'')
   const valid=name==='mobile'? /^(?:91|0)?[6-9]\d{9}$/.test(digits)&&/^[+0-9 ()-]+$/.test(value):value.trim().length>0
   e.target.setCustomValidity(valid?'':name==='mobile'?'Enter a valid 10-digit Indian mobile number.':'Please fill in this field.')
   setCustomer(old=>({...old,[name]:value}))
 }
 const drawer=useRef(null)
 const orderBody=useRef(null)
 const [atFooter,setAtFooter]=useState(false)
 useEffect(()=>{
   const observer=new IntersectionObserver(([entry])=>setAtFooter(entry.isIntersecting))
   observer.observe(document.getElementById('contact'))
   return ()=>observer.disconnect()
 },[])
 function openOrder(){
   toggle(false)
   drawer.current.showModal()
   orderBody.current.scrollTop=0
 }
 function closeOrder(){drawer.current.close()}
 useEffect(()=>{
   if(isOrder()){
     history.replaceState(null,'','/#shop')
     openOrder()
   }
 },[])
 const [sizes,setSizes]=useState(()=>JSON.parse(sessionStorage.getItem('vibi-sizes')||'{}'))
 useEffect(()=>{sessionStorage.setItem('vibi-sizes',JSON.stringify(sizes))},[sizes])
 function pickSize(id,n){setSizes(old=>({...old,[id]:n}))}
 const catalog=goods.map(p=>pricedPack(p,sizes[p.id]))
 const trioSizeChanged=trio.some(p=>cart[p.id]&&pricedPack(p,sizes[p.id]).size!==p.size)
 function addTrio(){
   if(trioSizeChanged){
     openOrder()
     return
   }
   save(old=>{
     const next={...old}
     for(const p of trio) next[p.id]=(old[p.id]||0)+1
     return next
   })
   openOrder()
 }
 const lines=catalog.filter(p=>cart[p.id]>0)
 const total=lines.reduce((sum,p)=>sum+p.price*cart[p.id],0)
 const count=lines.reduce((sum,p)=>sum+cart[p.id],0)
 const submission=useSubmission(cart,lines,()=>{
   save({})
   setSizes({})
   setCustomer({name:'',mobile:'',address:''})
 })
 const message=['Order ID: '+submission.id,'Hello Vibisri Homemade Spices! I would like to order:',
   ...lines.map(p=>p.name+' × '+cart[p.id]+' — ₹'+p.price*cart[p.id]),
   'Subtotal: ₹'+total,'',
   'Name: '+customer.name.trim(),
   'Mobile: '+customer.mobile.trim(),
   'Delivery address: '+customer.address.trim(),'',
   'Please confirm availability, delivery charges and final total.'].join('\n')
 useEffect(()=>{sessionStorage.setItem('vibi-bag',JSON.stringify(cart))},[cart])
 useEffect(()=>{
 const id=location.hash.slice(1)||({'/products':'shop','/blog':'blog','/recipe':'blog','/blog-page':'blog'})[location.pathname]
 if(id)document.getElementById(id)?.scrollIntoView()
 
 },[])
 function change(id,n){if(cart[id]===1&&n===-1)pickSize(id,null);save(old=>({...old,[id]:Math.min(999,Math.max(0,(old[id]||0)+n))}))}
 function quantity(p){return <div className="qty"><button aria-label={'Decrease '+packName(p)} onClick={()=>change(p.id,-1)}><Minus/></button>{cart[p.id]}<button aria-label={'Increase '+packName(p)} onClick={()=>change(p.id,1)}><Plus/></button></div>}

 const amount='₹'+total
 function checkout(e){
   e.preventDefault()
   if(count){
     flushSync(()=>submission.launch())
     window.open(phone+'?text='+encodeURIComponent(message),'_blank','noopener,noreferrer')
   }
 }
 useEffect(()=>{
   if(submission.stage==='ask'&&!drawer.current.open)drawer.current.showModal()
   if(submission.stage)drawer.current.scrollTop=0
 },[submission.stage])
 const order=<dialog ref={drawer} onCancel={e=>{if(submission.busy)e.preventDefault()}} onClose={()=>{submission.dismiss();setCustomer({name:'',mobile:'',address:''})}} aria-label={submission.stage?'Order confirmation':'Your order'} className={submission.stage?'confirmationPopup':'drawer'} onClick={e=>{if(!submission.busy&&e.target===e.currentTarget)closeOrder()}}>
 {submission.stage?<div className="sentCheck" key={submission.stage} role="status">
   <span>Vibisri · {submission.id}</span>
   {submission.stage==='done'?<>
     <h2>{submission.tracking?'Order submitted':'Thank you for sending'}</h2>
     <p>Please wait for the shop to confirm availability and delivery on WhatsApp.</p>
     <button className="send" onClick={closeOrder}>Continue shopping</button>
   </>:<>
     <h2>Did you send your order?</h2>
     <p>{count} {count===1?'item':'items'} · {amount}</p>
     <p>Tap Yes only after sending the WhatsApp message. The shop will confirm your order separately.</p>
     {submission.error&&<p role="alert">{submission.error}</p>}
     <button className="send" disabled={submission.busy} onClick={submission.confirm}>{submission.busy?'Saving…':submission.error?'Retry saving':'Yes, I sent it'}</button>
     <button className="back" disabled={submission.busy} onClick={submission.edit}>{customer.name?'Review or send again':'Review order'}</button>
     <button className="back" disabled={submission.busy} onClick={closeOrder}>Close</button>
   </>}
 </div>:<div className="review">
   <div className="row"><h1>Your order</h1><button aria-label="Close order" onClick={closeOrder}><X/></button></div>
   <div className="orderBody" ref={orderBody} tabIndex={0} aria-label="Order details" role="region">
   {count?<><p>Review your items, then send your order on WhatsApp to confirm availability and delivery.</p>
   {lines.map(p=><div className="orderLine" key={p.id}>
     <div>{packName(p)}<span>{'₹'+p.price+' each'}</span></div>
     {quantity(p)}<strong>{'₹'+p.price*cart[p.id]}</strong>
     <div className="packSizes" role="group" aria-label={packName(p)+' pack size'}>
       {p.options.map(n=><button key={n} aria-pressed={p.size===n} onClick={()=>pickSize(p.id,n)}>{p.format(n)}</button>)}
     </div>
   </div>)}
   <div className="row sum"><span>Total</span>{amount}</div>
   <form className="delivery" id="delivery" onSubmit={checkout}>
     <h2>Delivery details</h2>
     <label>Full name<input name="name" autoComplete="name" required maxLength={80} value={customer.name} onChange={updateCustomer}/></label>
     <label>Mobile number<input type="tel" name="mobile" autoComplete="tel" inputMode="tel" required maxLength={20} placeholder="10-digit mobile number" value={customer.mobile} onChange={updateCustomer}/></label>
     <label>Delivery address<textarea name="address" autoComplete="street-address" required rows={3} maxLength={400} placeholder="House number, street, city and PIN code" value={customer.address} onChange={updateCustomer}/></label>
   </form>
   <p className="privacy">After tapping Send in WhatsApp, switch back to this tab and tap “Yes, I sent it”. {submission.tracking?'We record order items and a browser ID for shop reports.':''} Delivery details go to WhatsApp only.</p>
   <section className="preview"><h2>WhatsApp message preview</h2>{message}</section>
   </>:<p>Your order is empty.</p>}
   </div>
   <div className="orderActions">
   {submission.pending&&<button className="pendingBtn" onClick={submission.reopen}>Already sent on WhatsApp? Confirm here</button>}
   {count>0&&<button type="submit" form="delivery" className="send"><FontAwesomeIcon icon={faWhatsapp}/> Place order on WhatsApp</button>}
   <button className="back" onClick={closeOrder}><ArrowLeft/> Continue shopping</button></div>
 </div>}</dialog>
 function preventWordSelection(event){
   if(event.detail>1 && !event.target.closest('input,textarea,[contenteditable=true],button,a')){
     event.preventDefault()
   }
 }
 return <div id="home" onMouseDown={preventWordSelection} className={count?'hasOrder':''}>
 <header><a href="#home"><img src="/images/logo.png" alt="Vibisri"/></a>
 <nav className={menu?'open':''} onClick={()=>toggle(false)}><a href="#home">Home</a><a href="#shop">Shop</a><a href="#story">Our Story</a><a href="#blog">Kitchen Notes</a><a href="#contact">Contact</a></nav>
 <div className="right"><strong>Vibisri <small>Homemade Spices</small></strong><button className="bag" aria-label={'Cart, '+count+' items'} onClick={openOrder}><ShoppingBag/><b>{count}</b></button><button className="menu" aria-label="Menu" onClick={()=>toggle(!menu)}>{menu?<X/>:<Menu/>}</button></div></header>
 <main><div className="hero"><div className="copy">
 <label><Sprout/> Vibisri Homemade Spices</label>
 <h1>Authentic taste.<br/><em>Made at home.</em></h1>
 <p>Discover homemade spices, oils, health mixes and pickles that bring the flavours of South India to your kitchen.</p>
 <div className="actions"><a className="cta" href="#shop">Shop Now <ArrowRight/></a><a href={phone} target="_blank" rel="noreferrer"><FontAwesomeIcon icon={faWhatsapp}/> Chat on WhatsApp</a></div></div>
 <div className="flecks" aria-hidden="true">{Array.from({length:54},(_,i)=><i key={i} style={{left:(i*37%100)+'%',top:(i*71%100)+'%',animationDelay:-i*.72+'s'}}/>)}</div>
 <Showcase initial={initial}/></div>
 <div className="strip" aria-hidden="true"><div>{Array.from({length:6},(_,i)=><span key={i}>Homemade Spices ✦ Traditional Recipes ✦ Cooking Oils ✦ Health Mix ✦ Homemade Pickles ✦ </span>)}</div></div>
 <section id="shop"><label><Leaf/> Our Collection</label><h2>Shop our favourites</h2>
 <div className="filters">{categories.map((c,i)=>{const Icon=[Heart,Flame,Droplet,Wheat,Amphora][i];return <button key={c} aria-pressed={group===c} onClick={()=>filter(c)}><Icon/>{c}</button>})}</div>
 <div className="grid">{catalog.filter(p=>group==='All'||p.group===group).map(p=>{
 const Icon=({Oil:Droplet,Pickles:Amphora,'Health Mix':Wheat})[p.group]||CookingPot
 return <article key={p.id}><div className="product">{p.photo?<img loading="lazy" alt={p.name} src={photo(p.photo)}/>:<><Icon/>{p.group}</>}</div><h3>{p.name}</h3><p>{notes[p.id]}</p><div className="row"><strong>{'₹'+p.price}</strong>{cart[p.id]?quantity(p):<button className="add" onClick={()=>change(p.id,1)}>Add <Plus/></button>}</div></article>})}</div></section>
 <section className="feature">
 <div className="trio">{trio.map(p=><img key={p.id} loading="lazy" src={photo(p.photo)} alt={p.name}/>)}</div>
 <div><label>Featured collection</label><h2>Everyday spice trio</h2>
 <p>{trio.map(p=>p.name).join(' · ')}</p>
 <button className="cta" onClick={addTrio}>{trioSizeChanged?'Review pack sizes':'Add all three · ₹'+trio.reduce((sum,p)=>sum+p.price,0)} <Plus/></button></div>
 </section>
 <section id="story"><img src={spices} alt="Ground spices in wooden spoons"/><div><label>Our Story</label><h2>From our kitchen to yours</h2><p>At Vibisri, we make the blends we reach for at home, from the chilli powder in a weekday kuzhambu to the masala in a Sunday chicken curry. Our collection brings those South Indian kitchen staples together in one place.</p><a className="cta" href="#shop">Explore the shop <ArrowRight/></a></div></section>
 <section id="blog">
 <label>From our kitchen</label><h2>Kitchen Notes</h2>
 <div className="posts">{posts.map(post=><button className="noteCard" key={post[1]} aria-haspopup="dialog" onClick={()=>{
   selectNote(post)
   notesDialog.current.showModal()
   notesDialog.current.scrollTop=0
 }}>
   <img src={post[0]} alt=""/>
   <span>{post[1]}<ArrowUpRight/></span>
 </button>)}</div>
 </section>
 <dialog ref={notesDialog} aria-labelledby="notesTitle" onClick={e=>{if(e.target===e.currentTarget)e.currentTarget.close()}}>
 <div className="noteBody">
   <button aria-label="Close note" onClick={()=>notesDialog.current.close()}><X/></button>
   <img src={note[0]} alt=""/>
   <h2 id="notesTitle">{note[1]}</h2><p>{note[2]}</p>
 </div></dialog></main>
 <footer id="contact">
 <div className="footGrid">
 <div><a href="#home"><img src="/images/logo.png" alt="Vibisri"/></a>
 <h3>Vibisri Homemade Spices</h3>
 <span className="licence">FSSAI Lic. No. 22422140000196</span></div>
 <div><h3>Products</h3>{categories.slice(1).map(c=><a key={c} href="#shop" onClick={()=>filter(c)}>{c}</a>)}</div>
 <div><h3>Contact us</h3>
 <a href="tel:+919566934011"><Phone/>+91 95669 34011</a>
 <a href={phone}><FontAwesomeIcon icon={faWhatsapp}/>Chat on WhatsApp</a>
 {import.meta.env.VITE_CONTACT_EMAIL&&<a href={'mailto:'+import.meta.env.VITE_CONTACT_EMAIL}><Mail/>{import.meta.env.VITE_CONTACT_EMAIL}</a>}
 </div>
 <div><h3>Address</h3><address><MapPin/><span>12, Sample Street,<br/>Kumarapalayam, Namakkal,<br/>Tamil Nadu 638183, India</span></address></div>
 </div>
 <div className="footBase"><span>© {new Date().getFullYear()} Vibisri Homemade Spices</span></div>
 </footer>
 {order}
 {count>0&&!atFooter&&<aside className="orderBar">
 <div aria-live="polite"><strong>{amount}</strong><span>{count} {count===1?'item':'items'} · Order via WhatsApp</span></div>
 <button onClick={submission.pending?submission.reopen:openOrder}>{submission.pending?'Confirm order':'View order'}</button>
 </aside>}
 </div>
}

