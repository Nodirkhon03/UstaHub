type Props = {
  author: string;
  rating: number;
  comment?: string | null;
};

export function ReviewCard({ author, rating, comment }: Props) {
  return (
    <article className="card">
      <div className="card-row">
        <strong>{author}</strong>
        <span className="badge">{rating}.0</span>
      </div>
      {comment ? <p className="muted">{comment}</p> : null}
    </article>
  );
}
