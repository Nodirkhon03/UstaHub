# UstaHub Frontend API Contracts

## Jobs

### `GET /api/jobs`

```ts
type Response = {
  items: Array<{
    id: string;
    title: string;
    description: string;
    budget: string;
    district: string;
    preferredDate: string | null;
    photos: string[];
    status: 'OPEN' | 'OFFER_ACCEPTED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
    createdAt: string;
    category: { id: string; name: string; icon: string } | null;
    customer: { id: string; name: string; phone: string; district: string | null; profilePhoto: string | null };
  }>;
  pagination: { page: number; pageSize: number; total: number; totalPages: number };
}
```

Query params:
- `search`
- `category`
- `district`
- `status`
- `budgetMin`
- `budgetMax`
- `page`
- `pageSize`

### `GET /api/jobs/:id`

```ts
type Response = {
  id: string;
  title: string;
  description: string;
  budget: string;
  district: string;
  preferredDate: string | null;
  photos: string[];
  status: 'OPEN' | 'OFFER_ACCEPTED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  createdAt: string;
  category: { id: string; name: string; icon: string } | null;
  customer: { id: string; name: string; phone: string; district: string | null; profilePhoto: string | null };
}
```

### `POST /api/jobs`

```ts
type Request = {
  title: string;
  description: string;
  categoryId: string;
  budget: number;
  district: string;
  preferredDate?: string;
  photos: string[];
}
```

Response matches `GET /api/jobs/:id`.

### `GET /api/jobs/my-jobs`

Response matches `GET /api/jobs`.

### `GET /api/jobs/recommended`

Response matches `GET /api/jobs`.

## Offers

### `GET /api/jobs/:id/offers`

```ts
type Response = Array<{
  id: string;
  jobId: string;
  providerId: string;
  price: string;
  message: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  createdAt: string;
  provider: { id: string; name: string; district: string | null; profilePhoto: string | null };
  job: { id: string; title: string; customerId: string; status: string };
}>
```

### `POST /api/offers`

```ts
type Request = {
  jobId: string;
  price: number;
  message: string;
}
```

Response matches one item from `GET /api/jobs/:id/offers`.

### `PATCH /api/offers/:id/accept`

Response matches one item from `GET /api/jobs/:id/offers`.

## Chat

### `GET /api/chats`

```ts
type Response = Array<{
  id: string;
  jobId: string;
  jobTitle: string;
  latestMessage: string;
  updatedAt: string;
}>
```

### `GET /api/chat/:jobId`

```ts
type Response = Array<{
  id: string;
  jobId: string;
  senderId: string;
  receiverId: string;
  message: string;
  imageUrl: string | null;
  createdAt: string;
  sender: { id: string; name: string; profilePhoto: string | null };
  receiver: { id: string; name: string; profilePhoto: string | null };
}>
```

### Socket.IO

Client sends:

```ts
socket.emit('send_message', {
  jobId: string,
  receiverId: string,
  message: string,
  imageUrl?: string,
});
```

Client receives:

```ts
socket.on('receive_message', (message) => {
  // same shape as one item from GET /api/chat/:jobId
});
```

## Notifications

### `GET /api/notifications`

```ts
type Response = Array<{
  id: string;
  userId: string;
  type: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}>
```

## Categories

### `GET /api/categories`

```ts
type Response = Array<{
  id: string;
  name: string;
  icon: string;
}>
```
