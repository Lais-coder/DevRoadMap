import { Pressable, View } from 'react-native';

import { Text } from '../../../components/AppText';
import { SelectField } from '../../../components/SelectField';
import { formatDuration } from '../agendaUtils';
import { WheelPicker } from './WheelPicker';

const range = (length: number) => Array.from({ length }, (_, index) => index);
const HOURS = range(24);
const DURATION_HOURS = range(25);
const MINUTES = range(60);
const NO_MINUTES = [0];
const pad = (value: number) => String(value).padStart(2, '0');

/** Select cujo menu tem colunas de números para rolar. */
function WheelSelect({
  label,
  valueLabel,
  children,
}: React.PropsWithChildren<{ label: string; valueLabel: string }>) {
  return (
    <SelectField
      label={label}
      valueLabel={valueLabel}
      menuHeight={258}
      minMenuWidth={240}
      scrollable={false}
    >
      {(close) => (
        <View className="gap-3 p-1.5">
          <View className="flex-row items-center justify-center gap-2">
            {children}
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={close}
            className="h-10 items-center justify-center rounded-xl bg-dev-primary active:opacity-80"
          >
            <Text className="text-sm text-dev-on-primary">Pronto</Text>
          </Pressable>
        </View>
      )}
    </SelectField>
  );
}

/** Horário de início: role a hora e os minutos. */
export function StartTimeSelect({
  hour,
  minute,
  onChange,
}: {
  hour: number;
  minute: number;
  onChange: (hour: number, minute: number) => void;
}) {
  return (
    <WheelSelect label="Horário" valueLabel={`${pad(hour)}:${pad(minute)}`}>
      <WheelPicker
        accessibilityLabel="Hora"
        options={HOURS}
        value={hour}
        onValueChange={(value) => onChange(value, minute)}
      />
      <Text className="text-xl text-dev-text">:</Text>
      <WheelPicker
        accessibilityLabel="Minuto"
        options={MINUTES}
        value={minute}
        onValueChange={(value) => onChange(hour, value)}
      />
    </WheelSelect>
  );
}

/** Duração, de 0 a 24 h. O formulário recusa a duração zerada ao salvar. */
export function DurationSelect({
  value,
  onChange,
}: {
  value: number;
  onChange: (value: number) => void;
}) {
  const hours = Math.floor(value / 60);
  const minutes = value % 60;
  const isFullDay = hours === 24;
  return (
    <WheelSelect label="Duração" valueLabel={formatDuration(value)}>
      <WheelPicker
        accessibilityLabel="Horas de duração"
        options={DURATION_HOURS}
        value={hours}
        onValueChange={(next) =>
          onChange(next === 24 ? 24 * 60 : next * 60 + minutes)
        }
      />
      <Text className="text-sm text-dev-textSecondary">h</Text>
      <WheelPicker
        // 24 h é o máximo: a coluna de minutos fica só com o zero.
        key={isFullDay ? 'full-day' : 'minutes'}
        accessibilityLabel="Minutos de duração"
        options={isFullDay ? NO_MINUTES : MINUTES}
        value={minutes}
        onValueChange={(next) => onChange(hours * 60 + next)}
      />
      <Text className="text-sm text-dev-textSecondary">min</Text>
    </WheelSelect>
  );
}
