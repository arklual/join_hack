import { useState, useEffect, useCallback } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import FavoriteBorderOutlined from '@mui/icons-material/FavoriteBorderOutlined';
import apiClient from '../api/client';
import type { EventCard as EventCardType, PageResponse } from '../types';
import EventCard from '../components/EventCard';

const PAGE_SIZE = 10;

export default function LikesScreen() {
  const [events, setEvents] = useState<EventCardType[]>([]);
  const [page, setPage] = useState(0);
  const [lastPage, setLastPage] = useState(false);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchLikedEvents = useCallback(async (pageNum: number, isLoadMore: boolean) => {
    setLoading(true);
    setError('');

    try {
      const response = await apiClient.get<PageResponse<EventCardType>>('/events/liked', {
        params: {
          page: pageNum,
          size: PAGE_SIZE,
        },
      });
      const data = response.data;

      if (isLoadMore) {
        setEvents((prev) => [...prev, ...data.content]);
      } else {
        setEvents(data.content);
      }
      setLastPage(data.last);
      setPage(data.number);
    } catch {
      setError('Не удалось загрузить избранное');
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLikedEvents(0, false);
  }, [fetchLikedEvents]);

  function handleLoadMore() {
    if (!loading && !lastPage) {
      fetchLikedEvents(page + 1, true);
    }
  }

  function handleLikeToggle(eventId: number, liked: boolean) {
    setEvents((prev) =>
      prev.map((ev) => (ev.id === eventId ? { ...ev, liked } : ev))
    );
  }

  return (
    <Box sx={{ p: 1.5, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      <Typography variant="h5" sx={{ fontWeight: 700 }}>
        Избранное
      </Typography>

      {initialLoading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      )}

      {error && !initialLoading && (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            py: 6,
            px: 2,
            textAlign: 'center',
            gap: 1.5,
          }}
        >
          <Typography variant="body2" color="error">
            {error}
          </Typography>
          <Button variant="outlined" onClick={() => fetchLikedEvents(0, false)}>
            Повторить
          </Button>
        </Box>
      )}

      {!initialLoading && !error && events.length === 0 && (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            py: 6,
            px: 2,
            textAlign: 'center',
            gap: 1.5,
            animation: 'fadeInUp 0.4s ease-out',
          }}
        >
          <FavoriteBorderOutlined sx={{ fontSize: 48, color: 'text.disabled' }} />
          <Typography variant="body2" color="text.secondary">
            Вы ещё не лайкнули ни одного мероприятия
          </Typography>
        </Box>
      )}

      {events.length > 0 && (
        <>
          <Stack
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: 1.5,
              animation: 'fadeInUp 0.35s ease-out',
              '@media (max-width: 320px)': {
                gridTemplateColumns: '1fr',
              },
            }}
          >
            {events.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onLikeToggle={handleLikeToggle}
              />
            ))}
          </Stack>

          {!lastPage && (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
              <Button
                variant="outlined"
                onClick={handleLoadMore}
                disabled={loading}
                sx={{ borderRadius: 6, textTransform: 'none' }}
              >
                {loading ? 'Загрузка...' : 'Загрузить ещё'}
              </Button>
            </Box>
          )}
        </>
      )}
    </Box>
  );
}
