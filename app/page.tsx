'use client'

import { useEffect, useState, useRef } from 'react'
import { createClient, SupabaseClient } from '@supabase/supabase-js'
import { signOut } from 'next-auth/react'
import {
  Globe, Rss, BookOpen, TrendingUp, Megaphone, Star,
  LogOut, RefreshCw, Loader2, ChevronDown, ChevronUp,
  ExternalLink, Plus, X, Search
} from 'lucide-react'

// ─── Supabase ────────────────────────────────────────────────────────────────

const SUPABASE_URL = 'https://cjcvtkcqbaubyqlijssj.supabase.co'
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNqY3Z0a2NxYmF1YnlxbGlqc3NqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIxMTg3NDMsImV4cCI6MjA4NzY5NDc0M30.kBZifO9Unx6kLvQ9Lqb-VKA3LDVQ-V9ROd-tLj2L-Jk'

// ─── Types ───────────────────────────────────────────────────────────────────

type Tab = 'world' | 'feed' | 'learn' | 'signals' | 'call' | 'watchlist'

type CycleScore = { id: string; week: string; force: string; score: number; notes: string; updatedAt: string }
type Signal = { id: string; week: string; type: string; ticker: string; signal: string; confidence: number; thesis: string; timeHorizon: string; status: string; addedAt: string }
type Recommendation = { id: string; week: string; rank: number; title: string; score: number; lens: string; thesis: string; implementation: string; risk: string; timeHorizon: string; addedAt: string }
type FeedItem = { id: string; week: string; investor: string; title: string; summary: string; link: string; whyItMatters: string; foremanTake: string; addedAt: string }
type WatchlistItem = { id: string; ticker: string; name: string; addedAt: string; dalio_view: string; camillo_view: string; oleary_view: string; buffett_view: string; notes: string }
type Concept = { id: string; term: string; definition: string; framework: string; example: string; addedAt: string }

// ─── Constants ───────────────────────────────────────────────────────────────

const FORCES = ['Money & Debt', 'Internal Conflict', 'External Conflict', 'Technology', 'Nature/Acts of God', 'Big Cycle Position']

const INVESTOR_COLORS: Record<string, string> = {
  Dalio: 'bg-blue-900/60 text-blue-300 border-blue-700',
  Camillo: 'bg-orange-900/60 text-orange-300 border-orange-700',
  OLeary: 'bg-green-900/60 text-green-300 border-green-700',
  Buffett: 'bg-purple-900/60 text-purple-300 border-purple-700',
}

const INVESTOR_DOT: Record<string, string> = {
  Dalio: 'bg-blue-400',
  Camillo: 'bg-orange-400',
  OLeary: 'bg-green-400',
  Buffett: 'bg-purple-400',
}

const INVESTOR_LABEL: Record<string, string> = {
  Dalio: 'Ray Dalio',
  Camillo: 'Chris Camillo',
  OLeary: "Kevin O'Leary",
  Buffett: 'Warren Buffett',
}

const SEED_FEED: Omit<FeedItem, 'id'>[] = [
  {
    week: '2026-03-09',
    investor: 'Dalio',
    title: 'US Deficit Is a National Emergency',
    summary: "Ray Dalio published a LinkedIn post warning that the US deficit at 7% of GDP is unsustainable and will force the Fed to monetize debt — meaning print money — which is historically bullish for gold and commodities.",
    link: 'https://www.linkedin.com/in/raydalio/',
    whyItMatters: "When a government spends more than it earns for too long, it has three options: cut spending (painful), raise taxes (unpopular), or print money. Dalio believes the US will print. Printing devalues the dollar, which makes hard assets like gold worth more in dollar terms. This is why gold is his top recommendation right now.",
    foremanTake: "O'Leary would avoid long-term US bonds here. Buffett has been sitting on record cash — possibly for this reason. Camillo would look for consumer behavior changes as inflation hits.",
    addedAt: new Date('2026-03-09').toISOString(),
  },
  {
    week: '2026-03-09',
    investor: 'Camillo',
    title: 'Amazon Is His #1 Position Right Now',
    summary: "Chris Camillo has publicly identified Amazon as his top conviction trade, citing AWS dominance, advertising revenue acceleration, and AI infrastructure positioning that Wall Street is undervaluing.",
    link: 'https://www.youtube.com/watch?v=yZiwMuIobLU',
    whyItMatters: "Camillo's method is finding things the market hasn't fully priced in. He sees Amazon not as a retailer (which most people think) but as a cloud computing + advertising + AI infrastructure company. When the market is pricing a company as one thing but it's actually another, that gap is where money is made.",
    foremanTake: "Dalio would note Amazon benefits from the technology force (score 8/10). O'Leary would want to see cash flow — Amazon generates enormous free cash flow. Buffett would ask about the moat — AWS has one of the strongest in tech.",
    addedAt: new Date('2026-03-09').toISOString(),
  },
  {
    week: '2026-03-09',
    investor: 'Buffett',
    title: 'Berkshire Sitting on Record $325B Cash',
    summary: "Warren Buffett's Berkshire Hathaway is holding more cash than ever in its history — a signal that Buffett sees few attractively priced opportunities and may be preparing for a market correction.",
    link: 'https://www.cnbc.com/berkshire-hathaway-cash/',
    whyItMatters: "Buffett's rule is simple: be greedy when others are fearful, fearful when others are greedy. Holding record cash means he's fearful right now — the market is too expensive for his taste. When fear finally comes and prices drop, he'll deploy that cash.",
    foremanTake: "This aligns perfectly with Dalio's late-cycle warning. Camillo would say watch for the cultural signal that triggers the fear. O'Leary would note that cash earns 5%+ in T-bills right now — not a bad place to wait.",
    addedAt: new Date('2026-03-09').toISOString(),
  },
  {
    week: '2026-03-09',
    investor: 'OLeary',
    title: 'I Only Own 20 Stocks — Here\'s Why',
    summary: "Kevin O'Leary explains his strict 20-position maximum rule: every stock must pay or be growing toward a dividend, every company must generate positive cash flow, and he never lets any single position exceed 5% of his portfolio.",
    link: 'https://www.youtube.com/watch?v=oleary-portfolio',
    whyItMatters: "O'Leary's framework is built around one idea: companies that generate real cash are more likely to survive and thrive long-term. A dividend is proof a company is profitable. His 20-stock limit forces discipline — you can only add something new by removing something old.",
    foremanTake: "Buffett agrees on cash flow focus. Dalio would say O'Leary's approach needs international diversification given dollar risks. Camillo operates very differently — he concentrates heavily in fewer positions for asymmetric upside.",
    addedAt: new Date('2026-03-09').toISOString(),
  },
]

