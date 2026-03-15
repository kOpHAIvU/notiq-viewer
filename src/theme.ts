import { createTheme, MantineColorsTuple } from '@mantine/core';

const primaryBlue: MantineColorsTuple = [
  '#E7F5FF', // 0
  '#D0EBFF', // 1
  '#A5D8FF', // 2
  '#74C0FC', // 3
  '#4DABF7', // 4
  '#339AF0', // 5
  '#228BE6', // 6 — primary
  '#1C7ED6', // 7
  '#1971C2', // 8
  '#1864AB', // 9 — darkest
];

export const theme = createTheme({
  primaryColor: 'blue',
  primaryShade: 6,
  colors: {
    blue: primaryBlue,
  },
  fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif',
  fontSizes: {
    xs: '0.75rem',
    sm: '0.875rem',
    md: '1rem',
    lg: '1.125rem',
    xl: '1.25rem',
  },
  radius: {
    xs: '4px',
    sm: '6px',
    md: '8px',
    lg: '12px',
    xl: '16px',
  },
  spacing: {
    xs: '8px',
    sm: '12px',
    md: '16px',
    lg: '24px',
    xl: '32px',
  },
  shadows: {
    xs: '0 1px 3px rgba(0,0,0,0.05), 0 1px 2px rgba(0,0,0,0.1)',
    sm: '0 1px 5px rgba(0,0,0,0.08), 0 2px 4px rgba(0,0,0,0.1)',
    md: '0 4px 12px rgba(34,139,230,0.12), 0 2px 8px rgba(0,0,0,0.08)',
    lg: '0 8px 24px rgba(34,139,230,0.15), 0 4px 12px rgba(0,0,0,0.1)',
    xl: '0 16px 40px rgba(34,139,230,0.2)',
  },
  components: {
    Button: {
      defaultProps: {
        radius: 'md',
      },
    },
    TextInput: {
      defaultProps: {
        radius: 'md',
      },
    },
    PasswordInput: {
      defaultProps: {
        radius: 'md',
      },
    },
    Paper: {
      defaultProps: {
        radius: 'lg',
        shadow: 'sm',
      },
    },
  },
});

export const tokens = {
  colors: {
    primaryBg: '#1864AB',
    headerBg: 'linear-gradient(135deg, #1864AB 0%, #1C7ED6 50%, #228BE6 100%)',
    pageBg: '#F0F4FF',
    cardBg: '#FFFFFF',
    borderLight: '#D0EBFF',
    borderMedium: '#A5D8FF',
    textPrimary: '#1A1B1E',
    textSecondary: '#495057',
    textMuted: '#868E96',
    textOnBlue: '#FFFFFF',
    accent: '#228BE6',
    accentLight: '#E7F5FF',
    success: '#2F9E44',
    warning: '#E67700',
    error: '#C92A2A',
  },
};
