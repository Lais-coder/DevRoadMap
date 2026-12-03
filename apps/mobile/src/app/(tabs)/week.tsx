import { CalendarDays } from 'lucide-react-native';

import { PlaceholderScreen } from '../../components/PlaceholderScreen';

export default function WeekRoute() {
  return (
    <PlaceholderScreen
      title="Minha semana"
      description="Sua rotina semanal de estudos ficará organizada aqui."
      Icon={CalendarDays}
    />
  );
}
