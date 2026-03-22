import { useState, useEffect, useCallback } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Collapse from '@mui/material/Collapse';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import FilterListOutlined from '@mui/icons-material/FilterListOutlined';
import apiClient from '../api/client';
import type { EventCard as EventCardType, EventFilters as EventFiltersType, PageResponse } from '../types';
import SearchBar from '../components/SearchBar';
import EventFiltersPanel from '../components/EventFilters';
import EventCard from '../components/EventCard';

const PAGE_SIZE = 10;

const SESSION_KEY_SEARCH = 'afisha_search';
const SESSION_KEY_FILTERS = 'afisha_filters';
const SESSION_KEY_FILTERS_OPEN = 'afisha_filters_open';

function getStoredSearch(): string {
  return sessionStorage.getItem(SESSION_KEY_SEARCH) ?? '';
}

function getStoredFilters(): EventFiltersType {
  try {
    const stored = sessionStorage.getItem(SESSION_KEY_FILTERS);
    return stored ? (JSON.parse(stored) as EventFiltersType) : {};
  } catch {
    return {};
  }
}

function getStoredFiltersOpen(): boolean {
  return sessionStorage.getItem(SESSION_KEY_FILTERS_OPEN) === 'true';
}

export default function AfishaScreen() {
  const [events, setEvents] = useState<EventCardType[]>([]);
  const [page, setPage] = useState(0);
  const [lastPage, setLastPage] = useState(false);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState<string>(getStoredSearch);
  const [filters, setFilters] = useState<EventFiltersType>(getStoredFilters);
  const [filtersOpen, setFiltersOpen] = useState<boolean>(getStoredFiltersOpen);

  const [recommended, setRecommended] = useState<EventCardType[]>([]);
  const [recommendedLoading, setRecommendedLoading] = useState(false);

  // Persist state to sessionStorage so it survives navigation
  useEffect(() => {
    sessionStorage.setItem(SESSION_KEY_SEARCH, search);
  }, [search]);

  useEffect(() => {
    sessionStorage.setItem(SESSION_KEY_FILTERS, JSON.stringify(filters));
  }, [filters]);

  useEffect(() => {
    sessionStorage.setItem(SESSION_KEY_FILTERS_OPEN, String(filtersOpen));
  }, [filtersOpen]);

  const hasNoFilters =
    !search.trim() &&
    filters.minPrice === undefined &&
    filters.maxPrice === undefined &&
    filters.dateFrom === undefined &&
    filters.dateTo === undefined &&
    (!filters.tagIds || filters.tagIds.length === 0);

  useEffect(() => {
    if (!hasNoFilters) {
      setRecommended([]);
      return;
    }
    let cancelled = false;
    setRecommendedLoading(true);
    apiClient
      .get<EventCardType[]>('/events/recommended', { params: { limit: 6 } })
      .then((res) => {
        if (!cancelled) setRecommended(res.data);
      })
      .catch(() => {
        if (!cancelled) setRecommended([]);
      })
      .finally(() => {
        if (!cancelled) setRecommendedLoading(false);
      });
    return () => { cancelled = true; };
  }, [hasNoFilters]);

  function handleRecommendedLikeToggle(eventId: number, liked: boolean) {
    setRecommended((prev) =>
      prev.map((ev) => (ev.id === eventId ? { ...ev, liked } : ev))
    );
    // Also update in main list if present
    setEvents((prev) =>
      prev.map((ev) => (ev.id === eventId ? { ...ev, liked } : ev))
    );
  }

  const fetchEvents = useCallback(async (pageNum: number, isLoadMore: boolean) => {
    setLoading(true);
    setError('');

    try {
      const params: Record<string, string | number> = {
        page: pageNum,
        size: PAGE_SIZE,
      };

      if (search.trim()) {
        params.search = search.trim();
      }
      if (filters.minPrice !== undefined) {
        params.minPrice = filters.minPrice;
      }
      if (filters.maxPrice !== undefined) {
        params.maxPrice = filters.maxPrice;
      }
      if (filters.dateFrom) {
        params.dateFrom = filters.dateFrom;
      }
      if (filters.dateTo) {
        params.dateTo = filters.dateTo;
      }

      let url = '/events';
      const searchParams = new URLSearchParams();
      for (const [key, value] of Object.entries(params)) {
        searchParams.append(key, String(value));
      }
      if (filters.tagIds && filters.tagIds.length > 0) {
        searchParams.append('tagIds', filters.tagIds.join(','));
      }
      url += '?' + searchParams.toString();

      const response = await apiClient.get<PageResponse<EventCardType>>(url);
      const data = response.data;

      if (isLoadMore) {
        setEvents((prev) => [...prev, ...data.content]);
      } else {
        setEvents(data.content);
      }
      setLastPage(data.last);
      setPage(data.number);
    } catch {
      setError('Не удалось загрузить события');
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  }, [search, filters]);

  useEffect(() => {
    fetchEvents(0, false);
  }, [fetchEvents]);

  function handleLoadMore() {
    if (!loading && !lastPage) {
      fetchEvents(page + 1, true);
    }
  }

  function handleLikeToggle(eventId: number, liked: boolean) {
    setEvents((prev) =>
      prev.map((ev) => (ev.id === eventId ? { ...ev, liked } : ev))
    );
    setRecommended((prev) =>
      prev.map((ev) => (ev.id === eventId ? { ...ev, liked } : ev))
    );
  }

  function handleSearchChange(value: string) {
    setSearch(value);
  }

  function handleFiltersChange(newFilters: EventFiltersType) {
    setFilters(newFilters);
  }

  function handleResetFilters() {
    setSearch('');
    setFilters({});
    sessionStorage.removeItem(SESSION_KEY_SEARCH);
    sessionStorage.removeItem(SESSION_KEY_FILTERS);
  }

  const hasActiveFilters =
    filters.minPrice !== undefined ||
    filters.maxPrice !== undefined ||
    filters.dateFrom !== undefined ||
    filters.dateTo !== undefined ||
    (filters.tagIds && filters.tagIds.length > 0);

  return (
    <Box sx={{ p: 1.5, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 1,
          position: 'sticky',
          top: 0,
          zIndex: 10,
          bgcolor: 'background.default',
          pb: 0.5,
        }}
      >
        <SearchBar value={search} onChange={handleSearchChange} placeholder="Поиск событий..." />
        <Button
          variant="tonal"
          startIcon={<FilterListOutlined />}
          onClick={() => setFiltersOpen((prev) => !prev)}
          sx={{
            alignSelf: 'flex-start',
            borderRadius: 5,
            textTransform: 'none',
            ...(hasActiveFilters && {
              '&::after': {
                content: '""',
                width: 6,
                height: 6,
                borderRadius: '50%',
                bgcolor: 'primary.main',
                ml: 0.75,
              },
            }),
          }}
        >
          {filtersOpen ? 'Скрыть фильтры' : 'Фильтры'}
        </Button>
        <Collapse in={filtersOpen}>
          <EventFiltersPanel
            filters={filters}
            onChange={handleFiltersChange}
            onReset={handleResetFilters}
          />
        </Collapse>
      </Box>

      {!initialLoading && recommended.length > 0 && hasNoFilters && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, animation: 'fadeInUp 0.4s ease-out' }}>
          <Typography variant="subtitle1" fontWeight={600}>
            Рекомендации для вас
          </Typography>
          <Stack
            direction="row"
            sx={{
              overflowX: 'auto',
              gap: 1.5,
              pb: 1,
              '&::-webkit-scrollbar': { display: 'none' },
              scrollbarWidth: 'none',
            }}
          >
            {recommended.map((event) => (
              <Box key={event.id} sx={{ minWidth: 160, maxWidth: 180, flexShrink: 0 }}>
                <EventCard event={event} onLikeToggle={handleRecommendedLikeToggle} />
              </Box>
            ))}
          </Stack>
        </Box>
      )}

      {recommendedLoading && hasNoFilters && !initialLoading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
          <CircularProgress size={24} />
        </Box>
      )}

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
          <Button variant="outlined" onClick={() => fetchEvents(0, false)}>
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
            animation: 'fadeInUp 0.4s ease-out',
          }}
        >
          <Typography variant="body2" color="text.secondary">
            Событий не найдено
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
