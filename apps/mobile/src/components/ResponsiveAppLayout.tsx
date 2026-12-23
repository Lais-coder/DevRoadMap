import { router, Slot, usePathname } from 'expo-router';
import {
  BookOpen,
  BriefcaseBusiness,
  CalendarDays,
  CalendarRange,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileText,
  GraduationCap,
  House,
  Languages,
  LayoutDashboard,
  Menu,
  MessageCircle,
  Moon,
  RotateCw,
  Route,
  School,
  Settings,
  Sun,
  Target,
  X,
} from 'lucide-react-native';
import { useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { LucideIcon } from 'lucide-react-native';
import { Text } from './AppText';
import { AccountSignOut } from '../features/auth/components/AccountSignOut';
import { OpenTimerIndicator } from '../features/study-timer/components/OpenTimerIndicator';
import { useStudyTimer } from '../features/study-timer/StudyTimerProvider';
import { STUDY_TRACKS, type StudyTrack } from '../features/tracks/trackTypes';
import { useTheme } from '../theme/ThemeProvider';
import { AmbientBackdrop } from './AmbientBackdrop';
import { AnimatedModal } from './AnimatedModal';
import { FadeInView } from './FadeInView';

type AppPath =
  | '/'
  | '/kanban'
  | '/calendar'
  | '/week'
  | '/uece'
  | '/concurso'
  | '/enem'
  | '/ingles'
  | '/subjects'
  | '/reviews'
  | '/essays'
  | '/goals'
  | '/assistant'
  | '/settings';
type SectionId = 'principal' | 'studies' | 'tracking' | 'preferences';

interface NavigationItem {
  label: string;
  icon: LucideIcon;
  path?: AppPath;
}

const ROUTE_TITLES: Record<AppPath, string> = {
  '/': 'Visão geral',
  '/kanban': 'Quadro de atividades',
  '/calendar': 'Calendário',
  '/week': 'Agenda',
  '/uece': 'UECE',
  '/concurso': 'Concurso',
  '/enem': 'ENEM',
  '/ingles': 'Inglês',
  '/subjects': 'Disciplinas e conteúdos',
  '/reviews': 'Revisões do dia',
  '/essays': 'Redações',
  '/goals': 'Metas de estudos',
  '/assistant': 'Assistente',
  '/settings': 'Configurações',
};

const principalItems: NavigationItem[] = [
  { label: 'Visão geral', icon: House, path: '/' },
  { label: 'Quadro de atividades', icon: LayoutDashboard, path: '/kanban' },
  { label: 'Calendário', icon: CalendarRange, path: '/calendar' },
  { label: 'Agenda', icon: CalendarDays, path: '/week' },
];

const TRACK_ICONS: Record<StudyTrack, LucideIcon> = {
  uece: GraduationCap,
  concurso: BriefcaseBusiness,
  enem: School,
  ingles: Languages,
};

const studyItems: NavigationItem[] = [
  ...STUDY_TRACKS.map((track) => ({
    label: track.label,
    icon: TRACK_ICONS[track.id],
    path: track.path,
  })),
  { label: 'Disciplinas e conteúdos', icon: BookOpen, path: '/subjects' },
  { label: 'Revisões do dia', icon: RotateCw, path: '/reviews' },
  { label: 'Redações', icon: FileText, path: '/essays' },
  { label: 'Assistente', icon: MessageCircle, path: '/assistant' },
];

const trackingItems: NavigationItem[] = [
  { label: 'Desempenho', icon: Target },
  { label: 'Metas de estudos', icon: Target, path: '/goals' },
];

const preferenceItems: NavigationItem[] = [
  { label: 'Configurações', icon: Settings, path: '/settings' },
];

const sections: {
  id: SectionId;
  title: string;
  icon: LucideIcon;
  items: NavigationItem[];
}[] = [
  {
    id: 'principal',
    title: 'Principal',
    icon: House,
    items: principalItems,
  },
  {
    id: 'studies',
    title: 'Estudos',
    icon: BookOpen,
    items: studyItems,
  },
  {
    id: 'tracking',
    title: 'Acompanhamento',
    icon: Target,
    items: trackingItems,
  },
  {
    id: 'preferences',
    title: 'Preferências',
    icon: Settings,
    items: preferenceItems,
  },
];

interface SidebarItemProps {
  item: NavigationItem;
  pathname: string;
  collapsed?: boolean;
  nested?: boolean;
  onNavigate?: () => void;
}

function SidebarItem({
  item,
  pathname,
  collapsed = false,
  nested = false,
  onNavigate,
}: SidebarItemProps) {
  const { colors } = useTheme();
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
        onNavigate?.();
      }}
      className={[
        'min-h-10 flex-row items-center rounded-xl active:opacity-75',
        collapsed ? 'justify-center px-2' : 'gap-3 px-3',
        nested && !collapsed ? 'ml-3' : '',
        isSelected ? 'bg-dev-primary/20' : '',
        item.path ? '' : 'opacity-55',
      ].join(' ')}
    >
      <Icon
        color={isSelected ? colors.primaryLight : colors.textSecondary}
        size={17}
      />
      {!collapsed && (
        <>
          <Text
            numberOfLines={1}
            className={[
              'min-w-0 flex-1 text-[13px]',
              isSelected
                ? 'text-dev-primaryLight'
                : 'text-dev-textSecondary',
            ].join(' ')}
          >
            {item.label}
          </Text>
          {!item.path && (
            <Text className="text-[9px] text-dev-textSecondary">
              Em breve
            </Text>
          )}
        </>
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
  collapsed?: boolean;
  onToggle: (id: SectionId) => void;
  onNavigate?: () => void;
}

function SidebarSection({
  id,
  title,
  icon: Icon,
  items,
  pathname,
  expanded,
  collapsed = false,
  onToggle,
  onNavigate,
}: SidebarSectionProps) {
  const { colors } = useTheme();
  return (
    <View className="gap-1">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${expanded ? 'Recolher' : 'Expandir'} ${title}`}
        onPress={() => onToggle(id)}
        className={[
          'min-h-10 flex-row items-center rounded-xl active:bg-dev-secondary',
          collapsed ? 'justify-center px-2' : 'gap-3 px-3',
        ].join(' ')}
      >
        <Icon color={colors.textSecondary} size={17} />
        {!collapsed && (
          <>
            <Text className="flex-1 text-[11px] tracking-[1px] text-dev-textSecondary">
              {title.toUpperCase()}
            </Text>
            {expanded ? (
              <ChevronDown color={colors.textSecondary} size={16} />
            ) : (
              <ChevronRight color={colors.textSecondary} size={16} />
            )}
          </>
        )}
      </Pressable>
      {expanded && (
        <View className="gap-1">
          {items.map((item) => (
            <SidebarItem
              key={item.label}
              item={item}
              pathname={pathname}
              collapsed={collapsed}
              nested
              onNavigate={onNavigate}
            />
          ))}
        </View>
      )}
    </View>
  );
}

function NavigationSections({
  pathname,
  collapsed = false,
  defaultExpandedAll = false,
  onNavigate,
}: {
  pathname: string;
  collapsed?: boolean;
  defaultExpandedAll?: boolean;
  onNavigate?: () => void;
}) {
  const [expandedSections, setExpandedSections] = useState<
    Record<SectionId, boolean>
  >(() => ({
    principal: true,
    studies:
      defaultExpandedAll ||
      studyItems.some((item) => item.path === pathname),
    tracking: false,
    preferences: defaultExpandedAll || pathname === '/settings',
  }));

  function toggleSection(id: SectionId) {
    setExpandedSections((current) => ({ ...current, [id]: !current[id] }));
  }

  return (
    <View className="gap-2">
      {sections.map((section) => (
        <SidebarSection
          key={section.id}
          id={section.id}
          title={section.title}
          icon={section.icon}
          items={section.items}
          pathname={pathname}
          expanded={expandedSections[section.id]}
          collapsed={collapsed}
          onToggle={toggleSection}
          onNavigate={onNavigate}
        />
      ))}
    </View>
  );
}

function TabletSidebar({
  pathname,
  collapsed,
  onToggle,
}: {
  pathname: string;
  collapsed: boolean;
  onToggle: () => void;
}) {
  const { colors, effectiveMode, settings, toggleLightDark } = useTheme();
  const blurClass =
    Platform.OS === 'web' && settings.backdropBlur !== 'off'
      ? settings.backdropBlur === 'intense'
        ? 'dev-backdrop-intense'
        : 'dev-backdrop-soft'
      : '';
  const surfaceClass =
    settings.backdropBlur !== 'off' ? 'bg-dev-surface/80' : 'bg-dev-surface';

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      className={[
        'shrink-0 border-r border-dev-border',
        surfaceClass,
        blurClass,
        collapsed ? 'w-[72px]' : 'w-[270px]',
      ].join(' ')}
    >
      <View
        className={[
          'border-b border-dev-border py-5',
          collapsed
            ? 'items-center px-2'
            : 'flex-row items-center gap-3 px-5',
        ].join(' ')}
      >
        {collapsed ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Expandir barra lateral"
            onPress={onToggle}
            className="h-10 w-10 items-center justify-center rounded-xl bg-dev-secondary active:opacity-75"
          >
            <ChevronRight color={colors.primaryLight} size={21} />
          </Pressable>
        ) : (
          <>
            <View className="h-10 w-10 items-center justify-center rounded-xl bg-dev-secondary">
              <Route color={colors.primaryLight} size={21} />
            </View>
            <View className="flex-1">
              <Text className="text-[17px] font-extrabold text-dev-text">
                Dev<Text className="text-dev-primaryLight">Roadmap</Text>
              </Text>
              <Text className="mt-0.5 text-[8px] tracking-[1.2px] text-dev-textSecondary">
                PLANEJE · ESTUDE · EVOLUA
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Recolher barra lateral"
              onPress={onToggle}
              className="h-10 w-10 items-center justify-center rounded-xl active:bg-dev-secondary"
            >
              <ChevronLeft color={colors.textSecondary} size={21} />
            </Pressable>
          </>
        )}
      </View>

      <ScrollView
        contentContainerClassName={[
          'gap-2 py-4',
          collapsed ? 'px-2' : 'px-3',
        ].join(' ')}
        showsVerticalScrollIndicator={false}
      >
        <OpenTimerIndicator variant={collapsed ? 'icon' : 'row'} />
        <NavigationSections
          key={pathname}
          pathname={pathname}
          collapsed={collapsed}
        />
      </ScrollView>

      <View
        className={[
          'border-t border-dev-border py-3',
          collapsed ? 'items-center' : 'px-4',
        ].join(' ')}
      >
        <AccountSignOut compact={collapsed} />
      </View>

      {!collapsed ? (
        <View className="flex-row items-center justify-between gap-2 border-t border-dev-border px-5 py-3.5">
          <Text className="flex-1 text-[10px] text-dev-textSecondary">
            Os itens “Em breve” serão liberados em próximas etapas.
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              effectiveMode === 'dark'
                ? 'Alternar para modo claro'
                : 'Alternar para modo escuro'
            }
            onPress={() => void toggleLightDark()}
            className="h-9 w-9 items-center justify-center rounded-xl bg-dev-secondary active:opacity-75"
          >
            {effectiveMode === 'dark' ? (
              <Sun color={colors.primaryLight} size={17} />
            ) : (
              <Moon color={colors.primaryLight} size={17} />
            )}
          </Pressable>
        </View>
      ) : (
        <View className="items-center border-t border-dev-border py-3.5">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              effectiveMode === 'dark'
                ? 'Alternar para modo claro'
                : 'Alternar para modo escuro'
            }
            onPress={() => void toggleLightDark()}
            className="h-9 w-9 items-center justify-center rounded-xl bg-dev-secondary active:opacity-75"
          >
            {effectiveMode === 'dark' ? (
              <Sun color={colors.primaryLight} size={17} />
            ) : (
              <Moon color={colors.primaryLight} size={17} />
            )}
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}

function MobileHeader({
  pathname,
  onMenuPress,
}: {
  pathname: string;
  onMenuPress: () => void;
}) {
  const { colors, effectiveMode, settings, toggleLightDark } = useTheme();
  const { timer } = useStudyTimer();
  const blurClass =
    Platform.OS === 'web' && settings.backdropBlur !== 'off'
      ? settings.backdropBlur === 'intense'
        ? 'dev-backdrop-intense'
        : 'dev-backdrop-soft'
      : '';
  const surfaceClass =
    settings.backdropBlur !== 'off' ? 'bg-dev-surface/80' : 'bg-dev-surface';
  const currentTitle =
    ROUTE_TITLES[pathname as AppPath] ?? 'DevRoadmap';

  return (
    <SafeAreaView
      edges={['top']}
      className={`border-b border-dev-border ${surfaceClass} ${blurClass}`}
    >
      <View className="h-[56px] flex-row items-center justify-between gap-3 px-4">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Abrir menu de navegação"
          onPress={onMenuPress}
          className="h-10 w-10 items-center justify-center rounded-xl bg-dev-secondary active:opacity-75"
        >
          <Menu color={colors.text} size={20} />
        </Pressable>

        <View className="min-w-0 flex-1 flex-row items-center gap-2.5">
          {/* Dá lugar ao cronômetro, para o título caber em telas estreitas. */}
          {timer ? null : (
            <View className="h-8 w-8 items-center justify-center rounded-lg bg-dev-secondary">
              <Route color={colors.primaryLight} size={17} />
            </View>
          )}
          <View className="min-w-0 flex-1">
            <Text
              numberOfLines={1}
              className="text-sm font-extrabold text-dev-text"
            >
              Dev<Text className="text-dev-primaryLight">Roadmap</Text>
            </Text>
            <Text
              numberOfLines={1}
              className="text-[11px] text-dev-textSecondary"
            >
              {currentTitle}
            </Text>
          </View>
        </View>

        <OpenTimerIndicator variant="pill" />

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            effectiveMode === 'dark'
              ? 'Alternar para modo claro'
              : 'Alternar para modo escuro'
          }
          onPress={() => void toggleLightDark()}
          className="h-10 w-10 items-center justify-center rounded-xl bg-dev-secondary active:opacity-75"
        >
          {effectiveMode === 'dark' ? (
            <Sun color={colors.primaryLight} size={18} />
          ) : (
            <Moon color={colors.primaryLight} size={18} />
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function MobileNavigationMenu({
  visible,
  pathname,
  onClose,
}: {
  visible: boolean;
  pathname: string;
  onClose: () => void;
}) {
  const { colors, effectiveMode, toggleLightDark } = useTheme();
  return (
    <AnimatedModal
      visible={visible}
      variant="drawer"
      onRequestClose={onClose}
    >
      <SafeAreaView
        accessibilityViewIsModal
        className="h-full w-[285px] max-w-[85%] border-r border-dev-border bg-dev-surface"
        edges={['top', 'bottom']}
      >
        <View className="flex-row items-center justify-between gap-2 border-b border-dev-border px-4 py-4">
          <View className="min-w-0 flex-1 flex-row items-center gap-2.5">
            <View className="h-9 w-9 items-center justify-center rounded-xl bg-dev-secondary">
              <Route color={colors.primaryLight} size={19} />
            </View>
            <View className="min-w-0 flex-1">
              <Text className="text-[16px] font-extrabold text-dev-text">
                Dev<Text className="text-dev-primaryLight">Roadmap</Text>
              </Text>
              <Text className="mt-0.5 text-[8px] tracking-[1.2px] text-dev-textSecondary">
                PLANEJE · ESTUDE · EVOLUA
              </Text>
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Fechar menu"
            onPress={onClose}
            className="h-9 w-9 items-center justify-center rounded-xl bg-dev-secondary active:opacity-75"
          >
            <X color={colors.textSecondary} size={18} />
          </Pressable>
        </View>

        <ScrollView
          contentContainerClassName="gap-2 px-3 py-4"
          showsVerticalScrollIndicator={false}
        >
          <OpenTimerIndicator variant="row" onNavigate={onClose} />
          <NavigationSections
            key={pathname}
            pathname={pathname}
            defaultExpandedAll
            onNavigate={onClose}
          />
        </ScrollView>

        <View className="border-t border-dev-border px-4 py-3">
          <AccountSignOut />
        </View>

        <View className="flex-row items-center justify-between gap-2 border-t border-dev-border px-4 py-3.5">
          <Text className="flex-1 text-[10px] text-dev-textSecondary">
            Os itens “Em breve” serão liberados em próximas etapas.
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              effectiveMode === 'dark'
                ? 'Alternar para modo claro'
                : 'Alternar para modo escuro'
            }
            onPress={() => void toggleLightDark()}
            className="h-9 w-9 items-center justify-center rounded-xl bg-dev-secondary active:opacity-75"
          >
            {effectiveMode === 'dark' ? (
              <Sun color={colors.primaryLight} size={17} />
            ) : (
              <Moon color={colors.primaryLight} size={17} />
            )}
          </Pressable>
        </View>
      </SafeAreaView>
    </AnimatedModal>
  );
}

export function ResponsiveAppLayout() {
  const { width } = useWindowDimensions();
  const pathname = usePathname();
  const isTablet = width >= 768;
  const [isMobileMenuVisible, setIsMobileMenuVisible] = useState(false);
  const [isTabletSidebarCollapsed, setIsTabletSidebarCollapsed] =
    useState(false);

  return (
    <View className="relative flex-1 flex-row bg-dev-background">
      <AmbientBackdrop />
      {isTablet && (
        <TabletSidebar
          pathname={pathname}
          collapsed={isTabletSidebarCollapsed}
          onToggle={() =>
            setIsTabletSidebarCollapsed((collapsed) => !collapsed)
          }
        />
      )}
      <View className="min-w-0 flex-1">
        {!isTablet && (
          <MobileHeader
            pathname={pathname}
            onMenuPress={() => setIsMobileMenuVisible(true)}
          />
        )}
        <FadeInView key={pathname} fill offsetY={8}>
          <Slot />
        </FadeInView>
      </View>
      {!isTablet && (
        <MobileNavigationMenu
          visible={isMobileMenuVisible}
          pathname={pathname}
          onClose={() => setIsMobileMenuVisible(false)}
        />
      )}
    </View>
  );
}
