import { useState, useEffect, useCallback, useRef, type ChangeEvent, type FormEvent } from 'react';
import {
  Box,
  Typography,
  Avatar,
  Card,
  List,
  ListItem,
  ListItemText,
  Chip,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Snackbar,
  CircularProgress,
  IconButton,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import { CameraAltOutlined, InfoOutlined, ExpandMore } from '@mui/icons-material';
import apiClient from '../api/client';
import { ALL_INTERESTS, INTEREST_LABELS, type InterestType } from '../types';
import type { UserProfile } from '../types';
import CitySelect from '../components/CitySelect';
import UniversitySelect from '../components/UniversitySelect';
import { getTagChipSx } from '../components/tagChipStyles';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const GENDER_LABELS: Record<string, string> = {
  MALE: 'Мужской',
  FEMALE: 'Женский',
  male: 'Мужской',
  female: 'Женский',
};

interface FormErrors {
  email?: string;
  firstName?: string;
  city?: string;
  age?: string;
  interests?: string;
}

function validateProfile(data: UserProfile): FormErrors {
  const errors: FormErrors = {};

  if (data.email.trim() && !EMAIL_REGEX.test(data.email.trim())) {
    errors.email = 'Некорректный формат email';
  }

  if (!data.firstName.trim()) {
    errors.firstName = 'Введите имя';
  }

  if (!data.city.trim()) {
    errors.city = 'Введите город';
  }

  if (!data.age || data.age < 1 || data.age > 150) {
    errors.age = 'Введите корректный возраст';
  }

  if (data.interests.length === 0) {
    errors.interests = 'Выберите хотя бы один интерес';
  }

  return errors;
}

export default function ProfileScreen() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [editData, setEditData] = useState<UserProfile | null>(null);
  const [formErrors, setFormErrors] = useState<FormErrors>({});
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState('');
  const [toast, setToast] = useState('');
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await apiClient.get<UserProfile>('/users/me/profile');
      setProfile(response.data);
    } catch {
      setError('Не удалось загрузить профиль.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  function showToast(message: string) {
    setToast(message);
  }

  function handleStartEdit() {
    if (!profile) {
      return;
    }
    setEditData({ ...profile, interests: [...profile.interests] });
    setPhotoPreview(null);
    setPhotoFile(null);
    setFormErrors({});
    setServerError('');
    setEditMode(true);
  }

  function handleCancelEdit() {
    setEditMode(false);
    setEditData(null);
    setFormErrors({});
    setServerError('');
    if (photoPreview) {
      URL.revokeObjectURL(photoPreview);
    }
    setPhotoPreview(null);
    setPhotoFile(null);
  }

  function handleFieldChange(e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    if (!editData) {
      return;
    }
    const { name, value } = e.target;
    setEditData({ ...editData, [name]: name === 'age' ? Number(value) || 0 : value });
    setFormErrors((prev) => ({ ...prev, [name]: undefined }));
    setServerError('');
  }

  function handleInterestToggle(interest: InterestType) {
    if (!editData) {
      return;
    }
    const exists = editData.interests.includes(interest);
    const updated = exists
      ? editData.interests.filter((i) => i !== interest)
      : [...editData.interests, interest];
    setEditData({ ...editData, interests: updated });
    setFormErrors((prev) => ({ ...prev, interests: undefined }));
  }

  function handlePhotoSelect(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    if (photoPreview) {
      URL.revokeObjectURL(photoPreview);
    }
    if (file) {
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
    } else {
      setPhotoFile(null);
      setPhotoPreview(null);
    }
  }

  function handlePhotoClick() {
    fileInputRef.current?.click();
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();

    if (!editData) {
      return;
    }

    setServerError('');
    const errors = validateProfile(editData);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setSaving(true);

    try {
      if (photoFile) {
        const photoFormData = new FormData();
        photoFormData.append('photo', photoFile);
        await apiClient.post('/users/me/photo', photoFormData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      const response = await apiClient.put<UserProfile>('/users/me/profile', {
        email: editData.email?.trim() || '',
        city: editData.city.trim(),
        firstName: editData.firstName.trim(),
        lastName: editData.lastName?.trim() || null,
        gender: editData.gender,
        age: editData.age,
        interests: editData.interests,
        telegramChannel: editData.telegramChannel?.trim() || null,
        status: editData.status?.trim() || null,
        bio: editData.bio?.trim() || null,
        universityId: editData.universityId ?? null,
      });

      setProfile(response.data);
      setEditMode(false);
      setEditData(null);
      if (photoPreview) {
        URL.revokeObjectURL(photoPreview);
      }
      setPhotoPreview(null);
      setPhotoFile(null);
      showToast('Профиль сохранен!');
    } catch (err: unknown) {
      const message = extractErrorMessage(err);
      setServerError(message);
    } finally {
      setSaving(false);
    }
  }

  // ===== Loading State =====
  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          p: 6,
          minHeight: 'calc(100vh - var(--tab-bar-height, 0px) - var(--safe-area-bottom, 0px))',
        }}
      >
        <CircularProgress size={32} sx={{ mb: 1.5 }} />
        <Typography variant="body2" sx={{ color: 'onSurfaceVariant.main' }}>
          Загрузка профиля...
        </Typography>
      </Box>
    );
  }

  // ===== Error State =====
  if (error && !profile) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          p: 6,
          minHeight: 'calc(100vh - var(--tab-bar-height, 0px) - var(--safe-area-bottom, 0px))',
        }}
      >
        <Alert severity="error" sx={{ mb: 2, width: '100%', maxWidth: 400 }}>
          {error}
        </Alert>
        <Button variant="outlined" onClick={loadProfile} sx={{ borderRadius: 5, px: 3 }}>
          Повторить
        </Button>
      </Box>
    );
  }

  if (!profile) {
    return null;
  }

  const displayPhoto = photoPreview ?? profile.photo ?? null;

  // ===== Edit Mode =====
  if (editMode && editData) {
    return (
      <Box sx={{ p: 2, maxWidth: 480, mx: 'auto' }}>
        <Snackbar
          open={!!toast}
          autoHideDuration={3000}
          onClose={() => setToast('')}
          anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        >
          <Alert severity="success" onClose={() => setToast('')} sx={{ width: '100%' }}>
            {toast}
          </Alert>
        </Snackbar>

        <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>
          Редактирование
        </Typography>

        {serverError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {serverError}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSave} noValidate sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {/* Photo Section */}
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, mb: 1 }}>
            <Box sx={{ position: 'relative' }}>
              <Avatar
                src={displayPhoto ?? undefined}
                sx={{
                  width: 96,
                  height: 96,
                  fontSize: '2.5rem',
                  fontWeight: 600,
                  bgcolor: 'primaryContainer.main',
                  color: 'onPrimaryContainer.main',
                }}
              >
                {editData.firstName.charAt(0).toUpperCase()}
              </Avatar>
              <IconButton
                onClick={handlePhotoClick}
                sx={{
                  position: 'absolute',
                  bottom: -4,
                  right: -4,
                  width: 32,
                  height: 32,
                  bgcolor: 'primary.main',
                  color: 'onPrimary.main',
                  border: 2,
                  borderColor: 'surface.main',
                  '&:hover': { bgcolor: 'primary.dark' },
                }}
              >
                <CameraAltOutlined sx={{ fontSize: 16 }} />
              </IconButton>
            </Box>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handlePhotoSelect}
            />
          </Box>

          <TextField
            label="Email (необязательно)"
            name="email"
            type="email"
            value={editData.email}
            onChange={handleFieldChange}
            error={!!formErrors.email}
            helperText={formErrors.email}
            autoComplete="email"
            placeholder="example@mail.com"
            fullWidth
            size="small"
          />

          <TextField
            label="Имя"
            name="firstName"
            value={editData.firstName}
            onChange={handleFieldChange}
            error={!!formErrors.firstName}
            helperText={formErrors.firstName}
            autoComplete="given-name"
            fullWidth
            size="small"
          />

          <TextField
            label="Фамилия"
            name="lastName"
            value={editData.lastName ?? ''}
            onChange={handleFieldChange}
            autoComplete="family-name"
            fullWidth
            size="small"
          />

          <Box>
            <CitySelect
              id="prof-city"
              value={editData.city}
              onChange={(city) => {
                setEditData((prev) =>
                  prev ? { ...prev, city, universityId: null, universityName: '' } : prev
                );
                setFormErrors((prev) => ({ ...prev, city: undefined }));
                setServerError('');
              }}
              error={formErrors.city}
            />
          </Box>

          <Box>
            <UniversitySelect
              id="prof-university"
              label="ВУЗ (необязательно)"
              value={editData.universityName ?? ''}
              universityId={editData.universityId ?? null}
              onChange={(universityName, universityId) => {
                setEditData((prev) =>
                  prev ? { ...prev, universityName, universityId } : prev
                );
              }}
              city={editData.city}
            />
          </Box>

          <FormControl fullWidth size="small">
            <InputLabel>Пол</InputLabel>
            <Select
              name="gender"
              value={editData.gender}
              label="Пол"
              onChange={(e) => {
                if (!editData) return;
                setEditData({ ...editData, gender: e.target.value });
                setServerError('');
              }}
            >
              <MenuItem value="" disabled>Выберите пол</MenuItem>
              <MenuItem value="MALE">Мужской</MenuItem>
              <MenuItem value="FEMALE">Женский</MenuItem>
            </Select>
          </FormControl>

          <TextField
            label="Возраст"
            name="age"
            type="number"
            inputProps={{ min: 1, max: 150 }}
            value={editData.age || ''}
            onChange={handleFieldChange}
            error={!!formErrors.age}
            helperText={formErrors.age}
            fullWidth
            size="small"
          />

          {/* Interests */}
          <Box>
            <Typography variant="body2" sx={{ color: 'onSurfaceVariant.main', mb: 1 }}>
              Интересы
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
              {ALL_INTERESTS.map((interest) => {
                const selected = editData.interests.includes(interest);
                return (
                  <Chip
                    key={interest}
                    label={INTEREST_LABELS[interest]}
                    clickable
                    onClick={() => handleInterestToggle(interest)}
                    sx={getTagChipSx(interest, { selected, clickable: true })}
                  />
                );
              })}
            </Box>
            {formErrors.interests && (
              <Typography variant="caption" sx={{ color: 'error.main', mt: 0.5, display: 'block' }}>
                {formErrors.interests}
              </Typography>
            )}
          </Box>

          <TextField
            label="Telegram канал"
            name="telegramChannel"
            placeholder="@channel"
            value={editData.telegramChannel ?? ''}
            onChange={handleFieldChange}
            fullWidth
            size="small"
          />

          <TextField
            label="Статус"
            name="status"
            placeholder="Ваш статус"
            value={editData.status ?? ''}
            onChange={handleFieldChange}
            fullWidth
            size="small"
          />

          <TextField
            label="О себе"
            name="bio"
            placeholder="Расскажите о себе"
            value={editData.bio ?? ''}
            onChange={handleFieldChange}
            multiline
            rows={3}
            fullWidth
            size="small"
          />

          {/* Actions */}
          <Box sx={{ display: 'flex', gap: 1.5, mt: 1 }}>
            <Button
              variant="outlined"
              onClick={handleCancelEdit}
              sx={{ flex: 1, borderRadius: 3, py: 1.5, textTransform: 'none', fontWeight: 600, fontSize: '1rem' }}
            >
              Отмена
            </Button>
            <Button
              type="submit"
              variant="filled"
              disabled={saving}
              sx={{ flex: 1, borderRadius: 3, py: 1.5, textTransform: 'none', fontWeight: 600, fontSize: '1rem' }}
            >
              {saving ? 'Сохранение...' : 'Сохранить'}
            </Button>
          </Box>
        </Box>
      </Box>
    );
  }

  // ===== View Mode =====
  return (
    <Box sx={{ p: 2, maxWidth: 480, mx: 'auto' }}>
      <Snackbar
        open={!!toast}
        autoHideDuration={3000}
        onClose={() => setToast('')}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert severity="success" onClose={() => setToast('')} sx={{ width: '100%' }}>
          {toast}
        </Alert>
      </Snackbar>

      {/* Profile Header */}
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3, animation: 'fadeInUp 0.4s ease-out' }}>
        <Avatar
          src={profile.photo ?? undefined}
          sx={{
            width: 96,
            height: 96,
            fontSize: '2.5rem',
            fontWeight: 600,
            mb: 1.5,
            bgcolor: 'primaryContainer.main',
            color: 'onPrimaryContainer.main',
          }}
        >
          {profile.firstName.charAt(0).toUpperCase()}
        </Avatar>
        <Typography variant="h5" sx={{ fontWeight: 700, textAlign: 'center' }}>
          {profile.firstName}{profile.lastName ? ` ${profile.lastName}` : ''}
        </Typography>
        {profile.status && (
          <Typography variant="body2" sx={{ color: 'onSurfaceVariant.main', mt: 0.5, textAlign: 'center' }}>
            {profile.status}
          </Typography>
        )}
      </Box>

      {/* Info Section */}
      <Card variant="outlined" sx={{ mb: 3, borderRadius: 3, borderColor: 'outlineVariant.main', animation: 'fadeInUp 0.4s ease-out both', animationDelay: '0.1s' }}>
        <List disablePadding>
          <ListItem divider sx={{ borderColor: 'outlineVariant.main' }}>
            <ListItemText
              primary="Email"
              secondary={
                profile.email || (
                  <Typography component="span" variant="body2" sx={{ fontStyle: 'italic', color: 'onSurfaceVariant.main' }}>
                    Не указан — добавьте в настройках
                  </Typography>
                )
              }
              primaryTypographyProps={{ variant: 'caption', color: 'onSurfaceVariant.main' }}
              secondaryTypographyProps={{ variant: 'body2', color: 'onSurface.main' }}
            />
          </ListItem>
          <ListItem divider sx={{ borderColor: 'outlineVariant.main' }}>
            <ListItemText
              primary="Город"
              secondary={profile.city}
              primaryTypographyProps={{ variant: 'caption', color: 'onSurfaceVariant.main' }}
              secondaryTypographyProps={{ variant: 'body2', color: 'onSurface.main' }}
            />
          </ListItem>
          {profile.universityName && (
            <ListItem divider sx={{ borderColor: 'outlineVariant.main' }}>
              <ListItemText
                primary="ВУЗ"
                secondary={profile.universityName}
                primaryTypographyProps={{ variant: 'caption', color: 'onSurfaceVariant.main' }}
                secondaryTypographyProps={{ variant: 'body2', color: 'onSurface.main' }}
              />
            </ListItem>
          )}
          <ListItem divider sx={{ borderColor: 'outlineVariant.main' }}>
            <ListItemText
              primary="Пол"
              secondary={GENDER_LABELS[profile.gender] ?? profile.gender}
              primaryTypographyProps={{ variant: 'caption', color: 'onSurfaceVariant.main' }}
              secondaryTypographyProps={{ variant: 'body2', color: 'onSurface.main' }}
            />
          </ListItem>
          <ListItem divider={!!profile.telegramChannel} sx={{ borderColor: 'outlineVariant.main' }}>
            <ListItemText
              primary="Возраст"
              secondary={profile.age}
              primaryTypographyProps={{ variant: 'caption', color: 'onSurfaceVariant.main' }}
              secondaryTypographyProps={{ variant: 'body2', color: 'onSurface.main' }}
            />
          </ListItem>
          {profile.telegramChannel && (
            <ListItem>
              <ListItemText
                primary="Telegram"
                secondary={profile.telegramChannel}
                primaryTypographyProps={{ variant: 'caption', color: 'onSurfaceVariant.main' }}
                secondaryTypographyProps={{ variant: 'body2', color: 'onSurface.main' }}
              />
            </ListItem>
          )}
        </List>
      </Card>

      {/* Bio Section */}
      {profile.bio && (
        <Card variant="outlined" sx={{ mb: 3, borderRadius: 3, p: 2, borderColor: 'outlineVariant.main', animation: 'fadeInUp 0.4s ease-out both', animationDelay: '0.15s' }}>
          <Typography variant="caption" sx={{ color: 'onSurfaceVariant.main', display: 'block', mb: 0.5 }}>
            О себе
          </Typography>
          <Typography variant="body2" sx={{ lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
            {profile.bio}
          </Typography>
        </Card>
      )}

      {/* Interests */}
      {profile.interests.length > 0 && (
        <Box sx={{ mb: 3, animation: 'fadeInUp 0.4s ease-out both', animationDelay: '0.2s' }}>
          <Typography variant="caption" sx={{ color: 'onSurfaceVariant.main', display: 'block', mb: 1 }}>
            Интересы
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
            {profile.interests.map((interest) => (
              <Chip
                key={interest}
                label={INTEREST_LABELS[interest] ?? interest}
                size="small"
                sx={getTagChipSx(interest)}
              />
            ))}
          </Box>
        </Box>
      )}

      {/* Edit Button */}
      <Button
        variant="filled"
        fullWidth
        onClick={handleStartEdit}
        sx={{
          borderRadius: 3,
          py: 1.5,
          textTransform: 'none',
          fontWeight: 600,
          fontSize: '1rem',
          animation: 'fadeInUp 0.4s ease-out both',
          animationDelay: '0.25s',
          transition: 'transform 0.15s ease',
          '&:active': { transform: 'scale(0.97)' },
        }}
      >
        Редактировать
      </Button>

      {/* How to use JOIN */}
      <Accordion
        variant="outlined"
        sx={{ mt: 2, borderRadius: '12px !important', '&:before': { display: 'none' } }}
        disableGutters
      >
        <AccordionSummary expandIcon={<ExpandMore />}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <InfoOutlined sx={{ color: 'primary.main' }} />
            <Typography sx={{ fontWeight: 600, fontSize: '0.95rem', color: 'primary.main' }}>
              Как пользоваться сервисом JOIN?
            </Typography>
          </Box>
        </AccordionSummary>
        <AccordionDetails>
          <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.5 }}>
            1. Ищите мероприятия в Афише<br />
            2. Лайкайте понравившиеся<br />
            3. Если кто-то тоже лайкнет — появится чат!
          </Typography>
        </AccordionDetails>
      </Accordion>
    </Box>
  );
}

function extractErrorMessage(error: unknown): string {
  if (
    typeof error === 'object' &&
    error !== null &&
    'response' in error
  ) {
    const resp = (error as { response?: { data?: { message?: string } } }).response;
    if (resp?.data?.message) {
      return resp.data.message;
    }
  }
  return 'Произошла ошибка. Попробуйте ещё раз.';
}
