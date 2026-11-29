import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../components/AppButton';
import Avatar from '../components/Avatar';
import SearchBar from '../components/SearchBar';
import { colors, fontSizes, fontWeights, radii, spacing } from '../theme';

const USERS_API_URL = 'https://jsonplaceholder.typicode.com/users';
const PEOPLE_CACHE_KEY = '@chime/discover-people-cache';
const CACHE_FRESHNESS_MS = 5 * 60 * 1000;

function normalizePeople(users) {
  if (!Array.isArray(users)) {
    throw new Error('Users response was not a list.');
  }

  return users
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
        typeof person.name === 'string' ? person.name : 'Name unavailable',
      username:
        typeof person.username === 'string'
          ? person.username
          : 'Username unavailable',
      email:
        typeof person.email === 'string' ? person.email : 'Email unavailable',
      city:
        typeof person.address?.city === 'string'
          ? person.address.city
          : 'City unavailable',
    }));
}

function isCacheFresh(timestamp) {
  return (
    Number.isFinite(timestamp) &&
    Date.now() >= timestamp &&
    Date.now() - timestamp < CACHE_FRESHNESS_MS
  );
}

function formatSyncTime(timestamp) {
  if (!Number.isFinite(timestamp)) {
    return 'Not synced yet';
  }

  const time = new Date(timestamp).toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });
  return `Last synced at ${time}`;
}

function PersonCard({ person, onStartChat }) {
  return (
    <View style={styles.personCard}>
      <View style={styles.personHeader}>
        <Avatar name={person.name} size={48} />
        <View style={styles.personIdentity}>
          <Text numberOfLines={1} style={styles.personName}>
            {person.name}
          </Text>
          <Text numberOfLines={1} style={styles.personUsername}>
            @{person.username}
          </Text>
        </View>
        <AppButton
          accessibilityLabel={`Start chat with ${person.name}`}
          onPress={() => onStartChat(person)}
          title="Chat"
          variant="secondary"
        />
      </View>
      <View style={styles.personInformation}>
        <Text numberOfLines={1} style={styles.personDetail}>
          {person.email}
        </Text>
        <Text numberOfLines={1} style={styles.personCity}>
          {person.city}
        </Text>
      </View>
    </View>
  );
}

function EmptyPeopleState({ hasSearch }) {
  return (
    <View style={styles.emptyState}>
      <Text style={styles.emptyText}>
        {hasSearch ? 'No people match your search.' : 'No people found.'}
      </Text>
      <Text style={styles.emptyHint}>
        {hasSearch
          ? 'Try searching by name, username, or email.'
          : 'Pull down to refresh the list.'}
      </Text>
    </View>
  );
}

