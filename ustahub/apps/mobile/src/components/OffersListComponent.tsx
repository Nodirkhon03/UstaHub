import { StyleSheet, Text, View } from 'react-native';

import type { Offer } from '../types';

import { Button } from './Button';
import { OfferCard } from './OfferCard';
import { StateCard } from './StateCard';

export function OffersListComponent({
  offers,
  canAccept,
  onAccept,
}: {
  offers: Offer[];
  canAccept?: boolean;
  onAccept?: (offerId: string) => void;
}) {
  if (!offers.length) {
    return <StateCard title="No offers yet" description="Offers from providers will appear here once they arrive." />;
  }

  return (
    <View style={styles.list}>
      {offers.map((offer) => (
        <View key={offer.id} style={styles.item}>
          <OfferCard offer={offer} />
          {canAccept && offer.status !== 'ACCEPTED' ? (
            <Button label="Accept Offer" onPress={() => onAccept?.(offer.id)} />
          ) : null}
          {offer.status === 'ACCEPTED' ? <Text style={styles.accepted}>Accepted offer</Text> : null}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 12,
  },
  item: {
    gap: 10,
  },
  accepted: {
    color: '#1a936f',
    fontWeight: '700',
  },
});