const SEED_WATCHLIST: Omit<WatchlistItem, 'id'>[] = [
  {
    ticker: 'GLD',
    name: 'Gold ETF (SPDR)',
    addedAt: new Date('2026-03-09').toISOString(),
    dalio_view: "Core holding. Gold is the hedge against dollar debasement and debt monetization. Dalio has said 'if you don't own gold, you don't know history.' Target 15-20% of portfolio in current environment.",
    camillo_view: "Cultural signal confirmed — retail buying gold at accelerating rate. Mainstream adoption not yet complete, which means the trade still has room. Watch for gold ETF inflows as a confirming signal.",
    oleary_view: "Gold doesn't pay a dividend so O'Leary is historically skeptical. However in this macro environment he acknowledges it as a hedge. Would keep to under 5% allocation.",
    buffett_view: "Buffett famously dislikes gold — it produces nothing. However Berkshire holding record cash suggests he sees similar risks Dalio sees. The cash IS his hedge.",
    notes: '',
  },
  {
    ticker: 'AMZN',
    name: 'Amazon',
    addedAt: new Date('2026-03-09').toISOString(),
    dalio_view: "Benefits from Technology force (8/10). Cloud infrastructure is a productivity multiplier. In a debt crisis, companies with pricing power and essential services survive best — AWS qualifies.",
    camillo_view: "Top conviction position. The market still prices Amazon as a retailer. It's actually a cloud computing + advertising + AI infrastructure company. That gap between perception and reality is the trade.",
    oleary_view: "Amazon generates enormous free cash flow — O'Leary would approve. AWS margins are exceptional. Would want to see continued dividend pathway long-term.",
    buffett_view: "Has called missing Amazon one of his biggest mistakes. The moat is exceptional — switching costs for AWS customers are enormous. Would qualify as a 'wonderful company.'",
    notes: "Camillo's #1 pick per March 2026 interview",
  },
  {
    ticker: 'DG',
    name: 'Dollar General',
    addedAt: new Date('2026-03-09').toISOString(),
    dalio_view: "In a deleveraging/inflation environment, discount retailers serving lower-income consumers tend to be resilient. Defensive positioning.",
    camillo_view: "Tariff trade-down signal. Social media shows real consumer behavior shift toward discount retail. This is classic social arbitrage — visible behavior change not yet fully priced in.",
    oleary_view: "Consistent cash flow, dividend payer, recession-resistant business model. Fits O'Leary's criteria well.",
    buffett_view: "Simple business model, clear moat in rural markets, consistent earnings. Buffett-style business quality.",
    notes: 'Tariff trade-down play',
  },
  {
    ticker: 'HIMS',
    name: 'Hims & Hers Health',
    addedAt: new Date('2026-03-09').toISOString(),
    dalio_view: "Technology force beneficiary. Telehealth reduces healthcare costs — fits productivity narrative. However high-growth, no dividend — not a core Dalio position.",
    camillo_view: "Strong social signal. Men's health moving from stigma to mainstream. TRT, hair loss, mental health — cultural shift visible and accelerating. Early innings.",
    oleary_view: "Does not yet generate consistent profit — O'Leary would not own it currently. Watch for path to profitability and eventual dividend.",
    buffett_view: "Too early stage for Buffett. Would want 10+ years of consistent earnings before considering.",
    notes: 'Camillo signal — watching',
  },
]

