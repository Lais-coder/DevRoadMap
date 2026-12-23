import {
  Check,
  Clock,
  Hash,
  Maximize2,
  Pause,
  Play,
  Trash2,
} from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';

import { Text } from '../../../components/AppText';
import { useTheme } from '../../../theme/ThemeProvider';
import {
  ActionButton,
  Card,
  EmptyText,
  FormError,
  SectionTitle,
  showActionError,
  StatTile,
} from '../../errors/components/ErrorUi';
import { getWeekRange } from '../../errors/errorInsights';
import { formatDateKey } from '../../errors/errorSchedule';
import { ConfirmActionModal } from '../../subjects/components/ConfirmActionModal';
import { getDateKey } from '../../tasks/taskTypes';
import { STUDY_TRACK_MAP, type StudyTrack } from '../../tracks/trackTypes';
import { enterBrowserFullscreen } from '../browserFullscreen';
import { openStudyMode } from '../openStudyMode';
import {
  formatStudyTime,
  sumSeconds,
  type StudySession,
} from '../studySessionTypes';
import { useStudyTimer } from '../StudyTimerProvider';
import { Stopwatch } from './Stopwatch';
import { StudyFullscreen } from './StudyFullscreen';

const RECENT_SESSIONS = 10;

function formatTime(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
}

