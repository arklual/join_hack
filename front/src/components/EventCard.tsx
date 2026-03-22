import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { INTEREST_LABELS, type InterestType } from '../types';
import type { EventCard as EventCardType } from '../types';
import apiClient from '../api/client';
import Card from '@mui/material/Card';
import CardMedia from '@mui/material/CardMedia';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import { getTagChipSx } from './tagChipStyles';

interface EventCardProps {
  event: EventCardType;
  onLikeToggle?: (eventId: number, liked: boolean) => void;
}

export default function EventCard({ event, onLikeToggle }: EventCardProps) {
  const navigate = useNavigate();
  const [liked, setLiked] = useState(event.liked);
  const [likeLoading, setLikeLoading] = useState(false);
  const [showUnlikeConfirm, setShowUnlikeConfirm] = useState(false);
  const [heartAnim, setHeartAnim] = useState(false);
  const prevLikedRef = useRef(liked);

  useEffect(() => {
    if (liked && !prevLikedRef.current) {
      setHeartAnim(true);
      const timer = setTimeout(() => setHeartAnim(false), 400);
      return () => clearTimeout(timer);
    }
    prevLikedRef.current = liked;
  }, [liked]);

  function handleCardClick() {
    navigate(`/events/${event.id}`, { state: { liked } });
  }

  function handleLikeClick(e: React.MouseEvent) {
    e.stopPropagation();

    if (likeLoading) {
      return;
    }

    if (liked && event.hasMatch) {
      setShowUnlikeConfirm(true);
      return;
    }

    performLikeToggle();
  }

  async function performLikeToggle() {
    setLikeLoading(true);
    const newLiked = !liked;

    try {
      if (newLiked) {
        await apiClient.post(`/events/${event.id}/like`);
      } else {
        await apiClient.delete(`/events/${event.id}/like`);
      }
      setLiked(newLiked);
      onLikeToggle?.(event.id, newLiked);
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

  const typeLabel = INTEREST_LABELS[event.type as InterestType] ?? event.type;
  const formattedPrice = event.price == null || event.price === 0 ? 'бесплатно' : `${event.price} \u20BD`;

  return (
    <Card
      variant="outlined"
      onClick={handleCardClick}
      role="button"
      tabIndex={0}
      sx={(theme) => ({
        cursor: 'pointer',
        borderRadius: 4,
        bgcolor: theme.palette.surfaceContainerLow.main,
        borderColor: theme.palette.outlineVariant.main,
        overflow: 'hidden',
        transition: 'transform 0.15s, box-shadow 0.15s',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: theme.shadows[4],
        },
      })}
    >
      <Box sx={{ position: 'relative', width: '100%', aspectRatio: '4 / 3' }}>
        {event.imageUrl ? (
          <CardMedia
            component="img"
            image={event.imageUrl}
            alt={event.title}
            loading="lazy"
            sx={{ width: '100%', height: '100%', objectFit: 'cover', animation: 'fadeIn 0.4s ease-out' }}
          />
        ) : (
          <Box
            sx={(theme) => ({
              width: '100%',
              height: '100%',
              bgcolor: theme.palette.surfaceVariant.main,
            })}
          />
        )}

        <Chip
          label={typeLabel}
          size="small"
          sx={{
            position: 'absolute',
            top: 8,
            left: 8,
            fontSize: '0.7rem',
            height: 24,
            ...getTagChipSx(typeLabel),
          }}
        />

        <Chip
          label={formattedPrice}
          size="small"
          sx={(theme) => ({
            position: 'absolute',
            bottom: 8,
            left: 8,
            bgcolor: theme.palette.inverseSurface.main,
            color: theme.palette.inverseOnSurface.main,
            fontWeight: 600,
            fontSize: '0.75rem',
            height: 24,
          })}
        />

        <IconButton
          onClick={handleLikeClick}
          aria-label={liked ? 'Unlike' : 'Like'}
          disabled={likeLoading}
          size="small"
          sx={(theme) => ({
            position: 'absolute',
            bottom: 8,
            right: 8,
            bgcolor: theme.palette.surface.main,
            color: liked ? theme.palette.error.main : theme.palette.onSurfaceVariant.main,
            '&:hover': {
              bgcolor: theme.palette.surfaceContainerHigh.main,
            },
            '&.Mui-disabled': {
              opacity: 0.5,
            },
          })}
        >
          {liked ? (
            <FavoriteIcon
              fontSize="small"
              sx={heartAnim ? { animation: 'heartPop 0.4s ease-out' } : undefined}
            />
          ) : (
            <FavoriteBorderIcon fontSize="small" />
          )}
        </IconButton>
      </Box>

      <CardContent sx={{ py: 1, px: 1.25, '&:last-child': { pb: 1 } }}>
        <Typography
          variant="body2"
          noWrap
          sx={(theme) => ({
            fontSize: '0.78rem',
            color: theme.palette.onSurfaceVariant.main,
            lineHeight: 1.4,
          })}
        >
          <Box
            component="span"
            sx={(theme) => ({ fontWeight: 600, color: theme.palette.tertiary.main })}
          >
            {typeLabel}
          </Box>
          <Box
            component="span"
            sx={(theme) => ({ color: theme.palette.outlineVariant.main, mx: 0.5 })}
          >
            &middot;
          </Box>
          <Box component="span" sx={{ fontWeight: 500 }}>
            {event.title}
          </Box>
          <Box
            component="span"
            sx={(theme) => ({ color: theme.palette.outlineVariant.main, mx: 0.5 })}
          >
            &middot;
          </Box>
          <Box
            component="span"
            sx={(theme) => ({ color: theme.palette.outline.main })}
          >
            {event.eventDate} {event.eventTime}
          </Box>
        </Typography>
      </CardContent>

      <Dialog
        open={showUnlikeConfirm}
        onClose={() => setShowUnlikeConfirm(false)}
        onClick={(e) => e.stopPropagation()}
        maxWidth="xs"
      >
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
    </Card>
  );
}
