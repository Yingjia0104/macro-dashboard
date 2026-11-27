// Yahoo's hourly timestamps mark bar starts; the final bar may end at session close.
export function yahooYieldBars(payload, now = Date.now()) {
  const result = payload?.chart?.result?.[0];
  if (result?.meta?.symbol !== '^TNX' || result?.meta?.dataGranularity !== '1h') return [];
  const times = result.timestamp;
  const closes = result.indicators?.quote?.[0]?.close;
  const sessions = result.meta.tradingPeriods?.flat(Infinity) || [];
  if (!Array.isArray(times) || !Array.isArray(closes) || !sessions.length) return [];
  const points = times.flatMap((start, i) => {
    const value = closes[i];
    if (!Number.isFinite(start) || !Number.isFinite(value) || value <= 0) return [];
    const session = sessions.find(s => Number.isFinite(s.start) && Number.isFinite(s.end) && start >= s.start && start < s.end);
    if (!session) return [];
    const end = Math.min(start + 3600, session.end) * 1000;
    return end <= now ? [[new Date(end).toISOString(), value]] : [];
  });
  return [...new Map(points).entries()].sort((a, b) => a[0].localeCompare(b[0]));
}
