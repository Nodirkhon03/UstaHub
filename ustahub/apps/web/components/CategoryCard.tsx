type Props = {
  name: string;
  icon: string;
};

export function CategoryCard({ name, icon }: Props) {
  return (
    <article className="card">
      <div className="provider-avatar">{icon.slice(0, 1).toUpperCase()}</div>
      <h3>{name}</h3>
      <p className="muted">Quick local jobs with simple posting and fast provider responses.</p>
    </article>
  );
}
