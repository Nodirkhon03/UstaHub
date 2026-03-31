export function formatCurrency(value?: number | string | null) {
  const number = typeof value === 'string' ? Number(value) : value ?? 0;
  return `$${number.toLocaleString()}`;
}

export function formatRelativeDate(value?: string | null) {
  if (!value) {
    return 'No date';
  }

  const date = new Date(value);
  const diffMs = Date.now() - date.getTime();
  const diffHours = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60)));

  if (diffHours < 1) {
    return 'just now';
  }

  if (diffHours < 24) {
    return `${diffHours}h ago`;
  }

  const diffDays = Math.floor(diffHours / 24);

  if (diffDays < 7) {
    return `${diffDays}d ago`;
  }

  return date.toLocaleDateString();
}

export function formatDateTime(value?: string | null) {
  if (!value) {
    return 'No date';
  }

  return new Date(value).toLocaleString();
}

export function formatCompactDate(value?: string | null) {
  if (!value) {
    return 'Any time';
  }

  return new Date(value).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}
