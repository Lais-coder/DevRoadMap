import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

const SIDEBAR_KEY = '@devroadmap/sidebar/v1';

export type SectionId = 'principal' | 'studies' | 'tracking' | 'preferences';
type Sections = Partial<Record<SectionId, boolean>>;

interface SidebarState {
  /** Só os ícones, em telas largas. */
  isCollapsed: boolean;
  /** Grupos abertos ou recolhidos. Sem valor, vale o padrão do menu. */
  sections: Sections;
}

const SECTION_IDS: readonly SectionId[] = [
  'principal',
  'studies',
  'tracking',
  'preferences',
];

function parseSidebarState(raw: string | null): SidebarState | null {
  if (raw === null) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<SidebarState> | null;
    const sections: Sections = {};
    for (const id of SECTION_IDS) {
      const value = parsed?.sections?.[id];
      if (typeof value === 'boolean') sections[id] = value;
    }
    return { isCollapsed: parsed?.isCollapsed === true, sections };
  } catch {
    return null;
  }
}

/** Como a pessoa deixou o menu. Fica salvo no aparelho. */
export function useSidebarState(activeSection: SectionId | undefined) {
  const [state, setState] = useState<SidebarState>({
    isCollapsed: false,
    sections: {},
  });

  useEffect(() => {
    let isMounted = true;
    AsyncStorage.getItem(SIDEBAR_KEY)
      .then((raw) => {
        const stored = parseSidebarState(raw);
        if (isMounted && stored) setState(stored);
      })
      .catch(() => undefined);
    return () => {
      isMounted = false;
    };
  }, []);

  // Abre o grupo da página atual, a não ser que a pessoa já o tenha recolhido.
  if (activeSection && state.sections[activeSection] === undefined) {
    setState({
      ...state,
      sections: { ...state.sections, [activeSection]: true },
    });
  }

  function update(next: SidebarState) {
    setState(next);
    AsyncStorage.setItem(SIDEBAR_KEY, JSON.stringify(next)).catch(
      () => undefined,
    );
  }

  return {
    isCollapsed: state.isCollapsed,
    sections: state.sections,
    toggleCollapsed: () =>
      update({ ...state, isCollapsed: !state.isCollapsed }),
    setSectionExpanded: (id: SectionId, expanded: boolean) =>
      update({ ...state, sections: { ...state.sections, [id]: expanded } }),
  };
}

export type SidebarControls = ReturnType<typeof useSidebarState>;
