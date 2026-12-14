import type { KudoCardData, KudoHashtag } from "./kudo-board-types";
import { sanitizeKudoContent } from "./kudo-rich-content";
import { heroTitleForDistinctSenders, starCountForReceivedKudos } from "./kudo-recognition-levels";

export type KudoFeedRow = {
  id: string;
  title: string;
  content: string;
  created_at: string;
  is_anonymous: boolean;
  is_sent_by_me: boolean;
  sender_id: string | null;
  sender_name: string | null;
  sender_avatar_url: string | null;
  sender_department: string | null;
  sender_received_count: number | null;
  sender_distinct_sender_count: number | null;
  receiver_id: string;
  receiver_name: string;
  receiver_avatar_url: string | null;
  receiver_department: string | null;
  receiver_received_count: number;
  receiver_distinct_sender_count: number;
  hashtags: KudoHashtag[];
  images: string[];
  heart_count: number;
  liked_by_me: boolean;
  content_json: unknown;
};

export const KUDO_FEED_COLUMNS =
  "id,title,content,created_at,is_anonymous,is_sent_by_me,sender_id,sender_name,sender_avatar_url,sender_department," +
  "sender_received_count,sender_distinct_sender_count,receiver_id,receiver_name,receiver_avatar_url,receiver_department," +
  "receiver_received_count,receiver_distinct_sender_count,hashtags,images,heart_count,liked_by_me,content_json";

export function mapKudoFeedRow(row: KudoFeedRow): KudoCardData {
  const hideSender = row.is_anonymous && row.sender_id === null;
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    contentJson: row.content_json == null ? null : sanitizeKudoContent(row.content_json),
    createdAt: row.created_at,
    isAnonymous: row.is_anonymous,
    isSentByMe: row.is_sent_by_me,
    sender: {
      id: row.sender_id,
      name: row.sender_name,
      avatarUrl: row.sender_avatar_url,
      department: row.sender_department,
      heroTitle: hideSender ? null : heroTitleForDistinctSenders(row.sender_distinct_sender_count ?? 0),
      stars: hideSender ? 0 : starCountForReceivedKudos(row.sender_received_count ?? 0),
    },
    receiver: {
      id: row.receiver_id,
      name: row.receiver_name,
      avatarUrl: row.receiver_avatar_url,
      department: row.receiver_department,
      heroTitle: heroTitleForDistinctSenders(row.receiver_distinct_sender_count),
      stars: starCountForReceivedKudos(row.receiver_received_count),
    },
    hashtags: row.hashtags ?? [],
    images: row.images ?? [],
    heartCount: row.heart_count,
    likedByMe: row.liked_by_me,
  };
}
