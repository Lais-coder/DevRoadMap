import { ChevronDown, ChevronUp } from 'lucide-react-native';
import { Pressable } from 'react-native';

import { useTheme } from '../theme/ThemeProvider';
import { Text } from './AppText';

/** Mostra ou esconde os campos opcionais de um formulário. */
export function DetailsToggle({
  expanded,
  onToggle,
}: {
  expanded: boolean;
  onToggle: () => void;
}) {
  const { colors } = useTheme();
  const Icon = expanded ? ChevronUp : ChevronDown;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ expanded }}
      onPress={onToggle}
      className="min-h-10 flex-row items-center gap-2 self-start active:opacity-80"
    >
      <Icon color={colors.primaryLight} size={16} />
      <Text className="text-sm text-dev-primaryLight">
        {expanded ? 'Menos detalhes' : 'Mais detalhes'}
      </Text>
    </Pressable>
  );
}
