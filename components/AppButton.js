import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, fontSizes, fontWeights, radii, spacing } from '../theme';

export default function AppButton({
  title,
  onPress,
  variant = 'primary',
}) {
  const isPrimary = variant === 'primary';

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        isPrimary ? styles.primaryButton : styles.secondaryButton,
        pressed && styles.pressedButton,
      ]}
    >
      <Text style={[styles.title, isPrimary && styles.primaryTitle]}>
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
    opacity: 0.8,
  },
  title: {
    color: colors.primary,
    fontSize: fontSizes.bodySmall,
    fontWeight: fontWeights.semibold,
  },
  primaryTitle: {
    color: colors.card,
  },
});
