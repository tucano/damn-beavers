import type { Row } from './metrics.ts';

export type ReportSection = { experiment: string; scenario: string; summary: Row[]; comparison: Row[] };

function escapeHtml(value: string | number) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

export function csv(rows: Row[], columns = Object.keys(rows[0])) {
  const cell = (value: string | number) => {
    const s = String(value);
    return /[",\r\n]/.test(s) ? '"' + s.replaceAll('"', '""') + '"' : s;
  };
  return [columns.join(','), ...rows.map(row => columns.map(key => cell(row[key])).join(',')), ''].join('\n');
}

function table(label: string, rows: Row[]) {
  const columns = Object.keys(rows[0]);
  const header = columns.map(key => `<th scope="col">${escapeHtml(key)}</th>`).join('');
  const body = rows.map(row => `<tr>${columns.map(key => `<td>${escapeHtml(row[key] === '' ? '—' : row[key])}</td>`).join('')}</tr>`).join('\n');
  return `<div class="scroll" tabindex="0" role="region" aria-label="${escapeHtml(label)}">
    <table><caption>${escapeHtml(label)}</caption><thead><tr>${header}</tr></thead><tbody>${body}</tbody></table>
  </div>`;
}

export function htmlReport(sections: ReportSection[], seed: number, count: number, commit: string | null) {
  const content = sections.map(({ experiment, scenario, summary, comparison }) => {
    const label = `${experiment} · ${scenario}`;
    const folder = encodeURIComponent(scenario);
    return `<section>
      <h2>${escapeHtml(label)}</h2>
      <p><a href="${folder}/${experiment}.csv">Raw CSV</a> ·
        <a href="${folder}/${experiment}.json">Results and configuration JSON</a></p>
      ${table(label + ' summary', summary)}
      ${comparison.length ? `<details><summary>Paired comparison with baseline</summary>
        ${table(label + ' paired comparison', comparison)}</details>` : ''}
    </section>`;
  }).join('\n');
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Damn Beavers simulation report</title>
  <style>
    :root { color-scheme: light; font-family: system-ui, sans-serif; color: #23332d; background: #f4f6ef; }
    body { max-width: 90rem; margin: auto; padding: 2rem clamp(1rem, 4vw, 4rem); }
    section { margin-block: 2rem; }
    h1 { font-size: clamp(1.7rem, 4vw, 2.8rem); margin-block: 0 1rem; }
    h2 { font-size: 1.35rem; }
    a { color: #185741; }
    summary { cursor: pointer; margin-block: 1rem; font-weight: 600; }
    .scroll { overflow: auto; border: 1px solid #bdc9bd; border-radius: .5rem; background: white; }
    table { border-collapse: collapse; width: 100%; font-variant-numeric: tabular-nums; }
    caption { text-align: left; font-weight: 600; padding: .8rem; }
    th, td { padding: .45rem .8rem; border-top: 1px solid #e1e8df; white-space: nowrap; text-align: left; }
    th { background: #e4ede3; }
    tbody tr:nth-child(even) { background: #f6f8f4; }
  </style>
</head>
<body><main>
  <h1>Damn Beavers simulation report</h1>
  <p>Starting seed <strong>${seed}</strong> · <strong>${count}</strong> seed pairs per experiment and scenario${commit ? ' · Commit <code>' + escapeHtml(commit) + '</code>' : ''}</p>
  <p>Each comparison matches seeds within the same strategy and storage mode. Delta is the scenario mean minus the baseline mean. Milestone days use only pairs that reached the milestone in both scenarios. Reached metrics show the fraction that reached the milestone across all pairs.</p>
  ${sections.some(section => section.comparison.length) ? '<p><a href="comparison.csv">Download paired comparison CSV</a></p>' : ''}
  ${content}
</main></body>
</html>
`;
}
