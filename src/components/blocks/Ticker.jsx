const names = ["React", "Node.js", "Python", "TypeScript", "Docker", "Kubernetes", "PostgreSQL", "MySQL", "MongoDB", "Redis", "GraphQL", "Laravel", "Flutter", "Swift", "Kotlin", "AWS", "Microsoft Azure", "Google Cloud", "Terraform", "Linux", "Stripe", "Next.js", "Vue.js", "Angular", "Microsoft 365", "Google Workspace", "Cloudflare", "TensorFlow", "Go", "PHP"];

export default function Ticker() {
  return [names, [...names].reverse()].map((row, r) => (
    <div key={r} className="c-marquee" aria-hidden={r > 0}>
      <div className="c-marquee__track" style={{ animationDirection: r ? "reverse" : "normal", animationDuration: "70s" }}>
        {[0, 1].map((copy) => (
          <ul key={copy} className="c-marquee__row" aria-hidden={copy > 0}>
            {row.map((n) => <li key={n}>{n}</li>)}
          </ul>
        ))}
      </div>
    </div>
  ));
}
