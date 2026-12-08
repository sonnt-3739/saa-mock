import type { Locale } from "./locale";

export type LoginMessages = {
  languageLabel: string;
  languageMenuLabel: string;
  introLine1: string;
  introLine2: string;
  loginWithGoogle: string;
  loginFailed: string;
  copyright: string;
};

const LOGIN_MESSAGES: Record<Locale, LoginMessages> = {
  vi: {
    languageLabel: "VN",
    languageMenuLabel: "Chọn ngôn ngữ",
    introLine1: "Bắt đầu hành trình của bạn cùng SAA 2025.",
    introLine2: "Đăng nhập để khám phá!",
    loginWithGoogle: "LOGIN With Google",
    loginFailed: "Đăng nhập không thành công. Vui lòng thử lại.",
    copyright: "Bản quyền thuộc về Sun* © 2025",
  },
  en: {
    languageLabel: "EN",
    languageMenuLabel: "Select language",
    introLine1: "Start your journey with SAA 2025.",
    introLine2: "Log in to explore!",
    loginWithGoogle: "LOGIN With Google",
    loginFailed: "Login failed. Please try again.",
    copyright: "Copyright belongs to Sun* © 2025",
  },
};

export function getLoginMessages(locale: Locale): LoginMessages {
  return LOGIN_MESSAGES[locale];
}
