import { Check, X } from 'lucide-react-native';
import {
  Alert,
  Platform,
  Pressable,
  Text,
  TextInput,
  useWindowDimensions,
  View,
  type TextInputProps,
} from 'react-native';

import { useTheme } from '../../../theme/ThemeProvider';

/** Peças visuais compartilhadas pelo caderno de erros e pelas revisões. */

export function showActionError(error: unknown) {
  const message = error instanceof Error ? error.message : 'Tente novamente.';
  // O Alert do React Native não faz nada na web.
  if (Platform.OS === 'web') window.alert(message);
  else Alert.alert('Não foi possível concluir', message);
}

export function formatIsoDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function Card({
  children,
  className = '',
}: React.PropsWithChildren<{ className?: string }>) {
  const { settings } = useTheme();
  const surface =
    settings.backdropBlur === 'off'
      ? 'bg-dev-surface'
      : Platform.OS !== 'web'
        ? 'bg-dev-surface/80'
        : settings.backdropBlur === 'intense'
          ? 'bg-dev-surface/80 dev-backdrop-intense'
          : 'bg-dev-surface/80 dev-backdrop-soft';
  return (
    <View
      className={`gap-3 rounded-2xl border border-dev-border p-4 ${surface} ${className}`}
    >
      {children}
    </View>
  );
}

export function SectionTitle({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <View className="gap-0.5">
      <Text className="text-sm font-bold text-dev-text">{title}</Text>
      {subtitle ? (
        <Text className="text-xs text-dev-textSecondary">{subtitle}</Text>
      ) : null}
    </View>
  );
}

export function EmptyText({ children }: React.PropsWithChildren) {
  return <Text className="text-sm text-dev-textSecondary">{children}</Text>;
}

export function Badge({ label, color }: { label: string; color: string }) {
  return (
    <View
      className="flex-row items-center gap-1.5 rounded-md px-2 py-0.5"
      style={{ backgroundColor: `${color}24` }}
    >
      <View
        className="h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: color }}
      />
      <Text className="text-[11px] font-bold text-dev-text">{label}</Text>
    </View>
  );
}

export function Chip({
  label,
  active,
  color,
  onPress,
}: {
  label: string;
  active: boolean;
  color?: string;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const accent = color ?? colors.primary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      className="min-h-9 flex-row items-center gap-1.5 rounded-xl border px-3 py-1.5 active:opacity-80"
      style={{
        borderColor: active ? accent : colors.border,
        backgroundColor: active ? `${accent}26` : colors.surface,
      }}
    >
      {color ? (
        <View
          className="h-2 w-2 rounded-full"
          style={{ backgroundColor: color }}
        />
      ) : null}
      <Text className="text-xs font-semibold text-dev-text">{label}</Text>
    </Pressable>
  );
}

export function ActionButton({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  icon,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  icon?: React.ReactNode;
}) {
  const box = {
    primary: 'border-dev-primary bg-dev-primary',
    secondary: 'border-dev-border bg-dev-secondary',
    danger: 'border-dev-danger/40 bg-dev-danger/10',
  }[variant];
  const text = {
    primary: 'text-dev-on-primary',
    secondary: 'text-dev-text',
    danger: 'text-dev-danger',
  }[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={`min-h-10 flex-row items-center justify-center gap-2 rounded-xl border px-4 py-2 active:opacity-80 ${box} ${disabled ? 'opacity-50' : ''}`}
    >
      {icon}
      <Text className={`text-sm font-bold ${text}`}>{label}</Text>
    </Pressable>
  );
}

export function FieldLabel({ children }: React.PropsWithChildren) {
  return (
    <Text className="text-xs font-bold text-dev-textSecondary">{children}</Text>
  );
}

