import { NextResponse } from 'next/server'

// This endpoint is called ONCE after deployment to verify tables exist.
// Tables must be created manually via Supabase SQL Editor (see README).
// This endpoint just confirms connectivity.

export async function GET() {
  const SUPABASE_URL = 'https://cjcvtkcqbaubyqlijssj.supabase.co'
  const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNqY3Z0a2NxYmF1YnlxbGlqc3NqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIxMTg3NDMsImV4cCI6MjA4NzY5NDc0M30.kBZifO9Unx6kLvQ9Lqb-VKA3LDVQ-V9ROd-tLj2L-Jk'

  const headers = {
    'Content-Type': 'application/json',
    'apikey': SUPABASE_KEY,
    'Authorization': `Bearer ${SUPABASE_KEY}`,
    'Prefer': 'resolution=merge-duplicates,return=minimal',
  }

  const NOW = new Date().toISOString()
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
      id: 'sig-gold-w11', week: WEEK, type: 'Combined', ticker: 'GLD/IAU',
      signal: 'Gold — Strong Buy', confidence: 9,
      thesis: 'Both Dalio and Camillo frameworks bullish. Dalio: dollar debasement, fiscal crisis. Camillo: social conversation about gold reaching mainstream.',
      timeHorizon: '2-5 years', status: 'active', addedAt: NOW,
    },
    {
      id: 'sig-tradedown-w11', week: WEEK, type: 'Camillo', ticker: 'DG/FND',
      signal: 'Trade-Down Consumer', confidence: 8,
      thesis: 'Trump tariff consumer pain visible in social signals. New demographics shopping at dollar stores. Domestic manufacturers benefiting.',
      timeHorizon: '6-18 months', status: 'active', addedAt: NOW,
    },
    {
      id: 'sig-mens-w11', week: WEEK, type: 'Camillo', ticker: 'HIMS',
      signal: "Men's Wellness Telehealth", confidence: 7,
      thesis: "Cultural shift: men discussing TRT and men's health publicly without stigma. Mainstream adoption beginning. Wall Street not yet fully pricing the TAM.",
      timeHorizon: '12-24 months', status: 'watching', addedAt: NOW,
    },
  ]

  const recommendations = [
    {
      id: 'rec-gold-w11', week: WEEK, rank: 1, title: 'Gold', score: 9.0, lens: 'Combined',
      thesis: 'Highest conviction position across both frameworks. Dalio: US fiscal situation dangerous, dollar debasement coming. Camillo: cultural moment approaching.',
      implementation: '15-20% in GLD or physical gold. Enhanced: GDX/GDXJ miners. Optionality: long-dated GLD calls.',
      risk: 'Volatile short-term. Deflationary crash (not base case) would pressure gold. Base case is monetization.',
      timeHorizon: '2-5 years', addedAt: NOW,
    },
    {
      id: 'rec-tradedown-w11', week: WEEK, rank: 2, title: 'Tariff Trade-Down', score: 7.7, lens: 'Camillo',
      thesis: 'Clearest current social arbitrage opportunity. Trump tariffs creating real consumer pain. Dollar stores seeing genuine demand from new demographics.',
      implementation: 'Long DG (Dollar General), FND (Floor & Decor). Short: high-margin consumer brands with China-heavy supply chains.',
      risk: 'If tariffs reversed quickly, thesis weakens. Consumer behavior change appears sticky.',
      timeHorizon: '6-18 months', addedAt: NOW,
    },
    {
      id: 'rec-mens-w11', week: WEEK, rank: 3, title: "Men's Wellness", score: 7.3, lens: 'Camillo',
      thesis: "Classic early Camillo setup. Men's health cultural shift. TRT, men's mental health, aesthetic health all expanding from niche to mainstream.",
      implementation: "HIMS (Hims & Hers). Watch for men's supplement IPOs. Adjacent: gym chains seeing male membership surges.",
      risk: 'Regulatory risk on telehealth. Competition growing. Still early innings.',
      timeHorizon: '12-24 months', addedAt: NOW,
    },
  ]

  const results: Record<string, string> = {}

  async function upsert(table: string, data: unknown[]) {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(data),
    })
    if (res.ok) {
      results[table] = `✓ ${data.length} rows seeded`
    } else {
      const text = await res.text()
      results[table] = `✗ ${res.status}: ${text}`
    }
  }

  await upsert('finance_cycle_scores', cycleScores)
  await upsert('finance_signals', signals)
  await upsert('finance_recommendations', recommendations)

  return NextResponse.json({ status: 'done', results })
}
