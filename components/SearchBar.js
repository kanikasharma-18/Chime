import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, fontSizes, radii, spacing } from '../theme';

export default function SearchBar({
  accessibilityLabel,
  onChangeText,
  placeholder,
  value,
}) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={[styles.searchBar, isFocused && styles.searchBarFocused]}>
      <View style={styles.searchIcon}>
        <View style={styles.searchLens} />
        <View style={styles.searchHandle} />
      </View>
      <TextInput
        accessibilityLabel={accessibilityLabel}
        autoCapitalize="none"
        onBlur={() => setIsFocused(false)}
        onChangeText={onChangeText}
        onFocus={() => setIsFocused(true)}
        placeholder={placeholder}
        placeholderTextColor={colors.secondaryText}
        returnKeyType="search"
        style={styles.input}
        value={value}
      />
      {value.length > 0 ? (
        <Pressable
          accessibilityLabel="Clear search"
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => onChangeText('')}
          style={({ pressed }) => [
            styles.clearButton,
            pressed && styles.pressedClearButton,
          ]}
        >
          <Text style={styles.clearText}>×</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  searchBar: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: colors.divider,
    borderRadius: radii.control,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    marginBottom: spacing.md,
    marginHorizontal: spacing.base,
    minHeight: 48,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  searchBarFocused: {
    borderColor: colors.primary,
  },
  searchIcon: {
    height: 20,
    marginRight: spacing.sm,
    position: 'relative',
    width: 20,
  },
  searchLens: {
    borderColor: colors.secondaryText,
    borderRadius: 7,
    borderWidth: 2,
    height: 13,
    left: 1,
    position: 'absolute',
    top: 1,
    width: 13,
  },
  searchHandle: {
    backgroundColor: colors.secondaryText,
    bottom: 4,
    height: 2,
    position: 'absolute',
    right: 2,
    transform: [{ rotate: '45deg' }],
    width: 7,
  },
  input: {
    color: colors.text,
    flex: 1,
    fontSize: fontSizes.bodySmall,
    minWidth: 0,
    paddingVertical: spacing.xs,
  },
  clearButton: {
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.control,
    height: 28,
    justifyContent: 'center',
    marginLeft: spacing.sm,
    width: 28,
  },
  pressedClearButton: {
    opacity: 0.72,
  },
  clearText: {
    color: colors.secondaryText,
    fontSize: 20,
    lineHeight: 22,
  },
});
