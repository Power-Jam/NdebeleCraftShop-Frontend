import { useEffect, useRef, useState, type ReactNode } from 'react'
import './AIDashboardPage.css'

/* ------------------------------------------------------------------ */
/*  Static data (taken from the analysis notebooks / Figma screens)   */
/* ------------------------------------------------------------------ */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// Monthly revenue in Rand, Jan 2025 – Nov 2026 (actual)
const REVENUE_ACTUAL = [
  33000, 97000, 80000, 92000, 143000, 90000, 183000, 141000, 258000, 105000, 228000, 255000,
  130000, 160000, 181000, 138000, 126000, 235000, 185000, 210000, 503000, 205000, 325000,
]
// 12-month forecast, Dec 2026 – Nov 2027
const REVENUE_FORECAST = [358000, 190000, 207000, 278000, 208000, 235000, 285000, 228000, 230000, 578000, 222000, 285000]

const DRESS_SALES = [20000, 21000, 42000, 43000, 15000, 27000, 20000, 66000, 124000, 54000, 76000, 16000]

const LABOUR_MONTHS = ['Dec 2026', 'Jan 2027', 'Feb 2027', 'Mar 2027', 'Apr 2027', 'May 2027', 'Jun 2027', 'Jul 2027', 'Aug 2027', 'Sep 2027', 'Oct 2027', 'Nov 2027']
const LABOUR_THIS_MONTH = [2730, 1300, 1700, 2090, 1620, 1770, 2230, 1780, 1640, 4800, 1550, 2190]
const LABOUR_AHEAD = [0, 0, 0, 0, 610, 460, 0, 450, 590, 0, 0, 0]
const LABOUR_CAPACITY = 2230

const DISCOUNT_SCENARIOS = ['Customers react a little', 'Medium', 'Customers react a lot']
const DISCOUNT_REVENUE = [-10800, 6900, 24300]
const DISCOUNT_PROFIT = [-15700, -8200, -600]

const PRODUCT_TYPES = [
  { name: 'Beadwork', color: '#1f77b4' },
  { name: 'Painted Art & Decor', color: '#ff7f0e' },
  { name: 'Services', color: '#2ca02c' },
  { name: 'Souvenirs', color: '#d62728' },
  { name: 'Textiles', color: '#9467bd' },
  { name: 'Traditional Dress', color: '#8c564b' },
]
const PRODUCT_SHARE = [
  { label: 'Normal day', shares: [49, 12, 3.5, 13, 10.5, 12] },
  { label: 'Market & holiday days', shares: [57, 7.5, 2.5, 13, 8.5, 11.5] },
  { label: 'September (Heritage Month)', shares: [53, 8, 3, 12.5, 7, 16.5] },
]

const PACKAGE_SCENARIOS = ['5% of customers', '10% of customers', '20% of customers']
const PACKAGE_SMALL = [10000, 19000, 39000]
const PACKAGE_BIG = [23000, 47000, 93000]

/* ------------------------------------------------------------------ */
/*  Chart helpers (plain SVG, no chart library)                        */
/* ------------------------------------------------------------------ */

const W = 760
const H = 360
const M = { l: 78, r: 20, t: 20, b: 58 }
const PW = W - M.l - M.r
const PH = H - M.t - M.b
const INK = '#20362d'
const MUTED = '#68796d'
const GRID = '#e6e2d6'

const fmtNumber = (v: number) => v.toLocaleString('en-US')
const fmtRandAxis = (v: number) => (v === 0 ? '0' : `R${v / 1000}k`)
const fmtRandK = (v: number) => `R${Math.round(v / 1000)}k`
const fmtRand = (v: number) => `R ${Math.round(v).toLocaleString('en-US')}`

function niceTicks(min: number, max: number, count = 6) {
  const raw = (max - min) / count || 1
  const p = 10 ** Math.floor(Math.log10(raw))
  const f = raw / p
  const step = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p
  const lo = Math.floor(min / step) * step
  const hi = Math.ceil(max / step) * step
  const ticks: number[] = []
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(Math.round(v))
  return ticks
}

