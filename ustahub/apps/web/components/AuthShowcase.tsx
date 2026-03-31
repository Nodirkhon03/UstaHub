const steps = [
  { icon: '1', title: 'Post a job', description: 'Tell us what needs fixing.' },
  { icon: '2', title: 'Receive offers', description: 'Local ustas send prices fast.' },
  { icon: '3', title: 'Choose the best usta', description: 'Compare, accept, and start chatting.' },
];

export function AuthShowcase() {
  return (
    <section className="auth-showcase">
      <div className="auth-showcase-hero">
        <p className="eyebrow">How UstaHub works</p>
        <h1>Simple service booking for Uzbekistan</h1>
        <p className="muted">Fast posting, fast offers, and fast decisions. Built to get a customer signed up in under 30 seconds.</p>
      </div>
      <div className="auth-steps">
        {steps.map((step) => (
          <article className="auth-step-card" key={step.title}>
            <div className="auth-step-icon">{step.icon}</div>
            <div>
              <strong>{step.title}</strong>
              <p className="muted">{step.description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
