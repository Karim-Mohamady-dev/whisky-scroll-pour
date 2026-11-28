import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowRight, Check, Globe, Minus, Plus, ShoppingBag, Snowflake, Wine, X } from '@phosphor-icons/react'
import { detectLang, useDict, type Lang } from './i18n.ts'

type BottleId = 'bottle1' | 'bottle2' | 'bottle3'
type Bottle = { id: BottleId; price: number; label: string; glass: string; abv: string }
const BOTTLES: Bottle[] = [
  { id: 'bottle1', price: 89, label: '#d9a441', glass: '#7a4a16', abv: '46%' },
  { id: 'bottle2', price: 112, label: '#5c6b52', glass: '#26221c', abv: '48%' },
  { id: 'bottle3', price: 74, label: '#7a2e2e', glass: '#6b3d12', abv: '43%' },
]

type BagItem = { id: BottleId; qty: number }

function loadBag(): BagItem[] {
  try {
    const raw = localStorage.getItem('whisky-scroll-pour-bag')
    if (!raw) return []
    const parsed = JSON.parse(raw) as BagItem[]
    return Array.isArray(parsed) ? parsed.filter((i) => BOTTLES.some((b) => b.id === i.id) && i.qty > 0) : []
  } catch { return [] }
}

function BottleSVG({ bottle, big }: { bottle: Bottle; big?: boolean }) {
  return (
    <svg viewBox="0 0 120 260" className={big ? 'h-64 w-auto' : 'h-44 w-auto'} role="img" aria-label={bottle.id}>
      <rect x="52" y="6" width="16" height="18" rx="2" fill="#1c1208" stroke="#d9a441" strokeWidth="1" />
      <path d="M52 24 L52 44 Q52 62 38 72 L38 236 Q38 250 52 250 L68 250 Q82 250 82 236 L82 72 Q68 62 68 44 L68 24 Z" fill={bottle.glass} stroke="#e8b64c" strokeOpacity="0.45" strokeWidth="1.5" />
      <path d="M44 96 L76 96 L76 226 Q76 238 64 238 L56 238 Q44 238 44 226 Z" fill="#d9a441" opacity="0.22" />
      <rect x="42" y="118" width="36" height="72" rx="3" fill={bottle.label} stroke="#f3e7cf" strokeOpacity="0.35" strokeWidth="1" />
      <rect x="46" y="126" width="28" height="2" fill="#f3e7cf" opacity="0.7" />
      <circle cx="60" cy="152" r="9" fill="none" stroke="#f3e7cf" strokeWidth="1.4" />
      <text x="60" y="156" fontSize="10" textAnchor="middle" fill="#f3e7cf" fontFamily="Georgia, serif" fontWeight="bold">E</text>
      <text x="60" y="180" fontSize="6.5" textAnchor="middle" fill="#f3e7cf" fontFamily="Georgia, serif">EMBER &amp; OAK</text>
    </svg>
  )
}