type LegendItem = { label: string; color: string; kind: 'rect' | 'line' | 'dashed' }

function Legend({ items, x = M.l + 12, y = M.t + 10 }: { items: LegendItem[]; x?: number; y?: number }) {
  const width = Math.max(...items.map((i) => i.label.length)) * 7.2 + 52
  return <g transform={`translate(${x} ${y})`}>
    <rect width={width} height={items.length * 22 + 10} rx={4} fill="white" stroke="#d8d4c8" />
    {items.map((item, i) => <g key={item.label} transform={`translate(10 ${17 + i * 22})`}>
      {item.kind === 'rect'
        ? <rect x={0} y={-6} width={22} height={11} fill={item.color} />
        : <line x1={0} x2={22} y1={0} y2={0} stroke={item.color} strokeWidth={2.5} strokeDasharray={item.kind === 'dashed' ? '6 4' : undefined} />}
      <text x={32} y={4} fontSize={13} fill={INK}>{item.label}</text>
    </g>)}
  </g>
}

function YAxis({ ticks, y, format, label }: { ticks: number[]; y: (v: number) => number; format: (v: number) => string; label?: string }) {
  return <g>
    {ticks.map((t) => <g key={t}>
      <line x1={M.l} x2={W - M.r} y1={y(t)} y2={y(t)} stroke={GRID} />
      <text x={M.l - 10} y={y(t) + 4} fontSize={12} textAnchor="end" fill={MUTED}>{format(t)}</text>
    </g>)}
    {label && <text transform={`translate(18 ${M.t + PH / 2}) rotate(-90)`} fontSize={13} textAnchor="middle" fill={MUTED}>{label}</text>}
  </g>
}

type Series = { name: string; color: string; values: number[] }

function BarChart({ categories, series, stacked = false, yFormat = fmtNumber, valueLabel, refLine, yLabel, xLabel, legend = true, tooltipFormat = fmtNumber }: {
  categories: string[]
  series: Series[]
  stacked?: boolean
  yFormat?: (v: number) => string
  valueLabel?: (v: number) => string
  refLine?: { y: number; label: string; color: string }
  yLabel?: string
  xLabel?: string
  legend?: boolean
  tooltipFormat?: (v: number) => string
}) {
  let lo = 0
  let hi = 0
  categories.forEach((_, i) => {
    if (stacked) hi = Math.max(hi, series.reduce((sum, s) => sum + Math.max(0, s.values[i]), 0))
    else series.forEach((s) => { hi = Math.max(hi, s.values[i]); lo = Math.min(lo, s.values[i]) })
  })
  if (refLine) hi = Math.max(hi, refLine.y)
  const ticks = niceTicks(lo, hi * (valueLabel ? 1.08 : 1.02))
  const [t0, t1] = [ticks[0], ticks[ticks.length - 1]]
  const y = (v: number) => M.t + PH - ((v - t0) / (t1 - t0)) * PH
  const band = PW / categories.length
  const groupWidth = band * (stacked ? 0.55 : 0.6)
  const barWidth = stacked ? groupWidth : groupWidth / series.length
  const legendItems: LegendItem[] = [
    ...(refLine ? [{ label: refLine.label, color: refLine.color, kind: 'dashed' as const }] : []),
    ...series.map((s) => ({ label: s.name, color: s.color, kind: 'rect' as const })),
  ]

  return <svg viewBox={`0 0 ${W} ${H}`} className="dash-svg" role="img" aria-label={series.map((s) => s.name).join(', ')}>
    <YAxis ticks={ticks} y={y} format={yFormat} label={yLabel} />
    {categories.map((cat, i) => {
      const gx = M.l + band * i + (band - groupWidth) / 2
      let base = 0
      return <g key={cat}>
        {series.map((s, si) => {
          const v = s.values[i]
          if (v === 0 && stacked) return null
          const from = stacked ? base : 0
          const to = stacked ? base + v : v
          if (stacked) base += v
          const x = stacked ? gx : gx + barWidth * si
          const top = y(Math.max(from, to))
          const height = Math.abs(y(from) - y(to))
          return <g key={s.name} className="dash-bar">
            <rect x={x} y={top} width={barWidth} height={Math.max(height, 1)} fill={s.color}>
              <title>{`${cat} · ${s.name}: ${tooltipFormat(v)}`}</title>
            </rect>
            {valueLabel && <text x={x + barWidth / 2} y={top - 7} fontSize={13} textAnchor="middle" fill={INK}>{valueLabel(v)}</text>}
          </g>
        })}
        <text x={M.l + band * i + band / 2} y={M.t + PH + 20} fontSize={categories.length > 6 ? 12 : 13} textAnchor="middle" fill={INK}>{cat}</text>
      </g>
    })}
    <line x1={M.l} x2={W - M.r} y1={y(0)} y2={y(0)} stroke={INK} strokeWidth={lo < 0 ? 1.5 : 1} />
    {refLine && <line x1={M.l} x2={W - M.r} y1={y(refLine.y)} y2={y(refLine.y)} stroke={refLine.color} strokeWidth={2} strokeDasharray="7 5" />}
    {xLabel && <text x={M.l + PW / 2} y={H - 10} fontSize={13} textAnchor="middle" fill={MUTED}>{xLabel}</text>}
    {legend && <Legend items={legendItems} />}
  </svg>
}

