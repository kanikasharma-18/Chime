import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fontSizes, fontWeights, radii, spacing } from '../theme';

const USERS_API_URL = 'https://jsonplaceholder.typicode.com/users';

function PersonCard({ person }) {
  return (
    <View style={styles.personCard}>
      <Text style={styles.personName}>{person.name}</Text>
      <Text style={styles.personDetail}>@{person.username}</Text>
      <Text style={styles.personDetail}>{person.email}</Text>
      <Text style={styles.personCity}>{person.city}</Text>
    </View>
  );
}

function EmptyPeopleState() {
  return (
    <View style={styles.emptyState}>
      <Text style={styles.emptyText}>No people found.</Text>
    </View>
  );
}

export default function DiscoverPeopleScreen() {
  const [people, setPeople] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let isScreenFocused = true;

      async function loadPeople() {
        setIsLoading(true);
        setHasError(false);

        try {
          const response = await fetch(USERS_API_URL);

          if (!response.ok) {
            throw new Error(
              `Users request failed with status ${response.status}`
            );
          }

          const responseData = await response.json();

          if (!Array.isArray(responseData)) {
            throw new Error('Users response was not a list.');
          }

          const fetchedPeople = responseData
            .filter(
              (person) =>
                person && typeof person === 'object' && !Array.isArray(person)
            )
            .map((person, index) => ({
              id:
                typeof person.id === 'string' || typeof person.id === 'number'
                  ? String(person.id)
                  : `person-${index}`,
              name:
                typeof person.name === 'string'
                  ? person.name
                  : 'Name unavailable',
              username:
                typeof person.username === 'string'
                  ? person.username
                  : 'Username unavailable',
              email:
                typeof person.email === 'string'
                  ? person.email
                  : 'Email unavailable',
              city:
                typeof person.address?.city === 'string'
                  ? person.address.city
                  : 'City unavailable',
            }));

          if (isScreenFocused) {
            setPeople(fetchedPeople);
          }
        } catch (error) {
          console.error('Unable to fetch Discover People:', error);
          if (isScreenFocused) {
            setHasError(true);
          }
        } finally {
          if (isScreenFocused) {
            setIsLoading(false);
          }
        }
      }

      loadPeople();

      return () => {
        isScreenFocused = false;
      };
    }, [retryCount])
  );

  return (
    <SafeAreaView edges={['left', 'right']} style={styles.container}>
      {isLoading ? (
        <View style={styles.stateContainer}>
          <ActivityIndicator color={colors.primary} size="large" />
          <Text style={styles.stateText}>Loading people...</Text>
        </View>
      ) : hasError ? (
        <View style={styles.stateContainer}>
          <Text style={styles.errorText}>
            Could not load people. Check your connection and try again.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => setRetryCount((count) => count + 1)}
            style={styles.retryButton}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          contentContainerStyle={styles.listContent}
          data={people}
          keyExtractor={(person) => person.id}
          ListEmptyComponent={EmptyPeopleState}
          renderItem={({ item }) => <PersonCard person={item} />}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    flex: 1,
  },
  listContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
  },
  personCard: {
    backgroundColor: colors.card,
    borderColor: colors.divider,
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: spacing.sm,
    padding: spacing.base,
  },
  personName: {
    color: colors.text,
    fontSize: fontSizes.body,
    fontWeight: fontWeights.semibold,
    marginBottom: spacing.xs,
  },
  personDetail: {
    color: colors.secondaryText,
    fontSize: fontSizes.bodySmall,
    marginBottom: spacing.xs,
  },
  personCity: {
    color: colors.text,
    fontSize: fontSizes.bodySmall,
    marginTop: spacing.xs,
  },
  stateContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    padding: spacing.base,
  },
  stateText: {
    color: colors.secondaryText,
    fontSize: fontSizes.body,
    marginTop: spacing.md,
  },
  errorText: {
    color: colors.text,
    fontSize: fontSizes.body,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  retryButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radii.control,
    minWidth: 120,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  retryButtonText: {
    color: colors.card,
    fontSize: fontSizes.body,
    fontWeight: fontWeights.semibold,
  },
  emptyState: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  emptyText: {
    color: colors.secondaryText,
    fontSize: fontSizes.body,
  },
});
