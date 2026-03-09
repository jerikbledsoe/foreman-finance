#!/usr/bin/env node
// Seed script: creates tables via Supabase REST and inserts March 2026 data
// Run: node scripts/seed.js

const SUPABASE_URL = 'https://cjcvtkcqbaubyqlijssj.supabase.co'
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNqY3Z0a2NxYmF1YnlxbGlqc3NqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIxMTg3NDMsImV4cCI6MjA4NzY5NDc0M30.kBZifO9Unx6kLvQ9Lqb-VKA3LDVQ-V9ROd-tLj2L-Jk'

const headers = {
  'Content-Type': 'application/json',
  'apikey': SUPABASE_KEY,
  'Authorization': `Bearer ${SUPABASE_KEY}`,
  'Prefer': 'return=minimal',
}

async function upsert(table, data) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
    method: 'POST',
    headers: { ...headers, 'Prefer': 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify(data),
  })
  if (!res.ok) {
    const text = await res.text()
    console.error(`Error upserting ${table}:`, res.status, text)
  } else {
    console.log(`✓ Seeded ${table} (${Array.isArray(data) ? data.length : 1} rows)`)
  }
}

const NOW = '2026-03-09T15:00:00.000Z'
const WEEK = '2026-W11'

const cycleScores = [
  { id: 'cs-money-w11', week: WEEK, force: 'Money & Debt', score: 3, notes: 'Dangerous — debt 123% GDP, deficit 7%', updatedAt: NOW },
  { id: 'cs-internal-w11', week: WEEK, force: 'Internal Conflict', score: 4, notes: 'Elevated — polarization near highs', updatedAt: NOW },
  { id: 'cs-external-w11', week: WEEK, force: 'External Conflict', score: 4, notes: 'Elevated — US-China rivalry intensifying', updatedAt: NOW },
  { id: 'cs-tech-w11', week: WEEK, force: 'Technology', score: 8, notes: 'AI boom, productivity gains — bubble forming', updatedAt: NOW },
  { id: 'cs-nature-w11', week: WEEK, force: 'Nature/Acts of God', score: 6, notes: 'Neutral — no major active shocks', updatedAt: NOW },
  { id: 'cs-bigcycle-w11', week: WEEK, force: 'Big Cycle Position', score: 3, notes: 'Late stage — empire decline risk, dollar reserve erosion', updatedAt: NOW },
]

const signals = [
  {
    id: 'sig-gold-w11',
    week: WEEK,
    type: 'Combined',
    ticker: 'GLD/IAU',
    signal: 'Gold — Strong Buy',
    confidence: 9,
    thesis: 'Both Dalio and Camillo frameworks bullish. Dalio: dollar debasement, fiscal crisis. Camillo: social conversation about gold reaching mainstream, cultural moment approaching.',
    timeHorizon: '2-5 years',
    status: 'active',
    addedAt: NOW,
  },
  {
    id: 'sig-tradedown-w11',
    week: WEEK,
    type: 'Camillo',
    ticker: 'DG/FND',
    signal: 'Trade-Down Consumer',
    confidence: 8,
    thesis: 'Trump tariff consumer pain visible in social signals. New demographics shopping at dollar stores. Domestic manufacturers benefiting from import cost shifts.',
    timeHorizon: '6-18 months',
    status: 'active',
    addedAt: NOW,
  },
  {
    id: 'sig-mens-w11',
    week: WEEK,
    type: 'Camillo',
    ticker: 'HIMS',
    signal: "Men's Wellness Telehealth",
    confidence: 7,
    thesis: "Cultural shift: men discussing TRT, men's health publicly without stigma. Mainstream adoption beginning. Telehealth making access easy. Wall Street not yet fully pricing the TAM.",
    timeHorizon: '12-24 months',
    status: 'watching',
    addedAt: NOW,
  },
]

const recommendations = [
  {
    id: 'rec-gold-w11',
    week: WEEK,
    rank: 1,
    title: 'Gold',
    score: 9.0,
    lens: 'Combined',
    thesis: 'Highest conviction position across both frameworks. Dalio: US fiscal situation dangerous, dollar debasement coming. Camillo: cultural conversation about gold reaching mainstream.',
    implementation: '15-20% in GLD or physical gold. Enhanced: GDX/GDXJ miners for leverage. Optionality: long-dated GLD calls.',
    risk: 'Volatile short-term. In deflationary crash (not base case), gold drops too. Base case is monetization, not deflation.',
    timeHorizon: '2-5 years',
    addedAt: NOW,
  },
  {
    id: 'rec-tradedown-w11',
    week: WEEK,
    rank: 2,
    title: 'Tariff Trade-Down',
    score: 7.7,
    lens: 'Camillo',
    thesis: "Clearest current social arbitrage opportunity with strong macro tailwind. Trump tariffs creating real consumer pain. Dollar stores seeing genuine demand shifts from new demographics.",
    implementation: 'Long DG (Dollar General), FND (Floor & Decor). Short: high-margin consumer brands with China-heavy supply chains.',
    risk: 'If tariffs reversed quickly, thesis weakens. But consumer behavior change appears sticky.',
    timeHorizon: '6-18 months',
    addedAt: NOW,
  },
  {
    id: 'rec-mens-w11',
    week: WEEK,
    rank: 3,
    title: "Men's Wellness",
    score: 7.3,
    lens: 'Camillo',
    thesis: "Classic early Camillo setup. Men's health cultural shift from niche to mainstream. TRT, men's mental health, aesthetic health all expanding. Stock not yet pricing it.",
    implementation: 'HIMS (Hims & Hers) — telehealth platform targeting men\'s health. Watch for men\'s supplement IPOs.',
    risk: 'Regulatory risk on telehealth (GLP-1 prescribing restrictions could ripple). Competition growing.',
    timeHorizon: '12-24 months',
    addedAt: NOW,
  },
]

async function main() {
  console.log('🌱 Seeding Foreman Finance database...\n')
  await upsert('finance_cycle_scores', cycleScores)
  await upsert('finance_signals', signals)
  await upsert('finance_recommendations', recommendations)
  console.log('\n✅ Seed complete.')
}

main().catch(console.error)
