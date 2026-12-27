/** Original animated illustrations, drawn in SVG so they follow the light/dark theme. */
const d = (s) => ({ animationDelay: `${s}s` });

const Box = ({ x, y, w, h, r = 8, className = "s-panel", ...rest }) => <rect x={x} y={y} width={w} height={h} rx={r} className={className} {...rest} />;
const Bar = ({ x, y, w, h = 6, className = "s-soft", ...rest }) => <rect x={x} y={y} width={w} height={h} rx={h / 2} className={className} {...rest} />;
const Window = ({ x, y, w, h, children }) => (
  <g>
    <Box x={x} y={y} w={w} h={h} />
    {[0, 1, 2].map((i) => <circle key={i} cx={x + 12 + i * 10} cy={y + 12} r="3" className={i ? "s-soft" : "s-red"} />)}
    {children}
  </g>
);

/** A simple head-and-shoulders figure standing on the line y. */
const Person = ({ x, y, s = 1, className = "s-ink" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cy={-46} r="13" className={className} /><path d="M-24 0v-6a24 23 0 0 1 48 0v6z" className={className} />
  </g>
);
const Heart = ({ x, y, className = "s-red" }) => <path transform={`translate(${x} ${y})`} d="M0 8C-12 0-11-11-4-10-2-10 0-8 0-6 0-8 2-10 4-10 11-11 12 0 0 8z" className={className} />;
const Star = ({ x, y, ...rest }) => <path transform={`translate(${x} ${y})`} d="M0-9l2.6 5.8 6.4.7-4.8 4.3 1.3 6.3L0 4.8-5.5 8.1l1.3-6.3L-9-2.5l6.4-.7z" {...rest} />;

const scenes = {
  growth: () => {
    // Points on the line are the services; the two bars under each are what they bring in.
    const stages = [
      { label: ["Website"], point: 130, results: 16, revenue: 11 },
      { label: ["SEO"], point: 114, results: 26, revenue: 21 },
      { label: ["Digital", "marketing"], point: 96, results: 37, revenue: 34 },
      { label: ["Social", "media"], point: 77, results: 49, revenue: 51 },
      { label: ["Lead", "management"], point: 56, results: 62, revenue: 72 },
    ];
    const at = (i) => 40 + i * 59;
    return (
      <>
        <Box x={4} y={4} w={312} h={192} r={12} />
        <text x={16} y={23} className="s-text s-text--title">Business growth</text>
        {[["Results", 196, "s-bar"], ["Revenue", 254, "s-red"]].map(([name, x, cls]) => (
          <g key={name}><rect x={x} y={14} width={9} height={9} rx={2} className={cls} /><text x={x + 13} y={22} className="s-text s-text--legend">{name}</text></g>
        ))}
        {[82, 114, 146].map((y) => <path key={y} d={`M16 ${y}H304`} className="s-grid" />)}
        {stages.map((st, i) => (
          <g key={st.label[0]}>
            <rect x={at(i) - 13} y={180 - st.results} width={12} height={st.results} rx={2} className="s-grow s-bar" style={d(i * 0.25)} />
            <rect x={at(i) + 1} y={180 - st.revenue} width={12} height={st.revenue} rx={2} className="s-grow s-red" style={d(i * 0.25 + 0.15)} />
          </g>
        ))}
        <path d="M16 180H304" className="s-axis" />
        <path d={`M${stages.map((st, i) => `${at(i)} ${st.point}`).join("L")}`} pathLength="260" className="s-draw s-trend" />
        {stages.map((st, i) => (
          <g key={st.label[0]}>
            <circle cx={at(i)} cy={st.point} r="5.5" className="s-point" />
            {st.label.map((line, n) => <text key={line} x={at(i) - 5} y={st.point - 11 - (st.label.length - 1 - n) * 10} className="s-text s-text--small">{line}</text>)}
          </g>
        ))}
        <text x={160} y={191} className="s-text s-text--note">Illustrative example</text>
      </>
    );
  },
  teamwork: () => (
    <>
      <Window x={70} y={14} w={180} h={112}>
        {[34, 56, 46, 70].map((h, i) => <rect key={i} x={92 + i * 24} y={112 - h} width={14} height={h} rx={3} className={`s-grow ${i === 3 ? "s-red" : "s-bar"}`} style={d(i * 0.15)} />)}
        <Bar x={194} y={52} w={40} className="s-ink" /><Bar x={194} y={68} w={30} /><Bar x={194} y={82} w={36} />
      </Window>
      <path d="M24 164H296" className="s-line" />
      <Person x={58} y={163} /><Person x={262} y={163} className="s-red" />
      <Box x={116} y={142} w={88} h={22} r={4} className="s-soft" />
      <g className="s-float"><Box x={18} y={52} w={58} h={34} /><Bar x={28} y={62} w={38} className="s-ink" /><Bar x={28} y={74} w={24} /></g>
      <g className="s-float" style={d(1.4)}><Box x={244} y={42} w={58} h={34} /><path d="M262 59l7 7 15-15" className="s-arrow" /></g>
    </>
  ),
  social: () => (
    <>
      <Window x={26} y={20} w={190} h={160}>
        {Array.from({ length: 15 }, (_, i) => {
          const x = 40 + (i % 5) * 33, y = 50 + Math.floor(i / 5) * 40;
          return <g key={i} className="s-pop" style={d(i * 0.08)}><Box x={x} y={y} w={28} h={32} r={5} className={i % 4 === 1 ? "s-glow" : "s-soft"} />{i % 4 === 1 && <Heart x={x + 14} y={y + 16} />}</g>;
        })}
      </Window>
      <g className="s-float"><Box x={228} y={34} w={68} h={42} r={12} /><Heart x={248} y={55} /><text x={274} y={60} className="s-text">128</text></g>
      <g className="s-float" style={d(1.2)}><Box x={220} y={92} w={82} h={44} r={12} /><Bar x={232} y={104} w={56} className="s-ink" /><Bar x={232} y={118} w={36} /></g>
      <g className="s-float" style={d(2.1)}><circle cx={258} cy={164} r="18" className="s-red" /><path d="M250 164l6 6 11-12" className="s-tick" /></g>
    </>
  ),
  delivery: () => (
    <>
      <Box x={30} y={24} w={150} h={156} />
      <Bar x={66} y={38} w={78} h={8} className="s-ink" />
      {[0, 1, 2, 3].map((i) => <g key={i} className="s-type" style={d(i * 0.45)}><circle cx={52} cy={70 + i * 28} r="9" className="s-red" /><path d={`M48 ${70 + i * 28}l3 3 5-6`} className="s-tick" /><Bar x={70} y={63 + i * 28} w={84 - (i % 2) * 18} className="s-ink" /><Bar x={70} y={74 + i * 28} w={60} h={4} /></g>)}
      <path d="M180 150C220 150 214 104 236 96" className="s-flow" />
      <g className="s-float">
        <path d="M248 118c-6-34 6-62 22-78 16 16 28 44 22 78z" className="s-panel" />
        <circle cx={270} cy={76} r="9" className="s-red s-pulse" />
        <path d="M248 100l-16 26h18zM292 100l16 26h-18z" className="s-red" />
        <path d="M258 124q12 38 24 0z" className="s-red s-twinkle" />
      </g>
    </>
  ),
  helpdesk: () => (
    <>
      <path d="M28 176H292" className="s-line" />
      <Person x={104} y={175} s={1.7} />
      <path d="M80 97a24 24 0 0 1 48 0" className="s-arrow" /><rect x={74} y={94} width={11} height={19} rx={5} className="s-red" /><rect x={123} y={94} width={11} height={19} rx={5} className="s-red" /><path d="M129 113q-2 13-20 12" className="s-arrow" />
      <Window x={176} y={104} w={104} h={62}><Bar x={190} y={130} w={76} /><Bar x={190} y={144} w={50} className="s-red s-pulse" /></Window>
      <g className="s-float"><Box x={154} y={24} w={112} h={40} r={14} />{[0, 1, 2].map((i) => <circle key={i} cx={190 + i * 20} cy={44} r="5" className="s-red s-pulse" style={d(i * 0.25)} />)}</g>
      <g className="s-float" style={d(1.5)}><Box x={24} y={32} w={60} h={36} r={12} className="s-glow" /><path d="M38 42h32v16H38zm0 0l16 10 16-10" className="s-arrow" /></g>
    </>
  ),
  hiring: () => (
    <>
      {[0, 1, 2].map((i) => {
        const x = 30 + i * 90, on = i === 1, y = on ? 34 : 50;
        return (
          <g key={i} className="s-float" style={d(i * 0.8)}>
            <Box x={x} y={y} w={80} h={118} r={12} className={on ? "s-glow" : "s-panel"} />
            <Person x={x + 40} y={y + 68} s={0.85} className={on ? "s-red" : "s-ink"} />
            <Bar x={x + 16} y={y + 82} w={48} className="s-ink" /><Bar x={x + 22} y={y + 96} w={36} />
          </g>
        );
      })}
      <g className="s-pop"><circle cx={198} cy={38} r="17" className="s-red" /><path d="M190 38l6 6 11-12" className="s-tick" /></g>
      <path d="M40 184H280" className="s-flow" />
    </>
  ),
  review: () => (
    <>
      {[0, 1, 2].map((i) => (
        <g key={i} className="s-type" style={d(i * 0.5)}>
          <Box x={28} y={22 + i * 54} w={176} h={46} />
          <circle cx={50} cy={45 + i * 54} r="11" className="s-soft" />
          {[0, 1, 2, 3, 4].map((n) => <Star key={n} x={80 + n * 21} y={38 + i * 54} className={i === 1 && n > 0 ? "s-soft" : "s-red"} />)}
          <Bar x={72} y={52 + i * 54} w={112} h={5} />
        </g>
      ))}
      <path d="M204 99H228" className="s-flow" />
      <g className="s-float">
        <path d="M262 52l36 14v30c0 28-18 44-36 52-18-8-36-24-36-52V66z" className="s-panel" />
        <path d="M247 98l11 11 20-22" className="s-arrow" />
      </g>
    </>
  ),
  reading: () => (
    <>
      <g className="s-float">
        <path d="M160 70C132 52 96 52 56 64V160C96 148 132 148 160 166 188 148 224 148 264 160V64C224 52 188 52 160 70z" className="s-panel" />
        <path d="M160 70V166" className="s-line" />
        {[0, 1, 2, 3].map((i) => <g key={i} className="s-type" style={d(i * 0.3)}><Bar x={74} y={80 + i * 17} w={68 - (i % 2) * 14} h={5} /><Bar x={178} y={80 + i * 17} w={68 - ((i + 1) % 2) * 14} h={5} className={i ? "s-soft" : "s-red"} /></g>)}
      </g>
      <g className="s-pop"><circle cx={160} cy={32} r="17" className="s-glow" /><path d="M154 32a6 6 0 1 1 9 5v4h-6v-4a6 6 0 0 1-3-5z" className="s-red" /></g>
      <Star x={74} y={34} className="s-red s-twinkle" /><Star x={252} y={28} className="s-soft s-twinkle" style={d(1)} />
    </>
  ),
  phone: () => (
    <>
      {[[70, 30, "s-panel"], [158, 14, "s-glow"]].map(([x, y, cls], i) => (
        <g key={x} className="s-float" style={d(i * 1.1)}>
          <Box x={x} y={y} w={78} h={158} r={16} className={cls} />
          <Bar x={x + 27} y={y + 9} w={24} h={5} />
          <Box x={x + 10} y={y + 24} w={58} h={46} r={8} className={i ? "s-red" : "s-soft"} />
          {[0, 1, 2].map((n) => <Bar key={n} x={x + 10} y={y + 82 + n * 16} w={58 - n * 12} className="s-soft s-type" style={d(n * 0.3)} />)}
          <Bar x={x + 16} y={y + 134} w={46} h={14} className="s-red s-pulse" />
        </g>
      ))}
    </>
  ),
  design: () => (
    <>
      <Window x={34} y={24} w={222} h={152}>
        <Box x={48} y={52} w={90} h={110} r={6} className="s-soft" />
        <circle cx={188} cy={94} r="26" className="s-red s-pulse" /><Box x={206} y={112} w={36} h={36} r={6} className="s-soft s-pop" />
        <path d="M150 156C166 108 206 176 242 66" className="s-draw" />
        <Bar x={60} y={66} w={60} h={8} className="s-ink" /><Bar x={60} y={82} w={44} /><Bar x={60} y={134} w={40} h={14} className="s-red" />
      </Window>
      {["s-red", "s-ink", "s-soft"].map((c, i) => <circle key={c} cx={282} cy={60 + i * 32} r="12" className={`${c} s-pop`} style={d(i * 0.3)} />)}
      <g className="s-float"><path d="M176 118l8 40 9-13 16-3z" className="s-ink" /></g>
    </>
  ),
  code: () => (
    <>
      <Window x={24} y={28} w={190} h={144}>
        {[[0, 70], [1, 120], [2, 90], [2, 130], [1, 60], [0, 104]].map(([indent, w], i) => (
          <g key={i} className="s-type" style={d(i * 0.35)}><Bar x={40 + indent * 14} y={58 + i * 17} w={22} className="s-red" /><Bar x={68 + indent * 14} y={58 + i * 17} w={w - indent * 14} /></g>
        ))}
      </Window>
      <path d="M214 70H250V48M214 130H250V152" className="s-flow" />
      {[[250, 32], [250, 152]].map(([x, y], i) => <g key={i} className="s-float" style={d(i)}><Box x={x - 24} y={y - 16} w={62} h={32} /><circle cx={x - 10} cy={y} r="4" className="s-red s-pulse" /><Bar x={x} y={y - 3} w={26} /></g>)}
    </>
  ),
  devices: () => (
    <>
      <Window x={20} y={34} w={200} h={130}>
        <Bar x={36} y={62} w={90} h={10} className="s-ink" /><Bar x={36} y={80} w={66} /><Bar x={36} y={94} w={44} h={14} className="s-red s-pulse" />
        {[0, 1, 2].map((i) => <Box key={i} x={36 + i * 58} y={118} w={50} h={32} r={5} className="s-soft s-pop" style={d(i * 0.3)} />)}
      </Window>
      <g className="s-float">
        <Box x={226} y={24} w={74} h={152} r={14} />
        <Bar x={250} y={32} w={26} />
        <Box x={235} y={46} w={56} h={38} r={7} className="s-red" />
        {[0, 1, 2].map((i) => <g key={i} className="s-slide" style={d(i * 0.4)}><circle cx={243} cy={101 + i * 20} r="5" className="s-red" /><Bar x={254} y={98 + i * 20} w={34} /></g>)}
      </g>
    </>
  ),
  screens: () => (
    <>
      <Box x={20} y={28} w={200} h={120} />
      <Box x={32} y={40} w={176} h={62} r={5} className="s-glow" />
      <path d="M108 56l24 15-24 15z" className="s-red s-pulse" />
      {[0, 1, 2, 3].map((i) => <Box key={i} x={32 + i * 45} y={110} w={40} h={26} r={4} className="s-soft" />)}
      <rect x={32} y={110} width={40} height={26} rx={4} className="s-focus" />
      <path d="M96 148l-12 18h72l-12-18" className="s-line" />
      <g className="s-float">
        <Box x={206} y={104} w={94} h={70} r={18} />
        <circle cx={232} cy={139} r="17" className="s-line" /><path d="M232 139l10-9" className="s-needle" />
        {[0, 1, 2, 3].map((i) => <rect key={i} x={258 + i * 8} y={124} width={5} height={30} rx={2} className="s-red s-eq" style={d(i * -0.3)} />)}
      </g>
    </>
  ),
  cloud: () => (
    <>
      <g className="s-float"><path d="M118 92a30 30 0 0 1 2-60 42 42 0 0 1 78 4 28 28 0 0 1 4 56z" className="s-panel" /><path d="M158 76V52m-11 11l11-11 11 11" className="s-arrow" /></g>
      <path d="M50 150H270" className="s-flow" /><path d="M158 94v56" className="s-flow" />
      {["Commit", "Build", "Test", "Deploy"].map((t, i) => (
        <g key={t}><circle cx={50 + i * 73} cy={150} r="15" className="s-panel" /><circle cx={50 + i * 73} cy={150} r="6" className="s-red s-step" style={d(i * 0.6)} /><text x={50 + i * 73} y={182} className="s-text">{t}</text></g>
      ))}
    </>
  ),
  support: () => (
    <>
      <Window x={24} y={30} w={190} h={140}>
        {[0, 1, 2].map((i) => (
          <g key={i} className="s-slide" style={d(i * 0.45)}>
            <Box x={36} y={56 + i * 36} w={166} h={28} r={6} className="s-soft" /><Bar x={68} y={67 + i * 36} w={92} className="s-ink" />
            <circle cx={52} cy={70 + i * 36} r="8" className="s-red" /><path d={`M48 ${70 + i * 36}l3 3 6-6`} className="s-tick" style={d(0.8 + i * 0.6)} />
          </g>
        ))}
      </Window>
      <g className="s-float">
        <path d="M230 112V98a34 34 0 0 1 68 0v14" className="s-head" />
        <Box x={222} y={104} w={16} h={34} r={7} className="s-red" /><Box x={290} y={104} w={16} h={34} r={7} className="s-red" />
        <path d="M298 138c0 18-14 24-30 24" className="s-line" /><circle cx={266} cy={162} r="5" className="s-red s-pulse" />
      </g>
      {[0, 1, 2].map((i) => <path key={i} d={`M${250 - i * 8} ${46 - i * 8}q${14 + i * 8} ${-12 - i * 2} ${28 + i * 16} 0`} className="s-signal" style={d(i * 0.25)} />)}
    </>
  ),
  shield: () => (
    <>
      {[84, 62, 40].map((r, i) => <circle key={r} cx={160} cy={100} r={r} className="s-ring" style={d(i * 0.3)} />)}
      <path d="M160 100L160 16A84 84 0 0 1 233 58z" className="s-sweep" />
      <g className="s-float">
        <path d="M160 46l40 15v34c0 30-18 49-40 60-22-11-40-30-40-60V61z" className="s-shield" />
        <rect x={144} y={94} width={32} height={26} rx={5} className="s-red" /><path d="M150 94V84a10 10 0 0 1 20 0v10" className="s-head" />
      </g>
      {[[58, 56], [262, 42], [270, 150], [50, 146]].map(([x, y], i) => <g key={i} className="s-threat" style={d(i * 0.8)}><circle cx={x} cy={y} r="10" className="s-panel" /><path d={`M${x - 4} ${y - 4}l8 8m0-8l-8 8`} className="s-arrow" /></g>)}
    </>
  ),
  ai: () => {
    const cols = [[40, [50, 100, 150]], [108, [34, 78, 122, 166]], [176, [70, 130]]];
    return (
      <>
        {[0, 1].map((c) => cols[c][1].flatMap((y1) => cols[c + 1][1].map((y2) => <path key={`${c}-${y1}-${y2}`} d={`M${cols[c][0]} ${y1}L${cols[c + 1][0]} ${y2}`} className="s-link" />)))}
        {cols.flatMap(([x, ys], c) => ys.map((y, i) => <circle key={`${x}-${y}`} cx={x} cy={y} r="9" className="s-node" style={d(c * 0.5 + i * 0.15)} />))}
        <g className="s-float">
          <Box x={200} y={52} w={106} h={96} />
          <circle cx={216} cy={68} r="5" className="s-red" /><Bar x={228} y={65} w={46} className="s-ink" />
          {[64, 78, 52].map((w, i) => <Bar key={i} x={212} y={88 + i * 16} w={w} className="s-soft s-type" style={d(i * 0.5)} />)}
        </g>
        <path d="M284 22l5 13 13 5-13 5-5 13-5-13-13-5 13-5z" className="s-red s-twinkle" />
      </>
    );
  },
  data: () => (
    <Window x={20} y={20} w={280} h={160}>
      {[0, 1, 2].map((i) => <g key={i}><Box x={32 + i * 62} y={44} w={54} h={30} r={5} className="s-soft" /><Bar x={40 + i * 62} y={52} w={20} h={4} /><Bar x={40 + i * 62} y={62} w={34} className="s-ink" /></g>)}
      {[34, 52, 44, 66, 58, 86, 72].map((h, i) => <rect key={i} x={34 + i * 26} y={166 - h} width={14} height={h} rx={3} className={`s-grow ${i === 5 ? "s-red" : "s-bar"}`} style={d(i * 0.12)} />)}
      <path d="M41 134L67 116 93 122 119 100 145 106 171 78 197 90" className="s-draw" />
      <circle cx={255} cy={100} r="30" className="s-track" /><circle cx={255} cy={100} r="30" pathLength="100" className="s-donut" />
      <text x={255} y={105} className="s-text s-text--big">72%</text>
    </Window>
  ),
  compass: () => (
    <>
      <path d="M36 160C80 160 70 60 130 60S180 140 236 130 270 60 288 44" className="s-flow" />
      {[[36, 160, "Audit"], [130, 60, "Plan"], [212, 132, "Build"], [288, 44, "Launch"]].map(([x, y, t], i) => (
        <g key={t}><circle cx={x} cy={y} r="11" className="s-panel" /><circle cx={x} cy={y} r="5" className="s-red s-step" style={d(i * 0.6)} /><text x={x} y={y + 28} className="s-text">{t}</text></g>
      ))}
      <g className="s-float"><circle cx={230} cy={60} r="28" className="s-panel" /><path d="M230 38l8 22h-16z" className="s-red s-compass" /><path d="M230 82l-8-22h16z" className="s-soft s-compass" /></g>
    </>
  ),
  team: () => (
    <>
      <path d="M70 92L160 52 250 92M70 92L160 152 250 92M160 52V152" className="s-flow" />
      {[[70, 92], [160, 46], [250, 92], [160, 150]].map(([x, y], i) => (
        <g key={i} className="s-float" style={d(i * 0.7)}>
          <circle cx={x} cy={y} r="30" className={i === 1 ? "s-glow" : "s-panel"} />
          <circle cx={x} cy={y - 7} r="9" className={i === 1 ? "s-red" : "s-ink"} />
          <path d={`M${x - 16} ${y + 19}a16 14 0 0 1 32 0z`} className={i === 1 ? "s-red" : "s-ink"} />
        </g>
      ))}
    </>
  ),
  reputation: () => (
    <>
      <Box x={24} y={30} w={160} h={84} />
      <text x={104} y={72} className="s-text s-text--huge">4.5</text>
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${56 + i * 24} 84l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z`} className="s-red s-pop" style={d(i * 0.2)} />)}
      <g className="s-float"><Box x={196} y={24} w={104} h={120} /><Box x={206} y={34} w={84} h={62} r={6} className="s-glow" /><path d="M248 80c-18-11-22-28-9-30 5-1 8 2 9 5 1-3 4-6 9-5 13 2 9 19-9 30z" className="s-red s-beat" /><Bar x={206} y={106} w={70} className="s-ink" /><Bar x={206} y={120} w={46} /></g>
      <g className="s-slide"><Box x={40} y={128} w={140} h={44} /><circle cx={60} cy={150} r="9" className="s-soft" /><Bar x={76} y={141} w={82} /><Bar x={76} y={155} w={54} /><path d="M46 150H174" className="s-strike" /></g>
    </>
  ),
  mail: () => (
    <>
      <path d="M30 156C90 196 150 120 206 150" className="s-flow" />
      <g className="s-float">
        <Box x={88} y={48} w={144} h={100} r={12} />
        <path d="M94 58l66 48 66-48" className="s-arrow" /><path d="M94 140l48-40m84 40l-48-40" className="s-line" />
      </g>
      <g className="s-fly"><path d="M236 58l60-28-22 58-13-22z" className="s-red" /></g>
      <g className="s-pop"><circle cx={90} cy={52} r="18" className="s-red" /><path d="M82 52l6 6 11-12" className="s-tick" /></g>
    </>
  ),
  doc: () => (
    <>
      {[0, 1].map((i) => <Box key={i} x={96 - i * 18} y={24 + i * 8} w={140} h={156} className="s-soft" />)}
      <g className="s-float">
        <Box x={100} y={20} w={140} h={160} />
        <Bar x={116} y={40} w={70} h={10} className="s-red" />
        {[108, 92, 104, 74, 98, 60].map((w, i) => <Bar key={i} x={116} y={64 + i * 17} w={w} className="s-soft s-type" style={d(i * 0.25)} />)}
      </g>
      <g className="s-scan"><circle cx={238} cy={130} r="28" className="s-lens" /><path d="M258 150l24 24" className="s-head" /></g>
    </>
  ),
};

const rules = [
  [/^\/services$/, "cloud"],
  [/review-removal/, "doc"],
  [/connected-tv|car-apps/, "screens"], [/portfolio/, "code"], [/web-and-mobile|web-design|app-development/, "devices"],
  [/hire|about/, "team"], [/brand|seo|smo|reputation/, "reputation"], [/cyber|security|privacy/, "shield"], [/managed/, "support"],
  [/cloud|devops|migration/, "cloud"], [/(^|[/-])ai([-/]|$)|automation/, "ai"], [/data|analytics|cost/, "data"],
  [/consult/, "compass"], [/contact/, "mail"], [/software/, "code"],
];
export const sceneFor = (path) => rules.find(([re]) => re.test(path))?.[1] ?? "doc";

export default function Scene({ name, className = "" }) {
  const Draw = scenes[name] ?? scenes.doc;
  return <svg viewBox="0 0 320 200" className={`scene ${className}`} aria-hidden="true" focusable="false">{Draw()}</svg>;
}
