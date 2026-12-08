import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronDown, X } from 'lucide-react-native';

import { useTheme } from '../../../theme/ThemeProvider';
import { useSubjects } from '../../subjects/SubjectsProvider';
import { isValidStudyLink } from '../../tasks/studyLink';
import type {
  NewStudyTask,
  StudyTask,
  StudyTaskStatus,
} from '../../tasks/taskTypes';
import { getDateKey } from '../../tasks/taskTypes';
import { WheelPicker } from './WheelPicker';

const START_HOURS = Array.from({ length: 24 }, (_, index) => index);
const MINUTES = Array.from({ length: 60 }, (_, index) => index);
const DURATION_HOURS = Array.from({ length: 25 }, (_, index) => index);
const NONZERO_MINUTES = Array.from({ length: 59 }, (_, index) => index + 1);
const WEEKDAYS = [
  { index: 0, label: 'Seg', accessibilityLabel: 'Segunda-feira' },
  { index: 1, label: 'Ter', accessibilityLabel: 'Terça-feira' },
  { index: 2, label: 'Qua', accessibilityLabel: 'Quarta-feira' },
  { index: 3, label: 'Qui', accessibilityLabel: 'Quinta-feira' },
  { index: 4, label: 'Sex', accessibilityLabel: 'Sexta-feira' },
  { index: 5, label: 'Sáb', accessibilityLabel: 'Sábado' },
  { index: 6, label: 'Dom', accessibilityLabel: 'Domingo' },
] as const;
type ActivePicker = 'time' | 'duration' | null;

interface TaskFormModalProps {
  visible: boolean;
  selectedDate: Date;
  task?: StudyTask;
  initialTitle?: string;
  initialSubjectId?: string;
  initialTopicId?: string;
  initialStudyLink?: string;
  initialStatus?: StudyTaskStatus;
  onClose: () => void;
  onSave: (tasks: NewStudyTask[]) => Promise<void>;
}

function formatSelectedDate(date: Date) {
  return new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date);
}

function getInitialStartTime(value?: string) {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value ?? '09:00');
  return match
    ? { hour: Number(match[1]), minute: Number(match[2]) }
    : { hour: 9, minute: 0 };
}

function getInitialDuration(value?: number) {
  return Number.isInteger(value) && value !== undefined && value >= 1 && value <= 1440
    ? value
    : 30;
}

function getWeekStart(date: Date) {
  const weekStart = new Date(date);
  weekStart.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return weekStart;
}

function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;

  if (hours === 0) {
    return `${remainder} min`;
  }

  return remainder === 0 ? `${hours} h` : `${hours} h ${remainder} min`;
}

