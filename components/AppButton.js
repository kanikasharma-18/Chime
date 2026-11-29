import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, fontSizes, fontWeights, radii, spacing } from '../theme';

export default function AppButton({
  title,
  onPress,
  variant = 'primary',
  accessibilityLabel,
  disabled = false,
}) {
  const isPrimary = variant === 'primary';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        isPrimary ? styles.primaryButton : styles.secondaryButton,
        pressed && !disabled && styles.pressedButton,
        disabled && styles.disabledButton,
      ]}
    >
      <Text
        numberOfLines={1}
        style={[styles.title, isPrimary && styles.primaryTitle]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderRadius: radii.control,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  primaryButton: {
    backgroundColor: colors.primary,
  },
  secondaryButton: {
    backgroundColor: colors.card,
    borderColor: colors.divider,
    borderWidth: StyleSheet.hairlineWidth,
  },
  pressedButton: {
    opacity: 0.82,
    transform: [{ scale: 0.98 }],
  },
  disabledButton: {
    opacity: 0.55,
  },
  title: {
    color: colors.primary,
    fontSize: fontSizes.body,
    fontWeight: fontWeights.semibold,
  },
  primaryTitle: {
    color: colors.onPrimary,
  },
});