export function TextField({
  label,
  hint,
  multiline,
  ...props
}: TextInputProps & { label: string; hint?: string }) {
  const { colors } = useTheme();
  return (
    <View className="gap-1.5">
      <FieldLabel>{label}</FieldLabel>
      {hint ? (
        <Text className="text-xs text-dev-textSecondary">{hint}</Text>
      ) : null}
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.textSecondary}
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : undefined}
        className={`rounded-xl border border-dev-border bg-dev-secondary/60 px-3.5 py-2.5 text-sm text-dev-text ${multiline ? 'min-h-[82px]' : ''}`}
        {...props}
      />
    </View>
  );
}

export function CheckRow({
  label,
  checked,
  disabled = false,
  onToggle,
}: {
  label: string;
  checked: boolean;
  disabled?: boolean;
  onToggle: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled }}
      disabled={disabled}
      onPress={onToggle}
      className={`min-h-9 flex-row items-center gap-3 active:opacity-80 ${disabled ? 'opacity-50' : ''}`}
    >
      <View
        className={`h-5 w-5 items-center justify-center rounded-md border ${checked ? 'border-dev-primary bg-dev-primary' : 'border-dev-border bg-dev-secondary'}`}
      >
        {checked ? <Check color={colors.onPrimary} size={13} /> : null}
      </View>
      <Text className="flex-1 text-sm text-dev-text">{label}</Text>
    </Pressable>
  );
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <View
      accessibilityRole="alert"
      className="rounded-xl border border-dev-danger/40 bg-dev-danger/10 px-3.5 py-2.5"
    >
      <Text className="text-xs font-medium text-dev-danger">{message}</Text>
    </View>
  );
}

/** Painel de modal com altura máxima relativa à janela, não ao conteúdo. */
export function ModalPanel({
  className,
  children,
}: React.PropsWithChildren<{ className: string }>) {
  const { height } = useWindowDimensions();
  return (
    <View className={className} style={{ maxHeight: height * 0.88 }}>
      {children}
    </View>
  );
}

export function ModalHeader({
  title,
  subtitle,
  onClose,
}: {
  title: string;
  subtitle: string;
  onClose: () => void;
}) {
  const { colors } = useTheme();
  return (
    <View className="flex-row items-center justify-between gap-3 border-b border-dev-border px-5 py-4">
      <View className="min-w-0 flex-1">
        <Text className="text-lg font-extrabold text-dev-text">{title}</Text>
        <Text className="text-xs text-dev-textSecondary">{subtitle}</Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Fechar"
        onPress={onClose}
        className="h-9 w-9 items-center justify-center rounded-full bg-dev-secondary"
      >
        <X color={colors.textSecondary} size={18} />
      </Pressable>
    </View>
  );
}

export function BarRow({
  label,
  detail,
  value,
  max,
  color,
}: {
  label: string;
  detail: string;
  value: number;
  max: number;
  color: string;
}) {
  return (
    <View className="gap-1.5" accessible accessibilityLabel={`${label}: ${detail}`}>
      <View className="flex-row items-center justify-between gap-2">
        <Text
          className="min-w-0 flex-1 text-xs font-semibold text-dev-text"
          numberOfLines={1}
        >
          {label}
        </Text>
        <Text className="text-xs font-bold text-dev-textSecondary">
          {detail}
        </Text>
      </View>
      <View className="h-2 overflow-hidden rounded-full bg-dev-secondary">
        <View
          className="h-full rounded-full"
          style={{
            width: `${max > 0 ? (value / max) * 100 : 0}%`,
            backgroundColor: color,
          }}
        />
      </View>
    </View>
  );
}

export function StatTile({
  label,
  value,
  detail,
}: {
  label: string;
  value: string | number;
  detail?: string;
}) {
  return (
    <Card className="min-w-[150px] flex-1 !gap-1">
      <Text className="text-xs font-semibold text-dev-textSecondary">
        {label}
      </Text>
      <Text className="text-2xl font-extrabold text-dev-text">{value}</Text>
      {detail ? (
        <Text className="text-[11px] text-dev-textSecondary">{detail}</Text>
      ) : null}
    </Card>
  );
}
