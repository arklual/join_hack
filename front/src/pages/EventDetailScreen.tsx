import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router';
import apiClient from '../api/client';
import {
  INTEREST_LABELS,
  type InterestType,
  type EventDetail,
  type EventGroup,
  type CreateGroupRequest,
  type JoinGroupResponse,
} from '../types';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Chip from '@mui/material/Chip';
import Card from '@mui/material/Card';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import Slider from '@mui/material/Slider';
import Alert from '@mui/material/Alert';
import AvatarGroup from '@mui/material/AvatarGroup';
import Avatar from '@mui/material/Avatar';
import LinearProgress from '@mui/material/LinearProgress';
import Skeleton from '@mui/material/Skeleton';
import CircularProgress from '@mui/material/CircularProgress';

import ArrowBackOutlined from '@mui/icons-material/ArrowBackOutlined';
import FavoriteOutlined from '@mui/icons-material/FavoriteOutlined';
import FavoriteBorderOutlined from '@mui/icons-material/FavoriteBorderOutlined';
import AddOutlined from '@mui/icons-material/AddOutlined';
import { getTagChipSx } from '../components/tagChipStyles';

// ── Create Group Modal ────────────────────────────────────────────────────────

interface CreateGroupModalProps {
  eventId: number;
  onClose: () => void;
  onCreated: (group: EventGroup) => void;
}

function CreateGroupModal({ eventId, onClose, onCreated }: CreateGroupModalProps) {
  const [title, setTitle] = useState('');
  const [maxSize, setMaxSize] = useState(5);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    const payload: CreateGroupRequest = {
      maxSize,
      ...(title.trim() ? { title: title.trim() } : {}),
    };

    try {
      const resp = await apiClient.post<EventGroup>(`/events/${eventId}/groups`, payload);
      onCreated(resp.data);
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string }; status?: number } };
      if (axiosErr.response?.status === 409) {
        setError('Вы уже состоите в группе на это мероприятие');
      } else if (axiosErr.response?.status === 422) {
        setError('Нельзя создать группу на прошедшее мероприятие');
      } else {
        setError(axiosErr.response?.data?.message ?? 'Не удалось создать группу');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>Создать группу</DialogTitle>
      <DialogContent>
        <Box component="form" id="create-group-form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
          <TextField
            label="Название группы (необязательно)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Например: Идём вместе!"
            inputProps={{ maxLength: 100 }}
            fullWidth
            variant="outlined"
          />

          <Box>
            <Typography variant="body2" sx={{ mb: 1 }}>
              Максимальный размер: <strong>{maxSize}</strong> человек
            </Typography>
            <Slider
              value={maxSize}
              onChange={(_, value) => setMaxSize(value as number)}
              min={3}
              max={20}
              step={1}
              marks={[
                { value: 3, label: '3' },
                { value: 20, label: '20' },
              ]}
              valueLabelDisplay="auto"
            />
          </Box>

          {error && <Alert severity="error">{error}</Alert>}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} variant="text" sx={{ textTransform: 'none' }}>
          Отмена
        </Button>
        <Button
          type="submit"
          form="create-group-form"
          variant="filled"
          disabled={submitting}
          sx={{ textTransform: 'none' }}
        >
          {submitting ? 'Создаём...' : 'Создать группу'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// ── Groups Section ────────────────────────────────────────────────────────────

interface GroupsSectionProps {
  eventId: number;
}

function GroupsSection({ eventId }: GroupsSectionProps) {
  const navigate = useNavigate();
  const [groups, setGroups] = useState<EventGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [joiningId, setJoiningId] = useState<number | null>(null);
  const [joinError, setJoinError] = useState('');

  useEffect(() => {
    fetchGroups();
  }, [eventId]);

  async function fetchGroups() {
    setLoading(true);
    setError('');
    try {
      const resp = await apiClient.get<{
        content: EventGroup[];
        totalElements: number;
      }>(`/events/${eventId}/groups`, { params: { size: 3 } });
      setGroups(resp.data.content ?? []);
    } catch {
      setError('Не удалось загрузить группы. Попробуй ещё раз.');
    } finally {
      setLoading(false);
    }
  }

  async function handleJoin(groupId: number) {
    setJoiningId(groupId);
    setJoinError('');
    try {
      const resp = await apiClient.post<JoinGroupResponse>(`/groups/${groupId}/join`);
      navigate(`/groups/${resp.data.groupId}`);
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string }; status?: number } };
      if (axiosErr.response?.status === 409) {
        setJoinError('Вы уже состоите в группе на это мероприятие');
      } else {
        setJoinError(axiosErr.response?.data?.message ?? 'Не удалось вступить в группу');
      }
    } finally {
      setJoiningId(null);
    }
  }

  function handleGroupCreated(group: EventGroup) {
    setShowModal(false);
    navigate(`/groups/${group.id}`);
  }

  return (
    <Box sx={{ mt: 1, pt: 2, borderTop: 1, borderColor: 'divider' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
        <Typography variant="h6">
          {loading ? 'Открытые группы' : `Открытые группы${groups.length ? ` (${groups.length})` : ''}`}
        </Typography>
        <Button
          variant="tonal"
          startIcon={<AddOutlined />}
          onClick={() => setShowModal(true)}
          sx={{ textTransform: 'none', borderRadius: 5 }}
        >
          Создать
        </Button>
      </Box>

      {loading && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {[0, 1].map((i) => (
            <Skeleton key={i} variant="rounded" height={80} sx={{ borderRadius: 3 }} />
          ))}
        </Box>
      )}

      {error && !loading && (
        <Box sx={{ textAlign: 'center', py: 1.5 }}>
          <Typography variant="body2" color="error" sx={{ mb: 1 }}>
            {error}
          </Typography>
          <Button variant="outlined" onClick={fetchGroups} sx={{ textTransform: 'none', borderRadius: 4 }}>
            Повторить
          </Button>
        </Box>
      )}

      {!loading && !error && groups.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 2 }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
            Стань первым! Создай компанию.
          </Typography>
          <Button
            variant="filled"
            onClick={() => setShowModal(true)}
            sx={{ textTransform: 'none', borderRadius: 6 }}
          >
            Создать группу
          </Button>
        </Box>
      )}

      {!loading && !error && groups.length > 0 && (
        <>
          <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'flex', flexDirection: 'column', gap: 1.5, pb: 2 }}>
            {groups.map((group, index) => (
              <Card
                key={group.id}
                variant="outlined"
                component="li"
                sx={{
                  p: 1.5,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1,
                  borderRadius: 3,
                  animation: 'fadeInUp 0.35s ease-out both',
                  animationDelay: `${index * 0.08}s`,
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Typography variant="subtitle2">
                    {group.title ?? `Группа #${group.id}`}
                  </Typography>
                  <Typography variant="caption" color="primary" fontWeight={600}>
                    {group.currentSize}/{group.maxSize} чел.
                  </Typography>
                </Box>

                {group.memberPreviews && group.memberPreviews.length > 0 && (
                  <AvatarGroup max={3} sx={{ justifyContent: 'flex-start' }}>
                    {group.memberPreviews.slice(0, 3).map((member) => (
                      <Avatar key={member.id} src={member.photo ?? undefined} alt={member.firstName} sx={{ width: 28, height: 28, fontSize: '0.75rem' }}>
                        {member.firstName.charAt(0)}
                      </Avatar>
                    ))}
                  </AvatarGroup>
                )}

                <LinearProgress
                  variant="determinate"
                  value={(group.currentSize / group.maxSize) * 100}
                  sx={{ borderRadius: 1, height: 4 }}
                />

                <Button
                  variant="filled"
                  size="small"
                  disabled={joiningId === group.id}
                  onClick={() => handleJoin(group.id)}
                  sx={{ alignSelf: 'flex-end', textTransform: 'none', borderRadius: 4 }}
                >
                  {joiningId === group.id ? 'Вступаем...' : 'Вступить'}
                </Button>
              </Card>
            ))}
          </Box>

          {joinError && (
            <Alert severity="error" sx={{ mb: 1 }}>
              {joinError}
            </Alert>
          )}
        </>
      )}

      {showModal && (
        <CreateGroupModal
          eventId={eventId}
          onClose={() => setShowModal(false)}
          onCreated={handleGroupCreated}
        />
      )}
    </Box>
  );
}