/** Modo estudo de um foco: cronômetro grande e o tempo já registrado. */
export function StudyModeView({ track }: { track: StudyTrack }) {
  const { colors } = useTheme();
  const {
    sessions,
    isLoading,
    loadError,
    reload,
    timer,
    isFinishing,
    clockView,
    setClockView,
    start,
    pause,
    resume,
    finish,
    discard,
    deleteSession,
  } = useStudyTimer();
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDiscarding, setIsDiscarding] = useState(false);
  const [toDelete, setToDelete] = useState<StudySession | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const closeFullscreen = useCallback(() => setIsFullscreen(false), []);

  if (isLoading) {
    return (
      <View className="items-center py-16">
        <ActivityIndicator color={colors.primaryLight} size="large" />
      </View>
    );
  }

  const label = STUDY_TRACK_MAP[track].label;
  const ownTimer = timer?.track === track ? timer : null;
  const otherTrack =
    timer && timer.track !== track ? STUDY_TRACK_MAP[timer.track] : null;
  const isRunning = ownTimer !== null && ownTimer.runningSince !== null;

  const now = new Date();
  const today = getDateKey(now);
  const week = getWeekRange(now);
  const ownSessions = sessions.filter((item) => item.track === track);
  const weekSessions = ownSessions.filter(
    (item) => item.date >= week.start && item.date <= week.end,
  );

  async function handleFinish() {
    setError(null);
    try {
      const saved = await finish();
      setNotice(
        `${formatStudyTime(saved.durationSeconds)} de estudo registrados em ${label}.`,
      );
    } catch (finishError) {
      const message =
        finishError instanceof Error
          ? finishError.message
          : 'Não foi possível salvar o tempo.';
      setError(`${message} O cronômetro ficou pausado, sem perder o tempo.`);
    }
  }

  async function handleDelete() {
    if (!toDelete) return;
    setIsDeleting(true);
    try {
      await deleteSession(toDelete.id);
      setToDelete(null);
    } catch (deleteError) {
      showActionError(deleteError);
    } finally {
      setIsDeleting(false);
    }
  }

  // O ícone mostra a aparência para a qual o botão troca.
  const viewToggle = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        clockView === 'digits'
          ? 'Mostrar cronômetro em círculo'
          : 'Mostrar cronômetro em números'
      }
      onPress={() => setClockView(clockView === 'digits' ? 'circle' : 'digits')}
      className="h-11 w-11 items-center justify-center rounded-xl border border-dev-border bg-dev-surface active:opacity-80"
    >
      {clockView === 'digits' ? (
        <Clock color={colors.textSecondary} size={18} />
      ) : (
        <Hash color={colors.textSecondary} size={18} />
      )}
    </Pressable>
  );

  const status = (
    <Text className="text-sm text-dev-textSecondary">
      {isRunning
        ? `Estudando ${label}`
        : ownTimer
          ? 'Pausado'
          : `Pronto para estudar ${label}`}
    </Text>
  );

  const renderControls = (withDiscard: boolean) => (
    <View className="flex-row flex-wrap justify-center gap-3">
      {!ownTimer ? (
        <ActionButton
          label="Iniciar"
          icon={<Play color={colors.onPrimary} size={16} />}
          onPress={() => {
            setNotice(null);
            setError(null);
            start(track);
          }}
        />
      ) : (
        <>
          <ActionButton
            label={isRunning ? 'Pausar' : 'Continuar'}
            variant="secondary"
            icon={
              isRunning ? (
                <Pause color={colors.text} size={16} />
              ) : (
                <Play color={colors.text} size={16} />
              )
            }
            disabled={isFinishing}
            onPress={isRunning ? pause : resume}
          />
          <ActionButton
            label={isFinishing ? 'Salvando...' : 'Concluir'}
            icon={<Check color={colors.onPrimary} size={16} />}
            disabled={isFinishing}
            onPress={() => void handleFinish()}
          />
          {withDiscard ? (
            <ActionButton
              label="Descartar"
              variant="danger"
              disabled={isFinishing}
              onPress={() => setIsDiscarding(true)}
            />
          ) : null}
        </>
      )}
    </View>
  );

  const messages = (
    <>
      {notice ? (
        <Text
          accessibilityRole="alert"
          className="text-center text-sm text-dev-success"
        >
          {notice}
        </Text>
      ) : null}
      <FormError message={error} />
    </>
  );

  return (
    <View className="gap-5">
      <Card className="items-center">
        <View style={{ position: 'absolute', top: 12, right: 12, zIndex: 1 }}>
          {viewToggle}
        </View>
        {otherTrack ? null : (
          <View style={{ position: 'absolute', top: 12, left: 12, zIndex: 1 }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Abrir em tela cheia"
              onPress={() => {
                enterBrowserFullscreen();
                setIsFullscreen(true);
              }}
              className="h-11 w-11 items-center justify-center rounded-xl border border-dev-border bg-dev-surface active:opacity-80"
            >
              <Maximize2 color={colors.textSecondary} size={18} />
            </Pressable>
          </View>
        )}
        {status}
        <Stopwatch timer={ownTimer} view={clockView} />

        {otherTrack ? (
          <View className="items-center gap-3">
            <Text className="text-center text-sm text-dev-textSecondary">
              {`Há um cronômetro aberto em ${otherTrack.label}. Conclua ou descarte antes de começar outro.`}
            </Text>
            <ActionButton
              label={`Ir para ${otherTrack.label}`}
              variant="secondary"
              onPress={() => openStudyMode(otherTrack.id)}
            />
          </View>
        ) : (
          renderControls(true)
        )}
        {messages}
      </Card>

      {loadError ? (
        <Card>
          <Text className="text-center text-sm text-dev-danger">
            {loadError}
          </Text>
          <ActionButton
            label="Tentar novamente"
            variant="secondary"
            onPress={() => void reload()}
          />
        </Card>
      ) : (
        <>
          <View className="flex-row flex-wrap gap-3">
            <StatTile
              label="Hoje"
              value={formatStudyTime(
                sumSeconds(ownSessions.filter((item) => item.date === today)),
              )}
            />
            <StatTile
              label="Esta semana"
              value={formatStudyTime(sumSeconds(weekSessions))}
            />
            <StatTile
              label="Total"
              value={formatStudyTime(sumSeconds(ownSessions))}
            />
          </View>

          <Card>
            <SectionTitle
              title="Últimas sessões"
              subtitle={`Tempo registrado em ${label}`}
            />
            {ownSessions.length === 0 ? (
              <EmptyText>Nenhum tempo registrado ainda.</EmptyText>
            ) : (
              ownSessions.slice(0, RECENT_SESSIONS).map((item) => {
                const day =
                  item.date === today ? 'Hoje' : formatDateKey(item.date);
                const time = formatStudyTime(item.durationSeconds);
                return (
                  <View key={item.id} className="flex-row items-center gap-2">
                    <Text className="min-w-0 flex-1 text-sm text-dev-textSecondary">
                      {`${day}, ${formatTime(item.startedAt)}`}
                    </Text>
                    <Text className="text-sm text-dev-text">{time}</Text>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Excluir sessão de ${time}, ${day}`}
                      onPress={() => setToDelete(item)}
                      className="h-10 w-10 items-center justify-center active:opacity-80"
                    >
                      <Trash2 color={colors.textSecondary} size={15} />
                    </Pressable>
                  </View>
                );
              })
            )}
          </Card>
        </>
      )}

      {isFullscreen ? (
        <StudyFullscreen
          timer={ownTimer}
          view={clockView}
          onClosed={closeFullscreen}
          viewToggle={viewToggle}
          status={status}
        >
          {renderControls(false)}
          {messages}
        </StudyFullscreen>
      ) : null}

      <ConfirmActionModal
        visible={isDiscarding && ownTimer !== null}
        title="Descartar este tempo?"
        message="O tempo do cronômetro não será registrado."
        confirmLabel="Descartar"
        isLoading={false}
        onCancel={() => setIsDiscarding(false)}
        onConfirm={() => {
          discard();
          setIsDiscarding(false);
        }}
      />
      <ConfirmActionModal
        visible={toDelete !== null}
        title="Excluir sessão?"
        message={
          toDelete
            ? `${formatStudyTime(toDelete.durationSeconds)} de estudo em ${label} deixarão de contar nos totais.`
            : ''
        }
        isLoading={isDeleting}
        onCancel={() => setToDelete(null)}
        onConfirm={() => void handleDelete()}
      />
    </View>
  );
}
