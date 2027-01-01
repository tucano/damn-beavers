export type Row = Record<string, number | string>;
export type Group = { strategy: string; mode: string; rows: Row[] };

const milestoneKeys = new Set(['firstLodge', 'secondLodge', 'fourthLodge', 'worker', 'workshop', 'survey', 'firstMill']);
const mean = (total: number, count: number) => count ? Number((total / count).toFixed(5)) : '';

function numericMetrics(row: Row) {
  return Object.keys(row).filter(key => key !== 'seed' && typeof row[key] === 'number');
}

export function summarize({ strategy, mode, rows }: Group) {
  const summary: Row = { strategy, mode, runs: rows.length };
  for (const key of numericMetrics(rows[0])) {
    const values = rows.map(row => Number(row[key]));
    if (!values.every(Number.isFinite)) throw new Error('Non-finite metric ' + key);
    if (milestoneKeys.has(key)) {
      const dates = values.filter(day => day > 0).sort((a, b) => a - b);
      summary[key + 'N'] = dates.length;
      for (const p of [10, 50, 90]) summary[key + 'P' + p] = dates[Math.ceil(dates.length * p / 100) - 1] ?? '';
    } else {
      summary[key] = mean(values.reduce((sum, value) => sum + value, 0), values.length);
    }
  }
  return summary;
}

export function compareGroups(reference: Group, candidate: Group) {
  const bySeed = new Map(reference.rows.map(row => [row.seed, row]));
  const paired = candidate.rows.map(row => {
    const match = bySeed.get(row.seed);
    if (!match) throw new Error(`Missing baseline result for seed ${row.seed}`);
    return { reference: match, candidate: row };
  });
  return numericMetrics(candidate.rows[0]).flatMap(key => {
    let count = 0;
    let baseTotal = 0;
    let scenarioTotal = 0;
    let difference = 0;
    let baseReached = 0;
    let scenarioReached = 0;
    const milestone = milestoneKeys.has(key);
    for (const pair of paired) {
      const base = Number(pair.reference[key]);
      const value = Number(pair.candidate[key]);
      baseReached += Number(base > 0);
      scenarioReached += Number(value > 0);
      if (milestone && (base <= 0 || value <= 0)) continue;
      count++;
      baseTotal += base;
      scenarioTotal += value;
      difference += value - base;
    }
    const result = [{
      metric: key, pairs: count, baselineMean: mean(baseTotal, count),
      scenarioMean: mean(scenarioTotal, count), delta: mean(difference, count),
    }];
    if (milestone) {
      result.push({
        metric: key + 'Reached', pairs: paired.length, baselineMean: mean(baseReached, paired.length),
        scenarioMean: mean(scenarioReached, paired.length), delta: mean(scenarioReached - baseReached, paired.length),
      });
    }
    return result;
  });
}
