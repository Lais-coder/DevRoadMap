import {
  Check,
  Database,
  Moon,
  Palette,
  RotateCcw,
  Sparkles,
  Sun,
  SunMoon,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Text } from '../../components/AppText';
import { FadeInView } from '../../components/FadeInView';
import { canChooseMenuImage } from '../../components/menuImage';
import {
  DARK_THEMES,
  LIGHT_THEMES,
  type BackdropBlurLevel,
  type ThemeDefinition,
  type ThemeMode,
} from '../../theme/themeCatalog';
import { useTheme } from '../../theme/ThemeProvider';
import { DemoDataCard } from '../demo/DemoDataCard';
import { useEssays } from '../essays/EssaysProvider';
import { StudiesImportCard } from '../import/StudiesImportCard';
import { useSubjects } from '../subjects/SubjectsProvider';
import { useTasks } from '../tasks/TasksProvider';
import { MenuImageCard } from './components/MenuImageCard';
import { ThemePreviewCard } from './components/ThemePreviewCard';

type SettingsSection = 'appearance' | 'system';

const MODE_OPTIONS: {
  id: ThemeMode;
  label: string;
  subtitle: string;
  icon: typeof SunMoon;
}[] = [
  {
    id: 'auto',
    label: 'Automático',
    subtitle: 'Claro 6h–18h',
    icon: SunMoon,
  },
  {
    id: 'light',
    label: 'Claro',
    subtitle: 'Forçar claro',
    icon: Sun,
  },
  {
    id: 'dark',
    label: 'Escuro',
    subtitle: 'Forçar escuro',
    icon: Moon,
  },
];

const BLUR_OPTIONS: { id: BackdropBlurLevel; label: string }[] = [
  { id: 'off', label: 'Desligado' },
  { id: 'soft', label: 'Suave' },
  { id: 'intense', label: 'Intenso' },
];

function chunkIntoPairs(items: ThemeDefinition[]): ThemeDefinition[][] {
  const rows: ThemeDefinition[][] = [];
  for (let index = 0; index < items.length; index += 2) {
    rows.push(items.slice(index, index + 2));
  }
  return rows;
}

