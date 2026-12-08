import { router, Slot, usePathname } from 'expo-router';
import {
  BookOpen,
  CalendarDays,
  CalendarRange,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileText,
  House,
  LayoutDashboard,
  Menu,
  MessageCircle,
  Moon,
  Route,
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
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { LucideIcon } from 'lucide-react-native';
import { useTheme } from '../theme/ThemeProvider';
import { AmbientBackdrop } from './AmbientBackdrop';
import { AnimatedModal } from './AnimatedModal';
import { FadeInView } from './FadeInView';

type AppPath =
  | '/'
  | '/kanban'
  | '/calendar'
  | '/week'
  | '/subjects'
  | '/essays'
  | '/assistant'
  | '/settings';
type SectionId = 'principal' | 'studies' | 'tracking' | 'preferences';

interface NavigationItem {
  label: string;
  icon: LucideIcon;
  path?: AppPath;
}

const principalItems: NavigationItem[] = [
  { label: 'Visão geral', icon: House, path: '/' },
  { label: 'Quadro de atividades', icon: LayoutDashboard, path: '/kanban' },
  { label: 'Calendário', icon: CalendarRange, path: '/calendar' },
  { label: 'Cronograma de estudos', icon: CalendarDays, path: '/week' },
];

const studyItems: NavigationItem[] = [
  { label: 'Disciplinas e conteúdos', icon: BookOpen, path: '/subjects' },
  { label: 'Revisões', icon: CalendarDays },
  { label: 'Caderno de erros', icon: BookOpen },
  { label: 'Redações', icon: FileText, path: '/essays' },
  { label: 'Assistente', icon: MessageCircle, path: '/assistant' },
];

const trackingItems: NavigationItem[] = [
  { label: 'Desempenho', icon: Target },
  { label: 'Metas de estudos', icon: Target },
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
                ? 'font-semibold text-dev-primaryLight'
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
            <Text className="flex-1 text-[11px] font-bold tracking-[1px] text-dev-textSecondary">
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
  onNavigate,
}: {
  pathname: string;
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const [expandedSections, setExpandedSections] = useState<
    Record<SectionId, boolean>
  >(() => ({
    principal: true,
    studies:
      pathname === '/assistant' ||
      pathname === '/subjects' ||
      pathname === '/essays',
    tracking: false,
    preferences: pathname === '/settings',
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
              <Text className="mt-0.5 text-[8px] font-semibold tracking-[1.2px] text-dev-textSecondary">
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
        <NavigationSections
          key={pathname}
          pathname={pathname}
          collapsed={collapsed}
        />
      </ScrollView>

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

const mobileItems: NavigationItem[] = [
  { label: 'Visão geral', icon: House, path: '/' },
  { label: 'Cronograma', icon: CalendarDays, path: '/week' },
  { label: 'Assistente', icon: MessageCircle, path: '/assistant' },
];

function MobileTabBar({
  pathname,
  onMorePress,
}: {
  pathname: string;
  onMorePress: () => void;
}) {
  const { colors, settings } = useTheme();
  const blurClass =
    Platform.OS === 'web' && settings.backdropBlur !== 'off'
      ? settings.backdropBlur === 'intense'
        ? 'dev-backdrop-intense'
        : 'dev-backdrop-soft'
      : '';
  const bgClass =
    settings.backdropBlur !== 'off'
      ? 'bg-dev-surface/80'
      : 'bg-dev-background';

  return (
    <SafeAreaView
      edges={['bottom']}
      className={`border-t border-dev-border ${bgClass} ${blurClass}`}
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
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Mais opções de navegação"
          onPress={onMorePress}
          className="h-full min-w-[64px] flex-1 items-center justify-center gap-1 active:opacity-75"
        >
          <Menu color={colors.textSecondary} size={23} />
          <Text className="text-[10px] text-dev-textSecondary">Mais</Text>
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
      variant="sheet"
      onRequestClose={onClose}
    >
      <SafeAreaView
        accessibilityViewIsModal
        className="max-h-[90%] rounded-t-[28px] border border-dev-border bg-dev-surface"
        edges={['top', 'bottom']}
      >
          <View className="flex-row items-center justify-between border-b border-dev-border px-5 py-4">
            <View className="flex-1">
              <Text className="text-lg font-bold text-dev-text">
                Meu espaço de estudos
              </Text>
              <Text className="mt-1 text-xs text-dev-textSecondary">
                Acesse seus módulos
              </Text>
            </View>
            <View className="flex-row items-center gap-2">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  effectiveMode === 'dark'
                    ? 'Alternar para modo claro'
                    : 'Alternar para modo escuro'
                }
                onPress={() => void toggleLightDark()}
                className="h-10 w-10 items-center justify-center rounded-full bg-dev-secondary"
              >
                {effectiveMode === 'dark' ? (
                  <Sun color={colors.primaryLight} size={18} />
                ) : (
                  <Moon color={colors.primaryLight} size={18} />
                )}
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Fechar menu"
                onPress={onClose}
                className="h-10 w-10 items-center justify-center rounded-full bg-dev-secondary"
              >
                <X color={colors.textSecondary} size={19} />
              </Pressable>
            </View>
          </View>
          <ScrollView
            contentContainerClassName="gap-2 px-3 py-4"
            showsVerticalScrollIndicator={false}
          >
            <NavigationSections
              key={pathname}
              pathname={pathname}
              onNavigate={onClose}
            />
          </ScrollView>
          <View className="border-t border-dev-border px-5 py-4">
            <Text className="text-[10px] text-dev-textSecondary">
              Os itens “Em breve” serão liberados em próximas etapas.
            </Text>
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
        <FadeInView key={pathname} fill offsetY={8}>
          <Slot />
        </FadeInView>
        {!isTablet && (
          <MobileTabBar
            pathname={pathname}
            onMorePress={() => setIsMobileMenuVisible(true)}
          />
        )}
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
