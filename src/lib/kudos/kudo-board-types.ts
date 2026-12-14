import type { KudoContentDoc } from "./kudo-rich-content";
import type { HeroTitle } from "./kudo-recognition-levels";

export type KudoPerson = {
  id: string | null;
  name: string | null;
  avatarUrl: string | null;
  department: string | null;
  heroTitle: HeroTitle | null;
  stars: 0 | 1 | 2 | 3;
};

export type KudoHashtag = { id: number; label: string };

export type KudoCardData = {
  id: string;
  title: string;
  content: string;
  contentJson: KudoContentDoc | null;
  createdAt: string;
  isAnonymous: boolean;
  isSentByMe: boolean;
  sender: KudoPerson;
  receiver: KudoPerson;
  hashtags: KudoHashtag[];
  images: string[];
  heartCount: number;
  likedByMe: boolean;
};

export type KudoFeedPage = { items: KudoCardData[]; nextCursor: string | null };

export type KudoFilterOption = { id: number; label: string };

export type SpotlightRecipient = {
  profileId: string;
  name: string;
  kudoCount: number;
  lastReceivedAt: string;
  latestKudoId: string;
};

export type SpotlightData = {
  totalKudos: number;
  recipients: SpotlightRecipient[];
  recentReceipts: { kudoId: string; receiverName: string; createdAt: string }[];
};

export type MyKudoSummary = {
  receivedCount: number;
  sentCount: number;
  heartsReceived: number;
  openedBoxCount: number;
  unopenedBoxCount: number;
  isSpecialDay: boolean;
};

export type GiftAward = { id: string; profileId: string; name: string; avatarUrl: string | null; description: string };