function RevenueChart() {
  const total = REVENUE_ACTUAL.length + REVENUE_FORECAST.length
  const ticks = niceTicks(0, 600000)
  const x = (i: number) => M.l + 10 + (i / (total - 1)) * (PW - 20)
  const y = (v: number) => M.t + PH - (v / ticks[ticks.length - 1]) * PH
  const label = (i: number) => `${MONTHS[i % 12]} ${2025 + Math.floor(i / 12)}`
  const actualPts = REVENUE_ACTUAL.map((v, i) => ({ i, v }))
  const forecastPts = REVENUE_FORECAST.map((v, k) => ({ i: REVENUE_ACTUAL.length + k, v }))
  const path = (pts: { i: number; v: number }[]) => pts.map((p, k) => `${k ? 'L' : 'M'}${x(p.i)},${y(p.v)}`).join(' ')

  return <svg viewBox={`0 0 ${W} ${H}`} className="dash-svg" role="img" aria-label="Monthly revenue history and 12-month forecast">
    <YAxis ticks={ticks} y={y} format={fmtRandAxis} label="Revenue" />
    <line x1={M.l} x2={W - M.r} y1={y(0)} y2={y(0)} stroke={INK} />
    {[0, 6, 12, 18, 24, 30].map((i) => <g key={i}>
      <line x1={x(i)} x2={x(i)} y1={M.t + PH} y2={M.t + PH + 5} stroke={INK} />
      <text x={x(i)} y={M.t + PH + 20} fontSize={12} textAnchor="middle" fill={INK}>{MONTHS[i % 12]}</text>
      {i % 12 === 0 && <text x={x(i)} y={M.t + PH + 35} fontSize={12} textAnchor="middle" fill={INK}>{2025 + i / 12}</text>}
    </g>)}
    <path d={path(actualPts)} fill="none" stroke="#1f77b4" strokeWidth={2.2} />
    <path d={path(forecastPts)} fill="none" stroke="#ff7f0e" strokeWidth={2.2} strokeDasharray="6 5" />
    {[...actualPts.map((p) => ({ ...p, color: '#1f77b4', kind: 'Actual' })), ...forecastPts.map((p) => ({ ...p, color: '#ff7f0e', kind: 'Forecast' }))].map((p) =>
      <circle key={p.i} className="dash-dot" cx={x(p.i)} cy={y(p.v)} r={4.5} fill={p.color}>
        <title>{`${label(p.i)} · ${p.kind}: ${fmtRand(p.v)}`}</title>
      </circle>)}
    <text x={M.l + PW / 2} y={H - 6} fontSize={13} textAnchor="middle" fill={MUTED}>Date</text>
    <Legend items={[{ label: 'Actual', color: '#1f77b4', kind: 'line' }, { label: 'Forecast (ensemble)', color: '#ff7f0e', kind: 'dashed' }]} />
  </svg>
}

