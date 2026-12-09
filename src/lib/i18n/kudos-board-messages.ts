import type { Locale } from "./locale";

export type KudosBoardMessages = {
  kvTitle: string;
  writePrompt: string;
  sunnerSearchLabel: string;
  eventSubtitle: string;
  highlightTitle: string;
  spotlightTitle: string;
  allKudosTitle: string;
  filterHashtag: string;
  filterDepartment: string;
  previousKudo: string;
  nextKudo: string;
  heartLabel: string;
  heartFailed: string;
  copyLink: string;
  linkCopied: string;
  copyFailed: string;
  viewDetail: string;
  emptyKudos: string;
  anonymousSender: string;
  loadingMore: string;
  spotlightTotalSuffix: string;
  spotlightSearchLabel: string;
  spotlightSearchPlaceholder: string;
  panZoom: string;
  receivedNewKudo: string;
  receivedAt: string;
  statsReceived: string;
  statsSent: string;
  statsHearts: string;
  statsBoxesOpened: string;
  statsBoxesUnopened: string;
  openSecretBox: string;
  giftRecipientsTitle: string;
  noData: string;
};

const KUDOS_BOARD_MESSAGES: Record<Locale, KudosBoardMessages> = {
  vi: {
    kvTitle: "Hệ thống ghi nhận và cảm ơn",
    writePrompt: "Hôm nay, bạn muốn gửi lời cảm ơn và ghi nhận đến ai?",
    sunnerSearchLabel: "Tìm kiếm profile Sunner",
    eventSubtitle: "Sun* Annual Awards 2025",
    highlightTitle: "HIGHLIGHT KUDOS",
    spotlightTitle: "SPOTLIGHT BOARD",
    allKudosTitle: "ALL KUDOS",
    filterHashtag: "Hashtag",
    filterDepartment: "Phòng ban",
    previousKudo: "Kudos trước",
    nextKudo: "Kudos tiếp theo",
    heartLabel: "Thả tim",
    heartFailed: "Chưa thả tim được, vui lòng thử lại.",
    copyLink: "Copy Link",
    linkCopied: "Link copied — ready to share!",
    copyFailed: "Chưa sao chép được link, vui lòng thử lại.",
    viewDetail: "Xem chi tiết",
    emptyKudos: "Hiện tại chưa có Kudos nào.",
    anonymousSender: "Ẩn danh",
    loadingMore: "Đang tải thêm…",
    spotlightTotalSuffix: "KUDOS",
    spotlightSearchLabel: "Tìm kiếm Sunner",
    spotlightSearchPlaceholder: "Tìm kiếm",
    panZoom: "Pan/Zoom",
    receivedNewKudo: "đã nhận được một Kudos mới",
    receivedAt: "Nhận Kudos lúc",
    statsReceived: "Số Kudos bạn nhận được:",
    statsSent: "Số Kudos bạn đã gửi:",
    statsHearts: "Số tim bạn nhận được:",
    statsBoxesOpened: "Số Secret Box bạn đã mở:",
    statsBoxesUnopened: "Số Secret Box chưa mở:",
    openSecretBox: "Mở Secret Box",
    giftRecipientsTitle: "10 SUNNER NHẬN QUÀ MỚI NHẤT",
    noData: "Chưa có dữ liệu",
  },
  en: {
    kvTitle: "Recognition and appreciation",
    writePrompt: "Who would you like to thank and recognize today?",
    sunnerSearchLabel: "Search Sunner profiles",
    eventSubtitle: "Sun* Annual Awards 2025",
    highlightTitle: "HIGHLIGHT KUDOS",
    spotlightTitle: "SPOTLIGHT BOARD",
    allKudosTitle: "ALL KUDOS",
    filterHashtag: "Hashtag",
    filterDepartment: "Department",
    previousKudo: "Previous kudos",
    nextKudo: "Next kudos",
    heartLabel: "Heart",
    heartFailed: "Couldn't add your heart, please try again.",
    copyLink: "Copy Link",
    linkCopied: "Link copied — ready to share!",
    copyFailed: "Couldn't copy the link, please try again.",
    viewDetail: "View details",
    emptyKudos: "There are no Kudos yet.",
    anonymousSender: "Anonymous",
    loadingMore: "Loading more…",
    spotlightTotalSuffix: "KUDOS",
    spotlightSearchLabel: "Search Sunners",
    spotlightSearchPlaceholder: "Search",
    panZoom: "Pan/Zoom",
    receivedNewKudo: "received a new Kudos",
    receivedAt: "Received Kudos at",
    statsReceived: "Kudos you received:",
    statsSent: "Kudos you sent:",
    statsHearts: "Hearts you received:",
    statsBoxesOpened: "Secret Boxes opened:",
    statsBoxesUnopened: "Secret Boxes unopened:",
    openSecretBox: "Open Secret Box",
    giftRecipientsTitle: "10 LATEST SUNNERS TO RECEIVE GIFTS",
    noData: "No data yet",
  },
};

export function getKudosBoardMessages(locale: Locale): KudosBoardMessages {
  return KUDOS_BOARD_MESSAGES[locale];
}
