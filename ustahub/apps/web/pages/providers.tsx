import { AppShell } from '../components/AppShell';
import { AuthGate } from '../components/AuthGate';
import { ProviderCard } from '../components/ProviderCard';

const providers = [
  {
    name: 'Aziz Plumbing Studio',
    specialty: 'Plumbing',
    district: 'Yunusobod',
    rating: '4.9',
    bio: 'Fast-response plumbing team focused on apartment and home repairs.',
  },
  {
    name: 'Sardor Electric Works',
    specialty: 'Electrical',
    district: 'Mirzo Ulugbek',
    rating: '4.8',
    bio: 'Clean, safe electrical installation and diagnostics with strong customer reviews.',
  },
  {
    name: 'Dilshod Climate Service',
    specialty: 'AC Repair',
    district: 'Chilonzor',
    rating: '4.7',
    bio: 'Installation, maintenance, and urgent cooling fixes for homes and offices.',
  },
];

export default function ProviderProfilesPage() {
  return (
    <AuthGate>
      <AppShell>
        <div className="stack">
          <section className="hero-panel">
            <p className="eyebrow">Provider Profiles</p>
            <h2>Meet trusted ustas across the marketplace</h2>
            <p className="muted">A curated responsive directory view for provider discovery, reputation, and specialties.</p>
          </section>
          <div className="providers-grid">
            {providers.map((provider) => (
              <ProviderCard
                bio={`${provider.specialty} • ${provider.bio}`}
                district={provider.district}
                key={provider.name}
                name={provider.name}
                rating={provider.rating}
              />
            ))}
          </div>
        </div>
      </AppShell>
    </AuthGate>
  );
}
