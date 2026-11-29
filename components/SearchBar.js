import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, fontSizes, spacing, radii } from '../theme';

export default function SearchBar({
  accessibilityLabel,
  onChangeText,
  placeholder,
  value,
}) {
  return (
    <View style={styles.searchBar}>
      <View style={styles.searchIcon}>
        <View style={styles.searchLens} />
        <View style={styles.searchHandle} />
      </View>
      <TextInput
        accessibilityLabel={accessibilityLabel}
        autoCapitalize="none"
        onChangeText={onChangeText}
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
          style={styles.clearButton}
        >
          <Text style={styles.clearText}>Clear</Text>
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
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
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
    bottom: 1,
    height: 2,
    position: 'absolute',
    right: 0,
    transform: [{ rotate: '45deg' }],
    width: 8,
  },
  input: {
    color: colors.text,
    flex: 1,
    fontSize: fontSizes.bodySmall,
    minWidth: 0,
    paddingVertical: spacing.xs,
  },
  clearButton: {
    marginLeft: spacing.sm,
    paddingVertical: spacing.xs,
  },
  clearText: {
    color: colors.primary,
    fontSize: fontSizes.caption,
  },
});
