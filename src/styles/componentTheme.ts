import { colors, spacing, breakpoints, shadows, borderRadius } from './theme';
import { typography } from './typography';

// Theme configuration object that combines all design system elements
export const theme = {
  colors,
  spacing,
  breakpoints,
  shadows,
  borderRadius,
  typography,
  
  // Component-specific styles
  components: {
    button: {
      primary: {
        backgroundColor: colors.primary[500],
        color: colors.text.inverse,
        border: 'none',
        borderRadius: borderRadius.md,
        padding: `${spacing.sm}px ${spacing.md}px`,
        fontSize: typography.fontSize.base,
        fontWeight: typography.fontWeight.medium,
        cursor: 'pointer',
        transition: 'all 0.2s ease-in-out',
        '&:hover': {
          backgroundColor: colors.primary[600],
        },
        '&:focus': {
          outline: 'none',
          boxShadow: `0 0 0 3px ${colors.primary[200]}`,
        },
        '&:disabled': {
          backgroundColor: colors.secondary[300],
          cursor: 'not-allowed',
          opacity: 0.6,
        },
      },
      secondary: {
        backgroundColor: 'transparent',
        color: colors.primary[500],
        border: `1px solid ${colors.primary[500]}`,
        borderRadius: borderRadius.md,
        padding: `${spacing.sm}px ${spacing.md}px`,
        fontSize: typography.fontSize.base,
        fontWeight: typography.fontWeight.medium,
        cursor: 'pointer',
        transition: 'all 0.2s ease-in-out',
        '&:hover': {
          backgroundColor: colors.primary[50],
        },
        '&:focus': {
          outline: 'none',
          boxShadow: `0 0 0 3px ${colors.primary[200]}`,
        },
        '&:disabled': {
          color: colors.secondary[400],
          borderColor: colors.secondary[400],
          cursor: 'not-allowed',
          opacity: 0.6,
        },
      },
      danger: {
        backgroundColor: colors.danger[500],
        color: colors.text.inverse,
        border: 'none',
        borderRadius: borderRadius.md,
        padding: `${spacing.sm}px ${spacing.md}px`,
        fontSize: typography.fontSize.base,
        fontWeight: typography.fontWeight.medium,
        cursor: 'pointer',
        transition: 'all 0.2s ease-in-out',
        '&:hover': {
          backgroundColor: colors.danger[600],
        },
        '&:focus': {
          outline: 'none',
          boxShadow: `0 0 0 3px ${colors.danger[200]}`,
        },
        '&:disabled': {
          backgroundColor: colors.secondary[300],
          cursor: 'not-allowed',
          opacity: 0.6,
        },
      },
    },
    
    input: {
      default: {
        padding: `${spacing.sm - 2}px ${spacing.md}px`,
        border: `1px solid ${colors.secondary[300]}`,
        borderRadius: borderRadius.md,
        fontSize: typography.fontSize.base,
        backgroundColor: colors.background.paper,
        color: colors.text.primary,
        transition: 'all 0.2s ease-in-out',
        '&:focus': {
          outline: 'none',
          borderColor: colors.primary[500],
          boxShadow: `0 0 0 3px ${colors.primary[200]}40`,
        },
        '&:disabled': {
          backgroundColor: colors.secondary[100],
          cursor: 'not-allowed',
          opacity: 0.6,
        },
      },
      error: {
        border: `1px solid ${colors.danger[500]}`,
        '&:focus': {
          borderColor: colors.danger[500],
          boxShadow: `0 0 0 3px ${colors.danger[200]}40`,
        },
      },
    },
    
    card: {
      default: {
        backgroundColor: colors.background.paper,
        borderRadius: borderRadius.lg,
        boxShadow: shadows.md,
        padding: spacing.lg,
        border: `1px solid ${colors.secondary[200]}`,
      },
    },
    
    alert: {
      info: {
        backgroundColor: colors.primary[50],
        border: `1px solid ${colors.primary[200]}`,
        borderRadius: borderRadius.md,
        padding: spacing.md,
        color: colors.primary[800],
      },
      success: {
        backgroundColor: colors.success[50],
        border: `1px solid ${colors.success[200]}`,
        borderRadius: borderRadius.md,
        padding: spacing.md,
        color: colors.success[800],
      },
      warning: {
        backgroundColor: colors.warning[50],
        border: `1px solid ${colors.warning[200]}`,
        borderRadius: borderRadius.md,
        padding: spacing.md,
        color: colors.warning[800],
      },
      danger: {
        backgroundColor: colors.danger[50],
        border: `1px solid ${colors.danger[200]}`,
        borderRadius: borderRadius.md,
        padding: spacing.md,
        color: colors.danger[800],
      },
    },
  },
  
  // Responsive utility functions
  mediaQueries: {
    up: (size: keyof typeof breakpoints) => `@media (min-width: ${breakpoints[size]}px)`,
    down: (size: keyof typeof breakpoints) => `@media (max-width: ${breakpoints[size] - 0.02}px)`,
    between: (start: keyof typeof breakpoints, end: keyof typeof breakpoints) => 
      `@media (min-width: ${breakpoints[start]}px) and (max-width: ${breakpoints[end] - 0.02}px)`,
  },
  
  // Z-index values
  zIndices: {
    modal: 1000,
    popover: 900,
    dropdown: 800,
    sticky: 700,
    header: 600,
    sidebar: 500,
    default: 1,
    below: -1,
  },
};

// Export type definitions to use with TypeScript
export type Theme = typeof theme;