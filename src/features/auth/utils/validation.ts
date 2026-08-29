const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(value: string): boolean {
    return EMAIL_PATTERN.test(value.trim());
}

export function isValidPassword(value: string): boolean {
    return value.length >= 8;
}

export function passwordsMatch(password: string, confirm: string): boolean {
    return password === confirm;
}
