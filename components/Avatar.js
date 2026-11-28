import { Image, StyleSheet, Text, View } from 'react-native';
import { colors, fontWeights } from '../theme';

export default function Avatar({ name = '', imageSource, size = 48 }) {
  const nameParts = name.trim().split(/\s+/);
  const initials =
    nameParts
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join('')
      .toUpperCase() || '?';
  const avatarSize = {
    width: size,
    height: size,
    borderRadius: size / 2,
  };

  return (
    <View style={[styles.container, avatarSize]}>
      {imageSource ? (
        <Image
          accessibilityLabel={`${name} profile image`}
          resizeMode="cover"
          source={imageSource}
          style={styles.image}
        />
      ) : (
        <Text style={[styles.initials, { fontSize: size * 0.38 }]}>
          {initials}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  image: {
    height: '100%',
    width: '100%',
  },
  initials: {
    color: colors.card,
    fontWeight: fontWeights.semibold,
  },
});
