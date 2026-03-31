import Link from 'next/link';
import { useState } from 'react';

import { AppShell } from '../components/AppShell';
import { AuthGate } from '../components/AuthGate';
import { Button } from '../components/Button';
import { InputField } from '../components/InputField';
import { useAsyncData } from '../hooks/useAsyncData';
import { useAuth } from '../hooks/useAuth';
import { fetchCategories } from '../services/categories';
import { createJob } from '../services/jobs';

export default function PostJobPage() {
  const { user } = useAuth();
  const { data: categories } = useAsyncData(fetchCategories);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [budget, setBudget] = useState('');
  const [district, setDistrict] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [message, setMessage] = useState('');

  const canPost = user?.role === 'CUSTOMER';

  return (
    <AuthGate>
      <AppShell>
        <div className="stack">
          <section className="hero-panel">
            <p className="eyebrow">Post Job</p>
            <h2>Create a clear service request for providers</h2>
            <p className="muted">Describe the work, select a category, and send it live to the marketplace.</p>
          </section>

          {!user ? (
            <div className="card">
              <h3>Login required</h3>
              <p className="muted">Please login as a customer to post a new job.</p>
              <div className="actions">
                <Link className="btn btn-primary" href="/login">Login</Link>
                <Link className="btn btn-secondary" href="/register">Register</Link>
              </div>
            </div>
          ) : !canPost ? (
            <div className="card">
              <h3>Customer account required</h3>
              <p className="muted">Only customer accounts can create jobs right now. Your current role is {user.role}.</p>
            </div>
          ) : (
            <div className="card stack">
              <InputField label="Title" onChange={(event) => setTitle(event.target.value)} placeholder="Fix leaking sink" value={title} />
              <InputField label="Description" onChange={(event) => setDescription(event.target.value)} placeholder="Explain the problem clearly" textarea value={description} />
              <div className="filters">
                <label className="field">
                  <span>Category</span>
                  <select className="input" onChange={(event) => setCategoryId(event.target.value)} value={categoryId}>
                    <option value="">Select category</option>
                    {categories?.map((category) => (
                      <option key={category.id} value={category.id}>{category.name}</option>
                    ))}
                  </select>
                </label>
                <InputField label="Budget" onChange={(event) => setBudget(event.target.value)} placeholder="120" type="number" value={budget} />
              </div>
              <div className="filters">
                <InputField label="District" onChange={(event) => setDistrict(event.target.value)} placeholder="Yunusobod" value={district} />
                <InputField label="Preferred Date" onChange={(event) => setPreferredDate(event.target.value)} placeholder="2026-04-15" value={preferredDate} />
              </div>
              {message ? <p className={message.startsWith('Success') ? 'muted' : 'error'}>{message}</p> : null}
              <div className="actions">
                <Button
                  onClick={async () => {
                    try {
                      await createJob({
                        title,
                        description,
                        categoryId,
                        budget: Number(budget),
                        district,
                        preferredDate: preferredDate ? `${preferredDate}T09:00:00.000Z` : undefined,
                        photos: [],
                      });
                      setMessage('Success: your job is now live.');
                      setTitle('');
                      setDescription('');
                      setCategoryId('');
                      setBudget('');
                      setDistrict('');
                      setPreferredDate('');
                    } catch (error) {
                      setMessage(error instanceof Error ? error.message : 'Could not create job');
                    }
                  }}
                >
                  Publish Job
                </Button>
              </div>
            </div>
          )}
        </div>
      </AppShell>
    </AuthGate>
  );
}