export default function DiscoverPeopleScreen({
  appResumeCount,
  onStartChat,
}) {
  const [people, setPeople] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [refreshError, setRefreshError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const cacheRef = useRef({ users: [], lastSyncedAt: null });
  const hasLoadedCacheRef = useRef(false);
  const isFetchingRef = useRef(false);
  const isMountedRef = useRef(true);
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredPeople = people.filter(
    (person) =>
      !normalizedQuery ||
      person.name.toLowerCase().includes(normalizedQuery) ||
      `@${person.username}`.toLowerCase().includes(normalizedQuery) ||
      person.email.toLowerCase().includes(normalizedQuery)
  );

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const loadCachedPeople = useCallback(async () => {
    if (hasLoadedCacheRef.current) {
      return;
    }

    try {
      const savedCache = await AsyncStorage.getItem(PEOPLE_CACHE_KEY);

      if (savedCache !== null) {
        const parsedCache = JSON.parse(savedCache);

        if (
          !parsedCache ||
          typeof parsedCache !== 'object' ||
          !Array.isArray(parsedCache.users)
        ) {
          throw new Error('Saved people cache has an invalid format.');
        }

        const cachedPeople = normalizePeople(parsedCache.users);
        const cachedTimestamp = Number.isFinite(parsedCache.lastSyncedAt)
          ? parsedCache.lastSyncedAt
          : null;

        cacheRef.current = {
          users: parsedCache.users,
          lastSyncedAt: cachedTimestamp,
        };

        if (isMountedRef.current) {
          setPeople(cachedPeople);
          setLastSyncedAt(cachedTimestamp);
        }
      }
    } catch (error) {
      console.error('Unable to load cached people:', error);
      cacheRef.current = { users: [], lastSyncedAt: null };
    } finally {
      hasLoadedCacheRef.current = true;
    }
  }, []);

  const refreshPeople = useCallback(async () => {
    if (isFetchingRef.current) {
      return;
    }

    isFetchingRef.current = true;

    if (cacheRef.current.users.length === 0) {
      setIsLoading(true);
    }

    setIsRefreshing(true);
    setRefreshError(null);

    try {
      const response = await fetch(USERS_API_URL);

      if (!response.ok) {
        throw new Error(
          `Users request failed with status ${response.status}`
        );
      }

      const responseData = await response.json();
      const fetchedPeople = normalizePeople(responseData);
      const syncedAt = Date.now();

      cacheRef.current = {
        users: responseData,
        lastSyncedAt: syncedAt,
      };

      if (isMountedRef.current) {
        setPeople(fetchedPeople);
        setLastSyncedAt(syncedAt);
      }

      try {
        await AsyncStorage.setItem(
          PEOPLE_CACHE_KEY,
          JSON.stringify({ users: responseData, lastSyncedAt: syncedAt })
        );
      } catch (error) {
        console.error('Unable to save cached people:', error);
      }
    } catch (error) {
      console.error('Unable to refresh Discover People:', error);
      if (isMountedRef.current) {
        setRefreshError('Could not refresh people.');
      }
    } finally {
      isFetchingRef.current = false;
      if (isMountedRef.current) {
        setIsRefreshing(false);
        setIsLoading(false);
      }
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      let isScreenFocused = true;

      async function syncPeopleIfNeeded() {
        try {
          await loadCachedPeople();

          if (!isScreenFocused) {
            return;
          }

          if (!isCacheFresh(cacheRef.current.lastSyncedAt)) {
            if (cacheRef.current.users.length === 0) {
              setIsLoading(true);
            }
            await refreshPeople();
          }
        } finally {
          if (isScreenFocused && isMountedRef.current) {
            setIsLoading(false);
          }
        }
      }

      syncPeopleIfNeeded();

      return () => {
        isScreenFocused = false;
      };
    }, [appResumeCount, loadCachedPeople, refreshPeople])
  );

  return (
    <SafeAreaView edges={['left', 'right']} style={styles.container}>
      {isLoading && people.length === 0 ? (
        <View style={styles.stateContainer}>
          <ActivityIndicator color={colors.primary} size="large" />
          <Text style={styles.stateText}>Loading people...</Text>
        </View>
      ) : refreshError && people.length === 0 ? (
        <View style={styles.stateContainer}>
          <Text style={styles.errorText}>
            Could not load people. Check your connection and try again.
          </Text>
          <AppButton onPress={refreshPeople} title="Try again" />
        </View>
      ) : (
        <View style={styles.listContainer}>
          <Text style={styles.screenIntro}>
            Find people to start a conversation.
          </Text>
          <SearchBar
            accessibilityLabel="Search people"
            onChangeText={setSearchQuery}
            placeholder="Search people"
            value={searchQuery}
          />
          <FlatList
            contentContainerStyle={styles.listContent}
            data={filteredPeople}
            keyboardDismissMode="on-drag"
            keyboardShouldPersistTaps="handled"
            keyExtractor={(person) => person.id}
            ListHeaderComponent={
              <View style={styles.listHeader}>
                <Text style={styles.lastSyncedText}>
                  {formatSyncTime(lastSyncedAt)}
                </Text>
                {isRefreshing ? (
                  <Text style={styles.refreshingText}>
                    Refreshing people...
                  </Text>
                ) : null}
                {refreshError ? (
                  <View style={styles.refreshErrorRow}>
                    <Text style={styles.refreshErrorText}>
                      Refresh failed. Showing saved data.
                    </Text>
                    <Pressable
                      accessibilityRole="button"
                      hitSlop={8}
                      onPress={refreshPeople}
                      style={({ pressed }) => [
                        styles.inlineRetryButton,
                        pressed && styles.pressedControl,
                      ]}
                    >
                      <Text style={styles.inlineRetryText}>Retry</Text>
                    </Pressable>
                  </View>
                ) : null}
              </View>
            }
            ListEmptyComponent={
              <EmptyPeopleState hasSearch={normalizedQuery.length > 0} />
            }
            refreshControl={
              <RefreshControl
                onRefresh={refreshPeople}
                refreshing={isRefreshing}
                tintColor={colors.primary}
                colors={[colors.primary]}
              />
            }
            renderItem={({ item }) => (
              <PersonCard person={item} onStartChat={onStartChat} />
            )}
          />
        </View>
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
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.base,
    paddingTop: spacing.xs,
  },
  listContainer: {
    flex: 1,
  },
  listHeader: {
    marginBottom: spacing.md,
  },
  lastSyncedText: {
    color: colors.secondaryText,
    fontSize: fontSizes.caption,
    marginBottom: spacing.xs,
  },
  refreshingText: {
    color: colors.primary,
    fontSize: fontSizes.caption,
    marginBottom: spacing.xs,
  },
  refreshErrorRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  refreshErrorText: {
    color: colors.secondaryText,
    flex: 1,
    fontSize: fontSizes.caption,
    marginRight: spacing.sm,
  },
  inlineRetryButton: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  pressedControl: {
    opacity: 0.7,
  },
  inlineRetryText: {
    color: colors.primary,
    fontSize: fontSizes.caption,
    fontWeight: fontWeights.semibold,
  },
  personCard: {
    backgroundColor: colors.card,
    borderColor: colors.divider,
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: spacing.md,
    padding: spacing.base,
  },
  personHeader: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  personIdentity: {
    flex: 1,
    marginHorizontal: spacing.md,
  },
  personName: {
    color: colors.text,
    fontSize: fontSizes.body,
    fontWeight: fontWeights.semibold,
  },
  personUsername: {
    color: colors.secondaryText,
    fontSize: fontSizes.bodySmall,
    marginTop: spacing.xs,
  },
  personInformation: {
    borderTopColor: colors.divider,
    borderTopWidth: StyleSheet.hairlineWidth,
    marginTop: spacing.md,
    paddingTop: spacing.sm,
  },
  personDetail: {
    color: colors.secondaryText,
    fontSize: fontSizes.caption,
    marginBottom: spacing.xs,
  },
  personCity: {
    color: colors.secondaryText,
    fontSize: fontSizes.caption,
  },
  screenIntro: {
    color: colors.secondaryText,
    fontSize: fontSizes.bodySmall,
    marginBottom: spacing.md,
    marginHorizontal: spacing.base,
    marginTop: spacing.sm,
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
  emptyState: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  emptyText: {
    color: colors.text,
    fontSize: fontSizes.sectionHeading,
    fontWeight: fontWeights.semibold,
    textAlign: 'center',
  },
  emptyHint: {
    color: colors.secondaryText,
    fontSize: fontSizes.bodySmall,
    lineHeight: 21,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
});
