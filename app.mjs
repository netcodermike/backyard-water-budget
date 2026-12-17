import { readFileSync } from 'node:fs'

function analyze(data) {
  const {areaM2, efficiency, capacityL, initialL, days} = data;
  if (![areaM2, efficiency, capacityL, initialL].every(Number.isFinite) ||
      areaM2 <= 0 || efficiency < 0 || efficiency > 1 || capacityL <= 0 || initialL < 0 || initialL > capacityL)
    throw new Error('Invalid tank capacity, starting volume, area, or efficiency');
  if (!Array.isArray(days) || !days.length || days.length > 3660 ||
      days.some(day => !Array.isArray(day) || day.length !== 2 || day.some(value => !Number.isFinite(value) || value < 0)))
    throw new Error('Provide one to 3,660 days of nonnegative [rain, demand] pairs');
  let supplied = 0;
  let remaining = initialL, overflow = 0, unmet = 0;
  const round = value => {
    if (!Number.isFinite(value)) throw new Error('Input produces a result beyond the supported range');
    return Number(value.toFixed(4));
  };
  const timeline = days.map(([rain, demand], index) => {
    const captured = rain * areaM2 * efficiency;
    const spill = Math.max(0, remaining + captured - capacityL);
    remaining = Math.min(capacityL, remaining + captured);
    supplied += Math.min(demand, remaining);
    const shortage = Math.max(0, demand - remaining);
    remaining = Math.max(0, remaining - demand);
    overflow += spill;
    unmet += shortage;
    return {day: index + 1, captured: round(captured), overflow: round(spill), unmet: round(shortage), remaining: round(remaining)};
  });
  return {suppliedLiters: round(supplied), finalLiters: round(remaining), overflowLiters: round(overflow), unmetLiters: round(unmet), timeline};
}

try {
  if (process.argv.length !== 3) throw new Error('Usage: node app.mjs input.json')
  console.log(JSON.stringify(analyze(JSON.parse(readFileSync(process.argv[2], 'utf8').replace(/^\uFEFF/, '')))))
} catch (error) {
  console.error(error.message)
  process.exitCode = 2
}
