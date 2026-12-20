// Escapes LIKE/ILIKE wildcards so user input is matched literally ("100%" won't match "1000")
export const escapeLike = (value: string): string => value.replace(/[\\%_]/g, "\\$&");
