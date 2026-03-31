type Props = {
  name: string;
  district?: string | null;
  rating?: number | string | null;
  bio?: string;
};

export function ProviderCard({ name, district, rating, bio }: Props) {
  return (
    <article className="card">
      <div className="card-row">
        <div className="provider-avatar">{name.charAt(0)}</div>
        <span className="badge">{rating ?? 'New'} rating</span>
      </div>
      <h3>{name}</h3>
      <p className="muted">{district ?? 'Uzbekistan'} • Verified local usta</p>
      {bio ? <p className="muted">{bio}</p> : null}
      <div className="pill-row">
        <span className="chip">Fast reply</span>
        <span className="chip">Trusted</span>
      </div>
    </article>
  );
}
