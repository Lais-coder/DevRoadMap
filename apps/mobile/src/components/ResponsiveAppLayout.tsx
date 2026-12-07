import { router, Slot, usePathname } from 'expo-router';
import {
  BookOpen,
  BriefcaseBusiness,
  CalendarCheck,
  CalendarDays,
  CalendarRange,
  ChartNoAxesColumnIncreasing,
  ChevronDown,
  ChevronRight,
  CircleDashed,
  FileText,
  GitCompare,
  GraduationCap,
  House,
  Library,
  ListChecks,
  MessageCircle,
  RotateCcw,
  Route,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react-native';
import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { LucideIcon } from 'lucide-react-native';
import { colors } from '../theme/colors';

type AppPath = '/' | '/week' | '/checklist' | '/assistant';
type SectionId = 'planning' | 'studies' | 'career';

interface NavigationItem {
  label: string;
  icon: LucideIcon;
  path?: AppPath;
}

const planningItems: NavigationItem[] = [
  { label: 'Minha semana', icon: CalendarDays, path: '/week' },
  { label: 'Calendário', icon: CalendarRange },
  { label: 'O ano', icon: CalendarCheck },
  { label: 'Minha rotina', icon: RotateCcw },
];

const studyItems: NavigationItem[] = [
  { label: 'Checklist', icon: ListChecks, path: '/checklist' },
  { label: 'Editais e trilhas', icon: GraduationCap },
  { label: 'Revisões', icon: RotateCcw },
  { label: 'Provas e simulados', icon: FileText },
  { label: 'Caderno de erros', icon: BookOpen },
  { label: 'Anki', icon: CircleDashed },
  { label: 'Materiais', icon: Library },
  { label: 'Comparativo', icon: GitCompare },
];

const careerItems: NavigationItem[] = [
  { label: 'Plano de carreira', icon: BriefcaseBusiness },
  { label: 'Metas', icon: Target },
];

interface SidebarItemProps {
  item: NavigationItem;
  pathname: string;
  nested?: boolean;
}

function SidebarItem({ item, pathname, nested = false }: SidebarItemProps) {
  const isSelected = item.path === pathname;
  const Icon = item.icon;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        item.path ? item.label : `${item.label}, em breve`
      }
      accessibilityState={{
        selected: isSelected,
        disabled: !item.path,
      }}
      disabled={!item.path}
      onPress={() => {
        if (item.path && item.path !== pathname) {
          router.replace(item.path);
        }
      }}
      className={[
        'min-h-10 flex-row items-center gap-3 rounded-xl px-3 active:opacity-75',
        nested ? 'ml-3' : '',
        isSelected ? 'bg-dev-primary/20' : '',
        item.path ? '' : 'opacity-55',
      ].join(' ')}
    >
      <Icon
        color={isSelected ? colors.primaryLight : colors.textSecondary}
        size={17}
      />
      <Text
        numberOfLines={1}
        className={[
          'min-w-0 flex-1 text-[13px]',
          isSelected
            ? 'font-semibold text-dev-primaryLight'
            : 'text-dev-textSecondary',
        ].join(' ')}
      >
        {item.label}
      </Text>
      {!item.path && (
        <Text className="text-[9px] text-dev-textSecondary">Em breve</Text>
      )}
    </Pressable>
  );
}

interface SidebarSectionProps {
  id: SectionId;
  title: string;
  icon: LucideIcon;
  items: NavigationItem[];
  pathname: string;
  expanded: boolean;
  onToggle: (id: SectionId) => void;
}

