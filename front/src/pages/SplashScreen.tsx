import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router';
import { Box, Typography, Button } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import apiClient from '../api/client';

type SplashState = 'loading' | 'error';

export default function SplashScreen() {
  const navigate = useNavigate();
  const theme = useTheme();
  const [state, setState] = useState<SplashState>('loading');
  const [errorMessage, setErrorMessage] = useState('');

  const checkUser = useCallback(async () => {
    setState('loading');
    setErrorMessage('');

    const splashMinDelay = new Promise<void>((resolve) => setTimeout(resolve, 1000));

    try {
      const [response] = await Promise.all([
        apiClient.get('/users/me'),
        splashMinDelay,
      ]);

      if (response.data && response.data.registered !== false) {
        navigate('/afisha', { replace: true });
      } else {
        navigate('/register', { replace: true });
      }
    } catch (error) {
      await splashMinDelay;

      if (isAxiosError(error) && error.response) {
        const status = error.response.status;
        if (status === 403 || status === 404) {
          navigate('/register', { replace: true });
          return;
        }
      }

      setErrorMessage('Failed to connect to server');
      setState('error');
    }
  }, [navigate]);

  useEffect(() => {
    checkUser();
  }, [checkUser]);

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.tertiary.main} 100%)`,
      }}
    >
      <Typography
        variant="h2"
        sx={{
          fontWeight: 'bold',
          color: '#fff',
          mb: 4,
          animation: 'splashLogo 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
        }}
      >
        JOIN
      </Typography>

      {state === 'error' && (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, animation: 'fadeInUp 0.4s ease-out' }}>
          <Typography sx={{ color: '#fff' }}>
            {errorMessage}
          </Typography>
          <Button
            variant="outlined"
            onClick={checkUser}
            sx={{
              borderColor: '#fff',
              color: '#fff',
              '&:hover': {
                borderColor: '#fff',
                backgroundColor: 'rgba(255,255,255,0.1)',
              },
            }}
          >
            Retry
          </Button>
        </Box>
      )}
    </Box>
  );
}

function isAxiosError(error: unknown): error is { response: { status: number } } {
  return (
    typeof error === 'object' &&
    error !== null &&
    'response' in error &&
    typeof (error as { response?: unknown }).response === 'object' &&
    (error as { response: { status?: unknown } }).response !== null &&
    'status' in ((error as { response: object }).response)
  );
}
