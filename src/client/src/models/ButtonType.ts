export type ButtonType = 'primary' | 'secondary' | 'outlined' | 'ghost' | 'w-primary' | 'w-secondary' | 'checked';

// 'primary' | 'secondary' | 'outlined' | 'ghost': are ready

export const BtnSizes: any = {
  small: {
    padding: '9px 20px',
    minWidth: 'auto',
    whiteSpace: 'nowrap'
  },
  medium: {
    padding: '13px 24px',
    minWidth: 'auto',
    whiteSpace: 'nowrap'
  },
};

export const BtnTypes: any = {
  primary: {
    color: 'var(--button-primary-text-color)',
    background: 'var(--button-primary-background-color)',
    ':hover': {
      background: 'var(--button-primary-hover-background-color)',
    },
    ':active': {
      background: 'var(--button-primary-hover-background-color)',
    },
    ':visited': {
      background: 'var(--button-primary-pressed-background-color)',
    },
    ':focus': {
      background: 'var(--button-primary-focus-background-color)',
      outline: '2px solid var(--button-primary-hover-background-color)',
      outlineOffset: '2px',
    },
    ':focus-visible': {
      outline: '2px solid var(--button-primary-hover-background-color)',
      outlineOffset: '2px',
    },
    '&:disabled': {
      background: 'var(--button-primary-disabled-background-color)',
      cursor: 'not-allowed',
    },
  },
  secondary: {
    color: 'var(--button-secondary-text-color)',
    background: 'var(--button-secondary-background-color)',
    ':hover': {
      background: 'var(--button-secondary-hover-background-color)',
    },
    ':active': {
      background: 'var(--button-secondary-hover-background-color)',
    },
    ':visited': {
      background: 'var(--button-secondary-pressed-background-color)',
    },
    ':focus': {
      background: 'var(--button-secondary-focus-background-color)',
      outline: '2px solid var(--button-primary-hover-background-color)',
      outlineOffset: '2px',
    },
    ':focus-visible': {
      outline: '2px solid var(--button-primary-hover-background-color)',
      outlineOffset: '2px',
    },
    '&:disabled': {
      background: 'var(--button-secondary-disabled-background-color)',
      cursor: 'not-allowed',
    },
  },
  ghost: {
    color: 'var(--button-ghost-text-color)',
    background: 'var(--button-ghost-background-color)',
    ':hover': {
      background: 'var(--button-ghost-hover-background-color)',
    },
    ':active': {
      background: 'var(--button-ghost-hover-background-color)',
    },
    ':visited': {
      background: 'var(--button-ghost-pressed-background-color)',
    },
    ':focus': {
      borderColor: 'var(--button-ghost-focus-border-color)',
      background: 'var(--button-ghost-focus-background-color)',
      outline: '2px solid var(--button-primary-hover-background-color)',
      outlineOffset: '2px',
    },
    ':focus-visible': {
      outline: '2px solid var(--button-primary-hover-background-color)',
      outlineOffset: '2px',
    },
    '&:disabled': {
      background: 'var(--button-ghost-disabled-background-color)',
      cursor: 'not-allowed',
    },
  },
  outlined: {
    color: 'var(--button-outlined-text-color)',
    background: 'var(--button-outlined-background-color)',
    borderColor: 'var(--button-outlined-border-color)',
    ':hover': {
      background: 'var(--button-outlined-hover-background-color)',
    },
    ':active': {
      background: 'var(--button-outlined-hover-background-color)',
    },
    ':visited': {
      background: 'var(--button-outlined-pressed-background-color)',
    },
    ':focus': {
      background: 'var(--button-outlined-focus-background-color)',
    },
    ':focus-visible': {
      outline: '2px solid var(--button-primary-hover-background-color)',
      outlineOffset: '2px',
    },
    '&:disabled': {
      background: 'var(--button-outlined-disabled-background-color)',
      cursor: 'not-allowed',
    },
  },
};