export function SettingsScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 900;
  const isTwoColumns = width >= 640;

  const {
    settings,
    activeTheme,
    effectiveMode,
    colors,
    setMode,
    setDarkThemeId,
    setLightThemeId,
    setBackdropBlur,
    setAmbientGlow,
    resetAppearance,
  } = useTheme();
  const { tasks } = useTasks();
  const { subjects, topics } = useSubjects();
  const { essays } = useEssays();

  const [activeSection, setActiveSection] =
    useState<SettingsSection>('appearance');

  const darkThemeRows = useMemo(() => chunkIntoPairs(DARK_THEMES), []);
  const lightThemeRows = useMemo(() => chunkIntoPairs(LIGHT_THEMES), []);

  const blurClass =
    Platform.OS === 'web' && settings.backdropBlur !== 'off'
      ? settings.backdropBlur === 'intense'
        ? 'dev-backdrop-intense'
        : 'dev-backdrop-soft'
      : '';
  const panelSurfaceClass =
    settings.backdropBlur !== 'off' ? 'bg-dev-surface/75' : 'bg-dev-surface';

  const navItems: {
    id: SettingsSection;
    label: string;
    icon: typeof Palette;
  }[] = [
    { id: 'appearance', label: 'Aparência', icon: Palette },
    { id: 'system', label: 'Sistema', icon: Database },
  ];

  return (
    <SafeAreaView className="flex-1 bg-transparent" edges={['top']}>
      <ScrollView
        contentContainerClassName="gap-7 px-5 pb-[96px] pt-5 md:mx-auto md:w-full md:max-w-[1160px] md:px-10 md:pt-10"
        showsVerticalScrollIndicator={false}
      >
        {/* Cabeçalho */}
        <View className="gap-1.5">
          <Text className="text-[11px] tracking-[1.4px] text-dev-primaryLight">
            PREFERÊNCIAS
          </Text>
          <Text className="text-[28px] text-dev-text">
            Configurações
          </Text>
          <Text className="text-sm text-dev-textSecondary">
            Preferências do seu espaço e configurações do sistema.
          </Text>
        </View>

        <View className={isWide ? 'flex-row items-start gap-8' : 'gap-6'}>
          {/* Navegação lateral (tablet/desktop) ou horizontal (mobile) */}
          <View
            className={
              isWide
                ? 'w-[210px] shrink-0 gap-1'
                : 'flex-row gap-2 border-b border-dev-border pb-3'
            }
          >
            {navItems.map(({ id, label, icon: Icon }) => {
              const isSelected = activeSection === id;
              return (
                <Pressable
                  key={id}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => setActiveSection(id)}
                  className={[
                    'min-h-10 flex-row items-center gap-2.5 rounded-xl px-3.5 active:opacity-80',
                    isSelected
                      ? 'bg-dev-secondary'
                      : 'bg-transparent',
                  ].join(' ')}
                >
                  <Icon
                    color={
                      isSelected ? colors.primaryLight : colors.textSecondary
                    }
                    size={16}
                  />
                  <Text
                    className={`text-sm ${
                      isSelected
                        ? 'text-dev-text'
                        : 'text-dev-textSecondary'
                    }`}
                  >
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Conteúdo principal */}
          <View className="min-w-0 flex-1">
            <FadeInView key={activeSection} offsetY={8}>
              {activeSection === 'appearance' ? (
              <View className="gap-7">
                {canChooseMenuImage ? (
                  <MenuImageCard
                    className={`gap-3 rounded-2xl border border-dev-border p-4 ${panelSurfaceClass} ${blurClass}`}
                  />
                ) : null}

                {/* Seção Tema + Descrição */}
                <View className="gap-1.5">
                  <Text className="text-[18px] text-dev-text">
                    Tema
                  </Text>
                  <Text className="text-xs leading-5 text-dev-textSecondary">
                    Escolha o visual do modo claro e do modo escuro. Temas
                    temáticos entram no grupo da aparência deles. O automático
                    usa claro de dia (6h–18h) e escuro à noite.
                  </Text>
                </View>

                {/* MODO: Automático / Claro / Escuro */}
                <View className="gap-3">
                  <Text className="text-[11px] tracking-[1px] text-dev-textSecondary">
                    MODO
                  </Text>
                  <View className={isTwoColumns ? 'flex-row gap-3' : 'gap-2.5'}>
                    {MODE_OPTIONS.map(({ id, label, subtitle, icon: Icon }) => {
                      const isSelected = settings.mode === id;
                      return (
                        <Pressable
                          key={id}
                          accessibilityRole="radio"
                          accessibilityLabel={`${label}, ${subtitle}`}
                          accessibilityState={{ selected: isSelected }}
                          onPress={() => void setMode(id)}
                          className={[
                            'flex-row items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 active:opacity-85',
                            isTwoColumns ? 'flex-1' : '',
                            isSelected
                              ? 'border-dev-primary bg-dev-primary/10'
                              : `border-dev-border ${panelSurfaceClass}`,
                            blurClass,
                          ].join(' ')}
                        >
                          <View className="min-w-0 flex-1 flex-row items-center gap-3">
                            <Icon
                              color={
                                isSelected
                                  ? colors.primaryLight
                                  : colors.textSecondary
                              }
                              size={18}
                            />
                            <View className="min-w-0 flex-1">
                              <Text className="text-sm text-dev-text">
                                {label}
                              </Text>
                              <Text className="text-xs text-dev-textSecondary">
                                {subtitle}
                              </Text>
                            </View>
                          </View>

                          <View
                            className={[
                              'h-5 w-5 shrink-0 items-center justify-center rounded-full border',
                              isSelected
                                ? 'border-dev-primary bg-dev-primary'
                                : 'border-dev-border bg-transparent',
                            ].join(' ')}
                          >
                            {isSelected ? (
                              <Check
                                color={colors.onPrimary}
                                size={12}
                                strokeWidth={3}
                              />
                            ) : null}
                          </View>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                {/* FUNDO E EFEITOS */}
                <View className="gap-3">
                  <Text className="text-[11px] tracking-[1px] text-dev-textSecondary">
                    FUNDO E EFEITOS
                  </Text>
                  <View
                    className={`gap-4 rounded-2xl border border-dev-border p-4 ${panelSurfaceClass} ${blurClass}`}
                  >
                    <View className="flex-row flex-wrap items-center justify-between gap-3">
                      <View className="min-w-[200px] flex-1 gap-0.5">
                        <Text className="text-sm text-dev-text">
                          Fundo desfocado e escurecido
                        </Text>
                        <Text className="text-xs text-dev-textSecondary">
                          Adiciona profundidade com desfoque translúcido e véu
                          escuro sobre o fundo.
                        </Text>
                      </View>
                      <View className="flex-row gap-1.5 rounded-xl border border-dev-border bg-dev-background p-1">
                        {BLUR_OPTIONS.map((option) => {
                          const isSelected =
                            settings.backdropBlur === option.id;
                          return (
                            <Pressable
                              key={option.id}
                              accessibilityRole="button"
                              accessibilityState={{ selected: isSelected }}
                              onPress={() => void setBackdropBlur(option.id)}
                              className={`min-h-8 items-center justify-center rounded-lg px-3 ${
                                isSelected ? 'bg-dev-primary/20' : ''
                              }`}
                            >
                              <Text
                                className={`text-xs ${
                                  isSelected
                                    ? 'text-dev-primaryLight'
                                    : 'text-dev-textSecondary'
                                }`}
                              >
                                {option.label}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    </View>

                    <View className="h-px bg-dev-border" />

                    <View className="flex-row flex-wrap items-center justify-between gap-3">
                      <View className="min-w-[200px] flex-1 flex-row items-center gap-2.5">
                        <Sparkles color={colors.primaryLight} size={17} />
                        <View className="flex-1 gap-0.5">
                          <Text className="text-sm text-dev-text">
                            Brilho ambiente
                          </Text>
                          <Text className="text-xs text-dev-textSecondary">
                            Luz suave atmosférica combinando com as cores do
                            tema selecionado.
                          </Text>
                        </View>
                      </View>
                      <Pressable
                        accessibilityRole="switch"
                        accessibilityState={{ checked: settings.ambientGlow }}
                        onPress={() =>
                          void setAmbientGlow(!settings.ambientGlow)
                        }
                        className={[
                          'min-h-9 items-center justify-center rounded-xl border px-3.5 active:opacity-80',
                          settings.ambientGlow
                            ? 'border-dev-primary bg-dev-primary/20'
                            : 'border-dev-border bg-dev-background',
                        ].join(' ')}
                      >
                        <Text
                          className={`text-xs ${
                            settings.ambientGlow
                              ? 'text-dev-primaryLight'
                              : 'text-dev-textSecondary'
                          }`}
                        >
                          {settings.ambientGlow ? 'Ativado' : 'Desativado'}
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                </View>

                {/* Tema escuro */}
                <View className="gap-3">
                  <View className="gap-0.5">
                    <Text className="text-[15px] text-dev-text">
                      Tema escuro
                    </Text>
                    <Text className="text-xs text-dev-textSecondary">
                      Usado no modo Escuro e à noite no Automático.
                    </Text>
                  </View>
                  {isTwoColumns ? (
                    <View className="gap-3">
                      {darkThemeRows.map((pair) => (
                        <View key={pair[0].id} className="flex-row gap-3">
                          {pair.map((theme) => (
                            <ThemePreviewCard
                              key={theme.id}
                              theme={theme}
                              selected={settings.darkThemeId === theme.id}
                              onSelect={() => void setDarkThemeId(theme.id)}
                            />
                          ))}
                          {pair.length === 1 ? (
                            <View className="flex-1" />
                          ) : null}
                        </View>
                      ))}
                    </View>
                  ) : (
                    <View className="gap-3">
                      {DARK_THEMES.map((theme) => (
                        <ThemePreviewCard
                          key={theme.id}
                          theme={theme}
                          selected={settings.darkThemeId === theme.id}
                          onSelect={() => void setDarkThemeId(theme.id)}
                        />
                      ))}
                    </View>
                  )}
                </View>

                {/* Tema claro */}
                <View className="gap-3">
                  <View className="gap-0.5">
                    <Text className="text-[15px] text-dev-text">
                      Tema claro
                    </Text>
                    <Text className="text-xs text-dev-textSecondary">
                      Usado no modo Claro e de dia no Automático.
                    </Text>
                  </View>
                  {isTwoColumns ? (
                    <View className="gap-3">
                      {lightThemeRows.map((pair) => (
                        <View key={pair[0].id} className="flex-row gap-3">
                          {pair.map((theme) => (
                            <ThemePreviewCard
                              key={theme.id}
                              theme={theme}
                              selected={settings.lightThemeId === theme.id}
                              onSelect={() => void setLightThemeId(theme.id)}
                            />
                          ))}
                          {pair.length === 1 ? (
                            <View className="flex-1" />
                          ) : null}
                        </View>
                      ))}
                    </View>
                  ) : (
                    <View className="gap-3">
                      {LIGHT_THEMES.map((theme) => (
                        <ThemePreviewCard
                          key={theme.id}
                          theme={theme}
                          selected={settings.lightThemeId === theme.id}
                          onSelect={() => void setLightThemeId(theme.id)}
                        />
                      ))}
                    </View>
                  )}
                </View>
              </View>
            ) : (
              <View className="gap-5">
                <View className="gap-1.5">
                  <Text className="text-[18px] text-dev-text">
                    Sistema
                  </Text>
                  <Text className="text-xs leading-5 text-dev-textSecondary">
                    Informações locais do seu espaço de estudos e redefinição de
                    preferências visuais.
                  </Text>
                </View>

                <View
                  className={`gap-4 rounded-2xl border border-dev-border p-4 ${panelSurfaceClass} ${blurClass}`}
                >
                  <View className="flex-row items-center justify-between">
                    <Text className="text-xs text-dev-textSecondary">
                      Tema ativo agora
                    </Text>
                    <Text className="text-sm text-dev-text">
                      {activeTheme.name} (
                      {effectiveMode === 'dark' ? 'Escuro' : 'Claro'})
                    </Text>
                  </View>
                  <View className="h-px bg-dev-border" />
                  <View className="flex-row flex-wrap gap-3">
                    <View className="min-w-[130px] flex-1 rounded-xl border border-dev-border bg-dev-background p-3">
                      <Text className="text-[11px] text-dev-textSecondary">
                        Atividades salvas
                      </Text>
                      <Text className="mt-1 text-lg text-dev-text">
                        {tasks.length}
                      </Text>
                    </View>
                    <View className="min-w-[130px] flex-1 rounded-xl border border-dev-border bg-dev-background p-3">
                      <Text className="text-[11px] text-dev-textSecondary">
                        Disciplinas
                      </Text>
                      <Text className="mt-1 text-lg text-dev-text">
                        {subjects.length}
                      </Text>
                    </View>
                    <View className="min-w-[130px] flex-1 rounded-xl border border-dev-border bg-dev-background p-3">
                      <Text className="text-[11px] text-dev-textSecondary">
                        Conteúdos
                      </Text>
                      <Text className="mt-1 text-lg text-dev-text">
                        {topics.length}
                      </Text>
                    </View>
                    <View className="min-w-[130px] flex-1 rounded-xl border border-dev-border bg-dev-background p-3">
                      <Text className="text-[11px] text-dev-textSecondary">
                        Redações
                      </Text>
                      <Text className="mt-1 text-lg text-dev-text">
                        {essays.length}
                      </Text>
                    </View>
                  </View>
                  <Text className="text-xs leading-5 text-dev-textSecondary">
                    Seus estudos e a aparência ficam na sua conta e acompanham
                    você em qualquer aparelho.
                  </Text>
                </View>

                <StudiesImportCard canDismiss={false} />

                {__DEV__ ? <DemoDataCard /> : null}

                <Pressable
                  accessibilityRole="button"
                  onPress={() => void resetAppearance()}
                  className="min-h-11 flex-row items-center justify-center gap-2 self-start rounded-xl border border-dev-border bg-dev-secondary px-4 active:opacity-80"
                >
                  <RotateCcw color={colors.primaryLight} size={16} />
                  <Text className="text-xs text-dev-text">
                    Restaurar aparência padrão
                  </Text>
                </Pressable>
              </View>
            )}
            </FadeInView>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