function ProductShareChart() {
  const w = 900
  const h = 300
  const left = 200
  const plotW = 470
  const top = 16
  const rowH = 74
  const xs = (v: number) => left + (v / 100) * plotW
  return <svg viewBox={`0 0 ${w} ${h}`} className="dash-svg" role="img" aria-label="Share of sales per product type">
    {[0, 20, 40, 60, 80, 100].map((t) => <g key={t}>
      <line x1={xs(t)} x2={xs(t)} y1={top} y2={top + rowH * 3} stroke={GRID} />
      <text x={xs(t)} y={top + rowH * 3 + 20} fontSize={12} textAnchor="middle" fill={MUTED}>{t}</text>
    </g>)}
    {PRODUCT_SHARE.map((row, r) => {
      let acc = 0
      const cy = top + rowH * r + rowH / 2
      return <g key={row.label}>
        <text x={left - 12} y={cy + 4} fontSize={13} textAnchor="end" fill={INK}>{row.label}</text>
        {row.shares.map((s, k) => {
          const x0 = acc
          acc += s
          return <g key={k} className="dash-bar">
            <rect x={xs(x0)} y={cy - 22} width={xs(s) - left} height={44} fill={PRODUCT_TYPES[k].color}>
              <title>{`${row.label} · ${PRODUCT_TYPES[k].name}: ${s}%`}</title>
            </rect>
            {k === 0 && <text x={xs(s / 2)} y={cy + 5} fontSize={14} fontWeight={700} textAnchor="middle" fill="white">{s}%</text>}
          </g>
        })}
      </g>
    })}
    <line x1={left} x2={left} y1={top} y2={top + rowH * 3} stroke={INK} />
    <text x={left + plotW / 2} y={h - 12} fontSize={13} textAnchor="middle" fill={MUTED}>Share of sales (%)</text>
    <g transform={`translate(${left + plotW + 18} ${top})`}>
      <rect width={192} height={PRODUCT_TYPES.length * 22 + 34} rx={4} fill="white" stroke="#d8d4c8" />
      <text x={96} y={20} fontSize={13} textAnchor="middle" fill={INK}>Product type</text>
      {PRODUCT_TYPES.map((p, i) => <g key={p.name} transform={`translate(10 ${38 + i * 22})`}>
        <rect y={-6} width={22} height={11} fill={p.color} />
        <text x={32} y={4} fontSize={13} fill={INK}>{p.name}</text>
      </g>)}
    </g>
  </svg>
}

/* ------------------------------------------------------------------ */
/*  UI pieces                                                         */
/* ------------------------------------------------------------------ */

// tr/tl/br/bl = emoji above/below the cloud, r/l = emoji beside the cloud (saves height)
type Tail = 'tr' | 'tl' | 'br' | 'bl' | 'r' | 'l'

const CLOUD_PATH = 'M40,30 A30,30 0 0 1 90,15 A30,30 0 0 1 145,20 A28,28 0 0 1 185,50 A25,25 0 0 1 175,95 A30,30 0 0 1 125,110 A30,30 0 0 1 70,112 A28,28 0 0 1 25,95 A28,28 0 0 1 15,55 A28,28 0 0 1 40,30 Z'

function ThoughtBubble({ text, emoji, tail }: { text: string; emoji: string; tail: Tail }) {
  return <div className={`dash-bubble dash-bubble--${tail}`}>
    <div className="dash-cloud">
      <svg viewBox="2 -14 196 142" preserveAspectRatio="none" aria-hidden="true">
        <path d={CLOUD_PATH} fill="white" stroke="black" strokeWidth={3} vectorEffect="non-scaling-stroke" />
      </svg>
      <p>{text}</p>
    </div>
    <div className="dash-trail" aria-hidden="true">
      <span className="dash-trail-circle dash-trail-circle--big" />
      <span className="dash-trail-circle dash-trail-circle--small" />
      <span className="dash-emoji">{emoji}</span>
    </div>
  </div>
}

function ChartCard({ title, children }: { title: string; children: ReactNode }) {
  return <figure className="dash-card">
    <figcaption>{title}</figcaption>
    {children}
  </figure>
}

