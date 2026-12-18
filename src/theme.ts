import { createTheme, MantineColorsTuple } from '@mantine/core';

const APP_BORDER = 'var(--app-border)';
const APP_SURFACE = 'var(--app-surface)';
const APP_TEXT_PRIMARY = 'var(--app-text-primary)';

const brandViolet: MantineColorsTuple = [
  '#f3f0ff',
  '#e5dbff',
  '#d0bfff',
  '#b197fc',
  '#9775fa',
  '#845ef7',
  '#7950f2',
  '#6741d9',
  '#5f3dc4',
  '#4c2f9b',
];

const neutralSlate: MantineColorsTuple = [
  '#f8f9fa',
  '#f1f3f5',
  '#e9ecef',
  '#dee2e6',
  '#ced4da',
  '#adb5bd',
  '#868e96',
  '#495057',
  '#343a40',
  '#212529',
];

export const theme = createTheme({
  primaryColor: 'brand',
  primaryShade: 6,
  defaultRadius: 'md',
  colors: {
    brand: brandViolet,
    neutral: neutralSlate,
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
    xs: '0 1px 2px rgba(15, 23, 42, 0.06)',
    sm: '0 1px 3px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.06)',
    md: '0 6px 14px rgba(15, 23, 42, 0.1)',
    lg: '0 12px 28px rgba(15, 23, 42, 0.14)',
    xl: '0 18px 40px rgba(15, 23, 42, 0.18)',
  },
  components: {
    Button: {
      defaultProps: {
        radius: 'sm',
        color: 'dark',
      },
      styles: {
        root: {
          fontWeight: 600,
          border: `1px solid ${APP_BORDER}`,
          background: APP_SURFACE,
          color: APP_TEXT_PRIMARY,
          transition: 'all 0.15s ease',
        },
      },
    },
    TextInput: {
      defaultProps: {
        radius: 'sm',
      },
      styles: {
        input: {
          background: APP_SURFACE,
          borderColor: APP_BORDER,
          color: APP_TEXT_PRIMARY,
        },
      },
    },
    PasswordInput: {
      defaultProps: {
        radius: 'sm',
      },
      styles: {
        input: {
          background: APP_SURFACE,
          borderColor: APP_BORDER,
          color: APP_TEXT_PRIMARY,
        },
      },
    },
    Paper: {
      defaultProps: {
        radius: 'lg',
        shadow: 'sm',
      },
      styles: {
        root: {
          background: APP_SURFACE,
          border: `1px solid ${APP_BORDER}`,
        },
      },
    },
    Card: {
      styles: {
        root: {
          background: APP_SURFACE,
          border: `1px solid ${APP_BORDER}`,
        },
      },
    },
    Menu: {
      styles: {
        dropdown: {
          background: APP_SURFACE,
          border: `1px solid ${APP_BORDER}`,
        },
      },
    },
  },
});

export const tokens = {
  colors: {
    primaryBg: '#4c2f9b',
    headerBg: 'linear-gradient(135deg, #4c2f9b 0%, #6741d9 50%, #7950f2 100%)',
    pageBg: '#f8f9fc',
    cardBg: '#ffffff',
    borderLight: '#e9ecef',
    borderMedium: '#ced4da',
    textPrimary: '#212529',
    textSecondary: '#495057',
    textMuted: '#868e96',
    textOnBlue: '#ffffff',
    accent: '#7950f2',
    accentLight: '#f3f0ff',
    success: '#2F9E44',
    warning: '#E67700',
    error: '#C92A2A',
  },
};
