// Validation utility functions
export const validateProject = (project: { name: string; lang: string; key: string }) => {
  const errors: { [key: string]: string } = {};
  
  // Validate name
  if (!project.name || project.name.trim().length === 0) {
    errors.name = 'Name is required';
  } else if (project.name.trim().length < 2) {
    errors.name = 'Name must be at least 2 characters';
  } else if (project.name.length > 100) {
    errors.name = 'Name must be less than 100 characters';
  }
  
  // Validate language
  if (!project.lang || project.lang.trim().length === 0) {
    errors.lang = 'Language is required';
  } else if (project.lang.trim().length < 2) {
    errors.lang = 'Language must be at least 2 characters';
  } else if (project.lang.length > 50) {
    errors.lang = 'Language must be less than 50 characters';
  }
  
  // Validate key
  if (!project.key || project.key.trim().length === 0) {
    errors.key = 'Key is required';
  } else if (project.key.trim().length < 3) {
    errors.key = 'Key must be at least 3 characters';
  } else if (project.key.length > 100) {
    errors.key = 'Key must be less than 100 characters';
  } else if (!/^[a-zA-Z0-9_-]+$/.test(project.key)) {
    errors.key = 'Key can only contain letters, numbers, underscores, and hyphens';
  }
  
  return errors;
};

export const validateUser = (user: { name: string; telegram_chat_id?: string }) => {
  const errors: { [key: string]: string } = {};
  
  // Validate name
  if (!user.name || user.name.trim().length === 0) {
    errors.name = 'Name is required';
  } else if (user.name.trim().length < 2) {
    errors.name = 'Name must be at least 2 characters';
  } else if (user.name.length > 100) {
    errors.name = 'Name must be less than 100 characters';
  }
  
  // Validate Telegram Chat ID if provided
  if (user.telegram_chat_id && user.telegram_chat_id.trim() !== '') {
    if (!/^\d+$/.test(user.telegram_chat_id)) {
      errors.telegram_chat_id = 'Telegram Chat ID must be numeric';
    } else if (user.telegram_chat_id.length < 5) {
      errors.telegram_chat_id = 'Telegram Chat ID seems too short';
    }
  }
  
  return errors;
};

// Type for validation errors
export type ValidationErrors = {
  [key: string]: string;
};