import type { Locale } from "./locale";

export type AppShellMessages = {
  logoAlt: string;
  primaryNavLabel: string;
  footerNavLabel: string;
  navAbout: string;
  navAwards: string;
  navKudos: string;
  navStandards: string;
  notificationsLabel: string;
  notificationsTitle: string;
  notificationsEmpty: string;
  profileMenuLabel: string;
  profile: string;
  logout: string;
  languageLabel: string;
  languageMenuLabel: string;
  widgetLabel: string;
  widgetRules: string;
  widgetWriteKudos: string;
  widgetClose: string;
  copyright: string;
};

const APP_SHELL_MESSAGES: Record<Locale, AppShellMessages> = {
  vi: {
    logoAlt: "Sun* Annual Awards 2025",
    primaryNavLabel: "Primary",
    footerNavLabel: "Footer",
    navAbout: "About SAA 2025",
    navAwards: "Awards Information",
    navKudos: "Sun* Kudos",
    navStandards: "Tiêu chuẩn chung",
    notificationsLabel: "Thông báo",
    notificationsTitle: "Thông báo",
    notificationsEmpty: "Chưa có thông báo nào",
    profileMenuLabel: "Tài khoản",
    profile: "Profile",
    logout: "Logout",
    languageLabel: "VN",
    languageMenuLabel: "Chọn ngôn ngữ",
    widgetLabel: "Mở menu nhanh",
    widgetRules: "Thể lệ",
    widgetWriteKudos: "Viết KUDOS",
    widgetClose: "Đóng",
    copyright: "Bản quyền thuộc về Sun* © 2025",
  },
  en: {
    logoAlt: "Sun* Annual Awards 2025",
    primaryNavLabel: "Primary",
    footerNavLabel: "Footer",
    navAbout: "About SAA 2025",
    navAwards: "Awards Information",
    navKudos: "Sun* Kudos",
    navStandards: "General Standards",
    notificationsLabel: "Notifications",
    notificationsTitle: "Notifications",
    notificationsEmpty: "No notifications yet",
    profileMenuLabel: "Account",
    profile: "Profile",
    logout: "Logout",
    languageLabel: "EN",
    languageMenuLabel: "Select language",
    widgetLabel: "Open quick menu",
    widgetRules: "Rules",
    widgetWriteKudos: "Write KUDOS",
    widgetClose: "Close",
    copyright: "Copyright belongs to Sun* © 2025",
  },
};

export function getAppShellMessages(locale: Locale): AppShellMessages {
  return APP_SHELL_MESSAGES[locale];
}
