import { createEffect, onCleanup, For, Show } from 'solid-js';
import uPlot from 'uplot';
import 'uplot/dist/uPlot.min.css';

export default function Chart(props) {
  let host;
  let plot;
  let observer;
  // The latest tracked snapshot of the props; the draw hook and the resize
  // observer run outside tracking scopes and read it instead of `props`.
  let current;

  const draw = (u) => {
    const { ctx, bbox } = u;
    ctx.save();
    for (const overlay of current.overlays ?? []) {
      const left = u.valToPos(overlay.from, 'x', true);
      const right = u.valToPos(overlay.to, 'x', true);
      ctx.fillStyle = 'rgba(94, 234, 212, 0.09)';
      ctx.fillRect(left, bbox.top, Math.max(2, right - left), bbox.height);
    }
    if (current.limit !== null && current.limit !== undefined) {
      const y = u.valToPos(current.limit, 'y', true);
      ctx.strokeStyle = '#fb7185';
      ctx.setLineDash([6, 4]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(bbox.left, y);
      ctx.lineTo(bbox.left + bbox.width, y);
      ctx.stroke();
    }
    ctx.restore();
  };

  const create = (snapshot) => {
    const options = {
      title: snapshot.title,
      width: Math.max(320, host.clientWidth || 640),
      height: snapshot.height,
      padding: [14, 12, 0, 0],
      scales: { x: { time: false } },
      axes: [
        { stroke: '#8b98a9', grid: { stroke: 'rgba(148, 163, 184, 0.12)' }, values: (_, ticks) => ticks.map((tick) => new Date(tick).toISOString().slice(11, 19)) },
        { stroke: '#8b98a9', grid: { stroke: 'rgba(148, 163, 184, 0.12)' } },
      ],
      series: [
        { label: 'time' },
        ...snapshot.series.map((entry) => ({ label: entry.label, stroke: entry.color, width: 2, points: { show: false } })),
      ],
      legend: { show: true },
      hooks: { draw: [draw] },
    };
    plot = new uPlot(options, snapshot.data, host);
    observer = new ResizeObserver(() => {
      if (host.clientWidth > 0) plot.setSize({ width: host.clientWidth, height: current.height });
    });
    observer.observe(host);
  };

  // The compute half tracks every input the plot uses; the apply half runs
  // once the host is in the document, so the first run builds the plot and
  // later runs push the new data and redraw (the draw hook reads the limit and
  // overlays from the snapshot).
  createEffect(
    () => ({
      title: props.title,
      height: props.height ?? 220,
      series: props.series ?? [],
      data: props.data ?? [],
      limit: props.limit,
      overlays: props.overlays,
    }),
    (snapshot) => {
      current = snapshot;
      if (!plot) {
        create(snapshot);
        return;
      }
      plot.setData(snapshot.data);
      plot.redraw();
    },
  );

  onCleanup(() => {
    observer?.disconnect();
    plot?.destroy();
  });

  return (
    <section class="panel chart-panel">
      <div class="panel-head">
        <h3>{props.title}</h3>
        <For each={props.series ?? []}>{(entry) => <span class="legend" style={{ color: entry.color }}>{entry.label}</span>}</For>
      </div>
      <div class="chart-host" ref={host}></div>
      <Show when={props.limit !== null && props.limit !== undefined}>
        <p class="chart-note">dashed red line = configured limit</p>
      </Show>
    </section>
  );
}
