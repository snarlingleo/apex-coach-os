// Dessine le résumé de séance sur un canvas et le partage en image PNG
const W = 1080;
const H = 1350;

function draw(s) {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');

  g.fillStyle = '#000';
  g.fillRect(0, 0, W, H);

  const accent = '#ff4d00';
  g.fillStyle = accent;
  g.font = '900 44px system-ui, sans-serif';
  g.fillText('APEX COACH OS', 70, 110);

  g.fillStyle = '#fff';
  g.font = '900 78px system-ui, sans-serif';
  g.fillText('Séance terminée', 70, 230);
  g.fillStyle = '#a1a1aa';
  g.font = '40px system-ui, sans-serif';
  g.fillText(s.label.slice(0, 40), 70, 295);
  g.fillText(new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }), 70, 350);

  const stats = [[String(s.minutes), 'minutes'], [String(s.sets), 'séries'], [String(s.volume), 'kg de volume']];
  stats.forEach(([v, l], i) => {
    const x = 70 + i * 310;
    g.fillStyle = '#18181b';
    g.fillRect(x, 410, 290, 190);
    g.fillStyle = accent;
    g.font = '900 72px system-ui, sans-serif';
    g.fillText(v, x + 24, 510);
    g.fillStyle = '#a1a1aa';
    g.font = '32px system-ui, sans-serif';
    g.fillText(l, x + 24, 565);
  });

  let y = 680;
  if (s.records.length) {
    g.fillStyle = accent;
    g.font = '900 44px system-ui, sans-serif';
    g.fillText(`${s.records.length} record(s) battu(s)`, 70, y);
    y += 60;
    g.fillStyle = '#fff';
    g.font = '36px system-ui, sans-serif';
    s.records.slice(0, 3).forEach((r) => {
      g.fillText(`${r.name} : ${r.text}`.slice(0, 48), 70, y);
      y += 52;
    });
    y += 30;
  }

  g.fillStyle = '#a1a1aa';
  g.font = '900 36px system-ui, sans-serif';
  g.fillText('Meilleures séries', 70, y);
  y += 56;
  g.fillStyle = '#fff';
  g.font = '34px system-ui, sans-serif';
  s.best.slice(0, 6).forEach((b) => {
    g.fillText(b.name.slice(0, 30), 70, y);
    const t = b.bw && !b.top.weight ? `${b.top.reps} rép.` : `${b.top.weight} kg × ${b.top.reps}`;
    g.textAlign = 'right';
    g.fillText(t, W - 70, y);
    g.textAlign = 'left';
    y += 50;
  });

  return c;
}

export async function shareSummary(s) {
  const text = `${s.label} : ${s.minutes} min, ${s.sets} séries, ${s.volume} kg de volume${
    s.records.length ? `, ${s.records.length} record(s)` : ''
  }.`;
  try {
    const canvas = draw(s);
    const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'));
    const file = new File([blob], 'seance.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], text });
      return 'ok';
    }
    if (navigator.share) {
      await navigator.share({ text });
      return 'ok';
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'seance.png';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    return 'download';
  } catch {
    return 'cancel';
  }
}
