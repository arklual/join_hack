import { forwardRef } from 'react';
import { Paper, TextField, IconButton } from '@mui/material';
import { SendOutlined } from '@mui/icons-material';

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  disabled?: boolean;
}

const ChatInput = forwardRef<HTMLTextAreaElement, ChatInputProps>(
  ({ value, onChange, onSend, disabled }, ref) => {
    function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        onSend();
      }
    }

    return (
      <Paper
        elevation={0}
        square
        sx={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: 1,
          px: 2,
          py: 1,
          pb: 'calc(8px + var(--safe-area-bottom, 0px))',
          borderTop: 1,
          borderColor: 'divider',
          flexShrink: 0,
        }}
      >
        <TextField
          inputRef={ref}
          multiline
          maxRows={4}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Сообщение..."
          variant="outlined"
          size="small"
          fullWidth
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: '20px',
            },
          }}
        />
        <IconButton
          onClick={onSend}
          disabled={!value.trim() || disabled}
          sx={{
            bgcolor: 'primary.main',
            color: 'onPrimary.main',
            '&:hover': { bgcolor: 'primary.dark' },
            '&.Mui-disabled': { bgcolor: 'action.disabledBackground', color: 'action.disabled' },
            flexShrink: 0,
            transition: 'transform 0.15s ease, background-color 0.2s ease',
            '&:active': { transform: 'scale(0.9)' },
          }}
        >
          <SendOutlined />
        </IconButton>
      </Paper>
    );
  },
);

ChatInput.displayName = 'ChatInput';

export default ChatInput;
