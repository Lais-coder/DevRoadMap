import {
  AlertTriangle,
  BookOpen,
  CalendarDays,
  ExternalLink,
  Lightbulb,
  Pencil,
  RotateCw,
  Trash2,
  X,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { AnimatedModal } from '../../../components/AnimatedModal';
import { JiraSelectButton } from '../../../components/JiraSelectButton';
import { useTheme } from '../../../theme/ThemeProvider';
import { useSubjects } from '../../subjects/SubjectsProvider';
import { openSafeStudyLink } from '../../tasks/studyLink';
import {
  ERROR_CATEGORIES,
  ERROR_STATUSES,
  ERROR_STATUS_MAP,
  type ErrorCategory,
  type ErrorQuestion,
  type ErrorStatus,
} from '../errorTypes';

interface ErrorDetailModalProps {
  errorItem: ErrorQuestion;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onChangeStatus: (status: ErrorStatus) => void;
  onChangeCategory: (category: ErrorCategory) => void;
  onIncrementReview: () => void;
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

export function ErrorDetailModal({
  errorItem,
  onClose,
  onEdit,
  onDelete,
  onChangeStatus,
  onChangeCategory,
  onIncrementReview,
}: ErrorDetailModalProps) {
  const { colors } = useTheme();
  const { subjects, topics } = useSubjects();
  const { width } = useWindowDimensions();
  const isWide = width >= 760;

  const [openDropdown, setOpenDropdown] = useState<'status' | 'category' | null>(
    null,
  );

  const currentStatus = ERROR_STATUS_MAP[errorItem.status];
  const linkedSubject = errorItem.subjectId
    ? subjects.find((s) => s.id === errorItem.subjectId)
    : undefined;
  const linkedTopic = errorItem.topicId
    ? topics.find((t) => t.id === errorItem.topicId)
    : undefined;

  const statusOptions = useMemo(
    () =>
      ERROR_STATUSES.map((item) => ({
        value: item.id,
        label: item.label,
        color: item.color,
      })),
    [],
  );

  const categoryOptions = useMemo(
    () =>
      ERROR_CATEGORIES.map((item) => ({
        value: item.id,
        label: item.label,
        color: item.color,
      })),
    [],
  );

  return (
    <AnimatedModal visible onRequestClose={onClose} variant="dialog">
      <View className="max-h-[88%] w-full max-w-[1040px] overflow-hidden rounded-[26px] border border-dev-border bg-dev-surface">
        <View className="flex-row items-center justify-between border-b border-dev-border px-5 py-3.5">
          <View className="flex-row items-center gap-2">
            <AlertTriangle color={currentStatus.color} size={17} />
            <Text className="text-sm font-semibold text-dev-textSecondary">
              Caderno de erros · {currentStatus.label}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Fechar detalhes do erro"
            onPress={onClose}
            className="h-9 w-9 items-center justify-center rounded-full bg-dev-secondary"
          >
            <X color={colors.textSecondary} size={18} />
          </Pressable>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          <View
            className={[
              'gap-6 p-5',
              isWide ? 'flex-row items-start' : 'flex-col',
            ].join(' ')}
          >
            <View className="min-w-0 flex-1 gap-5">
              <View className="gap-2.5">
                <Text className="text-2xl font-extrabold leading-tight text-dev-text">
                  {errorItem.title}
                </Text>

                <View className="flex-row flex-wrap items-center gap-2">
                  {errorItem.source ? (
                    <View className="rounded-lg border border-dev-border bg-dev-secondary px-2.5 py-1">
                      <Text className="text-xs font-semibold text-dev-textSecondary">
                        {errorItem.source}
                      </Text>
                    </View>
                  ) : null}

                  {linkedSubject ? (
                    <View
                      className="flex-row items-center gap-1.5 rounded-lg border px-2.5 py-1"
                      style={{
                        borderColor: `${linkedSubject.color}55`,
                        backgroundColor: `${linkedSubject.color}18`,
                      }}
                    >
                      <View
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: linkedSubject.color }}
                      />
                      <Text className="text-xs font-semibold text-dev-text">
                        {linkedSubject.name}
                      </Text>
                    </View>
                  ) : null}

                  {linkedTopic ? (
                    <View className="flex-row items-center gap-1.5 rounded-lg border border-dev-border bg-dev-secondary/70 px-2.5 py-1">
                      <BookOpen color={colors.textSecondary} size={12} />
                      <Text className="text-xs font-medium text-dev-textSecondary">
                        {linkedTopic.title}
                      </Text>
                    </View>
                  ) : null}
                </View>
              </View>

              <View className="gap-2 rounded-2xl border border-dev-border bg-dev-secondary/45 p-4">
                <View className="flex-row items-center gap-2">
                  <AlertTriangle color="#D97706" size={15} />
                  <Text className="text-xs font-bold uppercase tracking-wider text-dev-textSecondary">
                    O que causou o erro
                  </Text>
                </View>
                <Text className="text-sm leading-6 text-dev-text">
                  {errorItem.mistakeNotes ||
                    'Nenhuma observação sobre a armadilha registrada ainda.'}
                </Text>
              </View>

              <View className="gap-2 rounded-2xl border border-dev-border bg-dev-secondary/45 p-4">
                <View className="flex-row items-center gap-2">
                  <Lightbulb color={colors.success} size={15} />
                  <Text className="text-xs font-bold uppercase tracking-wider text-dev-textSecondary">
                    Como resolver / conceito-chave
                  </Text>
                </View>
                <Text className="text-sm leading-6 text-dev-text">
                  {errorItem.correctionNotes ||
                    'Nenhum passo a passo de resolução registrado ainda.'}
                </Text>
              </View>

              {errorItem.studyLink ? (
                <Pressable
                  accessibilityRole="link"
                  onPress={() => void openSafeStudyLink(errorItem.studyLink!)}
                  className="flex-row items-center justify-between gap-3 rounded-2xl border border-dev-primary/35 bg-dev-primary/10 px-4 py-3 active:opacity-85"
                >
                  <View className="min-w-0 flex-1">
                    <Text className="text-xs font-bold uppercase tracking-wider text-dev-primaryLight">
                      Material / questão de referência
                    </Text>
                    <Text
                      className="mt-0.5 text-sm font-medium text-dev-text"
                      numberOfLines={1}
                    >
                      {errorItem.studyLink}
                    </Text>
                  </View>
                  <ExternalLink color={colors.primaryLight} size={16} />
                </Pressable>
              ) : null}
            </View>

            <View className={isWide ? 'w-[300px] gap-4' : 'w-full gap-4'}>
              <JiraSelectButton
                accessibilityLabel="Alterar etapa do erro"
                options={statusOptions}
                value={errorItem.status}
                open={openDropdown === 'status'}
                onToggle={() =>
                  setOpenDropdown((prev) =>
                    prev === 'status' ? null : 'status',
                  )
                }
                onSelect={(nextStatus) => {
                  setOpenDropdown(null);
                  onChangeStatus(nextStatus);
                }}
                fullWidth
              />

              <View className="gap-3 rounded-2xl border border-dev-border bg-dev-secondary/50 p-4">
                <View className="flex-row items-center justify-between">
                  <Text className="text-xs font-bold uppercase tracking-wider text-dev-textSecondary">
                    Revisões
                  </Text>
                  <Text className="text-lg font-extrabold text-dev-text">
                    {errorItem.reviewCount}x
                  </Text>
                </View>
                <Text className="text-xs text-dev-textSecondary">
                  {errorItem.lastReviewedAt
                    ? `Última revisão em ${formatDateTime(errorItem.lastReviewedAt)}`
                    : 'Ainda não revisado após o registro.'}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={onIncrementReview}
                  className="min-h-10 flex-row items-center justify-center gap-2 rounded-xl bg-dev-primary px-3.5 py-2 active:opacity-90"
                >
                  <RotateCw color="#ffffff" size={14} />
                  <Text className="text-xs font-bold text-white">
                    Registrar revisão (+1)
                  </Text>
                </Pressable>
              </View>

              <View className="gap-3.5 rounded-2xl border border-dev-border bg-dev-secondary/50 p-4">
                <Text className="text-xs font-bold uppercase tracking-wider text-dev-textSecondary">
                  Informações
                </Text>

                <View className="gap-1.5">
                  <Text className="text-xs font-medium text-dev-textSecondary">
                    Motivo
                  </Text>
                  <JiraSelectButton
                    accessibilityLabel="Alterar motivo do erro"
                    options={categoryOptions}
                    value={errorItem.category}
                    open={openDropdown === 'category'}
                    onToggle={() =>
                      setOpenDropdown((prev) =>
                        prev === 'category' ? null : 'category',
                      )
                    }
                    onSelect={(nextCat) => {
                      setOpenDropdown(null);
                      onChangeCategory(nextCat);
                    }}
                    fullWidth
                  />
                </View>

                <View className="flex-row items-center justify-between gap-2 border-t border-dev-border pt-3">
                  <View className="flex-row items-center gap-1.5">
                    <CalendarDays color={colors.textSecondary} size={13} />
                    <Text className="text-xs text-dev-textSecondary">
                      Criado em
                    </Text>
                  </View>
                  <Text className="text-xs font-semibold text-dev-text">
                    {formatDateTime(errorItem.createdAt)}
                  </Text>
                </View>

                <View className="flex-row items-center justify-between gap-2">
                  <Text className="text-xs text-dev-textSecondary">
                    Atualizado em
                  </Text>
                  <Text className="text-xs font-semibold text-dev-text">
                    {formatDateTime(errorItem.updatedAt)}
                  </Text>
                </View>
              </View>

              <View className="flex-row gap-2.5">
                <Pressable
                  accessibilityRole="button"
                  onPress={onEdit}
                  className="min-h-10 flex-1 flex-row items-center justify-center gap-1.5 rounded-xl border border-dev-border bg-dev-secondary px-3 py-2 active:opacity-80"
                >
                  <Pencil color={colors.textSecondary} size={14} />
                  <Text className="text-xs font-bold text-dev-text">
                    Editar
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={onDelete}
                  className="min-h-10 flex-row items-center justify-center gap-1.5 rounded-xl border border-dev-danger/40 bg-dev-danger/10 px-3.5 py-2 active:opacity-80"
                >
                  <Trash2 color={colors.danger} size={14} />
                  <Text className="text-xs font-bold text-dev-danger">
                    Excluir
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
    </AnimatedModal>
  );
}
