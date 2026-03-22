import { useState, useEffect, useRef, useCallback } from 'react';
import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import CircularProgress from '@mui/material/CircularProgress';
import apiClient from '../api/client';

interface University {
  id: number;
  name: string;
  city: string;
}

interface UniversitySelectProps {
  value: string;
  universityId: number | null;
  onChange: (universityName: string, universityId: number | null) => void;
  city?: string;
  error?: string;
  id?: string;
  className?: string;
  label?: string;
}

export default function UniversitySelect({
  value,
  universityId,
  onChange,
  city,
  error,
  id,
  label,
}: UniversitySelectProps) {
  const [inputValue, setInputValue] = useState(value);
  const [options, setOptions] = useState<University[]>([]);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  const fetchUniversities = useCallback(async (cityParam?: string) => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (cityParam?.trim()) {
        params.city = cityParam.trim();
      }
      const response = await apiClient.get<University[]>('/universities', { params });
      setOptions(response.data);
    } catch {
      setOptions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Re-fetch when city changes
  useEffect(() => {
    fetchUniversities(city);
  }, [city, fetchUniversities]);

  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  const selectedUniversity = options.find((u) => u.id === universityId) ?? null;

  return (
    <Autocomplete
      id={id}
      freeSolo
      options={options}
      getOptionLabel={(option) =>
        typeof option === 'string' ? option : option.name
      }
      value={selectedUniversity}
      inputValue={inputValue}
      loading={loading}
      loadingText="Загрузка..."
      noOptionsText={inputValue.trim() ? 'ВУЗ не найден' : 'Нет данных'}
      filterOptions={(opts, state) => {
        const trimmed = state.inputValue.trim().toLowerCase();
        if (!trimmed) return opts;
        return opts.filter((u) => u.name.toLowerCase().includes(trimmed));
      }}
      onInputChange={(_event, newInputValue, reason) => {
        setInputValue(newInputValue);

        if (reason === 'input') {
          if (newInputValue !== value) {
            onChange('', null);
          }
        }
      }}
      onChange={(_event, newValue) => {
        if (newValue && typeof newValue !== 'string') {
          setInputValue(newValue.name);
          onChange(newValue.name, newValue.id);
        } else if (newValue === null) {
          setInputValue('');
          onChange('', null);
        }
      }}
      onOpen={() => {
        fetchUniversities(city);
      }}
      isOptionEqualToValue={(option, val) => option.id === val.id}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          placeholder="Начните вводить название ВУЗа..."
          error={!!error}
          helperText={error}
          variant="outlined"
          size="small"
          InputProps={{
            ...params.InputProps,
            endAdornment: (
              <>
                {loading ? <CircularProgress color="inherit" size={20} /> : null}
                {params.InputProps.endAdornment}
              </>
            ),
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: '12px',
              bgcolor: 'surfaceContainerHigh.main',
              '& fieldset': {
                borderColor: error ? 'error.main' : 'outline.main',
              },
              '&:hover fieldset': {
                borderColor: error ? 'error.main' : 'primary.main',
              },
              '&.Mui-focused fieldset': {
                borderColor: error ? 'error.main' : 'primary.main',
              },
            },
            '& .MuiOutlinedInput-input': {
              color: 'onSurface.main',
            },
          }}
        />
      )}
      sx={{
        width: '100%',
        '& .MuiAutocomplete-paper': {
          bgcolor: 'surfaceContainer.main',
          borderRadius: '12px',
        },
      }}
    />
  );
}
