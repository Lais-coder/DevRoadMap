import { GripVertical, Plus } from 'lucide-react-native';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
  type ReactNode,
} from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  View,
  type ScrollViewInstance,
  type ViewInstance,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';

import { showActionError } from '../features/errors/components/ErrorUi';
import { useTheme } from '../theme/ThemeProvider';
import { Text } from './AppText';

const COLUMN_GAP = 12;
const EDGE_SIZE = 44;

/** Com mouse, arrasta na hora. Com o dedo, segura antes, para a tela rolar. */
function isMousePointer() {
  return (
    Platform.OS === 'web' &&
    typeof window !== 'undefined' &&
    window.matchMedia('(pointer: fine)').matches
  );
}

interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Point {
  x: number;
  y: number;
}

export interface KanbanColumn<C extends string> {
  id: C;
  label: string;
  color: string;
  description?: string;
}

interface KanbanBoardProps<T extends { id: string }, C extends string> {
  columns: readonly KanbanColumn<C>[];
  /** Já na ordem em que devem aparecer. */
  items: T[];
  getColumn: (item: T) => C;
  getTitle: (item: T) => string;
  renderCard: (item: T, column: C) => ReactNode;
  onOpen?: (item: T) => void;
  /** Sem ele, os cards não são arrastados e cuidam dos próprios toques. */
  onMove?: (item: T, column: C) => Promise<void>;
  /** Mostra "Criar" no fim de cada coluna. */
  onAdd?: (column: C) => void;
  emptyLabel: string;
  /** Largura mínima; as colunas crescem para ocupar o espaço que sobra. */
  columnWidth?: number;
  /** Ajusta os itens de uma coluna, como mostrar só os mais recentes. */
  arrange?: (items: T[], column: C) => T[];
  /** Outros lugares, fora das colunas, em que um card pode ser solto. */
  getZones?: () => Map<string, ViewInstance>;
  onHoverZone?: (zone: string | null) => void;
  onDropZone?: (item: T, zone: string) => void;
}

