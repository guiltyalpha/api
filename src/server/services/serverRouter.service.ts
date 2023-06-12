export const isExcludedToValidateRoutePath = (path: string) => EXCLUDED_TO_VALIDATE_PATHS.includes(path);

const EXCLUDED_TO_VALIDATE_PATHS = ['/api/entry/refresh-token'];
