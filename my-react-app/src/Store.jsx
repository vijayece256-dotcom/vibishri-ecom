import { flushSync } from 'react-dom'
import { useState, useEffect, useRef, useSyncExternalStore } from 'react'
import { ShoppingBag, ArrowRight, ArrowLeft, ChevronDown, Leaf, Menu, X, Plus, Minus, Trash2, CookingPot, Wheat, Amphora, Flame, Sprout, Heart, RotateCcw, Phone, MapPin, Mail, ArrowUpRight, Truck, ShieldCheck } from 'lucide-react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons'
import { shopCatalog } from './data/shopCatalog'
import { COMBO_PACK_COUNT, COMBO_PACK_SIZE, REGULAR_ORDER_MINIMUM, comboChoices, comboTypes, makeCombo, readCombo } from './data/shopCombos'
import spices from './assets/store/spices.webp'
import curry from './assets/store/curry.webp'
import dal from './assets/store/dal.webp'
import chicken from './assets/store/chicken.webp'
import logo from './assets/store/logo.webp'
import orderPackaging from './assets/store/order-packaging.jpg'
import './store.css'
import AboutStore, { SpiceArtwork } from './pages/AboutStore'
import { checkFirstOrderOffer, FIRST_ORDER_MINIMUM, firstOrderDiscount, normalizeMobile, useSubmission } from './useSubmission'

