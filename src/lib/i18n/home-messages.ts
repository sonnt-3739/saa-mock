import type { Locale } from "./locale";

export type HomeMessages = {
  rootFurtherAlt: string;
  comingSoon: string;
  days: string;
  hours: string;
  minutes: string;
  timeLabel: string;
  venueLabel: string;
  venue: string;
  livestreamNote: string;
  aboutAwards: string;
  aboutKudos: string;
  storyParagraphsBeforeQuote: string[];
  quote: string;
  quoteSource: string;
  storyParagraphsAfterQuote: string[];
  awardsCaption: string;
  awardsTitle: string;
  details: string;
  kudosLabel: string;
  kudosTitle: string;
  kudosHeading: string;
  kudosBody: string;
};

const HOME_MESSAGES: Record<Locale, HomeMessages> = {
  vi: {
    rootFurtherAlt: "Root Further",
    comingSoon: "Coming soon",
    days: "DAYS",
    hours: "HOURS",
    minutes: "MINUTES",
    timeLabel: "Thời gian:",
    venueLabel: "Địa điểm:",
    venue: "Âu Cơ Art Center",
    livestreamNote: "Tường thuật trực tiếp qua sóng Livestream",
    aboutAwards: "ABOUT AWARDS",
    aboutKudos: "ABOUT KUDOS",
    storyParagraphsBeforeQuote: [
      "Đứng trước bối cảnh thay đổi như vũ bão của thời đại AI và yêu cầu ngày càng cao từ khách hàng, Sun* lựa chọn chiến lược đa dạng hóa năng lực để không chỉ nỗ lực trở thành tinh anh trong lĩnh vực của mình, mà còn hướng đến một cái đích cao hơn, nơi mọi Sunner đều là “problem-solver” - chuyên gia trong việc giải quyết mọi vấn đề, tìm lời giải cho mọi bài toán của dự án, khách hàng và xã hội.",
      "Lấy cảm hứng từ sự đa dạng năng lực, khả năng phát triển linh hoạt cùng tinh thần đào sâu để bứt phá trong kỷ nguyên AI, “Root Further” đã được chọn để trở thành chủ đề chính thức của Lễ trao giải Sun* Annual Awards 2025.",
      "Vượt ra khỏi nét nghĩa bề mặt, “Root Further” chính là hành trình chúng ta không ngừng vươn xa hơn, cắm rễ mạnh hơn, chạm đến những tầng “địa chất” ẩn sâu để tiếp tục tồn tại, vươn lên và nuôi dưỡng đam mê kiến tạo giá trị luôn cháy bỏng của người Sun*. Mượn hình ảnh bộ rễ liên tục đâm sâu vào lòng đất, mạnh mẽ len lỏi qua từng lớp “trầm tích” để thẩm thấu những gì tinh tuý nhất, người Sun* cũng đang “hấp thụ” dưỡng chất từ thời đại và những thử thách của thị trường để làm mới mình mỗi ngày, mở rộng năng lực và mạnh mẽ “bén rễ” vào kỷ nguyên AI - một tầng “địa chất” hoàn toàn mới, phức tạp và khó đoán, nhưng cũng hội tụ vô vàn tiềm năng cùng cơ hội.",
    ],
    quote: "“A tree with deep roots fears no storm”",
    quoteSource: "(Cây sâu bén rễ, bão giông chẳng nề - Ngạn ngữ Anh)",
    storyParagraphsAfterQuote: [
      "Trước giông bão, chỉ những tán cây có bộ rễ đủ mạnh mới có thể trụ vững. Một tổ chức với những cá nhân tự tin vào năng lực đa dạng, sẵn sàng kiến tạo và đón nhận thử thách, làm chủ sự thay đổi là tổ chức không chỉ vững vàng trước biến động, mà còn khai thác được mọi lợi thế, chinh phục các thách thức của thời cuộc. Không đơn thuần là tên gọi của chương mới trên hành trình phát triển tổ chức, “Root Further” còn như một lời cổ vũ, động viên mỗi chúng ta hãy dám tin vào bản thân, dám đào sâu, khai mở mọi tiềm năng, dám phá bỏ giới hạn, dám trở thành phiên bản đa nhiệm và xuất sắc nhất của mình. Bởi trong thời đại AI, đa dạng năng lực và tận dụng sức mạnh thời cuộc chính là điều kiện tiên quyết để trường tồn.",
      "Không ai biết trước ẩn sâu trong “lòng đất” của ngành công nghệ và thị trường hiện đại còn biết bao tầng “địa chất” bí ẩn. Chỉ biết rằng khi “Root Further” đã trở thành tinh thần cội rễ, chúng ta sẽ không sợ hãi, mà càng thấy háo hức trước bất cứ vùng vô định nào trên hành trình tiến về phía trước. Vì ta luôn tin rằng, trong chính những miền vô tận đó, là bao điều kỳ diệu và cơ hội vươn mình đang chờ ta.",
    ],
    awardsCaption: "Sun* annual awards 2025",
    awardsTitle: "Hệ thống giải thưởng",
    details: "Chi tiết",
    kudosLabel: "Phong trào ghi nhận",
    kudosTitle: "Sun* Kudos",
    kudosHeading: "ĐIỂM MỚI CỦA SAA 2025",
    kudosBody:
      "Hoạt động ghi nhận và cảm ơn đồng nghiệp - lần đầu tiên được diễn ra dành cho tất cả Sunner. Hoạt động sẽ được triển khai vào tháng 11/2025, khuyến khích người Sun* chia sẻ những lời ghi nhận, cảm ơn đồng nghiệp trên hệ thống do BTC công bố. Đây sẽ là chất liệu để Hội đồng Heads tham khảo trong quá trình lựa chọn người đạt giải.",
  },
  en: {
    rootFurtherAlt: "Root Further",
    comingSoon: "Coming soon",
    days: "DAYS",
    hours: "HOURS",
    minutes: "MINUTES",
    timeLabel: "Time:",
    venueLabel: "Venue:",
    venue: "Âu Cơ Art Center",
    livestreamNote: "Streamed live via Livestream",
    aboutAwards: "ABOUT AWARDS",
    aboutKudos: "ABOUT KUDOS",
    storyParagraphsBeforeQuote: [
      "Facing the storm-like changes of the AI era and ever-higher expectations from clients, Sun* has chosen a strategy of diversifying capabilities — not only striving to be the elite in our own field, but aiming for a higher goal, where every Sunner is a “problem-solver”: an expert at solving any problem and finding answers for every challenge of our projects, clients and society.",
      "Inspired by diverse capabilities, flexible growth and the spirit of digging deep to break through in the AI era, “Root Further” has been chosen as the official theme of the Sun* Annual Awards 2025.",
      "Beyond its surface meaning, “Root Further” is our journey of constantly reaching further, rooting stronger, and touching the hidden “geological” layers deep below in order to keep thriving, rising, and nurturing the ever-burning passion of Sun* people for creating value. Like roots that keep driving deep into the earth, threading through every layer of “sediment” to absorb its very best, Sun* people are “absorbing” nourishment from the times and from market challenges to renew ourselves every day, expand our capabilities and firmly “take root” in the AI era — an entirely new “geological” layer, complex and unpredictable, yet full of potential and opportunity.",
    ],
    quote: "“A tree with deep roots fears no storm”",
    quoteSource: "(English proverb)",
    storyParagraphsAfterQuote: [
      "In a storm, only trees with strong enough roots can stand firm. An organization whose people are confident in their diverse capabilities, ready to create and embrace challenges and master change, is an organization that not only stays steady through turbulence but also seizes every advantage and conquers the challenges of the times. More than the name of a new chapter in our organization's journey, “Root Further” is an encouragement for each of us to dare to believe in ourselves, dig deep, unlock every potential, break our limits, and become the most versatile and outstanding version of ourselves. Because in the AI era, diverse capabilities and harnessing the power of the times are the prerequisites for lasting success.",
      "No one knows how many mysterious “geological” layers still lie deep within the “earth” of today's technology industry and market. What we do know is that once “Root Further” becomes our root spirit, we will not be afraid — we will only grow more eager in front of every unknown on our journey forward. Because we always believe that within those endless realms lie countless wonders and opportunities for us to rise.",
    ],
    awardsCaption: "Sun* annual awards 2025",
    awardsTitle: "Award System",
    details: "Details",
    kudosLabel: "Recognition movement",
    kudosTitle: "Sun* Kudos",
    kudosHeading: "NEW IN SAA 2025",
    kudosBody:
      "An activity to recognize and thank colleagues — held for all Sunners for the first time. Launching in November 2025, it encourages Sun* people to share recognition and thanks for their colleagues on the system announced by the Organizing Committee. These will serve as material for the Heads Council when selecting the award winners.",
  },
};

export function getHomeMessages(locale: Locale): HomeMessages {
  return HOME_MESSAGES[locale];
}