/* ------------------------------------------------------------------ */
/*  Story sections                                                    */
/* ------------------------------------------------------------------ */

// Grid positions of bubbles / chart / photo are defined per slide in AIDashboardPage.css
// (.dash-slide--<id> .dash-item--bubble-<n>, .dash-item--chart, .dash-item--photo)
type Bubble = { text: string; emoji: string; tail: Tail }
type Slide = {
  id: string
  bubbles: Bubble[]
  chart: { title: string; node: ReactNode }
  image?: { src: string; alt: string }
}

const SLIDES: Slide[] = [
  {
    id: 'revenue',
    bubbles: [
      { text: "Some months we are very busy, other months almost nobody buys. I never know what's coming.", emoji: '😡', tail: 'tr' },
      { text: "Let's look at the dashboard and compare the years.", emoji: '🤔', tail: 'tr' },
      { text: 'September is our biggest month every year and we grow every year. Now we can plan the whole year ahead!', emoji: '😄', tail: 'br' },
    ],
    chart: { title: 'Monthly revenue: history + 12-month forecast (R)', node: <RevenueChart /> },
  },
  {
    id: 'dresses',
    bubbles: [
      { text: 'Why does nobody buy my dresses this month?', emoji: '😡', tail: 'tr' },
      { text: "Let's see at the dashboard why this happened", emoji: '🤔', tail: 'tr' },
      { text: "Dresses sell in September (Heritage Month). I'll prepare for that.", emoji: '😄', tail: 'tr' },
    ],
    image: { src: "http://192.168.98.230:8000/api/products/19/image", alt: 'Colourful traditional dress' },
    chart: {
      title: 'Traditional Dress: sales per month (2025–2026)',
      node: <BarChart categories={MONTHS} series={[{ name: 'Traditional Dress', color: '#8b5a4a', values: DRESS_SALES }]} yFormat={fmtRandAxis} tooltipFormat={fmtRand} yLabel="Rand" xLabel="Month" legend={false} />,
    },
  },
  {
    id: 'labour',
    bubbles: [
      { text: 'September is way too much work for us. When should we start?', emoji: '🤔', tail: 'br' },
      { text: 'Ahh, here I can see that I should already start in April with working, because I have time there', emoji: '😄', tail: 'tr' },
    ],
    chart: {
      title: 'September needs twice the work we can do, so we start working ahead in April',
      node: <BarChart
        categories={LABOUR_MONTHS}
        series={[{ name: 'Work for this month', color: '#1f77b4', values: LABOUR_THIS_MONTH }, { name: 'Work ahead for September', color: '#ff7f0e', values: LABOUR_AHEAD }]}
        stacked
        refLine={{ y: LABOUR_CAPACITY, label: 'What we can do', color: '#d62728' }}
        tooltipFormat={(v) => `${fmtNumber(v)} hours`}
        yLabel="Working hours"
      />,
    },
  },
  {
    id: 'discount',
    bubbles: [
      { text: 'Maybe I can make more profit with a 10% discount in April!!!', emoji: '🤩', tail: 'br' },
      { text: "Discount makes more sales, but less money. Especially for already cheap items. We can't do it.", emoji: '😕', tail: 'tr' },
    ],
    chart: {
      title: '10% discount in April: more sales, but less profit',
      node: <BarChart
        categories={DISCOUNT_SCENARIOS}
        series={[{ name: 'Extra revenue', color: '#9ecae1', values: DISCOUNT_REVENUE }, { name: 'Extra profit', color: '#d62728', values: DISCOUNT_PROFIT }]}
        yFormat={fmtRandAxis}
        tooltipFormat={fmtRand}
        yLabel="Rand"
        xLabel="Scenario"
      />,
    },
  },
  {
    id: 'beadwork',
    bubbles: [
      { text: 'At the Youth Day market my table with beadwork was empty by lunchtime!', emoji: '😡', tail: 'r' },
      { text: 'Now I know, that for event days I bring extra beadwork. Dolls and bracelets are what visitors grab.', emoji: '😄', tail: 'l' },
    ],
    chart: { title: 'On market & holiday days, more than half of what people buy is beadwork', node: <ProductShareChart /> },
  },
  {
    id: 'heritage-package',
    bubbles: [
      { text: 'September is our best month. How can we sell even more to the people who come?', emoji: '🤔', tail: 'br' },
      { text: 'What if we sell a Heritage Month package: a dress accessory, beadwork and a souvenir, everything you need to celebrate?', emoji: '🤩', tail: 'br' },
      { text: 'Customers save a little, we earn more per sale. If just 1 in 10 customers buys one, we make up to R47k extra!', emoji: '😄', tail: 'br' },
    ],
    chart: {
      title: 'Heritage Month package: extra profit in September',
      node: <BarChart
        categories={PACKAGE_SCENARIOS}
        series={[{ name: 'Small package', color: '#fd8d3c', values: PACKAGE_SMALL }, { name: 'Big package', color: '#8b5a4a', values: PACKAGE_BIG }]}
        yFormat={fmtRandAxis}
        tooltipFormat={fmtRand}
        valueLabel={fmtRandK}
        yLabel="Extra profit (R)"
        xLabel="How many September customers buy a package"
      />,
    },
  },
]