const categoryIcons = { All: Heart, Spices: Flame, 'Malt & Mixes': Wheat, Pickles: Amphora }
const categories = Object.keys(categoryIcons)
const productImages = import.meta.glob('./assets/store/products/*.webp', { eager: true, query: '?url', import: 'default' })
const shopImage = (name, width = 256) => productImages['./assets/store/products/' + name + '-' + width + '.webp']
function ShopImage({ name, alt = '', sizes, loading = 'lazy', fetchPriority }) {
  const small = shopImage(name)
  const large = shopImage(name, 512)
  return <img src={small} srcSet={small + ' 256w, ' + large + ' 512w'} sizes={sizes} alt={alt} loading={loading} decoding="async" fetchPriority={fetchPriority} />
}
const isOrder = () => ['/order', '/cart'].includes(location.pathname.replace(/\/$/, ''))
function pricedPack(p, selected) {
  const options = Object.keys(p.prices).map(Number).filter(size => size > COMBO_PACK_SIZE)
  const size = options.includes(selected) ? selected : options[0]
  return { ...p, size, options, price: p.prices[size] }
}
const formatSize = size => size === 1000 ? '1 kg' : size + ' g'
const packLabel = p => p.name + ' · ' + (p.combo ? COMBO_PACK_COUNT + ' × ' + formatSize(COMBO_PACK_SIZE) : formatSize(p.size))
const comboContents = p => p.products.map(product => product.name).join(', ')
const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 2 })
const emptyCustomer = { name: '', mobile: '', address: '' }
const storyOfferKey = 'vibi-story-offer-seen'
function shopColumns() {
  return matchMedia('(max-width: 820px)').matches ? 2 : matchMedia('(max-width: 1080px)').matches ? 3 : 4
}
function subscribeToShopColumns(listener) {
  const breakpoints = [matchMedia('(max-width: 820px)'), matchMedia('(max-width: 1080px)')]
  breakpoints.forEach(query => query.addEventListener('change', listener))
  return () => breakpoints.forEach(query => query.removeEventListener('change', listener))
}
const phone = 'https://wa.me/919566626399'
const showcaseSlides = [[5, 4, 2], [3, 6, 9], [8, 2, 5]].map(ids => ids.map(id => shopCatalog.find(p => p.id === id)))
const posts = [
  [dal, 'A simple dal tempering', 'Have your cooked dal ready before you start. Warm a spoonful of ghee in a small pan and add cumin seeds. When they sizzle, stir in sliced garlic and let the edges turn pale brown. Take the pan off the heat before adding a pinch of chilli powder. Pour the tempering over the dal immediately and cover for a minute to keep the aroma in.', 'Recipes'],
  [spices, 'Keeping spices fragrant', 'Keep a small jar of each everyday spice near your prep area and store the rest in a cool, dark cupboard. Use a dry spoon and close the lid before you start cooking. Steam from a simmering pot can make the powder clump.', 'Spice guides'],
  [curry, 'When to add garam masala', 'Once your curry has thickened, turn the heat down and stir in a pinch of garam masala. Cover for a minute so the aroma settles into the sauce. Taste with a spoonful of rice before deciding whether to add more.', 'Spice guides'],
  [chicken, 'Chicken 65 with curry leaves', 'Coat bite-size chicken pieces with Chicken 65 masala and a little lemon juice. Fry in batches until the coating is crisp and the chicken is cooked through. Serve with fried curry leaves, sliced onion and a lemon wedge.', 'Recipes'],
  [null, 'Three ways to serve idli podi', 'Mix podi with sesame oil for a dip, toss warm mini idlis with a spoonful for a lunchbox, or scatter a small amount over hot dosa before folding it. Taste as you go so the podi suits the rest of the meal.', 'Spice guides'],
  [null, 'A breakfast rotation with millet mixes', 'Start the week with dosa and tomato chutney. Use a paniyaram mix later in the week and stir chopped onions and curry leaves into the batter. Follow the pack directions for mixing and resting, then serve with your usual chutney or sambar.', 'Breakfast ideas']
]
const noteTopics = [['All notes', CookingPot], ['Recipes', Flame], ['Spice guides', Leaf], ['Breakfast ideas', Wheat]]
function Mill({ done }) {
  return <svg aria-hidden="true" className="mill" viewBox="0 0 400 500">
    <defs>
      <linearGradient id="copper"><stop stopColor="#351b0c" /><stop offset=".2" stopColor="#a34117" /><stop offset=".42" stopColor="#faf8f6" /><stop offset=".67" stopColor="#a34117" /><stop offset="1" stopColor="#351b0c" /></linearGradient>
      <radialGradient id="hub"><stop stopColor="#faf8f6" /><stop offset="1" stopColor="#351b0c" /></radialGradient>
    </defs>
    <g className="machine">
      <ellipse cx="200" cy="115" rx="101" ry="14" fill="#351b0c" stroke="#faf8f6" strokeWidth="4" />
      {Array.from({ length: 39 }, (_, i) => <g key={i} className="ingredient" style={{ animationDelay: i * .025 + 's', '--start': (i * 97 % 210 - 105) + 'px' }}>
        <g transform={'translate(' + (135 + i * 37 % 130) + ' 115) rotate(' + i * 57 + ')'}>
          {i % 5 === 0 ? <><path d="M-20 -3Q-12 13 17 1Q-4 2 -9 -8Q-15 -13 -20 -3" fill="#ff8735" stroke="#ff8735" /><path d="M-16 -7l-7 -7" stroke="#a34117" strokeWidth="4" /></> : <ellipse rx="6" ry="4" fill={['#ff8735', '#351b0c', '#a34117', '#a34117'][i % 4]} stroke="#faf8f6" />}
        </g></g>)}
      <g fill="url(#copper)" stroke="#faf8f6" strokeWidth="2">
        <path d="M100 115Q200 140 300 115L237 186H163Z" />
        <rect x="120" y="176" width="160" height="83" rx="18" />
        <path d="M164 259L184 286H216L236 259Z" />
      </g>
      {[146, 254].map(x => <g key={x} stroke="#351b0c" strokeWidth="4">{[200, 212, 224, 236].map(y => <path key={y} d={'M' + (x - 10) + ' ' + y + 'h20'} />)}</g>)}
      <circle cx="200" cy="217" r="43" fill="#351b0c" stroke="#faf8f6" strokeWidth="4" />
      <g className="rotor">{Array.from({ length: 10 }, (_, i) => <path key={i} d="M200 217Q173 203 200 181Q190 202 207 213Z" transform={'rotate(' + 36 * i + ' 200 217)'} fill="#ff8735" />)}</g>
      <circle cx="200" cy="217" r="12" fill="url(#hub)" />
    </g>
    {Array.from({ length: 110 }, (_, i) => <circle className="powder" key={i} cx={188 + i * 7 % 25} cy="286" r={1 + i % 3} fill={['#ff8735', '#ff8735', '#a34117'][i % 3]} style={{ animationDelay: .54 + i * .009 + 's' }} />)}
    <g className="packet">
      <path d="M146 341H254L247 476H153Z" fill="#faf8f6" stroke="#faf8f6" strokeWidth="3" />
      <rect className="spiceFill" x="154" y="347" width="92" height="128" fill="#a34117" />
      <image href={logo} x="151" y="362" width="98" height="88" />
      <image className="sealed" href={shopImage('curry-masala')} x="113" y="320" width="174" height="174" />
    </g>
    <rect width="1" height="1" opacity="0" className="finish" onAnimationEnd={done} />
  </svg>
}
function Showcase({ initial }) {
  const [slide, set] = useState(0)
  const [playing, play] = useState(() => initial && !matchMedia('(prefers-reduced-motion: reduce)').matches)
  const prioritize = initial || location.hash === '#home'
  return <div className="show">
    {playing && <Mill done={() => play(false)} />}
    <div className="packs" hidden={playing} key={slide}>
      {showcaseSlides[slide].map((p, i) => <ShopImage key={p.id} name={p.photo} alt={p.name} sizes="(max-width: 820px) min(55vw, 300px), min(27vw, 49svh)" loading={prioritize ? 'eager' : 'lazy'} fetchPriority={prioritize && i === 1 ? 'high' : undefined} />)}
    </div>
    <div className="controls">{playing ? <button className="replay" onClick={() => play(false)}>Skip animation</button> : <><button aria-label="Previous spices" onClick={() => set((slide + 2) % 3)}><ArrowLeft /></button>
      {[0, 1, 2].map(i => <span key={i} className={slide === i ? 'active' : ''} />)}
      <button aria-label="Next spices" onClick={() => set((slide + 1) % 3)}><ArrowRight /></button><button className="replay" onClick={() => { set(0); play(true) }}><RotateCcw /> Replay</button></>}</div></div>
}
function ComboShop({ onAdd }) {
  const dialog = useRef(null)
  const [type, setType] = useState(comboTypes[0])
  const [selection, setSelection] = useState(type.defaults)
  const [openSlot, setOpenSlot] = useState(null)
  const combo = makeCombo(type, selection)

  function customize(option) {
    setType(option)
    setSelection(option.defaults.map((id, slot) => comboChoices(option, slot).some(product => product.id === id) ? id : ''))
    setOpenSlot(null)
    dialog.current.showModal()
  }

  return <section id="combos" className="comboShop" aria-labelledby="comboTitle">
    <h2 id="comboTitle">50 g Combo Boxes</h2>
    <p>Choose three different 50 g packs. The box price is the sum of the packs you pick.</p>
    <div className="comboGrid">
      {comboTypes.map(option => {
        const available = comboChoices(option).length >= COMBO_PACK_COUNT && comboChoices(option, 0).length > 0
        const suggested = makeCombo(option, option.defaults)
        const examples = (option.mainProducts || option.defaults).map(id => shopCatalog.find(product => product.id === id))
        return <article className="comboCard" key={option.id}>
          <div className="comboPacks" aria-hidden="true">
            {examples.map(product => <ShopImage key={product.id} name={product.photo} sizes="80px" />)}
          </div>
          <h3>{option.name}</h3>
          <p>{option.mainProducts
            ? 'Choose Chicken Masala, Chicken 65 Masala, or Mutton Masala, then add two more packs.'
            : examples.map(product => product.name).join(', ')}</p>
          {!available ? <span className="stockStatus">Out of stock</span> :
            <button type="button" className="add" aria-haspopup="dialog" onClick={() => customize(option)}>
              {suggested ? 'Customize · ' + rupees.format(suggested.price) : 'Choose your packs'}
              <Plus aria-hidden="true" />
            </button>}
        </article>
      })}
    </div>
    <dialog className="comboDialog" ref={dialog} aria-labelledby="comboDialogTitle">
      <form onSubmit={event => {
        event.preventDefault()
        if (!combo) return
        dialog.current.close()
        onAdd(combo)
      }}>
        <div className="row">
          <h2 id="comboDialogTitle">{type.name}</h2>
          <button type="button" aria-label="Close combo builder" onClick={() => dialog.current.close()}><X /></button>
        </div>
        <div className="comboDialogBody">
          {selection.map((id, index) => {
            const choices = comboChoices(type, index)
            const selected = choices.find(product => product.id === id)
            const slotLabel = (index === 0 && type.mainProducts ? 'Chicken or mutton masala' : 'Pack ' + (index + 1)) + ' · 50 g'
            const optionsId = 'combo-pack-options-' + index
            return <div className="comboSlot" key={index}>
              <button type="button" className="comboSlotButton" aria-expanded={openSlot === index} aria-controls={optionsId} onClick={() => setOpenSlot(current => current === index ? null : index)}>
                <span><small>{slotLabel}</small>{selected?.name || 'Choose a product'}</span>
                <ChevronDown aria-hidden="true" />
              </button>
              <fieldset id={optionsId} className="comboOptions" aria-label={slotLabel} hidden={openSlot !== index}>
                {choices.map(product => <label className="comboOption" key={product.id}>
                  <input type="radio" name={optionsId} value={product.id} checked={id === product.id}
                    disabled={id !== product.id && selection.includes(product.id)}
                    onChange={() => setSelection(current => current.map((pack, slot) => slot === index ? product.id : pack))} />
                  <span>{product.name}</span>
                  <span>{rupees.format(product.prices[COMBO_PACK_SIZE])}</span>
                </label>)}
              </fieldset>
            </div>
          })}
        </div>
        <button type="submit" className="send" disabled={!combo}>{combo ? 'Add combo · ' + rupees.format(combo.price) : 'Choose three packs'}</button>
      </form>
    </dialog>
  </section>
}
export default function Store() {
  const aboutPage = location.pathname.replace(/\/$/, '') === '/about-us'
  const homeHref = aboutPage ? '/' : '#home'
  const shopHref = aboutPage ? '/#shop' : '#shop'
  const blogHref = aboutPage ? '/#blog' : '#blog'
  const notesDialog = useRef(null)
  const storySection = useRef(null)
  const offerDialog = useRef(null)
  const [note, selectNote] = useState(posts[0])
  const [noteTopic, setNoteTopic] = useState('All notes')
  useEffect(() => {
    if (aboutPage) document.title = 'About Us | Vibishri Homemade Spices'
  }, [aboutPage])
  useEffect(() => {
    const story = storySection.current
    if (!story || sessionStorage.getItem(storyOfferKey)) return
    let timer
    let storyVisible = false
    function scheduleOffer() {
      clearTimeout(timer)
      if (!storyVisible) return
      timer = setTimeout(() => {
        if (document.querySelector('dialog[open]')) return
        offerDialog.current.showModal()
        sessionStorage.setItem(storyOfferKey, 'true')
        observer.disconnect()
        window.removeEventListener('scroll', scheduleOffer)
      }, 350)
    }
    const observer = new IntersectionObserver(([entry]) => {
      storyVisible = entry.intersectionRatio >= .25
      scheduleOffer()
    }, { rootMargin: '-72px 0px 0px', threshold: .25 })
    observer.observe(story)
    window.addEventListener('scroll', scheduleOffer, { passive: true })
    return () => {
      clearTimeout(timer)
      observer.disconnect()
      window.removeEventListener('scroll', scheduleOffer)
    }
  }, [])
  const initial = !location.hash && location.pathname === '/'
  const [landsOnShop] = useState(() => location.hash === '#shop' || location.pathname === '/products')
  const [group, setGroup] = useState(() => {
    const category = new URLSearchParams(location.search).get('category')
    return categories.includes(category) ? category : 'All'
  })
  const [page, setPage] = useState(0)
  const [playShopEntrance, setPlayShopEntrance] = useState(true)
  const columns = useSyncExternalStore(subscribeToShopColumns, shopColumns)
  const shopGrid = useRef(null)
  const animatedRows = useRef(new Set())
  useEffect(() => {
    if (aboutPage || !playShopEntrance || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        const row = entry.target
        animatedRows.current.add(row.dataset.row)
        row.classList.add('shopRowEntered')
        if (row.contains(document.activeElement)) row.classList.add('shopRowFocused')
        observer.unobserve(row)
      }
    }, { threshold: .35 })
    for (const row of shopGrid.current.children) {
      if (!animatedRows.current.has(row.dataset.row)) observer.observe(row)
    }
    return () => observer.disconnect()
  }, [aboutPage, columns, playShopEntrance])
  function filter(category) {
    if (category === group) return
    setPlayShopEntrance(false)
    setGroup(category)
    setPage(0)
  }
  const [menu, toggle] = useState(false)
  const [cart, save] = useState(() => JSON.parse(sessionStorage.getItem('vibi-bag') || '{}'))
  const [orderBarDismissed, setOrderBarDismissed] = useState(() => sessionStorage.getItem('vibi-order-bar-hidden') === 'true')
  const bagButton = useRef(null)
  useEffect(() => {
    if (orderBarDismissed) sessionStorage.setItem('vibi-order-bar-hidden', 'true')
    else sessionStorage.removeItem('vibi-order-bar-hidden')
  }, [orderBarDismissed])
  const [customer, setCustomer] = useState(emptyCustomer)
  const [orderError, setOrderError] = useState('')
  const [preparing, setPreparing] = useState(false)
  const checkoutLock = useRef(false)
  const [whatsappLink, setWhatsappLink] = useState('')
  function updateCustomer(e) {
    const { name, value } = e.target
    const valid = name === 'mobile' ? Boolean(normalizeMobile(value)) : value.trim().length > 0
    e.target.setCustomValidity(valid ? '' : name === 'mobile' ? 'Enter a valid 10-digit Indian mobile number.' : 'Please fill in this field.')
    if (name === 'mobile' && normalizeMobile(value) !== normalizeMobile(customer.mobile)) {
      setAppliedOffer('')
      setEligibility(null)
      setOrderError('')
    }
    setCustomer(old => ({ ...old, [name]: value }))
  }
  const drawer = useRef(null)
  const orderBody = useRef(null)
  const [atFooter, setAtFooter] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setAtFooter(entry.isIntersecting))
    observer.observe(document.getElementById('contact'))
    return () => observer.disconnect()
  }, [])
  function openOrder() {
    toggle(false)
    drawer.current.showModal()
    orderBody.current.scrollTop = 0
  }
  function closeOrder() { drawer.current.close() }
  useEffect(() => {
    if (isOrder()) {
      history.replaceState(null, '', '/#shop')
      openOrder()
    }
  }, [])
  const [sizes, setSizes] = useState(() => JSON.parse(sessionStorage.getItem('vibi-sizes') || '{}'))
  useEffect(() => { sessionStorage.setItem('vibi-sizes', JSON.stringify(sizes)) }, [sizes])
  function pickSize(id, n) { setSizes(old => ({ ...old, [id]: n })) }
  const catalog = shopCatalog.map(p => pricedPack(p, sizes[p.id]))
  const filtered = catalog.filter(p => group === 'All' || p.group === group)
  const pageSize = columns * 3
  const pageCount = Math.ceil(filtered.length / pageSize)
  const currentPage = Math.min(page, pageCount - 1)
  const visible = filtered.slice(currentPage * pageSize, (currentPage + 1) * pageSize)
  function goToPage(nextPage) {
    setPlayShopEntrance(false)
    setPage(nextPage)
    shopGrid.current.focus({ preventScroll: true })
    shopGrid.current.scrollIntoView()
  }
  function addCombo(combo) {
    change(combo.id, 1)
    openOrder()
  }
  const regularLines = catalog.filter(p => p.available && cart[p.id] > 0).map(p => {
    // Older carts defaulted to 50 g when no explicit size was saved.
    const legacyPack = p.prices[COMBO_PACK_SIZE] && (sizes[p.id] == null || sizes[p.id] === COMBO_PACK_SIZE)
    return legacyPack ? { ...p, size: COMBO_PACK_SIZE, price: p.prices[COMBO_PACK_SIZE] } : p
  })
  const comboLines = Object.keys(cart).filter(key => cart[key] > 0 && key.includes(':')).map(readCombo).filter(Boolean)
  const lines = [...regularLines, ...comboLines]
  const subtotal = lines.reduce((sum, p) => sum + p.price * cart[p.id], 0)
  const count = lines.reduce((sum, p) => sum + cart[p.id], 0)
  const legacyPackIds = new Set(regularLines.filter(p => p.size === COMBO_PACK_SIZE).map(p => p.id))
  const hasLegacyPack = legacyPackIds.size > 0
  const checkoutBlocked = hasLegacyPack || (regularLines.length > 0 && subtotal <= REGULAR_ORDER_MINIMUM)
  const checkoutNotice = hasLegacyPack
    ? 'Choose a larger size for each 50 g single pack in your cart, or remove it and build a combo.'
    : 'Carts with regular packs must total more than ' + rupees.format(REGULAR_ORDER_MINIMUM) + '.'
  const submission = useSubmission(cart, lines, () => {
    save({})
    setSizes({})
    setCustomer(emptyCustomer)
    setAppliedOffer('')
    setWhatsappLink('')
  })
  const mobile = normalizeMobile(customer.mobile)
  const offerKey = mobile ? submission.id + ':' + mobile : ''
  const [eligibility, setEligibility] = useState(null)
  const [appliedOffer, setAppliedOffer] = useState('')
  const mobileEligibility = offerKey && eligibility?.key === offerKey ? eligibility : null
  const offerEligible = Boolean(mobileEligibility?.eligible && subtotal > FIRST_ORDER_MINIMUM)
  const repeatMobile = mobileEligibility?.eligible === false && !mobileEligibility.unavailable
  const discount = offerEligible && appliedOffer === offerKey ? firstOrderDiscount(subtotal) : 0
  const total = Math.round((subtotal - discount) * 100) / 100
  const amount = rupees.format(total)
  useEffect(() => {
    if (!offerKey) return
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const eligible = await checkFirstOrderOffer(mobile, submission.id, AbortSignal.any([controller.signal, AbortSignal.timeout(10000)]))
        if (!controller.signal.aborted) setEligibility({ key: offerKey, eligible })
      } catch {
        if (!controller.signal.aborted) setEligibility({ key: offerKey, eligible: false, unavailable: true })
      }
    }, 350)
    return () => { clearTimeout(timer); controller.abort() }
  }, [offerKey, mobile, submission.id])
  let offerStatus = 'Enter your mobile number to check eligibility.'
  if (!count) offerStatus = 'Add items to your order to get started.'
  else if (repeatMobile) offerStatus = 'This mobile number is already associated with an order.'
  else if (mobileEligibility?.unavailable) offerStatus = 'The eligibility check is temporarily unavailable.'
  else if (mobile && !mobileEligibility) offerStatus = 'Checking mobile number…'
  else if (mobileEligibility?.eligible && subtotal <= FIRST_ORDER_MINIMUM) offerStatus = 'Your subtotal must be over ₹' + FIRST_ORDER_MINIMUM + '.'
  else if (discount) offerStatus = 'You save ' + rupees.format(discount) + '.'
  else if (offerEligible) offerStatus = 'Available for this mobile number.'
  const checkoutOffer = <div className="checkoutOffer" data-ineligible={repeatMobile}>
    <div>
      <strong>Flat 10% off your first order</strong>
      <span>On orders over ₹{FIRST_ORDER_MINIMUM}</span>
      <span id="checkoutOfferStatus" role="status">{offerStatus}</span>
    </div>
    <button type="button" aria-describedby="checkoutOfferStatus" aria-pressed={Boolean(discount)} disabled={!offerEligible} onClick={() => { setAppliedOffer(discount ? '' : offerKey); setOrderError('') }}>{discount ? 'Remove offer' : 'Apply offer'}</button>
  </div>
  const message = ['Order ID: ' + submission.id, 'Hello Vibishri Homemade Spices! I would like to order:',
  ...lines.map(p => packLabel(p) + ' × ' + cart[p.id] + ' — ' + rupees.format(p.price * cart[p.id]) + (p.combo ? '\n  ' + comboContents(p) : '')),
  'Subtotal: ' + rupees.format(subtotal),
  ...(discount ? ['First order discount (10%): −' + rupees.format(discount)] : []),
  'Order total: ' + amount, '',
  'Name: ' + customer.name.trim(),
  'Mobile: ' + customer.mobile.trim(),
  'Delivery address: ' + customer.address.trim(), '',
    'Please confirm availability, delivery charges and final total.'].join('\n')
  useEffect(() => { sessionStorage.setItem('vibi-bag', JSON.stringify(cart)) }, [cart])
  useEffect(() => {
    const id = location.hash.slice(1) || ({ '/products': 'shop', '/blog': 'blog', '/recipe': 'blog', '/blog-page': 'blog' })[location.pathname]
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })

  }, [])
  function removeProduct(id) {
    if (typeof id === 'number') pickSize(id, null)
    save(current => {
      const next = { ...current }
      delete next[id]
      return next
    })
    if (drawer.current.open) orderBody.current?.focus({ preventScroll: true })
  }
  function change(id, n) {
    if (cart[id] === 1 && n === -1) {
      removeProduct(id)
      return
    }
    if (n > 0 && !cart[id]) setOrderBarDismissed(false)
    save(old => ({ ...old, [id]: Math.min(999, Math.max(0, (old[id] || 0) + n)) }))
  }
  function quantity(p) { return <div className="qty"><button aria-label={'Decrease ' + p.name} onClick={() => change(p.id, -1)}><Minus /></button>{cart[p.id]}<button aria-label={'Increase ' + p.name} onClick={() => change(p.id, 1)}><Plus /></button></div> }

  async function checkout(e) {
    e.preventDefault()
    if (!count || checkoutBlocked || !mobile || checkoutLock.current) return
    checkoutLock.current = true
    setPreparing(true)
    setOrderError('')
    const chat = window.open('about:blank', '_blank')
    if (chat) chat.opener = null
    try {
      let prepared
      try {
        prepared = await submission.prepare(mobile, Boolean(discount))
      } catch (error) {
        if (discount || comboLines.length) throw error
      }
      if (discount && prepared?.eligible === false) {
        setEligibility({ key: offerKey, eligible: false })
        setAppliedOffer('')
        setOrderError('This mobile number no longer qualifies. Review the updated total before placing your order.')
        chat?.close()
        return
      }
      if (prepared?.id !== submission.id || prepared.total !== total || prepared.discount !== discount) {
        if (discount || comboLines.length) throw Error('Order total could not be verified')
        prepared = null
      }
      const url = phone + '?text=' + encodeURIComponent(message)
      flushSync(() => {
        setWhatsappLink(chat && !chat.closed ? '' : url)
        submission.launch(prepared, mobile)
      })
      if (chat && !chat.closed) chat.location.replace(url)
    } catch {
      chat?.close()
      setOrderError(comboLines.length ? 'We couldn’t verify your combo order. Please try again.' : 'We couldn’t verify the discount. Try again or remove the offer to order at the regular price.')
    } finally {
      checkoutLock.current = false
      setPreparing(false)
    }
  }
  useEffect(() => {
    if (submission.stage === 'ask' && !drawer.current.open) drawer.current.showModal()
    if (submission.stage) drawer.current.scrollTop = 0
  }, [submission.stage])
  const order = <dialog ref={drawer} onCancel={e => { if (submission.busy || preparing) e.preventDefault() }} onClose={() => { submission.dismiss(); setCustomer(emptyCustomer); setAppliedOffer(''); setEligibility(null); setOrderError(''); setWhatsappLink('') }} aria-label={submission.stage ? 'Order confirmation' : 'Your order'} className={submission.stage ? 'confirmationPopup' : 'drawer'} onClick={e => { if (!submission.busy && !preparing && e.target === e.currentTarget) closeOrder() }}>
    {submission.stage ? <div className="sentCheck" key={submission.stage} role="status">
      <span>Vibishri · {submission.id}</span>
      {submission.stage === 'done' ? <>
        <h2>Order submitted</h2>
        <p>Please wait for the shop to confirm availability and delivery on WhatsApp.</p>
        <button className="send" onClick={closeOrder}>Continue shopping</button>
      </> : <>
        <h2>Did you send your order?</h2>
        <p>{count} {count === 1 ? 'item' : 'items'} · {rupees.format(submission.preparedTotal ?? total)}</p>
        <p>Tap Yes only after sending the WhatsApp message. The shop will confirm your order separately.</p>
        {whatsappLink && <a className="send" href={whatsappLink} target="_blank" rel="noopener noreferrer">Open WhatsApp <ArrowUpRight /></a>}
        {submission.error && <p role="alert">{submission.error}</p>}
        <button className="send" disabled={submission.busy} onClick={submission.confirm}>{submission.busy ? 'Saving…' : submission.error ? 'Retry saving' : 'Yes, I sent it'}</button>
        <button className="back" disabled={submission.busy} onClick={submission.edit}>{customer.name ? 'Review or send again' : 'Review order'}</button>
        <button className="back" disabled={submission.busy} onClick={closeOrder}>Close</button>
      </>}
    </div> : <div className="review">
      <div className="row"><h1>Your order</h1><button aria-label="Close order" disabled={preparing} onClick={closeOrder}><X /></button></div>
      <div className="orderBody" ref={orderBody} tabIndex={0} aria-label="Order details" role="region">
        {count ? <fieldset className="orderFields" disabled={preparing}><p>Review your items, then send your order on WhatsApp to confirm availability and delivery.</p>
          {checkoutOffer}
          {lines.map(p => <div className="orderLine" key={p.id}>
            <div>{p.combo ? packLabel(p) : p.name}<span>{rupees.format(p.price) + ' each'}</span>
              {p.combo && <span>{comboContents(p)}</span>}
              {p.size === COMBO_PACK_SIZE && <span>50 g packs are now available in combo boxes.</span>}
            </div>
            {quantity(p)}<strong>{'₹' + p.price * cart[p.id]}</strong>
            <div className="orderLineOptions">
              {!p.combo && <div className="packSizes" role="group" aria-label={p.name + ' pack size'}>
                {p.options.map(n => <button type="button" key={n} aria-pressed={p.size === n} onClick={() => pickSize(p.id, n)}>{formatSize(n)}</button>)}
              </div>}
              <button type="button" className="removeOrderProduct" aria-label={'Remove ' + p.name + ' from order'} onClick={() => removeProduct(p.id)}><Trash2 aria-hidden="true" /> Remove</button>
            </div>
          </div>)}
          <form className="delivery" id="delivery" onSubmit={checkout}>
            <h2>Delivery details</h2>
            <label>Full name<input name="name" autoComplete="name" required maxLength={80} value={customer.name} onChange={updateCustomer} /></label>
            <label>Mobile number<input type="tel" name="mobile" autoComplete="tel" inputMode="tel" required maxLength={20} placeholder="10-digit mobile number" value={customer.mobile} onChange={updateCustomer} /></label>
            <label>Delivery address<textarea name="address" autoComplete="street-address" required rows={3} maxLength={400} placeholder="House number, street, city and PIN code" value={customer.address} onChange={updateCustomer} /></label>
          </form>
          <div className="orderTotals" aria-live="polite">
            {discount > 0 && <><div className="row"><span>Subtotal</span><span>{rupees.format(subtotal)}</span></div><div className="row discount"><span>First-order discount (10%)</span><span>−{rupees.format(discount)}</span></div></>}
            <div className="row sum"><span>Order total</span>{amount}</div>
          </div>
          <p className="privacy">After sending in WhatsApp, return here and tap “Yes, I sent it”. We check your mobile number for first-order eligibility. Your name and address go to WhatsApp.</p>
          <section className="preview"><h2>WhatsApp message preview</h2>{message}</section>
        </fieldset> : <><p>Your order is empty.</p>{checkoutOffer}</>}
      </div>
      <div className="orderActions">
        {count > 0 && checkoutBlocked && <p className="checkoutError" role="status">{checkoutNotice}</p>}
        {orderError && <p className="checkoutError" role="alert">{orderError}</p>}
        {submission.pending && <button className="pendingBtn" disabled={preparing} onClick={submission.reopen}>Already sent on WhatsApp? Confirm here</button>}
        {count > 0 && <button type="submit" form="delivery" className="send" disabled={preparing || checkoutBlocked}><FontAwesomeIcon icon={faWhatsapp} /> {preparing ? 'Preparing order…' : 'Place order on WhatsApp'}</button>}
        <button className="back" disabled={preparing} onClick={closeOrder}><ArrowLeft /> Continue shopping</button></div>
    </div>}</dialog>
  function preventWordSelection(event) {
    if (event.detail > 1 && !event.target.closest('input,textarea,[contenteditable=true],button,a')) {
      event.preventDefault()
    }
  }
  return <div id="home" onMouseDown={preventWordSelection} className={count ? 'hasOrder' : ''}>
    <header><a className="storeLogo" href={homeHref}><img src={logo} alt="Vibishri" /></a>
      <nav className={menu ? 'open' : ''} onClick={() => toggle(false)}><a href={homeHref}>Home</a><a href={shopHref}>Shop</a><a href="/about-us" aria-current={aboutPage ? 'page' : undefined}>About Us</a><a href={blogHref}>Kitchen Notes</a><a href="#contact">Contact</a></nav>
      <div className="right"><strong>Vibishri <small>Homemade Spices</small></strong><button className="bag" ref={bagButton} aria-label={'Cart, ' + count + ' items'} onClick={openOrder}><ShoppingBag /><b>{count}</b></button><button className="menu" aria-label="Menu" onClick={() => toggle(!menu)}>{menu ? <X /> : <Menu />}</button></div></header>
    {aboutPage ? <AboutStore /> : <main><div className="hero"><div className="copy">
      <label><Sprout /> Vibishri Homemade Spices</label>
      <h1>Authentic taste.<br /><em>Made at home.</em></h1>
      <p>Discover homemade spices, malt mixes and pickles that bring the flavours of South India to your kitchen.</p>
      <div className="actions"><a className="cta" href="#shop">Shop Now <ArrowRight /></a><a href={phone} target="_blank" rel="noreferrer"><FontAwesomeIcon icon={faWhatsapp} /> Chat on WhatsApp</a></div></div>
      <div className="flecks" aria-hidden="true">{Array.from({ length: 54 }, (_, i) => <i key={i} style={{ left: (i * 37 % 100) + '%', top: (i * 71 % 100) + '%', animationDelay: -i * .72 + 's' }} />)}</div>
      <Showcase initial={initial} /></div>
      <div className="strip" aria-hidden="true"><div>{Array.from({ length: 6 }, (_, i) => <span key={i}>Homemade Spices ✦ Traditional Recipes ✦ Malt Mixes ✦ Homemade Pickles ✦ </span>)}</div></div>
      <section id="shop" aria-labelledby="shopTitle"><label><Leaf /> Our Collection</label><h2 id="shopTitle">Shop our favourites</h2>
        <a className="comboJump" href="#combos">Shop 50 g Combo Boxes <ArrowRight aria-hidden="true" /></a>
        <p className="shopMinimum">Regular packs from 100 g. Carts with regular packs must total over {rupees.format(REGULAR_ORDER_MINIMUM)}.</p>
        <div className="filters">{categories.map(c => { const Icon = categoryIcons[c]; return <button key={c} aria-pressed={group === c} onClick={() => filter(c)}><Icon aria-hidden="true" />{c}</button> })}</div>
        <div className="shopGrid" data-entrance={playShopEntrance} ref={shopGrid} tabIndex={-1} role="region" aria-label={group + ' products'}>
          {Array.from({ length: Math.ceil(visible.length / columns) }, (_, row) => <div className="shopRow" key={group + '-' + currentPage + '-' + row} data-row={row} style={{ '--shop-columns': columns }}>
            {visible.slice(row * columns, (row + 1) * columns).map(p => {
              const Icon = p.group === 'Spices' ? CookingPot : categoryIcons[p.group]
              return <article key={p.id}>
                <div className="product" aria-hidden="true">{p.photo ? <ShopImage name={p.photo} sizes="(max-width: 540px) 85px, clamp(99px, 9.2vw, 135px)" loading={landsOnShop && currentPage === 0 && row === 0 ? 'eager' : 'lazy'} /> : <Icon />}</div>
                <h3>{packLabel(p)}</h3>
                {p.note && <p>{p.note}</p>}
                <div className="row">
                  <strong>{rupees.format(p.price)}</strong>
                  {!p.available ? <span className="stockStatus">Out of stock</span>
                    : legacyPackIds.has(p.id) ? <button className="add" onClick={openOrder}>Review pack</button>
                    : cart[p.id] ? quantity(p)
                    : <button className="add" aria-label={'Add ' + p.name} onClick={() => { pickSize(p.id, p.size); change(p.id, 1) }}>Add <Plus /></button>}
                </div>
              </article>
            })}
          </div>)}
        </div>
        {pageCount > 1 && <div className="shopPagination" role="navigation" aria-label="Shop pages">
          <button disabled={currentPage === 0} onClick={() => goToPage(currentPage - 1)}><ArrowLeft aria-hidden="true" /> Previous</button>
          <span role="status">Page {currentPage + 1} of {pageCount}</span>
          <button disabled={currentPage === pageCount - 1} onClick={() => goToPage(currentPage + 1)}>Next <ArrowRight aria-hidden="true" /></button>
        </div>}
      </section>
      <ul className="shopPromises" aria-label="Shopping with Vibishri" role="list">
        <li><Truck aria-hidden="true" /> <span>Dispatch within 7 days</span></li>
        <li><Sprout aria-hidden="true" /> <span>100% Natural</span></li>
        <li><ShieldCheck aria-hidden="true" /> <span>Quality Assured</span></li>
        <li>
          <button type="button" aria-haspopup="dialog" onClick={openOrder}>
            <FontAwesomeIcon icon={faWhatsapp} aria-hidden="true" /> <span>Order on WhatsApp</span>
          </button>
        </li>
      </ul>
      <ComboShop onAdd={addCombo} />
      <section className="orderPackaging" aria-labelledby="packagingTitle">
        <img src={orderPackaging} width={1536} height={1024} alt="VibiShri spice pouches and a thank-you card nestled in shredded kraft paper inside an open brown cardboard box" loading="lazy" decoding="async" />
        <div className="packagingCopy">
          <h2 id="packagingTitle">Packed with Care, Delivered with Confidence</h2>
          <p>Every product is securely packed with care using quality packaging materials. From packing to delivery, we take every precaution to keep your order safe. Because we never compromise on quality.</p>
        </div>
      </section>
      <section id="story" ref={storySection}>
        <img loading={location.hash === '#story' ? 'eager' : 'lazy'} decoding="async" src={spices} alt="Ground spices in wooden spoons" />
        <div>
          <label>Our Story</label><h2>From our kitchen to yours</h2>
          <p>At Vibishri, we make the blends we reach for at home, from the chilli powder in a weekday kuzhambu to the masala in a Sunday chicken curry. Our collection brings those South Indian kitchen staples together in one place.</p>
          <a className="cta" href="/about-us">Meet the people behind Vibishri <ArrowRight /></a>
        </div>
      </section>
      <dialog className="storyOffer" ref={offerDialog} aria-labelledby="storyOfferTitle" onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close() }}>
        <button type="button" className="closeOffer" aria-label="Close offer" onClick={() => offerDialog.current.close()} autoFocus><X aria-hidden="true" /></button>
        <div className="storyOfferCopy">
          <h2 id="storyOfferTitle">10% off your first order</h2>
          <p>Spend over ₹{FIRST_ORDER_MINIMUM} and apply the offer in View order using your mobile number.</p>
          <a className="cta" href="#shop" onClick={() => offerDialog.current.close()}>Shop now <ArrowRight aria-hidden="true" /></a>
        </div>
        <div className="storyOfferPhoto"><SpiceArtwork /></div>
      </dialog>
      <section id="blog">
        <div className="blogHeading"><span className="blogLogo"><img src={logo} alt="Vibishri" /></span><h2>Kitchen Notes</h2></div>
        <div className="noteTopics" role="group" aria-label="Filter Kitchen Notes">{noteTopics.map(([topic, Icon]) => <button key={topic} aria-pressed={noteTopic === topic} onClick={() => setNoteTopic(topic)}><Icon aria-hidden="true" />{topic}</button>)}</div>
        <div className="posts">{posts.filter(post => noteTopic === 'All notes' || noteTopic === post[3]).map(post => <button className="noteCard" key={post[1]} aria-haspopup="dialog" onClick={() => {
          selectNote(post)
          notesDialog.current.showModal()
          notesDialog.current.scrollTop = 0
        }}>
          {post[0] ? <img src={post[0]} alt="" loading="lazy" decoding="async" /> : <div className="noteCardArt" aria-hidden="true">{post[3] === 'Breakfast ideas' ? <Wheat /> : <Leaf />}</div>}
          <span>{post[1]}<ArrowUpRight /></span>
        </button>)}</div>
      </section>
      <dialog ref={notesDialog} aria-labelledby="notesTitle" onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close() }}>
        <div className="noteBody">
          <button aria-label="Close note" onClick={() => notesDialog.current.close()}><X /></button>
          {note[0] && <img src={note[0]} alt="" loading="lazy" decoding="async" />}
          <h2 id="notesTitle">{note[1]}</h2><p>{note[2]}</p>
        </div></dialog></main>}
    <footer id="contact">
      <div className="footGrid">
        <div><a href={homeHref}><img src={logo} alt="Vibishri" /></a>
          <h3>Vibishri Homemade Spices</h3>
          <span className="licence">FSSAI Licensed..</span></div>
        <div><h3>Products</h3>{categories.slice(1).map(c => <a key={c} href={aboutPage ? '/?category=' + encodeURIComponent(c) + '#shop' : shopHref} onClick={() => { if (!aboutPage) filter(c) }}>{c}</a>)}</div>
        <div><h3>Contact us</h3>
          <a href="tel:+919566934011"><Phone />+91 95669 34011</a>
          <a href={phone}><FontAwesomeIcon icon={faWhatsapp} />Chat on WhatsApp</a>
          {import.meta.env.VITE_CONTACT_EMAIL && <a href={'mailto:' + import.meta.env.VITE_CONTACT_EMAIL}><Mail />{import.meta.env.VITE_CONTACT_EMAIL}</a>}
        </div>
        <div><h3>Address</h3><address><MapPin /><span>3/535-6/1, Sashti Nagar,<br />Kuppandapalayam, Kumarapalayam,<br />Namakkal District, Tamil Nadu 638183, India</span></address></div>
      </div>
      <div className="footBase"><span>© {new Date().getFullYear()} Vibishri Homemade Spices</span></div>
    </footer>
    {order}
    {count > 0 && !atFooter && !orderBarDismissed && <aside className="orderBar">
      <div aria-live="polite"><strong>{amount}</strong><span>{count} {count === 1 ? 'item' : 'items'} · Order via WhatsApp</span></div>
      <div className="orderBarActions">
        <button onClick={submission.pending ? submission.reopen : openOrder}>{submission.pending ? 'Confirm order' : 'View order'}</button>
        <button type="button" className="orderBarDismiss" aria-label="Hide order bar" onClick={() => { setOrderBarDismissed(true); bagButton.current.focus({ preventScroll: true }) }}><X aria-hidden="true" /></button>
      </div>
    </aside>}
  </div>
}

