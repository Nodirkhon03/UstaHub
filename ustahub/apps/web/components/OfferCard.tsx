type Props = {
  providerName: string;
  price: number | string;
  message: string;
  status: string;
};

export function OfferCard({ providerName, price, message, status }: Props) {
  return (
    <article className="card">
      <div className="card-row">
        <strong>{providerName}</strong>
        <strong>${Number(price).toLocaleString()}</strong>
      </div>
      <p className="muted">{message}</p>
      <div className="pill-row">
        <span className="badge">{status.replaceAll('_', ' ')}</span>
        <span className="chip">Fast reply</span>
      </div>
    </article>
  );
}
