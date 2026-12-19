import {useEffect,useRef} from 'react'
import {ArrowRight,CookingPot,Leaf,Wheat} from 'lucide-react'
import spices from '../assets/store/whole-spices.webp'
import ownerPortrait from '../assets/store/owner-placeholder.webp'
import vijayPortrait from '../assets/store/vijay.webp'
import logo from '../assets/store/logo.webp'
import './AboutStore.css'

export function SpiceArtwork({aboveFold=false}){
 const loading=aboveFold?'eager':'lazy'
 return <div className="spiceArtwork" aria-hidden="true">
   <img className="spiceArt spiceArtFirst" src={spices} alt="" loading={loading} decoding="async"/>
   <img className="spiceArt spiceArtSecond" src={spices} alt="" loading={loading} decoding="async"/>
   <span className="spiceArtLogo"><img src={logo} alt=""/></span>
 </div>
}

export default function AboutStore(){
 const page=useRef(null)
 useEffect(()=>{
   const observer=new IntersectionObserver(entries=>{
     for(const {target,isIntersecting} of entries){
       if(!isIntersecting)continue
       target.classList.add('aboutEntered')
       observer.unobserve(target)
     }
   },{threshold:.18})
   for(const section of page.current.querySelectorAll('.aboutReveal'))observer.observe(section)
   return ()=>observer.disconnect()
 },[])

 return <main className="aboutPage" ref={page}>
   <section className="aboutHero" aria-labelledby="aboutTitle">
     <div className="aboutHeroText">
       <p className="aboutEyebrow">Vibishri Masala · About Us</p>
       <h1 id="aboutTitle">No compromise<br/>on what we eat.</h1>
       <p className="aboutTamil" lang="ta">கலப்படம் இல்லா உணவு, அதுவே நம் கனவு.</p>
       <p className="aboutTranslation">Food free from adulteration. That is our dream.</p>
     </div>
     <SpiceArtwork aboveFold/>
   </section>

   <section className="aboutPeople" aria-labelledby="peopleTitle">
     <h2 id="peopleTitle">The people behind Vibishri</h2>
     <article className="aboutProfile aboutReveal">
       <figure className="aboutPortrait aboutOwner">
         <img src={ownerPortrait} alt="" loading="lazy" decoding="async"/>
         <figcaption>Illustrative placeholder</figcaption>
       </figure>
       <div className="aboutProfileCopy">
         <p className="aboutEyebrow">Owner</p>
         <h3>Chitra Selva Kumar</h3>
         <p>Chitra Selva Kumar leads Vibishri Masala with a simple idea. The food we make for other families should meet the same standard as the food we cook for our own.</p>
         <p>Our handmade masalas, podis, pickles and mixes bring familiar South Indian flavours to everyday meals, from a pot of rasam to a spoon of podi beside hot idlis.</p>
       </div>
     </article>
     <article className="aboutProfile aboutProfileReverse aboutReveal aboutFromRight">
       <figure className="aboutPortrait aboutVijay">
         <img src={vijayPortrait} alt="Portrait of Vijay" loading="lazy" decoding="async"/>
       </figure>
       <div className="aboutProfileCopy">
         <p className="aboutEyebrow">Co-founder</p>
         <h3>Vijay</h3>
         <p>Vijay helps bring Vibishri’s home-style food to more kitchens. Together with Chitra, he helps customers discover the range and choose blends and mixes they can use in their everyday cooking.</p>
       </div>
     </article>
   </section>

   <section className="aboutPromise aboutReveal" aria-labelledby="promiseTitle">
     <div>
       <h2 id="promiseTitle">No shortcuts in our kitchen</h2>
       <p>We prepare our range by hand in the home style, without added colours or chemical preservatives. The colour and aroma come from the ingredients we cook with.</p>
     </div>
     <ul>
       <li><CookingPot aria-hidden="true"/> Handmade</li>
       <li><Leaf aria-hidden="true"/> No added colours</li>
       <li><Wheat aria-hidden="true"/> No chemical preservatives</li>
     </ul>
   </section>

   <section className="aboutBenefits aboutReveal aboutFromRight" aria-labelledby="benefitsTitle">
     <h2 id="benefitsTitle">What spices and health mixes bring to the table</h2>
     <div className="aboutBenefitsGrid">
       <div><h3>Spices for everyday flavour</h3><p>Chilli brings heat, coriander adds an earthy aroma, and turmeric gives dishes a golden colour. A small amount can bring depth to dal, vegetables and gravies.</p></div>
       <div><h3>Mixes for breakfast variety</h3><p>Millet and black urad dal mixes give you more ways to vary your breakfast. Our dosa and paniyaram mixes are pantry options for mornings when you want familiar home-style food with less prep.</p></div>
     </div>
     <a className="cta" href="/#shop">Explore the shop <ArrowRight aria-hidden="true"/></a>
   </section>
 </main>
}