export function TaskFormModal({
  visible,
  selectedDate,
  task,
  initialTitle,
  initialSubjectId,
  initialTopicId,
  initialStudyLink,
  initialStatus,
  onClose,
  onSave,
}: TaskFormModalProps) {
  const { colors } = useTheme();
  const { subjects, topics } = useSubjects();
  const [title, setTitle] = useState(task?.title ?? initialTitle ?? '');
  const [description, setDescription] = useState(task?.description ?? '');
  const [studyLink, setStudyLink] = useState(
    task?.studyLink ?? initialStudyLink ?? '',
  );
  const [subjectId, setSubjectId] = useState<string | undefined>(
    task?.subjectId ?? initialSubjectId,
  );
  const [topicId, setTopicId] = useState<string | undefined>(
    task?.topicId ?? initialTopicId,
  );
  const subjectTopics = subjectId
    ? topics.filter((topic) => topic.subjectId === subjectId)
    : [];
  const [selectedWeekdays, setSelectedWeekdays] = useState<number[]>(() => [
    (selectedDate.getDay() + 6) % 7,
  ]);
  const [initialStartTime] = useState(() => getInitialStartTime(task?.startTime));
  const [startHour, setStartHour] = useState(initialStartTime.hour);
  const [startMinute, setStartMinute] = useState(initialStartTime.minute);
  const [durationMinutes, setDurationMinutes] = useState(() =>
    getInitialDuration(task?.durationMinutes),
  );
  const [activePicker, setActivePicker] = useState<ActivePicker>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const durationHours = Math.floor(durationMinutes / 60);
  const durationRemainder = durationMinutes % 60;
  const durationMinuteOptions =
    durationHours === 24
      ? [0]
      : durationHours === 0
        ? NONZERO_MINUTES
        : MINUTES;
  const weekStart = getWeekStart(selectedDate);
  const selectedDaySummary = selectedWeekdays
    .map((weekday) => {
      const date = new Date(weekStart);
      date.setDate(weekStart.getDate() + weekday);
      const dayLabel = WEEKDAYS.find((day) => day.index === weekday)?.label;
      const dateLabel = new Intl.DateTimeFormat('pt-BR', {
        day: 'numeric',
        month: 'short',
      }).format(date);
      return dayLabel ? `${dayLabel}, ${dateLabel}` : dateLabel;
    })
    .join(' · ');

  async function handleSave() {
    const normalizedTitle = title.trim();
    const normalizedDescription = description.trim();
    const normalizedStudyLink = studyLink.trim();
    const normalizedTime = `${String(startHour).padStart(2, '0')}:${String(
      startMinute,
    ).padStart(2, '0')}`;

    if (!normalizedTitle) {
      setError('Informe o nome da atividade.');
      return;
    }

    if (normalizedStudyLink && !isValidStudyLink(normalizedStudyLink)) {
      setError('Informe um link válido começando com http:// ou https://.');
      return;
    }

    if (!task && selectedWeekdays.length === 0) {
      setError('Selecione pelo menos um dia da semana.');
      return;
    }

    if (normalizedTitle.length > 80) {
      setError('O nome deve ter no máximo 80 caracteres.');
      return;
    }

    if (!/^([01]\d|2[0-3]):([0-5]\d)$/.test(normalizedTime)) {
      setError('Informe um horário válido no formato HH:MM.');
      return;
    }

    if (
      !Number.isInteger(durationMinutes) ||
      durationMinutes < 1 ||
      durationMinutes > 1440
    ) {
      setError('A duração deve ser de 1 a 1440 minutos.');
      return;
    }

    setError(null);
    setIsSaving(true);
    try {
      const selectedDays = task
        ? [(selectedDate.getDay() + 6) % 7]
        : selectedWeekdays;
      await onSave(
        selectedDays.map((weekday) => {
          const activityDate = new Date(weekStart);
          activityDate.setDate(weekStart.getDate() + weekday);
          return {
            title: normalizedTitle,
            date: getDateKey(activityDate),
            startTime: normalizedTime,
            durationMinutes,
            description: normalizedDescription || undefined,
            studyLink: normalizedStudyLink || undefined,
            subjectId,
            topicId: subjectId ? topicId : undefined,
            status: task?.status ?? initialStatus,
          };
        }),
      );
      onClose();
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : 'Não foi possível salvar a atividade.',
      );
    } finally {
      setIsSaving(false);
    }
  }

  function handleDurationHoursChange(hours: number) {
    const minutes =
      hours === 24
        ? 0
        : hours === 0 && durationRemainder === 0
          ? 1
          : durationRemainder;
    setDurationMinutes(hours * 60 + minutes);
  }

  function toggleWeekday(weekday: number) {
    setSelectedWeekdays((current) =>
      current.includes(weekday)
        ? current.filter((day) => day !== weekday)
        : [...current, weekday].sort((first, second) => first - second),
    );
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 items-center justify-center bg-black/40 px-4 py-6">
        <Pressable
          accessible={false}
          onPress={onClose}
          className="absolute inset-0"
        />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{
            flex: 1,
            width: '100%',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <SafeAreaView
            edges={['top', 'bottom']}
            className="max-h-[88%] w-full max-w-[560px] rounded-[28px] border border-dev-border bg-dev-surface"
          >
            <ScrollView
              className="shrink"
              keyboardShouldPersistTaps="handled"
              contentContainerClassName="gap-5 px-5 pb-5 pt-6"
            >
              <View className="flex-row items-start justify-between">
                <View className="flex-1 gap-1">
                  <Text className="text-[22px] font-bold text-dev-text">
                    {task ? 'Editar atividade' : 'Nova atividade'}
                  </Text>
                  <Text className="text-sm text-dev-textSecondary">
                    {formatSelectedDate(selectedDate)}
                  </Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Fechar formulário"
                  onPress={onClose}
                  disabled={isSaving}
                  className="h-10 w-10 items-center justify-center rounded-full bg-dev-secondary"
                >
                  <X color={colors.textSecondary} size={19} />
                </Pressable>
              </View>

              <View className="gap-2">
                <Text className="text-sm font-semibold text-dev-text">
                  O que você vai estudar?
                </Text>
                <TextInput
                  accessibilityLabel="Nome da atividade"
                  value={title}
                  onChangeText={setTitle}
                  placeholder="Ex.: Fundamentos de TypeScript"
                  placeholderTextColor={colors.textSecondary}
                  maxLength={80}
                  returnKeyType="next"
                  className="min-h-12 rounded-2xl border border-dev-border bg-dev-background px-4 text-base text-dev-text"
                />
              </View>

              {subjects.length > 0 && (
                <View className="gap-2">
                  <Text className="text-sm font-semibold text-dev-text">
                    Disciplina
                  </Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerClassName="gap-2"
                  >
                    <Pressable
                      accessibilityRole="button"
                      accessibilityState={{ selected: !subjectId }}
                      onPress={() => {
                        setSubjectId(undefined);
                        setTopicId(undefined);
                      }}
                      className={`min-h-10 items-center justify-center rounded-xl border px-3.5 ${
                        !subjectId
                          ? 'border-dev-primary bg-dev-secondary'
                          : 'border-dev-border bg-dev-background'
                      }`}
                    >
                      <Text
                        className={`text-xs font-semibold ${
                          !subjectId
                            ? 'text-dev-primaryLight'
                            : 'text-dev-textSecondary'
                        }`}
                      >
                        Nenhuma
                      </Text>
                    </Pressable>
                    {subjects.map((subject) => {
                      const isSelected = subjectId === subject.id;
                      return (
                        <Pressable
                          key={subject.id}
                          accessibilityRole="button"
                          accessibilityState={{ selected: isSelected }}
                          onPress={() => {
                            setSubjectId(subject.id);
                            if (subjectId !== subject.id) {
                              setTopicId(undefined);
                            }
                          }}
                          className={`min-h-10 flex-row items-center gap-2 rounded-xl border px-3.5 ${
                            isSelected
                              ? 'border-dev-primary bg-dev-secondary'
                              : 'border-dev-border bg-dev-background'
                          }`}
                        >
                          <View
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: subject.color }}
                          />
                          <Text
                            className={`text-xs font-semibold ${
                              isSelected
                                ? 'text-dev-text'
                                : 'text-dev-textSecondary'
                            }`}
                          >
                            {subject.name}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </ScrollView>

                  {subjectTopics.length > 0 && (
                    <View className="mt-1 gap-2">
                      <Text className="text-xs font-semibold text-dev-textSecondary">
                        Conteúdo (opcional)
                      </Text>
                      <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerClassName="gap-2"
                      >
                        <Pressable
                          accessibilityRole="button"
                          accessibilityState={{ selected: !topicId }}
                          onPress={() => setTopicId(undefined)}
                          className={`min-h-9 items-center justify-center rounded-xl border px-3 ${
                            !topicId
                              ? 'border-dev-primary bg-dev-secondary'
                              : 'border-dev-border bg-dev-background'
                          }`}
                        >
                          <Text
                            className={`text-xs font-semibold ${
                              !topicId
                                ? 'text-dev-primaryLight'
                                : 'text-dev-textSecondary'
                            }`}
                          >
                            Geral
                          </Text>
                        </Pressable>
                        {subjectTopics.map((topic) => {
                          const isSelected = topicId === topic.id;
                          return (
                            <Pressable
                              key={topic.id}
                              accessibilityRole="button"
                              accessibilityState={{ selected: isSelected }}
                              onPress={() => setTopicId(topic.id)}
                              className={`min-h-9 items-center justify-center rounded-xl border px-3 ${
                                isSelected
                                  ? 'border-dev-primary bg-dev-secondary'
                                  : 'border-dev-border bg-dev-background'
                              }`}
                            >
                              <Text
                                numberOfLines={1}
                                className={`max-w-[180px] text-xs font-semibold ${
                                  isSelected
                                    ? 'text-dev-text'
                                    : 'text-dev-textSecondary'
                                }`}
                              >
                                {topic.title}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </ScrollView>
                    </View>
                  )}
                </View>
              )}

              <View className="gap-2">
                <Text className="text-sm font-semibold text-dev-text">
                  Descrição
                </Text>
                <TextInput
                  accessibilityLabel="Descrição da atividade"
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Anote detalhes importantes"
                  placeholderTextColor={colors.textSecondary}
                  maxLength={500}
                  multiline
                  textAlignVertical="top"
                  className="min-h-20 rounded-2xl border border-dev-border bg-dev-background px-4 py-3 text-base text-dev-text"
                />
              </View>

              <View className="gap-2">
                <Text className="text-sm font-semibold text-dev-text">
                  Link para estudar
                </Text>
                <TextInput
                  accessibilityLabel="Link para estudar"
                  value={studyLink}
                  onChangeText={setStudyLink}
                  placeholder="https://..."
                  placeholderTextColor={colors.textSecondary}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="url"
                  maxLength={2048}
                  className="min-h-12 rounded-2xl border border-dev-border bg-dev-background px-4 text-base text-dev-text"
                />
              </View>

              {!task && (
                <View className="gap-2">
                  <Text className="text-sm font-semibold text-dev-text">
                    Dias desta semana
                  </Text>
                  <View className="flex-row justify-between gap-1">
                    {WEEKDAYS.map(({ index, label, accessibilityLabel }) => {
                      const isSelected = selectedWeekdays.includes(index);
                      return (
                        <Pressable
                          key={index}
                          accessibilityRole="checkbox"
                          accessibilityLabel={accessibilityLabel}
                          accessibilityState={{ checked: isSelected }}
                          onPress={() => toggleWeekday(index)}
                          className={`h-10 min-w-9 flex-1 items-center justify-center rounded-xl border ${
                            isSelected
                              ? 'border-dev-primary bg-dev-secondary'
                              : 'border-dev-border bg-dev-background'
                          }`}
                        >
                          <Text
                            className={`text-xs font-semibold ${
                              isSelected
                                ? 'text-dev-primaryLight'
                                : 'text-dev-textSecondary'
                            }`}
                          >
                            {label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                  <View className="gap-1 rounded-xl border border-dev-border bg-dev-background px-3 py-2.5">
                    <Text className="text-sm font-semibold text-dev-text">
                      {selectedWeekdays.length === 1
                        ? '1 atividade será criada na semana selecionada'
                        : `${selectedWeekdays.length} atividades serão criadas na semana selecionada`}
                    </Text>
                    <Text className="text-xs leading-5 text-dev-textSecondary">
                      {selectedDaySummary || 'Nenhum dia selecionado'}
                    </Text>
                  </View>
                </View>
              )}

              <View className="flex-row gap-3">
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Horário, ${String(startHour).padStart(2, '0')}:${String(startMinute).padStart(2, '0')}`}
                  accessibilityState={{ expanded: activePicker === 'time' }}
                  onPress={() =>
                    setActivePicker((current) =>
                      current === 'time' ? null : 'time',
                    )
                  }
                  className="min-h-16 flex-1 flex-row items-center justify-between rounded-2xl border border-dev-border bg-dev-background px-4 active:opacity-80"
                >
                  <View className="gap-1">
                    <Text className="text-xs text-dev-textSecondary">
                      Horário
                    </Text>
                    <Text className="text-lg font-semibold text-dev-text">
                      {String(startHour).padStart(2, '0')}:
                      {String(startMinute).padStart(2, '0')}
                    </Text>
                  </View>
                  <ChevronDown
                    color={colors.textSecondary}
                    size={18}
                    style={{
                      transform: [
                        {
                          rotate: activePicker === 'time' ? '180deg' : '0deg',
                        },
                      ],
                    }}
                  />
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Duração, ${formatDuration(durationMinutes)}`}
                  accessibilityState={{
                    expanded: activePicker === 'duration',
                  }}
                  onPress={() =>
                    setActivePicker((current) =>
                      current === 'duration' ? null : 'duration',
                    )
                  }
                  className="min-h-16 flex-1 flex-row items-center justify-between rounded-2xl border border-dev-border bg-dev-background px-4 active:opacity-80"
                >
                  <View className="gap-1">
                    <Text className="text-xs text-dev-textSecondary">
                      Duração
                    </Text>
                    <Text className="text-lg font-semibold text-dev-text">
                      {formatDuration(durationMinutes)}
                    </Text>
                  </View>
                  <ChevronDown
                    color={colors.textSecondary}
                    size={18}
                    style={{
                      transform: [
                        {
                          rotate:
                            activePicker === 'duration' ? '180deg' : '0deg',
                        },
                      ],
                    }}
                  />
                </Pressable>
              </View>

              {error && (
                <Text accessibilityRole="alert" className="text-sm text-dev-danger">
                  {error}
                </Text>
              )}

              <View className="flex-row gap-3">
                <Pressable
                  accessibilityRole="button"
                  onPress={onClose}
                  disabled={isSaving}
                  className="min-h-12 flex-1 items-center justify-center rounded-2xl border border-dev-border bg-dev-secondary active:opacity-80"
                >
                  <Text className="font-semibold text-dev-text">Cancelar</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ disabled: isSaving }}
                  onPress={() => void handleSave()}
                  disabled={isSaving}
                  className="min-h-12 flex-1 items-center justify-center rounded-2xl bg-dev-primary active:opacity-80"
                >
                  <Text className="font-bold text-dev-on-primary">
                    {isSaving ? 'Salvando...' : task ? 'Salvar' : 'Adicionar'}
                  </Text>
                </Pressable>
              </View>
            </ScrollView>
          </SafeAreaView>
        </KeyboardAvoidingView>
        {activePicker && (
          <View className="absolute inset-0 z-20 items-center justify-center bg-black/40 px-4 py-6">
            <Pressable
              accessible={false}
              onPress={() => setActivePicker(null)}
              className="absolute inset-0"
            />
            <View className="w-full max-w-[360px] gap-4 rounded-[28px] border border-dev-border bg-dev-surface p-5">
              <View className="flex-row justify-end">
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Fechar seletor"
                  onPress={() => setActivePicker(null)}
                  className="h-9 w-9 items-center justify-center rounded-full bg-dev-secondary"
                >
                  <X color={colors.textSecondary} size={17} />
                </Pressable>
              </View>

              <View className="flex-row items-center justify-center gap-3">
                {activePicker === 'time' ? (
                  <>
                    <View>
                      <WheelPicker
                        accessibilityLabel="Hora de início"
                        options={START_HOURS}
                        value={startHour}
                        onValueChange={setStartHour}
                      />
                    </View>
                    <Text className="text-xl font-bold text-dev-text">:</Text>
                    <View>
                      <WheelPicker
                        accessibilityLabel="Minuto de início"
                        options={MINUTES}
                        value={startMinute}
                        onValueChange={setStartMinute}
                      />
                    </View>
                  </>
                ) : (
                  <>
                    <View>
                      <WheelPicker
                        accessibilityLabel="Horas de duração"
                        options={DURATION_HOURS}
                        value={durationHours}
                        onValueChange={handleDurationHoursChange}
                      />
                    </View>
                    <Text className="text-xs font-semibold text-dev-text">
                      h
                    </Text>
                    <View>
                      <WheelPicker
                        key={durationHours}
                        accessibilityLabel="Minutos de duração"
                        options={durationMinuteOptions}
                        value={durationRemainder}
                        onValueChange={(minutes) =>
                          setDurationMinutes(durationHours * 60 + minutes)
                        }
                      />
                    </View>
                  </>
                )}
              </View>
            </View>
          </View>
        )}
      </View>
    </Modal>
  );
}