/* ------------------------------------------------------------------ */
/*  Page                                                              */
/* ------------------------------------------------------------------ */

export function AIDashboardPage() {
  const sectionRefs = useRef<(HTMLElement | null)[]>([])
  const [active, setActive] = useState(0)

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.index))
      })
    }, { rootMargin: '-45% 0px -45% 0px' })
    sectionRefs.current.forEach((el) => el && observer.observe(el))
    return () => observer.disconnect()
  }, [])

  const activeRef = useRef(0)
  useEffect(() => { activeRef.current = active }, [active])

  const goTo = (index: number, behavior: ScrollBehavior = 'smooth') => {
    const target = Math.max(0, Math.min(SLIDES.length - 1, index))
    activeRef.current = target
    sectionRefs.current[target]?.scrollIntoView({ behavior, block: 'start' })
  }

  // Works without a scroll wheel / touch scrolling: arrow keys and Page Up/Down switch slides,
  // and after a resize or rotation the current slide is snapped back to fill the screen.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (['ArrowDown', 'ArrowRight', 'PageDown', ' '].includes(event.key)) { event.preventDefault(); goTo(activeRef.current + 1) }
      if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(event.key)) { event.preventDefault(); goTo(activeRef.current - 1) }
    }
    const onResize = () => goTo(activeRef.current, 'auto')
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  return <div className="dash-page">
    <a className="dash-back" href="/">← Back to shop</a>

    <nav className="dash-dots" aria-label="Dashboard sections">
      {SLIDES.map((slide, i) => <button key={slide.id} type="button" className={i === active ? 'is-active' : ''} aria-label={`Go to section ${i + 1}`} aria-current={i === active} onClick={() => goTo(i)} />)}
    </nav>

    {SLIDES.map((slide, i) => {
      const isLast = i === SLIDES.length - 1
      return <section key={slide.id} id={`dashboard-${slide.id}`} data-index={i} ref={(el) => { sectionRefs.current[i] = el }} className={`dash-slide dash-slide--${slide.id}`}>
        <div className="dash-grid">
          {slide.bubbles.map((b, n) => <div key={b.text} className={`dash-item dash-item--bubble-${n + 1}`}><ThoughtBubble text={b.text} emoji={b.emoji} tail={b.tail} /></div>)}
          {slide.image && <div className="dash-item dash-item--photo dash-photo"><img src={slide.image.src} alt={slide.image.alt} /></div>}
          <div className="dash-item dash-item--chart"><ChartCard title={slide.chart.title}>{slide.chart.node}</ChartCard></div>
          <div className="dash-footer">
            <span className="dash-count">{i + 1} / {SLIDES.length}</span>
            <button type="button" className="dash-next" onClick={() => goTo(isLast ? 0 : i + 1)}>
              {isLast ? 'Back to top' : 'Next'} <span aria-hidden="true">{isLast ? '↑' : '→'}</span>
            </button>
          </div>
        </div>
      </section>
    })}
  </div>
}

export default AIDashboardPage
