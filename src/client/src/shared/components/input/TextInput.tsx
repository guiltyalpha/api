import React from 'react';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { TextField } from '@mui/material';
import { TextFieldProps } from '@mui/material/TextField/TextField';

function TextInput(props: TextFieldProps) {
  const theme = createTheme({
    components: {
      MuiTextField: {
        styleOverrides: {
          root: {
            '& input': {
              padding: '10px 16px',
              lineHeight: '28px',
              fontSize: '20px',
              borderColor: '#dddddd',
              fontFamily: 'DM Sans, sans-serif',
            },
            '& input::placeholder': {
              fontSize: '16px',
            },
            '& .MuiOutlinedInput-root': {
              'fieldset': {
                borderRadius: 0,
              },
              '&:hover fieldset': {
                borderColor: '#999999',
              },
              '&.Mui-focused fieldset': {
                borderWidth: '1px',
                borderColor: '#222222',
              },
              '[disabled] + fieldset': {
                borderWidth: '1px',
                borderColor: '#dddddd',
              },
              '[disabled]': {
                backgroundColor: '#f7f7f7',
              },
            },
          },
        },
      },
    },
  });

  return (
    <ThemeProvider theme={theme}>
      <TextField {...props} />
    </ThemeProvider>
  );
}

export default TextInput;