function SidebarSection({
  id,
  title,
  icon: Icon,
  items,
  pathname,
  expanded,
  onToggle,
}: SidebarSectionProps) {
  return (
    <View className="gap-1">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${expanded ? 'Recolher' : 'Expandir'} ${title}`}
        onPress={() => onToggle(id)}
        className="min-h-10 flex-row items-center gap-3 rounded-xl px-3 active:bg-dev-secondary"
      >
        <Icon color={colors.textSecondary} size={17} />
        <Text className="flex-1 text-[11px] font-bold tracking-[1px] text-dev-textSecondary">
          {title.toUpperCase()}
        </Text>
        {expanded ? (
          <ChevronDown color={colors.textSecondary} size={16} />
        ) : (
          <ChevronRight color={colors.textSecondary} size={16} />
        )}
      </Pressable>
      {expanded && (
        <View className="gap-1">
          {items.map((item) => (
            <SidebarItem
              key={item.label}
              item={item}
              pathname={pathname}
              nested
            />
          ))}
        </View>
      )}
    </View>
  );
}

function TabletSidebar({ pathname }: { pathname: string }) {
  const [expandedSections, setExpandedSections] = useState<
    Record<SectionId, boolean>
  >({
    planning: true,
    studies: true,
    career: true,
  });

  function toggleSection(id: SectionId) {
    setExpandedSections((current) => ({ ...current, [id]: !current[id] }));
  }

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      className="w-[270px] shrink-0 border-r border-dev-border bg-dev-surface"
    >
      <View className="flex-row items-center gap-3 border-b border-dev-border px-5 py-5">
        <View className="h-10 w-10 items-center justify-center rounded-xl bg-dev-secondary">
          <Route color={colors.primaryLight} size={21} />
        </View>
        <View className="flex-1">
          <Text className="text-[17px] font-extrabold text-dev-text">
            Dev<Text className="text-dev-primaryLight">Roadmap</Text>
          </Text>
          <Text className="mt-0.5 text-[8px] font-semibold tracking-[1.2px] text-dev-textSecondary">
            PLANEJE · ESTUDE · EVOLUA
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerClassName="gap-2 px-3 py-4"
        showsVerticalScrollIndicator={false}
      >
        <SidebarItem
          item={{ label: 'Início', icon: House, path: '/' }}
          pathname={pathname}
        />
        <View className="my-1 h-px bg-dev-border" />

        <SidebarSection
          id="planning"
          title="Planejamento"
          icon={CalendarDays}
          items={planningItems}
          pathname={pathname}
          expanded={expandedSections.planning}
          onToggle={toggleSection}
        />
        <SidebarSection
          id="studies"
          title="Estudos"
          icon={BookOpen}
          items={studyItems}
          pathname={pathname}
          expanded={expandedSections.studies}
          onToggle={toggleSection}
        />

        <SidebarItem
          item={{ label: 'Paideia', icon: Sparkles, path: '/assistant' }}
          pathname={pathname}
        />

        <SidebarSection
          id="career"
          title="Carreira"
          icon={BriefcaseBusiness}
          items={careerItems}
          pathname={pathname}
          expanded={expandedSections.career}
          onToggle={toggleSection}
        />
        <SidebarItem
          item={{ label: 'Concursos', icon: Trophy }}
          pathname={pathname}
        />
        <SidebarItem
          item={{ label: 'Relatórios', icon: ChartNoAxesColumnIncreasing }}
          pathname={pathname}
        />
      </ScrollView>

      <View className="border-t border-dev-border px-5 py-4">
        <Text className="text-[10px] text-dev-textSecondary">
          Os itens “Em breve” serão liberados em próximas etapas.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const mobileItems: NavigationItem[] = [
  { label: 'Início', icon: House, path: '/' },
  { label: 'Minha semana', icon: CalendarDays, path: '/week' },
  { label: 'Checklist', icon: ListChecks, path: '/checklist' },
  { label: 'Assistente', icon: MessageCircle, path: '/assistant' },
];

function MobileTabBar({ pathname }: { pathname: string }) {
  return (
    <SafeAreaView
      edges={['bottom']}
      className="border-t border-dev-border bg-dev-background"
    >
      <View className="h-[58px] flex-row items-center justify-around px-2 pt-1">
        {mobileItems.map((item) => {
          const Icon = item.icon;
          const isSelected = item.path === pathname;

          return (
            <Pressable
              key={item.path}
              accessibilityRole="button"
              accessibilityLabel={item.label}
              accessibilityState={{ selected: isSelected }}
              onPress={() => {
                if (item.path && item.path !== pathname) {
                  router.replace(item.path);
                }
              }}
              className="h-full min-w-[64px] flex-1 items-center justify-center gap-1 active:opacity-75"
            >
              <Icon
                color={
                  isSelected ? colors.primaryLight : colors.textSecondary
                }
                size={23}
              />
              <Text
                numberOfLines={1}
                className={[
                  'text-[10px]',
                  isSelected
                    ? 'font-semibold text-dev-primaryLight'
                    : 'text-dev-textSecondary',
                ].join(' ')}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

export function ResponsiveAppLayout() {
  const { width } = useWindowDimensions();
  const pathname = usePathname();
  const isTablet = width >= 768;

  return (
    <View className="flex-1 flex-row bg-dev-background">
      {isTablet && <TabletSidebar pathname={pathname} />}
      <View className="min-w-0 flex-1">
        <Slot />
        {!isTablet && <MobileTabBar pathname={pathname} />}
      </View>
    </View>
  );
}
