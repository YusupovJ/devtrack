export const SALT_ROUNDS = 10;
export const PAGINATION_LIMIT = 15;

export const DIGIT_OR_SYMBOL_REGEX = /[0-9!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/;
export const UPPER_AND_LOWER_REGEX = /(?=.*[a-z])(?=.*[A-Z])/;
export const SLUG_REGEX = /^(?!\d+$)[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const REFRESH_EXPIRES_IN_SECONDS = 15 * 24 * 60 * 60;
export const ACCESS_EXPIRES_IN_SECONDS = 15 * 60;

// Max value in PostgreSQL for integer type (int32)
export const INT4_MAX = 2_147_483_647;

export const OTP_LENGTH = 6;
export const OTP_EXPIRES_IN_SECONDS = 15 * 60;
export const OTP_MAX_ATTEMPTS = 5;
