import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Avatar from '../components/Avatar';
import {
  colors,
  fontSizes,
  fontWeights,
  radii,
  spacing,
} from '../theme';

const PROFILE_STORAGE_KEY = '@chime/profile';
const DEFAULT_PROFILE = {
  name: 'Alex Morgan',
  username: 'alexmorgan',
  bio: 'Always up for a good conversation and a great cup of coffee.',
};
const DEMO_PHONE_NUMBER = '+1 (555) 013-2048';

export default function ProfileScreen() {
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [draftProfile, setDraftProfile] = useState(DEFAULT_PROFILE);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isEditVisible, setIsEditVisible] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadProfile() {
      try {
        const savedProfile = await AsyncStorage.getItem(PROFILE_STORAGE_KEY);

        if (savedProfile !== null) {
          const parsedProfile = JSON.parse(savedProfile);

          if (
            !parsedProfile ||
            typeof parsedProfile.name !== 'string' ||
            typeof parsedProfile.username !== 'string' ||
            typeof parsedProfile.bio !== 'string'
          ) {
            throw new Error('Saved profile data has an invalid format.');
          }

          if (isMounted) {
            setProfile(parsedProfile);
          }
        }
      } catch (error) {
        console.error('Unable to load profile from local storage:', error);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  function openEditor() {
    setDraftProfile({ ...profile });
    setIsEditVisible(true);
  }

  async function saveProfile() {
    const name = draftProfile.name.trim();
    const username = draftProfile.username.trim().replace(/^@+/, '');

    if (!name || !username) {
      Alert.alert('Missing details', 'Please enter a name and username.');
      return;
    }

    const updatedProfile = {
      name,
      username,
      bio: draftProfile.bio.trim(),
    };

    setIsSaving(true);

    try {
      await AsyncStorage.setItem(
        PROFILE_STORAGE_KEY,
        JSON.stringify(updatedProfile)
      );
      setProfile(updatedProfile);
      setIsEditVisible(false);
    } catch (error) {
      console.error('Unable to save profile to local storage:', error);
      Alert.alert(
        'Unable to save profile',
        'Please try again in a moment.'
      );
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.loading}>
        <ActivityIndicator color={colors.primary} size="large" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.heading}>Profile</Text>

        <View style={styles.identityCard}>
          <Avatar name={profile.name} size={112} />
          <Text style={styles.name}>{profile.name}</Text>
          <Text style={styles.username}>@{profile.username}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={openEditor}
            style={styles.editButton}
          >
            <Text style={styles.editButtonText}>Edit profile</Text>
          </Pressable>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <Text style={styles.sectionValue}>
            {profile.bio || 'No bio added yet.'}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Phone number</Text>
          <Text style={styles.sectionValue}>{DEMO_PHONE_NUMBER}</Text>
          <Text style={styles.helperText}>Demo contact information</Text>
        </View>
      </ScrollView>

      <Modal
        animationType="slide"
        onRequestClose={() => setIsEditVisible(false)}
        transparent
        visible={isEditVisible}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Edit profile</Text>
            <Text style={styles.inputLabel}>Name</Text>
            <TextInput
              autoCapitalize="words"
              onChangeText={(name) =>
                setDraftProfile((current) => ({ ...current, name }))
              }
              placeholder="Your name"
              style={styles.input}
              value={draftProfile.name}
            />
            <Text style={styles.inputLabel}>Username</Text>
            <TextInput
              autoCapitalize="none"
              onChangeText={(username) =>
                setDraftProfile((current) => ({ ...current, username }))
              }
              placeholder="Your username"
              style={styles.input}
              value={draftProfile.username}
            />
            <Text style={styles.inputLabel}>About</Text>
            <TextInput
              multiline
              onChangeText={(bio) =>
                setDraftProfile((current) => ({ ...current, bio }))
              }
              placeholder="A little about you"
              style={[styles.input, styles.bioInput]}
              textAlignVertical="top"
              value={draftProfile.bio}
            />
            <View style={styles.modalActions}>
              <Pressable
                accessibilityRole="button"
                disabled={isSaving}
                onPress={() => setIsEditVisible(false)}
                style={styles.cancelButton}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                disabled={isSaving}
                onPress={saveProfile}
                style={[styles.saveButton, isSaving && styles.disabledButton]}
              >
                <Text style={styles.saveButtonText}>
                  {isSaving ? 'Saving...' : 'Save'}
                </Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    flex: 1,
  },
  content: {
    padding: spacing.base,
    paddingBottom: spacing.xl,
  },
  heading: {
    color: colors.text,
    fontSize: fontSizes.screenHeading,
    fontWeight: fontWeights.bold,
    marginBottom: spacing.lg,
  },
  identityCard: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: colors.divider,
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.xl,
  },
  name: {
    color: colors.text,
    fontSize: fontSizes.sectionHeading,
    fontWeight: fontWeights.bold,
    marginTop: spacing.md,
  },
  username: {
    color: colors.secondaryText,
    fontSize: fontSizes.body,
    marginTop: spacing.xs,
  },
  editButton: {
    backgroundColor: colors.primary,
    borderRadius: radii.control,
    marginTop: spacing.lg,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
  },
  editButtonText: {
    color: colors.card,
    fontSize: fontSizes.body,
    fontWeight: fontWeights.semibold,
  },
  section: {
    backgroundColor: colors.card,
    borderColor: colors.divider,
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    marginTop: spacing.md,
    padding: spacing.base,
  },
  sectionTitle: {
    color: colors.secondaryText,
    fontSize: fontSizes.bodySmall,
    fontWeight: fontWeights.semibold,
  },
  sectionValue: {
    color: colors.text,
    fontSize: fontSizes.body,
    lineHeight: 24,
    marginTop: spacing.sm,
  },
  helperText: {
    color: colors.secondaryText,
    fontSize: fontSizes.caption,
    marginTop: spacing.xs,
  },
  loading: {
    alignItems: 'center',
    backgroundColor: colors.background,
    flex: 1,
    justifyContent: 'center',
  },
  loadingText: {
    color: colors.secondaryText,
    fontSize: fontSizes.body,
    marginTop: spacing.sm,
  },
  modalOverlay: {
    backgroundColor: 'rgba(17, 24, 39, 0.4)',
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: colors.card,
    borderTopLeftRadius: radii.card,
    borderTopRightRadius: radii.card,
    padding: spacing.base,
    paddingBottom: spacing.xl,
  },
  modalTitle: {
    color: colors.text,
    fontSize: fontSizes.sectionHeading,
    fontWeight: fontWeights.bold,
    marginBottom: spacing.md,
  },
  inputLabel: {
    color: colors.text,
    fontSize: fontSizes.bodySmall,
    fontWeight: fontWeights.medium,
    marginBottom: spacing.xs,
    marginTop: spacing.sm,
  },
  input: {
    backgroundColor: colors.background,
    borderColor: colors.divider,
    borderRadius: radii.control,
    borderWidth: StyleSheet.hairlineWidth,
    color: colors.text,
    fontSize: fontSizes.body,
    minHeight: 44,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  bioInput: {
    minHeight: 80,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: spacing.lg,
  },
  cancelButton: {
    borderRadius: radii.control,
    justifyContent: 'center',
    marginRight: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  cancelButtonText: {
    color: colors.secondaryText,
    fontSize: fontSizes.body,
    fontWeight: fontWeights.semibold,
  },
  saveButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radii.control,
    justifyContent: 'center',
    minWidth: 88,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  saveButtonText: {
    color: colors.card,
    fontSize: fontSizes.body,
    fontWeight: fontWeights.semibold,
  },
  disabledButton: {
    opacity: 0.6,
  },
});
