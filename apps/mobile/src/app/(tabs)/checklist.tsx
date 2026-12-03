import { ListChecks } from 'lucide-react-native';

import { PlaceholderScreen } from '../../components/PlaceholderScreen';

export default function ChecklistRoute() {
  return (
    <PlaceholderScreen
      title="Checklist"
      description="Acompanhe suas atividades e marque cada estudo como concluído."
      Icon={ListChecks}
    />
  );
}
