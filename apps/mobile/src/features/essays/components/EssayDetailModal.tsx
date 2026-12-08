import {
  Award,
  CalendarDays,
  FileText,
  Pencil,
  Trash2,
  X,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';

import { useTheme } from '../../../theme/ThemeProvider';
import {
  ESSAY_AREAS,
  ESSAY_AREA_MAP,
  ESSAY_STATUSES,
  ESSAY_STATUS_MAP,
  type Essay,
  type EssayArea,
  type EssayStatus,
} from '../essayTypes';
import { JiraSelectButton } from './JiraSelectButton';

interface EssayDetailModalProps {
  essay: Essay;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onChangeStatus: (status: EssayStatus) => void;
  onChangeArea: (area: EssayArea) => void;
}

function formatDateTime(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function EssayDetailModal({
  essay,
  onClose,
  onEdit,
  onDelete,
  onChangeStatus,
  onChangeArea,
}: EssayDetailModalProps) {
  const { colors } = useTheme();
  const [openDropdown, setOpenDropdown] = useState<'status' | 'area' | null>(
    null,
  );

  const area = ESSAY_AREA_MAP[essay.area];
  const currentStatus = ESSAY_STATUS_MAP[essay.status];
  const scorePercent =
    essay.score !== undefined ? Math.round((essay.score / 1000) * 100) : 0;

  const statusOptions = useMemo(
    () =>
      ESSAY_STATUSES.map((item) => ({
        value: item.id,
        label: item.label,
        color: item.color,
      })),
    [],
  );

  const areaOptions = useMemo(
    () =>
      ESSAY_AREAS.map((item) => ({
        value: item.id,
        label: item.label,
        color: item.color,
      })),
    [],
  );

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 items-center justify-center bg-black/50 px-4 py-6">
        <Pressable
          accessible={false}
          onPress={onClose}
          className="absolute inset-0"
        />
        <View className="max-h-[88%] w-full max-w-[1040px] overflow-hidden rounded-[26px] border border-dev-border bg-dev-surface">
          <View className="flex-row items-center justify-between border-b border-dev-border px-5 py-3.5">
            <View className="flex-row items-center gap-2">
              <FileText color={colors.primaryLight} size={17} />
              <Text className="text-sm font-semibold text-dev-textSecondary">
                Redação · {currentStatus.label}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Fechar detalhes da redação"
              onPress={onClose}
              className="h-9 w-9 items-center justify-center rounded-full bg-dev-secondary"
            >
              <X color={colors.textSecondary} size={18} />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerClassName="gap-6 p-5 md:flex-row"
          >
            {/* Coluna principal */}
            <View className="min-w-0 flex-1 gap-5">
              <View className="flex-row items-center gap-2 self-start rounded-full border border-dev-border bg-dev-background px-3 py-1">
                <View
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: area.color }}
                />
                <Text className="text-xs font-semibold text-dev-text">
                  {area.label}
                </Text>
              </View>

              <Text className="text-[21px] font-bold leading-7 text-dev-text md:text-[24px]">
                {essay.theme}
              </Text>

              <View className="gap-2.5">
                <Text className="text-sm font-bold text-dev-text">
                  Observações da correção
                </Text>
                <View className="rounded-2xl border border-dev-border bg-dev-background p-4">
                  <Text className="text-sm leading-6 text-dev-textSecondary">
                    {essay.feedback || 'Nenhuma observação registrada.'}
                  </Text>
                </View>
              </View>
            </View>

            {/* Coluna lateral estilo Jira */}
            <View className="gap-4 md:w-[310px]">
              {/* Botão dropdown de Status no topo, como no Jira */}
              <View className="gap-2">
                <JiraSelectButton
                  accessibilityLabel="Status da redação"
                  options={statusOptions}
                  value={essay.status}
                  open={openDropdown === 'status'}
                  onToggle={() =>
                    setOpenDropdown((current) =>
                      current === 'status' ? null : 'status',
                    )
                  }
                  onSelect={(nextStatus) => {
                    onChangeStatus(nextStatus);
                    setOpenDropdown(null);
                  }}
                />
              </View>

              {essay.score !== undefined ? (
                <View className="gap-2.5 rounded-2xl border border-dev-border bg-dev-background p-4">
                  <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center gap-2">
                      <Award color={colors.primaryLight} size={17} />
                      <Text className="text-xs font-semibold text-dev-textSecondary">
                        Nota obtida
                      </Text>
                    </View>
                    <Text className="text-lg font-extrabold text-dev-primaryLight">
                      {essay.score}
                      <Text className="text-xs font-semibold text-dev-textSecondary">
                        /1000
                      </Text>
                    </Text>
                  </View>
                  <View className="h-2 overflow-hidden rounded-full bg-dev-secondary">
                    <View
                      className="h-full rounded-full bg-dev-primary"
                      style={{ width: `${scorePercent}%` }}
                    />
                  </View>
                </View>
              ) : null}

              {/* Informações com botão dropdown da Área */}
              <View className="gap-3.5 rounded-2xl border border-dev-border bg-dev-background/60 p-4">
                <Text className="text-sm font-bold text-dev-text">
                  Informações
                </Text>

                <View className="gap-1.5">
                  <Text className="text-xs text-dev-textSecondary">
                    Área temática
                  </Text>
                  <JiraSelectButton
                    accessibilityLabel="Área temática"
                    options={areaOptions}
                    value={essay.area}
                    open={openDropdown === 'area'}
                    fullWidth
                    onToggle={() =>
                      setOpenDropdown((current) =>
                        current === 'area' ? null : 'area',
                      )
                    }
                    onSelect={(nextArea) => {
                      onChangeArea(nextArea);
                      setOpenDropdown(null);
                    }}
                  />
                </View>

                <View className="flex-row items-start gap-2.5">
                  <CalendarDays
                    color={colors.textSecondary}
                    size={16}
                    style={{ marginTop: 2 }}
                  />
                  <View className="flex-1 gap-0.5">
                    <Text className="text-xs text-dev-textSecondary">
                      Criada em
                    </Text>
                    <Text className="text-sm text-dev-text">
                      {formatDateTime(essay.createdAt)}
                    </Text>
                  </View>
                </View>

                <View className="flex-row items-start gap-2.5">
                  <CalendarDays
                    color={colors.textSecondary}
                    size={16}
                    style={{ marginTop: 2 }}
                  />
                  <View className="flex-1 gap-0.5">
                    <Text className="text-xs text-dev-textSecondary">
                      Última atualização
                    </Text>
                    <Text className="text-sm text-dev-text">
                      {formatDateTime(essay.updatedAt)}
                    </Text>
                  </View>
                </View>
              </View>

              <View className="flex-row gap-2">
                <Pressable
                  accessibilityRole="button"
                  onPress={onEdit}
                  className="min-h-11 flex-1 flex-row items-center justify-center gap-2 rounded-xl bg-dev-secondary active:opacity-80"
                >
                  <Pencil color={colors.textSecondary} size={16} />
                  <Text className="text-sm font-semibold text-dev-text">
                    Editar
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Excluir redação"
                  onPress={onDelete}
                  className="h-11 w-11 items-center justify-center rounded-xl border border-dev-border active:bg-dev-secondary"
                >
                  <Trash2 color={colors.textSecondary} size={17} />
                </Pressable>
              </View>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