function WhiskyGlass({ progress }: { progress: number }) {
  // Inner glass: bottom y=330, usable fill from y=70 to y=330 (260px tall)
  const fillH = Math.max(0, progress * 250)
  const fillTop = 328 - fillH
  const sphereOpacity = progress < 0.05 ? 0.25 : 1
  return (
    <svg viewBox="0 0 320 360" className="h-[340px] w-auto sm:h-[420px]" role="img" aria-label={`Whisky glass ${Math.round(progress * 100)} percent full`}>
      <defs>
        <linearGradient id="whiskyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f0c25e" />
          <stop offset="45%" stopColor="#d9a441" />
          <stop offset="100%" stopColor="#8a4d12" />
        </linearGradient>
        <clipPath id="glassClip">
          <path d="M66 46 L254 46 L242 318 Q240 334 224 334 L96 334 Q80 334 78 318 Z" />
        </clipPath>
      </defs>
      <ellipse cx="160" cy="344" rx="105" ry="10" fill="#d9a441" opacity="0.18" className="glow-pulse" />
      {/* pour stream from above while filling */}
      {progress > 0.02 && progress < 0.98 && (
        <g className="pour-stream">
          <rect x="157" y="0" width="6" height={Math.max(10, fillTop - 4)} rx="3" fill="#e8b64c" />
        </g>
      )}
      {/* amber fill, clipped to the glass */}
      <g clipPath="url(#glassClip)">
        {fillH > 2 && (
          <>
            <rect x="60" y={fillTop} width="200" height={fillH + 10} fill="url(#whiskyGrad)" />
            <ellipse cx="160" cy={fillTop + 2} rx="86" ry="9" fill="#f6d47e" opacity="0.85" />
            <ellipse cx="120" cy={fillTop + 40} rx="14" ry="26" fill="#ffffff" opacity="0.12" />
          </>
        )}
        {/* ice sphere — floats in the whisky, bobs gently */}
        <g className="sphere-bob" opacity={sphereOpacity} style={{ transformOrigin: '160px 240px' }}>
          <circle cx="160" cy="242" r="46" fill="#ffffff" opacity="0.16" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1.5" />
          <circle cx="160" cy="242" r="46" fill="url(#whiskyGrad)" opacity="0.18" />
          <path d="M128 218 Q160 196 192 218" fill="none" stroke="#ffffff" strokeOpacity="0.6" strokeWidth="1.5" />
          <circle cx="144" cy="228" r="7" fill="#ffffff" opacity="0.35" />
        </g>
      </g>
      {/* glass outline */}
      <path d="M60 40 L260 40 L246 320 Q242 340 222 340 L98 340 Q78 340 74 320 Z" fill="none" stroke="#f3e7cf" strokeOpacity="0.75" strokeWidth="2.5" />
      <path d="M60 40 L260 40" stroke="#e8b64c" strokeWidth="3" />
      <path d="M84 60 L76 316" stroke="#ffffff" strokeOpacity="0.18" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const { t } = useDict(lang)
  const [progress, setProgress] = useState(0)
  const [reducedMotion, setReducedMotion] = useState(false)
  const pourRef = useRef<HTMLElement | null>(null)
  const [selectedId, setSelectedId] = useState<BottleId>('bottle1')
  const [qty, setQty] = useState(1)
  const [bag, setBag] = useState<BagItem[]>(() => loadBag())
  const [bagOpen, setBagOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [orderId, setOrderId] = useState<string | null>(null)
  const [addedFlash, setAddedFlash] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [newsEmail, setNewsEmail] = useState('')
  const [newsMsg, setNewsMsg] = useState('')
  const [coName, setCoName] = useState('')
  const [coEmail, setCoEmail] = useState('')
  const [coError, setCoError] = useState('')

  const selected = BOTTLES.find((b) => b.id === selectedId) ?? BOTTLES[0]
  const bagCount = bag.reduce((s, i) => s + i.qty, 0)
  const subtotal = bag.reduce((s, i) => s + (BOTTLES.find((b) => b.id === i.id)?.price ?? 0) * i.qty, 0)
  const pct = Math.round(progress * 100)
  const stage = progress < 0.25 ? t('hero.stage1') : progress < 0.55 ? t('hero.stage2') : progress < 0.85 ? t('hero.stage3') : t('hero.stage4')

  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr' }, [lang])
  useEffect(() => { try { localStorage.setItem('whisky-scroll-pour-lang', lang) } catch { /* ignore */ } }, [lang])
  useEffect(() => { try { localStorage.setItem('whisky-scroll-pour-bag', JSON.stringify(bag)) } catch { /* ignore */ } }, [bag])

  // Scroll-pour: fill level follows the sticky section's scroll progress
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReducedMotion(mq.matches)
    if (mq.matches) { setProgress(1); return }
    const update = () => {
      const el = pourRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const total = Math.max(1, rect.height - window.innerHeight)
      const p = Math.min(1, Math.max(0, -rect.top / total))
      setProgress(p)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => { window.removeEventListener('scroll', update); window.removeEventListener('resize', update) }
  }, [])

  function toggleLang() { setLang((l) => (l === 'en' ? 'ar' : 'en')) }
  function scrollToPourEnd() {
    const el = pourRef.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: top + el.offsetHeight - window.innerHeight, behavior: reducedMotion ? 'auto' : 'smooth' })
  }
  function scrollToPourStart() {
    const el = pourRef.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top, behavior: reducedMotion ? 'auto' : 'smooth' })
  }
  function selectBottle(id: BottleId) { setSelectedId(id); setQty(1); setAddedFlash(false) }
  function addToBag() {
    setBag((b) => {
      const ex = b.find((i) => i.id === selectedId)
      return ex ? b.map((i) => (i.id === selectedId ? { ...i, qty: i.qty + qty } : i)) : [...b, { id: selectedId, qty }]
    })
    setAddedFlash(true)
    window.setTimeout(() => setAddedFlash(false), 1800)
  }
  function changeQty(id: BottleId, delta: number) {
    setBag((b) => b.map((i) => (i.id === id ? { ...i, qty: Math.max(0, i.qty + delta) } : i)).filter((i) => i.qty > 0))
  }
  function removeItem(id: BottleId) { setBag((b) => b.filter((i) => i.id !== id)) }
  function subscribe(e: React.FormEvent) {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newsEmail.trim())) { setNewsMsg(t('footer.invalid')); return }
    setNewsMsg(t('footer.success')); setNewsEmail('')
  }
  function placeOrder(e: React.FormEvent) {
    e.preventDefault()
    if (coName.trim().length < 2) { setCoError(t('bag.invalidName')); return }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(coEmail.trim())) { setCoError(t('bag.invalidEmail')); return }
    setCoError('')
    setOrderId(`EO-${Math.floor(100000 + Math.random() * 900000)}`)
    setBag([]); setCheckoutOpen(false)
  }

  return (
    <div className="min-h-screen bg-[#140d07] text-[#f3e7cf]">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[#d9a441]/25 bg-[#140d07]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <a href="#top" className="font-display text-2xl font-semibold tracking-[0.18em] text-[#e8b64c] sm:text-3xl">{t('app.name')}</a>
          <nav className="hidden items-center gap-6 text-sm tracking-widest uppercase md:flex">
            <a href="#pour" className="hover:text-[#e8b64c]">{t('nav.pour')}</a>
            <a href="#bottles" className="hover:text-[#e8b64c]">{t('nav.bottles')}</a>
            <a href="#tasting" className="hover:text-[#e8b64c]">{t('nav.tasting')}</a>
            <a href="#ritual" className="hover:text-[#e8b64c]">{t('nav.ritual')}</a>
          </nav>
          <div className="flex items-center gap-2">
            <button onClick={() => setMenuOpen((v) => !v)} className="rounded-full border border-[#d9a441]/40 px-3 py-1.5 text-sm md:hidden" aria-label={t('nav.menu')}>{t('nav.menu')}</button>
            <button onClick={toggleLang} className="flex items-center gap-1.5 rounded-full border border-[#d9a441]/40 px-3 py-1.5 text-sm font-medium" aria-label="Switch language">
              <Globe size={16} /> {lang === 'en' ? 'العربية' : 'English'}
            </button>
            <button onClick={() => { setBagOpen(true); setCheckoutOpen(false); setOrderId(null) }} className="relative flex items-center gap-1.5 rounded-full bg-[#d9a441] px-4 py-2 text-sm font-semibold text-[#140d07]" aria-label={t('nav.bag')}>
              <ShoppingBag size={17} />
              <span className="hidden sm:inline">{t('nav.bag')}</span>
              {bagCount > 0 && <span className="absolute -top-1.5 -end-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#f3e7cf] text-xs font-bold text-[#140d07]">{bagCount}</span>}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav className="flex flex-col gap-1 border-t border-[#d9a441]/25 px-4 py-2 text-sm tracking-widest uppercase md:hidden">
            <a href="#pour" onClick={() => setMenuOpen(false)} className="py-2">{t('nav.pour')}</a>
            <a href="#bottles" onClick={() => setMenuOpen(false)} className="py-2">{t('nav.bottles')}</a>
            <a href="#tasting" onClick={() => setMenuOpen(false)} className="py-2">{t('nav.tasting')}</a>
            <a href="#ritual" onClick={() => setMenuOpen(false)} className="py-2">{t('nav.ritual')}</a>
          </nav>
        )}
      </header>

      <main id="top">
        {/* HERO / SCROLL-POUR — ~300vh sticky section */}
        <section id="pour" ref={pourRef} className="relative" style={{ height: '300vh' }}>
          <div className="sticky top-0 flex h-screen flex-col items-center justify-center overflow-hidden px-4 text-center">
            <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse 60% 45% at 50% 62%, rgba(217,164,65,0.16), transparent 70%)' }} />
            <p className="text-xs tracking-[0.35em] uppercase text-[#d9a441]">{t('hero.eyebrow')}</p>
            <h1 className="mt-3 font-display text-5xl leading-none font-semibold sm:text-7xl">
              {t('hero.title1')}<br /><em className="text-[#e8b64c] italic">{t('hero.title2')}</em>
            </h1>
            <p className="mt-3 font-display text-xl italic text-[#e8d9b8] sm:text-2xl">{t('hero.tagline')}</p>

            <div className="relative mt-2">
              <WhiskyGlass progress={progress} />
              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full border border-[#d9a441]/50 bg-[#140d07]/90 px-4 py-1.5 text-sm font-semibold whitespace-nowrap">
                <span className="font-display text-xl text-[#e8b64c]">{pct}%</span> <span className="text-[#e8d9b8]">{t('hero.poured')}</span> · {stage}
              </div>
            </div>

            <p className="mt-8 flex items-center gap-2 text-sm tracking-[0.2em] uppercase text-[#d9a441]">
              <Wine size={18} /> {t('hero.hint')} <ArrowDown size={16} className="animate-bounce" />
            </p>
            <p className="mt-1 text-xs text-[#a8906a]">{t('hero.scrollHint')} — {t('hero.note')}</p>
            <div className="mt-4 flex gap-2">
              <button onClick={scrollToPourEnd} className="rounded-full bg-[#d9a441] px-5 py-2.5 text-sm font-semibold text-[#140d07] hover:bg-[#e8b64c]">{t('hero.fillBtn')}</button>
              <button onClick={scrollToPourStart} className="rounded-full border border-[#d9a441]/50 px-5 py-2.5 text-sm hover:border-[#e8b64c]">{t('hero.emptyBtn')}</button>
            </div>
            {/* progress bar */}
            <div className="mt-5 h-1 w-56 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-[#d9a441]" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </section>

        {/* BOTTLES */}
        <section id="bottles" className="border-t border-[#d9a441]/20 py-14">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="font-display text-4xl font-semibold sm:text-5xl">{t('bottles.title')}</h2>
            <p className="mt-2 max-w-2xl text-[#cbb98f]">{t('bottles.subtitle')}</p>
            <p className="mt-1 text-xs tracking-widest uppercase text-[#a8906a]">{t('bottles.demoPrices')}</p>

            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {BOTTLES.map((b) => (
                <article key={b.id} className={`overflow-hidden rounded-3xl border p-5 transition ${b.id === selectedId ? 'border-[#d9a441] bg-[#221709] shadow-[0_0_40px_rgba(217,164,65,0.15)]' : 'border-white/10 bg-[#1c1208] hover:border-[#d9a441]/60'}`}>
                  <button onClick={() => selectBottle(b.id)} className="flex w-full flex-col items-center" aria-pressed={b.id === selectedId}>
                    <BottleSVG bottle={b} />
                    <h3 className="mt-3 font-display text-2xl font-semibold">{t(`${b.id}.name`)}</h3>
                    <p className="text-sm text-[#a8906a]">{t(`${b.id}.region`)} · {t(`${b.id}.age`)} · {b.abv}</p>
                    <p className="mt-2 text-center text-sm leading-relaxed text-[#cbb98f]">{t(`${b.id}.desc`)}</p>
                    <p className="mt-3 font-display text-3xl font-semibold text-[#e8b64c]">${b.price}</p>
                  </button>
                  {b.id === selectedId && (
                    <div className="fade-up mt-4 border-t border-[#d9a441]/25 pt-4">
                      <h4 className="text-xs tracking-[0.3em] uppercase text-[#d9a441]">{t('bottles.tastingTitle')}</h4>
                      <dl className="mt-3 space-y-2 text-sm">
                        <div><dt className="font-semibold text-[#e8b64c]">{t('bottles.nose')}</dt><dd className="text-[#cbb98f]">{t(`${b.id}.nose`)}</dd></div>
                        <div><dt className="font-semibold text-[#e8b64c]">{t('bottles.palate')}</dt><dd className="text-[#cbb98f]">{t(`${b.id}.palate`)}</dd></div>
                        <div><dt className="font-semibold text-[#e8b64c]">{t('bottles.finish')}</dt><dd className="text-[#cbb98f]">{t(`${b.id}.finish`)}</dd></div>
                      </dl>
                      <div className="mt-4 flex items-center justify-center gap-3">
                        <span className="text-xs tracking-widest uppercase text-[#a8906a]">{t('bottles.qty')}</span>
                        <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="rounded-full border border-[#d9a441]/50 p-2" aria-label="Decrease quantity"><Minus size={15} /></button>
                        <span className="w-6 text-center text-lg font-semibold">{qty}</span>
                        <button onClick={() => setQty((q) => Math.min(9, q + 1))} className="rounded-full border border-[#d9a441]/50 p-2" aria-label="Increase quantity"><Plus size={15} /></button>
                      </div>
                      <button onClick={addToBag} className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#d9a441] px-6 py-3 text-sm font-semibold text-[#140d07] hover:bg-[#e8b64c]">
                        <ShoppingBag size={17} /> {t('bottles.addToBag')} — ${b.price * qty}
                      </button>
                      {addedFlash && <p className="fade-up mt-2 text-center text-sm font-medium text-[#8fd6a0]"><Check size={14} className="inline" /> {t('bottles.added')}</p>}
                    </div>
                  )}
                </article>
              ))}
            </div>
            <p className="mt-4 text-center text-sm text-[#a8906a]">{t('bottles.selectHint')}</p>
          </div>
        </section>

        {/* TASTING NOTES */}
        <section id="tasting" className="border-t border-[#d9a441]/20 bg-[#1c1208]/60 py-14">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="font-display text-4xl font-semibold sm:text-5xl">{t('tasting.title')}</h2>
            <p className="mt-2 max-w-2xl text-[#cbb98f]">{t('tasting.subtitle')}</p>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {([
                { icon: <Wine size={26} />, title: t('tasting.noseTitle'), text: t('tasting.noseText') },
                { icon: <Snowflake size={26} />, title: t('tasting.palateTitle'), text: t('tasting.palateText') },
                { icon: <Check size={26} />, title: t('tasting.finishTitle'), text: t('tasting.finishText') },
              ]).map((c) => (
                <div key={c.title} className="rounded-3xl border border-white/10 bg-[#140d07] p-6">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#d9a441]/15 text-[#e8b64c]">{c.icon}</span>
                  <h3 className="mt-4 font-display text-2xl font-semibold">{c.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#cbb98f]">{c.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* RITUAL */}
        <section id="ritual" className="border-t border-[#d9a441]/20 py-14">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="font-display text-4xl font-semibold sm:text-5xl">{t('ritual.title')}</h2>
            <p className="mt-2 text-[#cbb98f]">{t('ritual.subtitle')}</p>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {([
                { title: t('ritual.step1Title'), text: t('ritual.step1Text') },
                { title: t('ritual.step2Title'), text: t('ritual.step2Text') },
                { title: t('ritual.step3Title'), text: t('ritual.step3Text') },
              ]).map((s) => (
                <div key={s.title} className="rounded-3xl border border-[#d9a441]/25 bg-[#221709] p-6">
                  <h3 className="font-display text-2xl font-semibold text-[#e8b64c]">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#cbb98f]">{s.text}</p>
                </div>
              ))}
            </div>
            <div className="mt-8 flex flex-col items-center gap-3 rounded-3xl border border-[#d9a441]/25 bg-gradient-to-b from-[#221709] to-[#140d07] p-8 text-center">
              <BottleSVG bottle={selected} big />
              <p className="font-display text-2xl italic">{t('hero.tagline')}</p>
              <a href="#bottles" className="rounded-full bg-[#d9a441] px-6 py-3 text-sm font-semibold text-[#140d07] hover:bg-[#e8b64c]">{t('bottles.addToBag')} — {t(`${selected.id}.name`)} ${selected.price}</a>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-[#d9a441]/20 bg-[#0d0803] py-12">
          <div className="mx-auto max-w-6xl px-4">
            <div className="grid gap-8 md:grid-cols-2">
              <div>
                <h2 className="font-display text-3xl font-semibold text-[#e8b64c]">{t('footer.newsletter')}</h2>
                <p className="mt-2 text-sm text-[#cbb98f]">{t('footer.newsletterText')}</p>
              </div>
              <form onSubmit={subscribe} className="flex flex-col gap-2 sm:flex-row sm:items-start">
                <input type="email" value={newsEmail} onChange={(e) => setNewsEmail(e.target.value)} placeholder={t('footer.placeholder')} className="flex-1 rounded-full border border-[#d9a441]/40 bg-transparent px-4 py-3 text-sm placeholder:text-[#a8906a] focus:outline-none" />
                <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-full bg-[#d9a441] px-6 py-3 text-sm font-semibold text-[#140d07]">{t('footer.subscribe')} <ArrowRight size={16} /></button>
              </form>
            </div>
            {newsMsg && <p className="mt-3 text-sm text-[#e8d9b8]">{newsMsg}</p>}
            <div className="mt-10 flex flex-col gap-2 border-t border-white/10 pt-6 text-sm text-[#a8906a] sm:flex-row sm:items-center sm:justify-between">
              <span className="font-display text-xl tracking-[0.18em] text-[#e8b64c]">{t('app.name')}</span>
              <span>{t('footer.responsible')}</span>
              <span>© 2027 {t('footer.rights')}</span>
            </div>
            <p className="mt-4 text-center text-xs leading-relaxed text-[#a8906a]">{t('footer.demoNote')}</p>
          </div>
        </footer>
      </main>

      {/* Bag drawer */}
      {bagOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60" onClick={() => setBagOpen(false)}>
          <aside className="flex h-full w-full max-w-md flex-col overflow-y-auto bg-[#1c1208] p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold">{t('bag.title')}</h2>
              <button onClick={() => setBagOpen(false)} className="rounded-full border border-[#d9a441]/40 p-2" aria-label={t('ui.close')}><X size={17} /></button>
            </div>

            {orderId ? (
              <div className="mt-6 rounded-2xl border border-[#d9a441]/40 bg-[#140d07] p-5 text-center">
                <Check size={32} className="mx-auto text-[#8fd6a0]" />
                <h3 className="mt-2 font-display text-2xl font-semibold">{t('bag.orderPlaced')}</h3>
                <p className="mt-1 text-sm text-[#cbb98f]">{t('bag.orderThanks')}</p>
                <p className="mt-3 text-sm"><span className="text-[#a8906a]">{t('bag.orderNumber')}: </span><strong>{orderId}</strong></p>
                <button onClick={() => { setBagOpen(false); setOrderId(null) }} className="mt-4 rounded-full bg-[#d9a441] px-6 py-2.5 text-sm font-semibold text-[#140d07]">{t('bag.continueShopping')}</button>
              </div>
            ) : bag.length === 0 ? (
              <div className="mt-6 text-center">
                <ShoppingBag size={36} className="mx-auto text-[#a8906a]" />
                <p className="mt-3 font-medium">{t('bag.empty')}</p>
                <p className="mt-1 text-sm text-[#cbb98f]">{t('bag.emptyHint')}</p>
                <button onClick={() => setBagOpen(false)} className="mt-4 rounded-full bg-[#d9a441] px-6 py-2.5 text-sm font-semibold text-[#140d07]">{t('bag.continueShopping')}</button>
              </div>
            ) : checkoutOpen ? (
              <form onSubmit={placeOrder} className="mt-5 flex flex-col gap-3">
                <p className="text-sm text-[#cbb98f]">{t('bag.demoNote')}</p>
                <label className="text-sm font-medium">{t('bag.name')}
                  <input value={coName} onChange={(e) => setCoName(e.target.value)} placeholder={t('bag.namePlaceholder')} className="mt-1 w-full rounded-xl border border-[#d9a441]/40 bg-[#140d07] px-3 py-2.5 font-normal" />
                </label>
                <label className="text-sm font-medium">{t('bag.email')}
                  <input type="email" value={coEmail} onChange={(e) => setCoEmail(e.target.value)} placeholder={t('bag.emailPlaceholder')} className="mt-1 w-full rounded-xl border border-[#d9a441]/40 bg-[#140d07] px-3 py-2.5 font-normal" />
                </label>
                {coError && <p className="text-sm text-red-400">{coError}</p>}
                <p className="flex justify-between border-t border-[#d9a441]/25 pt-3 font-medium"><span>{t('bag.subtotal')}</span><span>${subtotal}</span></p>
                <button type="submit" className="rounded-full bg-[#d9a441] px-6 py-3 text-sm font-semibold text-[#140d07]">{t('bag.placeOrder')}</button>
                <button type="button" onClick={() => setCheckoutOpen(false)} className="rounded-full border border-[#d9a441]/40 px-6 py-2.5 text-sm">{t('bag.continueShopping')}</button>
              </form>
            ) : (
              <>
                <ul className="mt-5 flex flex-col gap-3">
                  {bag.map((item) => {
                    const b = BOTTLES.find((x) => x.id === item.id)!
                    return (
                      <li key={item.id} className="flex items-center gap-3 rounded-2xl border border-[#d9a441]/25 bg-[#140d07] p-3">
                        <span className="flex h-16 w-12 shrink-0 items-center justify-center rounded-lg bg-[#221709]">
                          <span className="h-8 w-8 rounded-full border border-white/20" style={{ background: b.label }} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-display text-lg leading-tight font-semibold">{t(`${b.id}.name`)}</p>
                          <p className="text-sm text-[#cbb98f]">${b.price} · {t(`${b.id}.region`)}</p>
                          <div className="mt-1 flex items-center gap-2">
                            <button onClick={() => changeQty(item.id, -1)} className="rounded-full border border-[#d9a441]/40 p-1" aria-label="Decrease quantity"><Minus size={14} /></button>
                            <span className="text-sm font-medium">{item.qty}</span>
                            <button onClick={() => changeQty(item.id, 1)} className="rounded-full border border-[#d9a441]/40 p-1" aria-label="Increase quantity"><Plus size={14} /></button>
                            <button onClick={() => removeItem(item.id)} className="ms-2 text-xs text-red-400 underline">{t('bag.remove')}</button>
                          </div>
                        </div>
                        <span className="font-semibold">${b.price * item.qty}</span>
                      </li>
                    )
                  })}
                </ul>
                <p className="mt-4 flex justify-between border-t border-[#d9a441]/25 pt-3 text-lg font-medium"><span>{t('bag.subtotal')}</span><span>${subtotal}</span></p>
                <p className="mt-1 text-xs text-[#a8906a]">{t('bag.demoNote')}</p>
                <button onClick={() => setCheckoutOpen(true)} className="mt-4 rounded-full bg-[#d9a441] px-6 py-3 text-sm font-semibold text-[#140d07]">{t('bag.checkout')} — ${subtotal}</button>
              </>
            )}
          </aside>
        </div>
      )}
    </div>
  )
}