// ── Main Screen ───────────────────────────────────────────────────────────────

export default function EventDetailScreen() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  // Use liked state passed from EventCard/LikesScreen via navigation state
  const passedLiked = (location.state as { liked?: boolean } | null)?.liked ?? false;

  const [event, setEvent] = useState<EventDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [liked, setLiked] = useState(passedLiked);
  const [likeLoading, setLikeLoading] = useState(false);
  const [showUnlikeConfirm, setShowUnlikeConfirm] = useState(false);
  const [heartAnim, setHeartAnim] = useState(false);

  useEffect(() => {
    async function fetchEvent() {
      setLoading(true);
      setError('');

      try {
        const response = await apiClient.get<EventDetail>(`/events/${id}`);
        setEvent(response.data);
        // Update liked state from server (authoritative source)
        setLiked(response.data.liked);
      } catch {
        setError('Не удалось загрузить событие');
      } finally {
        setLoading(false);
      }
    }

    fetchEvent();
  }, [id]);

  function handleLikeClick() {
    if (likeLoading || !event) {
      return;
    }

    // If unliking and there's a match, show confirmation dialog
    if (liked && event.hasMatch) {
      setShowUnlikeConfirm(true);
      return;
    }

    performLikeToggle();
  }

  async function performLikeToggle() {
    if (likeLoading || !event) {
      return;
    }

    setLikeLoading(true);
    const newLiked = !liked;

    try {
      if (newLiked) {
        await apiClient.post(`/events/${event.id}/like`);
      } else {
        await apiClient.delete(`/events/${event.id}/like`);
      }
      setLiked(newLiked);
      if (newLiked) {
        setHeartAnim(true);
        setTimeout(() => setHeartAnim(false), 400);
      }
      if (!newLiked) {
        setEvent((prev) => prev ? { ...prev, hasMatch: false } : prev);
      }
    } catch {
      // Revert on error — keep current state
    } finally {
      setLikeLoading(false);
    }
  }

  function handleConfirmUnlike() {
    setShowUnlikeConfirm(false);
    performLikeToggle();
  }

  function handleBuyTicket() {
    if (!event?.ticketUrl) {
      return;
    }

    window.open(event.ticketUrl, '_blank', 'noopener,noreferrer');
  }

  function handleBack() {
    navigate(-1);
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 6, gap: 2 }}>
          <CircularProgress />
          <Typography variant="body2" color="text.secondary">Загрузка...</Typography>
        </Box>
      </Box>
    );
  }

  if (error || !event) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 6, px: 2, gap: 1.5 }}>
          <Alert severity="error" sx={{ width: '100%', maxWidth: 360 }}>
            {error || 'Событие не найдено'}
          </Alert>
          <Button variant="outlined" onClick={handleBack} sx={{ textTransform: 'none', borderRadius: 5 }}>
            Назад
          </Button>
        </Box>
      </Box>
    );
  }

  const typeLabel = INTEREST_LABELS[event.type as InterestType] ?? event.type;
  const formattedPrice = event.price == null || event.price === 0 ? 'бесплатно' : `${event.price} \u20BD`;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
      <IconButton
        onClick={handleBack}
        aria-label="Назад"
        sx={{
          position: 'fixed',
          top: 'calc(env(safe-area-inset-top, 0px) + 12px)',
          left: 12,
          zIndex: (theme) => theme.zIndex.appBar,
          bgcolor: 'rgba(18, 18, 18, 0.56)',
          color: '#fff',
          backdropFilter: 'blur(12px)',
          '&:hover': { bgcolor: 'rgba(18, 18, 18, 0.72)' },
        }}
      >
        <ArrowBackOutlined />
      </IconButton>

      <Box sx={{ position: 'relative', width: '100%', aspectRatio: '16 / 9', overflow: 'hidden', bgcolor: 'surfaceVariant.main' }}>
        {event.imageUrl ? (
          <Box
            component="img"
            src={event.imageUrl}
            alt={event.title}
            sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', animation: 'fadeIn 0.5s ease-out' }}
          />
        ) : (
          <Box sx={{ width: '100%', height: '100%', bgcolor: 'surfaceVariant.main' }} />
        )}
      </Box>

      {/* Content */}
      <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5, animation: 'fadeInUp 0.4s ease-out' }}>
        <Typography variant="h5" fontWeight={700} sx={{ lineHeight: 1.3 }}>
          {event.title}
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          <Chip
            label={typeLabel}
            size="small"
            sx={getTagChipSx(typeLabel)}
          />
          <Typography variant="body2" color="text.secondary">
            {event.eventDate} {event.eventTime}
          </Typography>
        </Box>

        <Chip
          label={formattedPrice}
          size="small"
          variant="outlined"
          sx={{ alignSelf: 'flex-start', fontWeight: 600 }}
        />

        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6, whiteSpace: 'pre-line' }}>
          {event.description}
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: 1, pb: 3 }}>
          {event.ticketUrl && (
            <Button
              variant="filled"
              onClick={handleBuyTicket}
              sx={{ flex: 1, textTransform: 'none', borderRadius: 6, py: 1.2, fontWeight: 600 }}
            >
              Купить билет
            </Button>
          )}
          <IconButton
            onClick={handleLikeClick}
            aria-label={liked ? 'Unlike' : 'Like'}
            disabled={likeLoading}
            sx={{
              border: 2,
              borderStyle: 'solid',
              borderColor: liked ? 'error.main' : 'divider',
              color: liked ? 'error.main' : 'text.secondary',
              flexShrink: 0,
              transition: 'transform 0.15s, border-color 0.2s',
              '&:hover': { transform: 'scale(1.1)' },
            }}
          >
            {liked ? (
              <FavoriteOutlined sx={heartAnim ? { animation: 'heartPop 0.4s ease-out' } : undefined} />
            ) : (
              <FavoriteBorderOutlined />
            )}
          </IconButton>
        </Box>

        {/* Groups section */}
        <GroupsSection eventId={event.id} />
      </Box>

      <Dialog open={showUnlikeConfirm} onClose={() => setShowUnlikeConfirm(false)} maxWidth="xs">
        <DialogTitle>Убрать лайк?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            У вас есть метч на это мероприятие. Если вы уберёте лайк, чат метча будет удалён.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowUnlikeConfirm(false)} sx={{ textTransform: 'none' }}>Отмена</Button>
          <Button onClick={handleConfirmUnlike} color="error" sx={{ textTransform: 'none' }}>Убрать лайк</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