const SEED_CONCEPTS: Omit<Concept, 'id'>[] = [
  { term: 'Debt Cycle', definition: "The economy's natural rhythm of borrowing, spending, and paying back. Short cycles last 5-8 years. Long cycles last 75-100 years. When too much debt piles up, the cycle ends painfully through what Dalio calls a 'deleveraging.'", framework: 'Dalio', example: 'The 2008 financial crisis was the short cycle turning. We are currently in the late stage of the LONG cycle — much bigger deal.', addedAt: new Date('2026-03-09').toISOString() },
  { term: 'Reserve Currency', definition: "The currency that most international trade, contracts, and savings are done in. The US dollar has been the world's reserve currency since 1944. This gives the US enormous power — but also leads to overborrowing.", framework: 'Dalio', example: "Oil is priced in dollars globally. If you're Saudi Arabia, Brazil, or China — you need dollars. This is 'exorbitant privilege.'", addedAt: new Date('2026-03-09').toISOString() },
  { term: 'Deleveraging', definition: "The painful process of reducing debt levels after they've grown unsustainable. Can happen through spending cuts, debt defaults, wealth taxes, or printing money (inflation). Dalio says the US will choose inflation/printing.", framework: 'Dalio', example: 'Japan has been deleveraging since 1990 — 30+ years of slow growth. The US could face something similar, but likely chooses inflation instead of austerity.', addedAt: new Date('2026-03-09').toISOString() },
  { term: 'All Weather Portfolio', definition: "Dalio's allocation designed to perform in all four economic environments: rising growth, falling growth, rising inflation, falling inflation. Heavy on bonds (55%), stocks (30%), gold and commodities (15%).", framework: 'Dalio', example: '30% VTI (stocks) + 40% TLT (long bonds) + 15% IEI (medium bonds) + 7.5% GLD (gold) + 7.5% DBC (commodities). Averaged 7.4% annually over 30 years.', addedAt: new Date('2026-03-09').toISOString() },
  { term: 'Social Arbitrage', definition: "Camillo's method: identify cultural and consumer behavior shifts before they show up in earnings reports. Social media, real-world observation, and conversation velocity are the signal. Wall Street only sees the data — Camillo sees the behavior first.", framework: 'Camillo', example: "Camillo noticed teenagers wearing Crocs ironically before any analyst upgraded the stock. He bought cheap. Stock surged when earnings confirmed the trend he already saw.", addedAt: new Date('2026-03-09').toISOString() },
  { term: 'Cash Flow Yield', definition: "How much cash a company generates relative to its stock price. The higher the yield, the more the company earns for every dollar you invest. O'Leary only invests in companies with strong, positive cash flow.", framework: "O'Leary", example: "If a company generates $10 in free cash flow per share and the stock costs $100, the cash flow yield is 10% — better than most bonds.", addedAt: new Date('2026-03-09').toISOString() },
  { term: 'Dividend', definition: "A payment a company makes to shareholders from its profits, usually quarterly. O'Leary treats dividends as proof a company is profitable and shareholder-friendly. He refuses to own stocks that don't pay (or plan to pay) dividends.", framework: "O'Leary", example: "If you own 100 shares of a company paying $2/share dividend annually, you receive $200/year just for holding the stock — regardless of whether the price goes up.", addedAt: new Date('2026-03-09').toISOString() },
  { term: 'Moat', definition: "Buffett's term for a company's competitive advantage that protects it from competitors. Like a castle moat — keeps enemies out. Wide moats mean the business can survive attacks and maintain profits for decades.", framework: 'Buffett', example: "Coca-Cola's brand is a moat. Google's search dominance is a moat. AWS's switching costs (it's expensive and difficult to move data away from Amazon's cloud) is a massive moat.", addedAt: new Date('2026-03-09').toISOString() },
  { term: 'Fear/Greed Index', definition: "A market sentiment gauge running from 0 (extreme fear) to 100 (extreme greed). Buffett's rule: be greedy when others are fearful, be fearful when others are greedy. High greed = market is overpriced. High fear = potential buying opportunity.", framework: 'Buffett', example: 'During COVID crash (March 2020), Fear index hit near-0. Anyone who bought was greedy when others were fearful — the market tripled in two years.', addedAt: new Date('2026-03-09').toISOString() },
  { term: 'Uncorrelated Assets', definition: "Investments that don't move together. When stocks fall, gold often rises. When bonds do well, commodities might not. Combining uncorrelated assets reduces overall portfolio risk without necessarily reducing return — Dalio's 'Holy Grail of Investing.'", framework: 'Dalio', example: 'In 2022: Stocks fell 20%. Bonds fell 15%. Gold was roughly flat. Commodities surged. An all-weather portfolio held up far better than a simple stock/bond mix.', addedAt: new Date('2026-03-09').toISOString() },
  { term: 'Asymmetric Trade', definition: "A trade where the potential upside is much larger than the potential downside. Camillo aims for 3:1 to 10:1 upside-to-downside ratios. You can be wrong more than half the time and still profit if your wins are much bigger than your losses.", framework: 'Camillo', example: 'If a stock can go up 200% if the trend plays out (the win), but only fall 30% if you\'re wrong (the loss) — that\'s asymmetric. Even with 50/50 odds, this trade profits over time.', addedAt: new Date('2026-03-09').toISOString() },
  { term: 'Market Cap', definition: "The total value of a company as seen by the stock market. Calculated by multiplying the stock price by the number of shares. Small cap (under $2B), Mid cap ($2B-$10B), Large cap ($10B+), Mega cap ($200B+).", framework: 'General', example: "Apple's market cap is ~$3 trillion. A small startup's market cap might be $500 million. Market cap tells you how big the market thinks a company is right now.", addedAt: new Date('2026-03-09').toISOString() },
  { term: 'P/E Ratio', definition: "Price-to-Earnings ratio — how much investors pay for each dollar of profit. High P/E means investors expect fast growth (or the stock is expensive). Low P/E might mean the company is undervalued or in trouble.", framework: 'General', example: "If a stock costs $100 and earns $5 per share, P/E = 20. The S&P 500 historically averages 15-20x. Above 30x often signals overvaluation. Nvidia traded at 60x+ during the AI bubble.", addedAt: new Date('2026-03-09').toISOString() },
  { term: 'Bull/Bear Market', definition: "A bull market is a prolonged period of rising stock prices (typically 20%+ gain). A bear market is a prolonged decline (typically 20%+ drop). These correspond roughly to Dalio's short-term debt cycle expansion/contraction phases.", framework: 'General', example: "2009-2020 was the longest bull market in US history. 2022 was a bear market — stocks fell ~25% as the Fed raised rates aggressively.", addedAt: new Date('2026-03-09').toISOString() },
  { term: 'Inflation Hedge', definition: "An asset that holds or increases its value when inflation rises and money loses purchasing power. Dalio's top inflation hedges: gold, commodities, TIPS (inflation-protected bonds), and hard assets like real estate.", framework: 'Dalio', example: "Gold has surged 84% over 5 years through Feb 2026 — partly because inflation eroded the dollar's value. Gold priced in dollars rises when each dollar is worth less.", addedAt: new Date('2026-03-09').toISOString() },
]

// ─── Helpers ──────────────────────────────────────────────────────────────────

function scoreColor(n: number) {
  if (n <= 4) return 'text-red-400'
  if (n <= 7) return 'text-yellow-400'
  return 'text-green-400'
}

function scoreBg(n: number) {
  if (n <= 4) return 'bg-red-900/30 border-red-700/60'
  if (n <= 7) return 'bg-yellow-900/20 border-yellow-700/60'
  return 'bg-green-900/20 border-green-700/60'
}

function scoreBar(n: number) {
  if (n <= 4) return 'bg-red-500'
  if (n <= 7) return 'bg-yellow-500'
  return 'bg-green-500'
}

function investorBadge(investor: string) {
  return INVESTOR_COLORS[investor] || 'bg-zinc-700 text-zinc-300 border-zinc-600'
}

function confidenceBadge(n: number) {
  if (n >= 8) return 'bg-green-900/60 text-green-300'
  if (n >= 6) return 'bg-yellow-900/60 text-yellow-300'
  return 'bg-zinc-800 text-zinc-400'
}

function statusBadge(s: string) {
  if (s === 'active') return 'bg-green-900/60 text-green-300'
  if (s === 'watching') return 'bg-yellow-900/60 text-yellow-300'
  return 'bg-zinc-700 text-zinc-400'
}