/** Quadro padrão do app, no estilo do Jira: arraste o card entre as colunas. */
export function KanbanBoard<T extends { id: string }, C extends string>({
  columns,
  items,
  getColumn,
  getTitle,
  renderCard,
  onOpen,
  onMove,
  onAdd,
  emptyLabel,
  columnWidth = 260,
  arrange,
  getZones,
  onHoverZone,
  onDropZone,
}: KanbanBoardProps<T, C>) {
  const { colors } = useTheme();
  /** Mudanças ainda a caminho da API: o card já aparece na coluna nova. */
  const [pendingMoves, setPendingMoves] = useState<Record<string, C>>({});
  const [draggingItem, setDraggingItem] = useState<T | null>(null);
  const [dropColumn, setDropColumn] = useState<C | null>(null);
  const [cardWidth, setCardWidth] = useState(0);
  const ghostX = useSharedValue(0);
  const ghostY = useSharedValue(0);

  const rootRef = useRef<ViewInstance | null>(null);
  const scrollRef = useRef<ScrollViewInstance | null>(null);
  const columnRefs = useRef(new Map<C, ViewInstance>());
  const rootRectRef = useRef<Rect | null>(null);
  const columnRectsRef = useRef(new Map<C, Rect>());
  const zoneRectsRef = useRef(new Map<string, Rect>());
  const scrollOffsetRef = useRef(0);
  const contentWidthRef = useRef(0);
  /** Rolagem quando as colunas foram medidas, no começo do arraste. */
  const measuredOffsetRef = useRef(0);
  const pointerRef = useRef<Point>({ x: 0, y: 0 });
  /** Ponto do card em que a pessoa pegou. */
  const grabRef = useRef<Point>({ x: 0, y: 0 });
  const isDraggingRef = useRef(false);

  const columnOf = (item: T) => pendingMoves[item.id] ?? getColumn(item);

  const placeGhost = useCallback(() => {
    const root = rootRectRef.current;
    if (!root) return;
    ghostX.set(pointerRef.current.x - root.x - grabRef.current.x);
    ghostY.set(pointerRef.current.y - root.y - grabRef.current.y);
  }, [ghostX, ghostY]);

  const measure = useCallback(() => {
    measuredOffsetRef.current = scrollOffsetRef.current;
    rootRef.current?.measureInWindow((x, y, width, height) => {
      rootRectRef.current = { x, y, width, height };
      placeGhost();
    });
    for (const [id, column] of columnRefs.current) {
      column.measureInWindow((x, y, width, height) => {
        columnRectsRef.current.set(id, { x, y, width, height });
      });
    }
    zoneRectsRef.current.clear();
    for (const [id, zone] of getZones?.() ?? []) {
      zone.measureInWindow((x, y, width, height) => {
        zoneRectsRef.current.set(id, { x, y, width, height });
      });
    }
  }, [getZones, placeGhost]);

  const findColumn = useCallback((x: number, y: number) => {
    const shift = scrollOffsetRef.current - measuredOffsetRef.current;
    return findRect(columnRectsRef.current, x + shift, y);
  }, []);

  const hover = useCallback(
    (x: number, y: number) => {
      setDropColumn(findColumn(x, y));
      onHoverZone?.(findRect(zoneRectsRef.current, x, y));
    },
    [findColumn, onHoverZone],
  );

  const handleDragStart = useCallback(
    (item: T, pointer: Point, grab: Point, width: number) => {
      isDraggingRef.current = true;
      grabRef.current = grab;
      pointerRef.current = pointer;
      setCardWidth(width);
      measure();
      setDraggingItem(item);
    },
    [measure],
  );

  const handleDragMove = useCallback(
    (x: number, y: number) => {
      pointerRef.current = { x, y };
      placeGhost();
      hover(x, y);
    },
    [hover, placeGhost],
  );

  const handleDragCancel = useCallback(() => {
    isDraggingRef.current = false;
    setDraggingItem(null);
    setDropColumn(null);
    onHoverZone?.(null);
  }, [onHoverZone]);

  const move = useCallback(
    (item: T, column: C) => {
      if (!onMove) return;
      setPendingMoves((current) => ({ ...current, [item.id]: column }));
      onMove(item, column)
        .catch(showActionError)
        .finally(() => {
          setPendingMoves((current) => {
            // Movido de novo durante o envio: vale o último.
            if (current[item.id] !== column) return current;
            const { [item.id]: _settled, ...rest } = current;
            return rest as Record<string, C>;
          });
        });
    },
    [onMove],
  );

  const handleDrop = useCallback(
    (item: T, currentColumn: C, x: number, y: number) => {
      const zone = findRect(zoneRectsRef.current, x, y);
      if (zone !== null) {
        onDropZone?.(item, zone);
        return;
      }
      const column = findColumn(x, y);
      if (column !== null && column !== currentColumn) move(item, column);
    },
    [findColumn, move, onDropZone],
  );

  // No navegador do celular, mover o dedo rolaria a página e cancelaria o
  // arraste. O bloqueio vale só com um card levantado, e precisa de um
  // listener não passivo, que o React não oferece.
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const element = rootRef.current as unknown as HTMLElement | null;
    if (!element) return;
    const blockScroll = (event: TouchEvent) => {
      if (isDraggingRef.current && event.cancelable) event.preventDefault();
    };
    element.addEventListener('touchmove', blockScroll, { passive: false });
    return () => element.removeEventListener('touchmove', blockScroll);
  }, []);

  // Perto da borda, rola para a coluna que está fora da tela.
  useEffect(() => {
    if (!draggingItem) return;
    const interval = setInterval(() => {
      const root = rootRectRef.current;
      if (!root) return;
      const { x, y } = pointerRef.current;
      const max = Math.max(0, contentWidthRef.current - root.width);
      const step =
        x < root.x + EDGE_SIZE
          ? -14
          : x > root.x + root.width - EDGE_SIZE
            ? 14
            : 0;
      const next = Math.min(max, Math.max(0, scrollOffsetRef.current + step));
      if (next === scrollOffsetRef.current) return;
      scrollOffsetRef.current = next;
      scrollRef.current?.scrollTo({ x: next, animated: false });
      hover(x, y);
    }, 24);
    return () => clearInterval(interval);
  }, [draggingItem, hover]);

  const ghostStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: ghostX.get() },
      { translateY: ghostY.get() },
      { rotate: '2deg' },
    ],
  }));

  return (
    <View ref={rootRef} style={{ position: 'relative' }}>
      <ScrollView
        ref={scrollRef}
        horizontal
        scrollEnabled={!draggingItem}
        scrollEventThrottle={16}
        onScroll={(event) => {
          scrollOffsetRef.current = event.nativeEvent.contentOffset.x;
        }}
        onContentSizeChange={(width) => {
          contentWidthRef.current = width;
        }}
        contentContainerStyle={{
          flexGrow: 1,
          gap: COLUMN_GAP,
          paddingBottom: 8,
        }}
      >
        {columns.map((column) => {
          const all = items.filter((item) => columnOf(item) === column.id);
          const visible = arrange ? arrange(all, column.id) : all;
          return (
            <View
              key={column.id}
              ref={(node) => {
                if (node) columnRefs.current.set(column.id, node);
                else columnRefs.current.delete(column.id);
              }}
              accessibilityLabel={`Coluna ${column.label}`}
              className={`rounded-2xl border ${
                dropColumn === column.id
                  ? 'border-dev-primary bg-dev-primary/10'
                  : 'border-dev-border bg-dev-background'
              }`}
              style={{
                flexGrow: 1,
                flexShrink: 0,
                flexBasis: columnWidth,
                width: columnWidth,
                minHeight: 320,
                padding: 12,
                gap: COLUMN_GAP,
              }}
            >
              <View className="gap-1">
                <View className="flex-row items-center gap-2">
                  <View
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: column.color }}
                  />
                  <Text className="flex-1 text-sm text-dev-text">
                    {column.label}
                  </Text>
                  <Text className="text-xs text-dev-textSecondary">
                    {all.length}
                  </Text>
                </View>
                {column.description ? (
                  <Text className="text-xs text-dev-textSecondary">
                    {column.description}
                  </Text>
                ) : null}
              </View>
              {visible.length === 0 ? (
                <Text className="py-6 text-center text-xs text-dev-textSecondary">
                  {draggingItem ? 'Solte aqui' : emptyLabel}
                </Text>
              ) : (
                visible.map((item) =>
                  onMove ? (
                    <DraggableCard
                      key={item.id}
                      item={item}
                      title={getTitle(item)}
                      column={column.id}
                      columns={columns}
                      isDragging={draggingItem?.id === item.id}
                      onOpen={onOpen}
                      onMove={move}
                      onDragStart={handleDragStart}
                      onDragMove={handleDragMove}
                      onDrop={handleDrop}
                      onDragCancel={handleDragCancel}
                    >
                      {renderCard(item, column.id)}
                    </DraggableCard>
                  ) : (
                    <View key={item.id}>{renderCard(item, column.id)}</View>
                  ),
                )
              )}
              {all.length > visible.length ? (
                <Text className="text-center text-xs text-dev-textSecondary">
                  {`Mostrando ${visible.length} de ${all.length}`}
                </Text>
              ) : null}
              {onAdd ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Criar em ${column.label}`}
                  onPress={() => onAdd(column.id)}
                  className="min-h-9 flex-row items-center justify-center gap-1.5 rounded-xl border border-dashed border-dev-border active:opacity-75"
                >
                  <Plus color={colors.textSecondary} size={15} />
                  <Text className="text-xs text-dev-textSecondary">Criar</Text>
                </Pressable>
              ) : null}
            </View>
          );
        })}
      </ScrollView>
      {draggingItem ? (
        <Animated.View
          pointerEvents="none"
          style={[
            {
              position: 'absolute',
              left: 0,
              top: 0,
              width: cardWidth,
              zIndex: 50,
              elevation: 12,
              borderRadius: 12,
              shadowColor: '#000000',
              shadowOpacity: 0.25,
              shadowRadius: 14,
              shadowOffset: { width: 0, height: 8 },
            },
            ghostStyle,
          ]}
        >
          {renderCard(draggingItem, columnOf(draggingItem))}
        </Animated.View>
      ) : null}
    </View>
  );
}

function findRect<K>(rects: Map<K, Rect>, x: number, y: number): K | null {
  for (const [id, rect] of rects) {
    if (
      x >= rect.x &&
      x <= rect.x + rect.width &&
      y >= rect.y &&
      y <= rect.y + rect.height
    ) {
      return id;
    }
  }
  return null;
}

function DraggableCard<T extends { id: string }, C extends string>({
  item,
  title,
  column,
  columns,
  isDragging,
  onOpen,
  onMove,
  onDragStart,
  onDragMove,
  onDrop,
  onDragCancel,
  children,
}: PropsWithChildren<{
  item: T;
  title: string;
  column: C;
  columns: readonly KanbanColumn<C>[];
  isDragging: boolean;
  onOpen?: (item: T) => void;
  onMove: (item: T, column: C) => void;
  onDragStart: (item: T, pointer: Point, grab: Point, width: number) => void;
  onDragMove: (x: number, y: number) => void;
  onDrop: (item: T, column: C, x: number, y: number) => void;
  onDragCancel: () => void;
}>) {
  const [width, setWidth] = useState(0);
  const [isMouse] = useState(isMousePointer);
  /** Soltar o card no lugar não pode contar como um toque para abrir. */
  const lastDragRef = useRef(0);

  const gesture = useMemo(() => {
    const pan = Gesture.Pan();
    return (isMouse ? pan.minDistance(6) : pan.activateAfterLongPress(250))
      .runOnJS(true)
      .onStart((event) =>
        onDragStart(
          item,
          { x: event.absoluteX, y: event.absoluteY },
          { x: event.x, y: event.y },
          width,
        ),
      )
      .onUpdate((event) => onDragMove(event.absoluteX, event.absoluteY))
      .onEnd((event, isSuccess) => {
        if (isSuccess) onDrop(item, column, event.absoluteX, event.absoluteY);
      })
      .onFinalize(onDragCancel);
  }, [
    isMouse,
    onDragCancel,
    onDragMove,
    onDragStart,
    onDrop,
    column,
    item,
    width,
  ]);

  useEffect(() => {
    if (!isDragging) return;
    return () => {
      lastDragRef.current = Date.now();
    };
  }, [isDragging]);

  const targets = columns.filter((target) => target.id !== column);

  return (
    <GestureDetector gesture={gesture} touchAction="auto">
      <View
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        style={{ opacity: isDragging ? 0.35 : 1 }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Ver detalhes de ${title}`}
          accessibilityHint={
            isMouse ? 'Arraste para mover' : 'Segure e arraste para mover'
          }
          accessibilityActions={targets.map((target) => ({
            name: target.id,
            label: `Mover para ${target.label}`,
          }))}
          onAccessibilityAction={(event) => {
            const target = targets.find(
              ({ id }) => id === event.nativeEvent.actionName,
            );
            if (target) onMove(item, target.id);
          }}
          onPress={() => {
            if (Date.now() - lastDragRef.current > 250) onOpen?.(item);
          }}
        >
          {children}
        </Pressable>
      </View>
    </GestureDetector>
  );
}

/** Card padrão dos quadros: título, alça de arrastar e linhas de detalhe. */
export function KanbanCard({
  title,
  isDone = false,
  children,
}: PropsWithChildren<{ title: string; isDone?: boolean }>) {
  const { colors } = useTheme();
  return (
    <View className="gap-2 rounded-xl border border-dev-border bg-dev-surface p-3">
      <View className="flex-row items-start gap-2">
        <Text
          numberOfLines={3}
          className={`min-w-0 flex-1 text-sm ${isDone ? 'text-dev-textSecondary line-through' : 'text-dev-text'}`}
        >
          {title}
        </Text>
        <GripVertical color={colors.textSecondary} size={15} />
      </View>
      {children}
    </View>
  );
}

/** Linha com um ponto colorido, como a disciplina ou a área. */
export function KanbanCardTag({
  label,
  color,
}: {
  label: string;
  color: string;
}) {
  return (
    <View className="flex-row items-center gap-1.5">
      <View
        className="h-2 w-2 rounded-full"
        style={{ backgroundColor: color }}
      />
      <Text
        numberOfLines={1}
        className="min-w-0 flex-1 text-xs text-dev-textSecondary"
      >
        {label}
      </Text>
    </View>
  );
}
