import { MoreHorizontal, Route } from 'lucide-react-native';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme/colors';

function getGreeting(date: Date) {
  const hour = date.getHours();

  if (hour < 12) {
    return 'Bom dia';
  }

  if (hour < 18) {
    return 'Boa tarde';
  }

  return 'Boa noite';
}

function getDateLabel(date: Date) {
  const formattedDate = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date);

  return formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1);
}

export function ScreenHeader() {
  const today = new Date();

  return (
    <View style={styles.container}>
      <View style={styles.brandRow}>
        <View style={styles.brandMark}>
          <Route color={colors.primaryLight} size={21} strokeWidth={2.2} />
        </View>
        <View style={styles.brandText}>
          <Text style={styles.wordmark} accessibilityLabel="DevRoadmap">
            <Text style={styles.wordmarkDev}>Dev</Text>
            <Text style={styles.wordmarkRoad}>Roadmap</Text>
          </Text>
          <Text style={styles.tagline}>PLANEJE · ESTUDE · EVOLUA</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Abrir menu"
          onPress={() =>
            Alert.alert(
              'Menu',
              'As opções de perfil e configurações serão adicionadas em uma próxima etapa.',
            )
          }
          style={({ pressed }) => [
            styles.menuButton,
            pressed && styles.pressed,
          ]}
        >
          <MoreHorizontal color={colors.textSecondary} size={22} />
        </Pressable>
      </View>

      <View style={styles.greetingContainer}>
        <Text style={styles.greeting}>{getGreeting(today)}!</Text>
        <Text style={styles.date}>{getDateLabel(today)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 24,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandMark: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: 10,
  },
  brandText: {
    flex: 1,
  },
  wordmark: {
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  wordmarkDev: {
    color: colors.text,
  },
  wordmarkRoad: {
    color: colors.primaryLight,
  },
  tagline: {
    color: colors.textSecondary,
    fontSize: 8,
    fontWeight: '600',
    letterSpacing: 1.4,
    marginTop: 2,
  },
  menuButton: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  greetingContainer: {
    gap: 4,
  },
  greeting: {
    color: colors.text,
    fontSize: 27,
    fontWeight: '700',
    letterSpacing: -0.7,
  },
  date: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  pressed: {
    opacity: 0.75,
  },
});