function fmt(ts: string) {
  return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

// ─── Supabase singleton ───────────────────────────────────────────────────────

let _sb: SupabaseClient | null = null
function getSb() {
  if (!_sb) _sb = createClient(SUPABASE_URL, SUPABASE_KEY)
  return _sb
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function ForemanFinance() {
  const [tab, setTab] = useState<Tab>('world')
  const [scores, setScores] = useState<CycleScore[]>([])
  const [signals, setSignals] = useState<Signal[]>([])
  const [recommendations, setRecommendations] = useState<Recommendation[]>([])
  const [feed, setFeed] = useState<FeedItem[]>([])
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([])
  const [concepts, setConcepts] = useState<Concept[]>([])
  const [loading, setLoading] = useState(true)

  async function seedIfNeeded(tableName: string, rows: object[]) {
    try {
      const { data, error } = await getSb().from(tableName).select('id').limit(1)
      if (error) return // table might not exist
      if (!data || data.length === 0) {
        await getSb().from(tableName).insert(rows)
      }
    } catch {
      // silently handle missing tables
    }
  }

  async function fetchAll() {
    try {
      const [s, sig, rec] = await Promise.all([
        getSb().from('finance_cycle_scores').select('*').order('updatedAt', { ascending: false }),
        getSb().from('finance_signals').select('*').order('addedAt', { ascending: false }),
        getSb().from('finance_recommendations').select('*').order('rank', { ascending: true }),
      ])
      const feedRes = await getSb().from('finance_feed').select('*').order('addedAt', { ascending: false })
      const wlRes = await getSb().from('finance_watchlist').select('*').order('addedAt', { ascending: false })
      const conRes = await getSb().from('finance_concepts').select('*').order('term', { ascending: true })
      setScores(s.data || [])
      setSignals(sig.data || [])
      setRecommendations(rec.data || [])
      const feedData = (feedRes as { data: FeedItem[] | null }).data || []
      const wlData = (wlRes as { data: WatchlistItem[] | null }).data || []
      const conData = (conRes as { data: Concept[] | null }).data || []
      setFeed(feedData)
      setWatchlist(wlData)
      setConcepts(conData)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    async function init() {
      await seedIfNeeded('finance_feed', SEED_FEED)
      await seedIfNeeded('finance_watchlist', SEED_WATCHLIST)
      await seedIfNeeded('finance_concepts', SEED_CONCEPTS)
      await fetchAll()
    }
    init()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const latestWeek = scores[0]?.week || ''
  const currentScores = scores.filter(s => s.week === latestWeek)
  const avgScore = currentScores.length ? currentScores.reduce((a, b) => a + b.score, 0) / currentScores.length : 0
  const activeSignals = signals.filter(s => s.status !== 'closed')

  const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'world', label: 'World', icon: <Globe className="w-4 h-4" /> },
    { id: 'feed', label: 'Feed', icon: <Rss className="w-4 h-4" /> },
    { id: 'learn', label: 'Learn', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'signals', label: 'Signals', icon: <TrendingUp className="w-4 h-4" /> },
    { id: 'call', label: "Foreman's Call", icon: <Megaphone className="w-4 h-4" /> },
    { id: 'watchlist', label: 'Watchlist', icon: <Star className="w-4 h-4" /> },
  ]

  if (loading) return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
      <div className="flex items-center gap-3 text-zinc-400">
        <Loader2 className="animate-spin w-5 h-5" />
        <span>Loading Foreman Finance...</span>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans">
      {/* Header */}
      <div className="border-b border-zinc-800 px-4 sm:px-6 py-4 flex items-center justify-between sticky top-0 bg-zinc-950 z-50">
        <div className="flex items-center gap-3">
          <span className="text-2xl">💰</span>
          <div>
            <h1 className="text-base font-bold tracking-tight">Foreman Finance</h1>
            <p className="text-xs text-zinc-500 hidden sm:block">Dalio + Camillo Intelligence Dashboard</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={fetchAll} className="text-zinc-500 hover:text-zinc-300 transition-colors p-1.5 rounded-lg hover:bg-zinc-800">
            <RefreshCw className="w-4 h-4" />
          </button>
          <button onClick={() => signOut()} className="text-zinc-600 hover:text-zinc-400 transition-colors p-1.5 rounded-lg hover:bg-zinc-800" title="Sign out">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Tab Bar */}
      <div className="border-b border-zinc-800 bg-zinc-950 sticky top-[65px] z-40">
        <div className="flex overflow-x-auto scrollbar-hide px-2 sm:px-6">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 px-3 sm:px-4 py-3 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors
                ${tab === t.id
                  ? 'border-zinc-300 text-zinc-100'
                  : 'border-transparent text-zinc-500 hover:text-zinc-300'}`}
            >
              {t.icon}
              <span>{t.label}</span>
              {t.id === 'signals' && activeSignals.length > 0 && (
                <span className="bg-orange-500 text-zinc-900 text-xs font-bold px-1.5 py-0.5 rounded-full ml-0.5">{activeSignals.length}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="min-h-[calc(100vh-120px)]">
        {tab === 'world' && <WorldTab scores={currentScores} week={latestWeek} avgScore={avgScore} />}
        {tab === 'feed' && <FeedTab feed={feed} />}
        {tab === 'learn' && <LearnTab concepts={concepts} />}
        {tab === 'signals' && <SignalsTab signals={signals} />}
        {tab === 'call' && <CallTab recommendations={recommendations} scores={currentScores} signals={activeSignals} />}
        {tab === 'watchlist' && <WatchlistTab watchlist={watchlist} onUpdate={fetchAll} />}
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════════
// TAB: WORLD
// ═══════════════════════════════════════════════════════════════════════════════

function WorldTab({ scores, week, avgScore }: { scores: CycleScore[]; week: string; avgScore: number }) {
  function getCycleLabel() {
    if (avgScore <= 3) return { label: 'Late Contraction / Crisis Risk', color: 'text-red-400', desc: 'Dalio\'s Big Cycle is in a dangerous phase. Multiple forces are under severe stress. Maximum defensive positioning is warranted.' }
    if (avgScore <= 5) return { label: 'Late Cycle / Contraction', color: 'text-red-400', desc: 'We are in the late stage of the cycle. Growth is slowing, debt burdens are high, and conflict risks are elevated. Time to reduce risk and build defensive positions.' }
    if (avgScore <= 6.5) return { label: 'Late Expansion / Early Contraction', color: 'text-yellow-400', desc: 'The cycle is mature. Some forces are still expanding but others show stress. This is a defensive-opportunistic environment — hold quality, reduce speculative risk, and look for asymmetric plays.' }
    if (avgScore <= 8) return { label: 'Mid Expansion', color: 'text-blue-400', desc: 'Most forces are in healthy territory. The economy is growing, conflict risks are manageable, and technology is a tailwind. Risk-on positioning is reasonable.' }
    return { label: 'Early Expansion / Peak', color: 'text-green-400', desc: 'Strong expansion across most forces. Either the cycle is still early (great time to invest) or approaching peak (start monitoring for reversals).' }
  }

  const cycle = getCycleLabel()

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Cycle Assessment */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 mb-8">
        <p className="text-xs uppercase tracking-widest text-zinc-500 mb-2">Overall Cycle Assessment</p>
        <p className={`text-2xl font-bold mb-1 ${cycle.color}`}>{cycle.label}</p>
        <p className="text-sm text-zinc-400 leading-relaxed mb-4">{cycle.desc}</p>
        <div className="flex items-center gap-6 flex-wrap">
          <div>
            <p className="text-xs text-zinc-500 mb-1">Avg Force Score</p>
            <p className={`text-3xl font-bold ${scoreColor(avgScore)}`}>{avgScore ? avgScore.toFixed(1) : '—'}</p>
          </div>
          <div>
            <p className="text-xs text-zinc-500 mb-1">Week</p>
            <p className="text-sm font-mono text-zinc-300">{week || '—'}</p>
          </div>
          <div>
            <p className="text-xs text-zinc-500 mb-1">Portfolio Posture</p>
            <p className="text-sm font-bold text-yellow-400">Defensive-Opportunistic</p>
          </div>
        </div>
      </div>

      {/* Score Legend */}
      <div className="flex items-center gap-4 mb-5 flex-wrap text-xs">
        <span className="text-zinc-500">Score Key:</span>
        <span className="text-red-400">● 1-4 Danger</span>
        <span className="text-yellow-400">● 5-7 Caution</span>
        <span className="text-green-400">● 8-10 Stable</span>
      </div>

      {/* Force Gauges */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {FORCES.map(force => {
          const entry = scores.find(s => s.force === force)
          if (!entry) return (
            <div key={force} className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">{force}</p>
              <p className="text-zinc-600 text-sm">No data this week</p>
            </div>
          )
          return (
            <div key={force} className={`rounded-xl border p-4 ${scoreBg(entry.score)}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">{force}</span>
                <span className={`text-xl font-bold ${scoreColor(entry.score)}`}>
                  {entry.score}<span className="text-sm text-zinc-500">/10</span>
                </span>
              </div>
              <div className="h-2 bg-zinc-700 rounded-full overflow-hidden mb-2">
                <div className={`h-full rounded-full transition-all duration-700 ${scoreBar(entry.score)}`} style={{ width: `${entry.score * 10}%` }} />
              </div>
              {entry.notes && <p className="text-xs text-zinc-400 leading-relaxed">{entry.notes}</p>}
            </div>
          )
        })}
      </div>

      {/* Why This Matters */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
        <h2 className="text-sm font-bold uppercase tracking-widest text-zinc-400 mb-4">Why This Matters — Dalio's Two Frameworks</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <h3 className="text-base font-bold text-blue-400 mb-2">📊 The Economic Machine</h3>
            <p className="text-sm text-zinc-400 leading-relaxed">Think of the economy like a simple machine. Three drivers run it: long-term productivity growth (slow, steady), short-term debt cycles (5-8 years, like business cycles), and the long-term debt cycle (75-100 years, which most people miss). <strong className="text-zinc-300">Right now, the US is in the LATE stage of its long-term debt cycle.</strong> That means debt has piled up for decades, and the only way out is likely printing money — which makes gold and commodities more valuable in dollar terms.</p>
          </div>
          <div>
            <h3 className="text-base font-bold text-blue-400 mb-2">🌍 The Changing World Order</h3>
            <p className="text-sm text-zinc-400 leading-relaxed">Empires rise and fall in cycles. Dalio tracks 6 forces — money, internal conflict, external conflict, technology, nature, and evolution — to see where we are in the cycle. <strong className="text-zinc-300">The US shows late-cycle stress: 7% deficit, rising polarization, US-China rivalry.</strong> This doesn't mean collapse — but it means diversifying into gold, international assets, and reducing long-term US bonds is historically smart. The current reading says: Defensive-Opportunistic. Hold the foundation, but hunt for asymmetric plays.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════════
// TAB: FEED
// ═══════════════════════════════════════════════════════════════════════════════

function FeedTab({ feed }: { feed: FeedItem[] }) {
  const [filter, setFilter] = useState<'ALL' | 'Dalio' | 'Camillo' | 'OLeary' | 'Buffett'>('ALL')
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})

  const investors = ['ALL', 'Dalio', 'Camillo', 'OLeary', 'Buffett'] as const
  const filtered = filter === 'ALL' ? feed : feed.filter(f => f.investor === filter)

  function toggle(id: string) {
    setExpanded(e => ({ ...e, [id]: !e[id] }))
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center gap-2 mb-6 flex-wrap">
        {investors.map(inv => (
          <button
            key={inv}
            onClick={() => setFilter(inv)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors border
              ${filter === inv
                ? inv === 'ALL'
                  ? 'bg-zinc-700 text-zinc-100 border-zinc-600'
                  : investorBadge(inv)
                : 'bg-zinc-900 text-zinc-500 border-zinc-800 hover:text-zinc-300'}`}
          >
            {inv === 'OLeary' ? "O'Leary" : inv}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20 text-zinc-600">
          <Rss className="w-10 h-10 mx-auto mb-4 opacity-30" />
          <p className="text-base font-semibold mb-2">Feed updates weekly.</p>
          <p className="text-sm">Check back Monday morning.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(item => (
            <div key={item.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
              <div className="flex items-start gap-3 mb-3">
                <span className={`px-2.5 py-1 rounded-full text-xs font-bold border flex-shrink-0 ${investorBadge(item.investor)}`}>
                  {item.investor === 'OLeary' ? "O'Leary" : item.investor}
                </span>
                <div className="flex-1 min-w-0">
                  <h3 className="text-base font-bold text-zinc-100 leading-tight">{item.title}</h3>
                  <p className="text-xs text-zinc-500 mt-0.5">{fmt(item.addedAt)}</p>
                </div>
                {item.link && (
                  <a href={item.link} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-200 transition-colors flex-shrink-0 bg-zinc-800 px-2.5 py-1.5 rounded-lg">
                    Watch/Read <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
              <p className="text-sm text-zinc-300 leading-relaxed mb-3">{item.summary}</p>
              <button
                onClick={() => toggle(item.id)}
                className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
              >
                {expanded[item.id] ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                {expanded[item.id] ? 'Hide details' : 'Why this matters + Foreman\'s Take'}
              </button>
              {expanded[item.id] && (
                <div className="mt-3 pt-3 border-t border-zinc-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">Why This Matters</p>
                    <p className="text-sm text-zinc-400 leading-relaxed">{item.whyItMatters}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">Foreman's Take</p>
                    <p className="text-sm text-zinc-400 leading-relaxed">{item.foremanTake}</p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════════
// TAB: LEARN
// ═══════════════════════════════════════════════════════════════════════════════

const FRAMEWORKS = [
  {
    investor: 'Dalio',
    name: 'Ray Dalio',
    title: 'The Macro Architect',
    color: 'blue',
    who: 'Founder of Bridgewater Associates, the world\'s largest hedge fund. Manages $150B+. Author of Principles, The Changing World Order, and How Countries Go Broke.',
    cares: 'Understanding the economic machine — the big cycles that govern how money, debt, and power flow through history. Protecting against tail risks. Diversification across uncorrelated assets.',
    how: 'Top-down, macro-first. Start with where we are in the long-term debt cycle and the big cycle of nations. Then position accordingly. Never fight the cycle.',
    rules: [
      'The Holy Grail: 10-15 truly uncorrelated return streams',
      'All Weather: hold assets that perform in all 4 economic environments',
      'US deficit >3% GDP = defensive signal (currently at 7%)',
      'Gold is the hedge against every empire\'s decline',
      'Never fall in love with any country, currency, or system',
      'Diversify globally — no empire lasts forever',
    ],
  },
  {
    investor: 'Camillo',
    name: 'Chris Camillo',
    title: 'The Social Arbitrageur',
    color: 'orange',
    who: 'Grew $20K to $2M+ in 7 years (84% avg annual return, independently audited). Featured in Jack Schwager\'s Unknown Market Wizards. Founded TickerTags. Wrote Laughing at Wall Street.',
    cares: 'Finding cultural shifts and consumer behavior changes BEFORE they show up in earnings. The gap between real-world trend and Wall Street\'s awareness is where money is made.',
    how: 'Bottom-up, observation-first. Watch what people are doing, buying, and talking about. When a trend jumps demographics or geography, it\'s usually not priced in yet. Build concentrated positions with asymmetric payoffs.',
    rules: [
      'Wall Street\'s blind spot is real-world consumer behavior',
      'Conversation velocity (second derivative) matters more than volume',
      'The Grandmother Test: when grandmothers do it, mainstream is coming',
      'Only trade when upside is 3x-10x the downside',
      'Exit when analysts have caught up — the signal is gone',
      '5-10 concentrated positions, not diversified to irrelevance',
    ],
  },
  {
    investor: 'OLeary',
    name: "Kevin O'Leary",
    title: 'The Cash Flow King',
    color: 'green',
    who: "Co-founder of SoftKey Software, sold for $3.7B. Shark Tank investor. Built a portfolio of 20 stocks generating consistent cash flow. Host of various business shows. Famously calls money 'soldiers.'",
    cares: 'Cash flow. Dividends. Companies that actually make money and return it to shareholders. Discipline. Never fall in love with a stock.',
    how: 'Business-quality first, cash flow always. Maximum 20 positions. No position over 5% of portfolio. If a company stops generating cash, it gets cut.',
    rules: [
      'Maximum 20 stocks — any new buy means a sell',
      'Every stock must pay or be growing toward a dividend',
      'Never let a single position exceed 5% of portfolio',
      'Cash flow is real — everything else is a story',
      "Money is soldiers — always send them out to fight, make more money",
      'Never fall in love with a stock — it doesn\'t know you own it',
    ],
  },
  {
    investor: 'Buffett',
    name: 'Warren Buffett',
    title: 'The Business Quality Investor',
    color: 'purple',
    who: 'Chairman of Berkshire Hathaway. Net worth $100B+. Started investing at age 11. Called the Oracle of Omaha. Student of Benjamin Graham. Focused on buying wonderful businesses at fair prices.',
    cares: 'Business quality above all else. Moats (durable competitive advantages). Management integrity. Long holding periods. Intrinsic value vs. market price.',
    how: 'Find wonderful businesses with wide economic moats, run by honest management, available at a fair price. Then hold forever. Use fear and greed as signals to buy and sell.',
    rules: [
      'Rule 1: Never lose money. Rule 2: Never forget Rule 1.',
      'Be greedy when others are fearful; fearful when others are greedy',
      'Only invest in businesses you understand completely',
      'A wonderful company at a fair price beats a fair company at a wonderful price',
      'Time in the market beats timing the market — for quality businesses',
      'Berkshire holding $325B cash = he sees few attractive opportunities right now',
    ],
  },
]

function LearnTab({ concepts }: { concepts: Concept[] }) {
  const [section, setSection] = useState<'frameworks' | 'glossary'>('frameworks')
  const [search, setSearch] = useState('')
  const [expandedFramework, setExpandedFramework] = useState<string | null>(null)

  const displayConcepts = concepts.length > 0 ? concepts : SEED_CONCEPTS as Concept[]
  const filtered = displayConcepts.filter(c =>
    !search || c.term.toLowerCase().includes(search.toLowerCase()) || c.definition.toLowerCase().includes(search.toLowerCase())
  )

  const colorMap: Record<string, string> = {
    blue: 'border-blue-700/50 bg-blue-900/10',
    orange: 'border-orange-700/50 bg-orange-900/10',
    green: 'border-green-700/50 bg-green-900/10',
    purple: 'border-purple-700/50 bg-purple-900/10',
  }

  const headerColorMap: Record<string, string> = {
    blue: 'text-blue-400',
    orange: 'text-orange-400',
    green: 'text-green-400',
    purple: 'text-purple-400',
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Section Toggle */}
      <div className="flex items-center bg-zinc-900 rounded-xl p-1 gap-1 mb-8 w-fit">
        <button
          onClick={() => setSection('frameworks')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors
            ${section === 'frameworks' ? 'bg-zinc-700 text-zinc-100' : 'text-zinc-500 hover:text-zinc-300'}`}
        >
          Investor Frameworks
        </button>
        <button
          onClick={() => setSection('glossary')}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors
            ${section === 'glossary' ? 'bg-zinc-700 text-zinc-100' : 'text-zinc-500 hover:text-zinc-300'}`}
        >
          Concepts Glossary
        </button>
      </div>

      {section === 'frameworks' && (
        <div className="space-y-4">
          {FRAMEWORKS.map(fw => (
            <div key={fw.investor} className={`rounded-2xl border p-5 ${colorMap[fw.color]}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className={`w-3 h-3 rounded-full flex-shrink-0 mt-0.5 ${INVESTOR_DOT[fw.investor]}`} />
                  <div>
                    <h3 className={`text-lg font-bold ${headerColorMap[fw.color]}`}>{fw.name}</h3>
                    <p className="text-xs text-zinc-500">{fw.title}</p>
                  </div>
                </div>
                <button
                  onClick={() => setExpandedFramework(expandedFramework === fw.investor ? null : fw.investor)}
                  className="text-zinc-500 hover:text-zinc-300"
                >
                  {expandedFramework === fw.investor ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </button>
              </div>

              {expandedFramework === fw.investor && (
                <div className="mt-4 space-y-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1">Who He Is</p>
                    <p className="text-sm text-zinc-300 leading-relaxed">{fw.who}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1">What He Cares About</p>
                    <p className="text-sm text-zinc-300 leading-relaxed">{fw.cares}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1">How He Thinks</p>
                    <p className="text-sm text-zinc-300 leading-relaxed">{fw.how}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">Key Rules</p>
                    <ul className="space-y-1.5">
                      {fw.rules.map((r, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-zinc-300">
                          <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 mt-1.5 ${INVESTOR_DOT[fw.investor]}`} />
                          {r}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {expandedFramework !== fw.investor && (
                <p className="text-sm text-zinc-500 mt-2 ml-6">{fw.cares.slice(0, 120)}...</p>
              )}
            </div>
          ))}
        </div>
      )}

      {section === 'glossary' && (
        <div>
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input
              type="text"
              placeholder="Search terms..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-700 rounded-xl pl-9 pr-4 py-2.5 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-zinc-500"
            />
          </div>
          <div className="space-y-3">
            {filtered.map((c, i) => (
              <div key={c.id || i} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
                <div className="flex items-start justify-between gap-3 mb-1">
                  <h4 className="text-sm font-bold text-zinc-100">{c.term}</h4>
                  <span className={`px-2 py-0.5 rounded-full text-xs border flex-shrink-0 ${
                    c.framework === 'Dalio' ? 'bg-blue-900/40 text-blue-300 border-blue-800' :
                    c.framework === 'Camillo' ? 'bg-orange-900/40 text-orange-300 border-orange-800' :
                    c.framework === "O'Leary" ? 'bg-green-900/40 text-green-300 border-green-800' :
                    c.framework === 'Buffett' ? 'bg-purple-900/40 text-purple-300 border-purple-800' :
                    'bg-zinc-800 text-zinc-400 border-zinc-700'
                  }`}>{c.framework}</span>
                </div>
                <p className="text-sm text-zinc-300 leading-relaxed mb-2">{c.definition}</p>
                {c.example && (
                  <p className="text-xs text-zinc-500 italic leading-relaxed">Example: {c.example}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════════
// TAB: SIGNALS
// ═══════════════════════════════════════════════════════════════════════════════

function SignalsTab({ signals }: { signals: Signal[] }) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})

  function toggle(id: string) {
    setExpanded(e => ({ ...e, [id]: !e[id] }))
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center gap-2 mb-6">
        <TrendingUp className="w-5 h-5 text-orange-400" />
        <h2 className="text-base font-bold uppercase tracking-widest text-zinc-300">Active Plays</h2>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mb-5 flex-wrap text-xs">
        <span className="text-zinc-500">Investor:</span>
        <span className="px-2 py-0.5 rounded-full bg-blue-900/60 text-blue-300">Dalio</span>
        <span className="px-2 py-0.5 rounded-full bg-orange-900/60 text-orange-300">Camillo</span>
        <span className="px-2 py-0.5 rounded-full bg-green-900/60 text-green-300">O'Leary</span>
        <span className="px-2 py-0.5 rounded-full bg-purple-900/60 text-purple-300">Buffett</span>
        <span className="ml-3 text-zinc-500">Status:</span>
        <span className="px-2 py-0.5 rounded-full bg-green-900/60 text-green-300">active</span>
        <span className="px-2 py-0.5 rounded-full bg-yellow-900/60 text-yellow-300">watching</span>
        <span className="px-2 py-0.5 rounded-full bg-zinc-700 text-zinc-400">closed</span>
      </div>

      {signals.length === 0 ? (
        <div className="text-center py-20 text-zinc-600">
          <TrendingUp className="w-10 h-10 mx-auto mb-4 opacity-30" />
          <p className="text-sm">No signals yet. Check back after the next weekly update.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {signals.map(sig => (
            <div key={sig.id} className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
              <div
                className="flex items-center gap-3 p-4 cursor-pointer hover:bg-zinc-800/50 transition-colors"
                onClick={() => toggle(sig.id)}
              >
                <div className="flex-1 min-w-0 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 items-center text-xs">
                  <div className="text-zinc-500 font-mono">{sig.week}</div>
                  <span className={`px-2 py-0.5 rounded-full font-medium w-fit ${investorBadge(sig.type)}`}>
                    {sig.type === 'OLeary' ? "O'Leary" : sig.type}
                  </span>
                  <div className="font-mono font-bold text-zinc-200 text-sm">{sig.ticker}</div>
                  <div className="text-zinc-300 col-span-2 sm:col-span-1 lg:col-span-2 truncate">{sig.signal}</div>
                  <div className={`font-bold ${scoreColor(sig.confidence)}`}>{sig.confidence}/10</div>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusBadge(sig.status)}`}>{sig.status}</span>
                    {expanded[sig.id] ? <ChevronUp className="w-4 h-4 text-zinc-500" /> : <ChevronDown className="w-4 h-4 text-zinc-500" />}
                  </div>
                </div>
              </div>
              {expanded[sig.id] && (
                <div className="px-4 pb-4 border-t border-zinc-800 pt-3 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <p className="text-zinc-500 uppercase tracking-wider font-medium mb-1">Thesis</p>
                    <p className="text-zinc-300 leading-relaxed">{sig.thesis}</p>
                  </div>
                  <div>
                    <p className="text-zinc-500 uppercase tracking-wider font-medium mb-1">Time Horizon</p>
                    <p className="text-zinc-300">{sig.timeHorizon}</p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════════
// TAB: FOREMAN'S CALL
// ═══════════════════════════════════════════════════════════════════════════════

function CallTab({ recommendations, scores, signals }: { recommendations: Recommendation[]; scores: CycleScore[]; signals: Signal[] }) {
  const latestWeek = recommendations[0]?.week || scores[0]?.week || 'Week of Mar 9, 2026'
  const topRecs = recommendations.filter(r => r.week === latestWeek).slice(0, 3)
  const avgScore = scores.length ? scores.reduce((a, b) => a + b.score, 0) / scores.length : 0

  const macroBackdrop = avgScore >= 7
    ? 'Macro forces are relatively stable. Short-term cycle is in recovery. However, the long-term debt cycle remains at late-stage danger (8/10). Gold is the highest-conviction position.'
    : avgScore >= 5
    ? 'Late expansion / early contraction. US deficit at 7% of GDP signals monetization ahead. Internal conflict elevated at 7/10. External conflict (US-China tariff war) at 6/10. Technology shows a bubble forming. The backdrop calls for defensive-opportunistic positioning.'
    : 'Multiple forces are in the danger zone. This is not the time for aggressive risk-taking. Protect capital, hold gold, reduce long-duration bonds, and wait for better entry points.'

  const topSignalSummary = signals.slice(0, 3).map(s => `${s.ticker} (${s.signal})`).join(' · ') || 'No active signals this week.'

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      {/* Main synthesis card */}
      <div className="bg-zinc-900 border border-zinc-700 rounded-2xl p-6 mb-8">
        <div className="flex items-start justify-between mb-5">
          <div>
            <p className="text-xs uppercase tracking-widest text-zinc-500 mb-1">Foreman's Synthesis</p>
            <h2 className="text-xl font-bold text-zinc-100">Week of {latestWeek}</h2>
          </div>
          <Megaphone className="w-6 h-6 text-zinc-500 flex-shrink-0" />
        </div>

        <div className="space-y-5">
          <div className="bg-zinc-800 rounded-xl p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-400 mb-2">📊 Macro Backdrop</p>
            <p className="text-sm text-zinc-300 leading-relaxed">{macroBackdrop}</p>
          </div>
          <div className="bg-zinc-800 rounded-xl p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-orange-400 mb-2">📡 Top Signals</p>
            <p className="text-sm text-zinc-300 leading-relaxed">{topSignalSummary}</p>
          </div>
          <div className="bg-zinc-800 rounded-xl p-4 border border-yellow-700/30">
            <p className="text-xs font-bold uppercase tracking-wider text-yellow-400 mb-2">🎯 This Week's Directive</p>
            <p className="text-sm text-zinc-200 leading-relaxed font-medium">
              Hold your gold position (Dalio 9/10 conviction). Watch DG and HIMS for entry on weakness — tariff trade-down is real and men's wellness cultural shift is still early. Reduce long-duration bond exposure. This is a defensive-opportunistic week: protect the foundation, hunt asymmetric plays on the edges.
            </p>
          </div>
        </div>

        <p className="text-xs text-zinc-600 mt-5 leading-relaxed italic">
          This is Foreman's synthesis for learning purposes only. Not financial advice. Always do your own research.
        </p>
      </div>

      {/* Historical Calls */}
      {recommendations.length > 0 && (
        <div>
          <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-500 mb-4">Historical Recommendations</h3>
          <div className="space-y-4">
            {recommendations.map(rec => (
              <div key={rec.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
                <div className="flex items-start gap-4 mb-3">
                  <div className="w-7 h-7 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-400 flex-shrink-0">
                    {rec.rank}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h4 className="text-sm font-bold text-zinc-100">{rec.title}</h4>
                      <span className={`px-2 py-0.5 rounded-lg text-xs font-bold ${rec.score >= 9 ? 'bg-green-900/60 text-green-300' : rec.score >= 7 ? 'bg-yellow-900/60 text-yellow-300' : 'bg-zinc-800 text-zinc-400'}`}>
                        {rec.score.toFixed(1)}/10
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-xs border ${investorBadge(rec.lens)}`}>{rec.lens}</span>
                    </div>
                    <p className="text-xs text-zinc-500">Week {rec.week} · {rec.timeHorizon}</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <p className="text-zinc-500 uppercase font-medium mb-1">Thesis</p>
                    <p className="text-zinc-400 leading-relaxed">{rec.thesis}</p>
                  </div>
                  <div>
                    <p className="text-zinc-500 uppercase font-medium mb-1">Implementation</p>
                    <p className="text-zinc-400 leading-relaxed">{rec.implementation}</p>
                  </div>
                  <div>
                    <p className="text-zinc-500 uppercase font-medium mb-1">Risk</p>
                    <p className="text-zinc-400 leading-relaxed">{rec.risk}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════════
// TAB: WATCHLIST
// ═══════════════════════════════════════════════════════════════════════════════

function WatchlistTab({ watchlist, onUpdate }: { watchlist: WatchlistItem[]; onUpdate: () => void }) {
  const [showModal, setShowModal] = useState(false)
  const [ticker, setTicker] = useState('')
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})

  // Use seed data if DB is empty
  const items = watchlist.length > 0 ? watchlist : SEED_WATCHLIST as WatchlistItem[]

  async function addTicker() {
    if (!ticker.trim()) return
    setSaving(true)
    try {
      await getSb().from('finance_watchlist').insert({
        ticker: ticker.toUpperCase().trim(),
        name: name.trim() || ticker.toUpperCase().trim(),
        addedAt: new Date().toISOString(),
        dalio_view: '',
        camillo_view: '',
        oleary_view: '',
        buffett_view: '',
        notes: '',
      })
      onUpdate()
      setTicker('')
      setName('')
      setShowModal(false)
    } catch (e) {
      console.error(e)
    } finally {
      setSaving(false)
    }
  }

  function toggle(id: string) {
    setExpanded(e => ({ ...e, [id]: !e[id] }))
  }

  const investorViewConfig = [
    { key: 'dalio_view', label: 'Dalio', colorClass: 'text-blue-400' },
    { key: 'camillo_view', label: 'Camillo', colorClass: 'text-orange-400' },
    { key: 'oleary_view', label: "O'Leary", colorClass: 'text-green-400' },
    { key: 'buffett_view', label: 'Buffett', colorClass: 'text-purple-400' },
  ] as const

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Star className="w-5 h-5 text-yellow-400" />
          <h2 className="text-base font-bold uppercase tracking-widest text-zinc-300">Watchlist</h2>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold px-3 py-2 rounded-lg transition-colors border border-zinc-700"
        >
          <Plus className="w-4 h-4" /> Add Ticker
        </button>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-20 text-zinc-600">
          <Star className="w-10 h-10 mx-auto mb-4 opacity-30" />
          <p className="text-base font-semibold mb-2">Watchlist is empty</p>
          <p className="text-sm">Click "Add Ticker" to start tracking a stock through all four investor lenses.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item, idx) => (
            <div key={item.id || idx} className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
              <div
                className="flex items-center gap-4 p-4 cursor-pointer hover:bg-zinc-800/50 transition-colors"
                onClick={() => toggle(item.id || idx.toString())}
              >
                <div className="flex-1 min-w-0 flex items-center gap-4 flex-wrap">
                  <div>
                    <p className="text-lg font-bold text-zinc-100 font-mono">{item.ticker}</p>
                    <p className="text-xs text-zinc-500">{item.name}</p>
                  </div>
                  {item.notes && (
                    <span className="text-xs bg-zinc-800 text-zinc-400 px-2.5 py-1 rounded-full border border-zinc-700">{item.notes}</span>
                  )}
                  <p className="text-xs text-zinc-600 ml-auto">{fmt(item.addedAt)}</p>
                </div>
                {expanded[item.id || idx.toString()] ? <ChevronUp className="w-5 h-5 text-zinc-500 flex-shrink-0" /> : <ChevronDown className="w-5 h-5 text-zinc-500 flex-shrink-0" />}
              </div>

              {expanded[item.id || idx.toString()] && (
                <div className="px-4 pb-4 border-t border-zinc-800 pt-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                    {investorViewConfig.map(cfg => {
                      const view = item[cfg.key as keyof WatchlistItem] as string
                      if (!view) return null
                      return (
                        <div key={cfg.key} className="bg-zinc-800 rounded-xl p-3">
                          <p className={`text-xs font-bold uppercase tracking-wider mb-1.5 ${cfg.colorClass}`}>{cfg.label}</p>
                          <p className="text-xs text-zinc-300 leading-relaxed">{view}</p>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-700 rounded-2xl p-6 w-full max-w-sm">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-bold text-zinc-100">Add Ticker</h3>
              <button onClick={() => setShowModal(false)} className="text-zinc-500 hover:text-zinc-300">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 mb-5">
              <div>
                <label className="text-xs text-zinc-500 uppercase tracking-wider font-medium block mb-1.5">Ticker Symbol</label>
                <input
                  type="text"
                  placeholder="e.g. AAPL"
                  value={ticker}
                  onChange={e => setTicker(e.target.value.toUpperCase())}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-zinc-500 font-mono"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-500 uppercase tracking-wider font-medium block mb-1.5">Company Name</label>
                <input
                  type="text"
                  placeholder="e.g. Apple Inc."
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-zinc-500"
                />
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 bg-zinc-800 text-zinc-400 text-sm font-semibold py-2.5 rounded-xl hover:bg-zinc-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={addTicker}
                disabled={!ticker.trim() || saving}
                className="flex-1 bg-zinc-100 text-zinc-900 text-sm font-bold py-2.5 rounded-xl hover:bg-white transition-colors disabled:opacity-50"
              >
                {saving ? 'Adding...' : 'Add'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
