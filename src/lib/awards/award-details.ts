import type { Locale } from "@/lib/i18n/locale";

export type AwardPrize = { amount: string; note?: string };

export type AwardDetail = {
  slug: string;
  navName: string;
  navLines: string[];
  descriptionAlign: "justify" | "left";
  quantity: string;
  content: Record<Locale, { paragraphs: string[][]; unit: string; prizes: AwardPrize[] }>;
};

const PER_AWARD = { vi: "cho mỗi giải thưởng", en: "per award" };

export const AWARD_DETAILS: AwardDetail[] = [
  {
    slug: "top-talent",
    navName: "Top Talent",
    navLines: ["Top Talent"],
    descriptionAlign: "justify",
    quantity: "10",
    content: {
      vi: {
        paragraphs: [["Giải thưởng Top Talent vinh danh những cá nhân xuất sắc toàn diện – những người không ngừng khẳng định năng lực chuyên môn vững vàng, hiệu suất công việc vượt trội, luôn mang lại giá trị vượt kỳ vọng, được đánh giá cao bởi khách hàng và đồng đội. Với tinh thần sẵn sàng nhận mọi nhiệm vụ tổ chức giao phó, họ luôn là nguồn cảm hứng, thúc đẩy động lực và tạo ảnh hưởng tích cực đến cả tập thể."]],
        unit: "Cá nhân",
        prizes: [{ amount: "7.000.000 VNĐ", note: PER_AWARD.vi }],
      },
      en: {
        paragraphs: [["The Top Talent award honors well-rounded, outstanding individuals – people who consistently prove their solid expertise and exceptional performance, always deliver value beyond expectations, and are highly regarded by clients and teammates. Ready to take on any mission the organization entrusts to them, they are a constant source of inspiration, motivation and positive influence for the whole team."]],
        unit: "Individuals",
        prizes: [{ amount: "7.000.000 VNĐ", note: PER_AWARD.en }],
      },
    },
  },
  {
    slug: "top-project",
    navName: "Top Project",
    navLines: ["Top Project"],
    descriptionAlign: "justify",
    quantity: "02",
    content: {
      vi: {
        paragraphs: [["Giải thưởng Top Project vinh danh các tập thể dự án xuất sắc với kết quả kinh doanh vượt kỳ vọng, hiệu quả vận hành tối ưu và tinh thần làm việc tận tâm. Đây là các dự án có độ phức tạp kỹ thuật cao, hiệu quả tối ưu hóa nguồn lực và chi phí tốt, đề xuất các ý tưởng có giá trị cho khách hàng, đem lại lợi nhuận vượt trội và nhận được phản hồi tích cực từ khách hàng. Các thành viên tuân thủ nghiêm ngặt các tiêu chuẩn phát triển nội bộ trong phát triển dự án, tạo nên một hình mẫu về sự xuất sắc và chuyên nghiệp."]],
        unit: "Tập thể",
        prizes: [{ amount: "15.000.000 VNĐ", note: PER_AWARD.vi }],
      },
      en: {
        paragraphs: [["The Top Project award honors outstanding project teams with business results beyond expectations, optimal operational efficiency and a dedicated work ethic. These projects carry high technical complexity, optimize resources and costs well, propose valuable ideas to clients, deliver exceptional profit and earn positive client feedback. Their members strictly follow internal development standards, setting an example of excellence and professionalism."]],
        unit: "Teams",
        prizes: [{ amount: "15.000.000 VNĐ", note: PER_AWARD.en }],
      },
    },
  },
  {
    slug: "top-project-leader",
    navName: "Top Project Leader",
    navLines: ["Top Project", "Leader"],
    descriptionAlign: "justify",
    quantity: "03",
    content: {
      vi: {
        paragraphs: [["Giải thưởng Top Project Leader vinh danh những nhà quản lý dự án xuất sắc – những người hội tụ năng lực quản lý vững vàng, khả năng truyền cảm hứng mạnh mẽ, và tư duy “Aim High – Be Agile” trong mọi bài toán và bối cảnh. Dưới sự dẫn dắt của họ, các thành viên không chỉ cùng nhau vượt qua thử thách và đạt được mục tiêu đề ra, mà còn giữ vững ngọn lửa nhiệt huyết, tinh thần Wasshoi, và trưởng thành để trở thành phiên bản tinh hoa – hạnh phúc hơn của chính mình."]],
        unit: "Cá nhân",
        prizes: [{ amount: "7.000.000 VNĐ", note: PER_AWARD.vi }],
      },
      en: {
        paragraphs: [["The Top Project Leader award honors outstanding project managers – people who combine solid management skills, a strong ability to inspire, and an “Aim High – Be Agile” mindset in every problem and context. Under their leadership, team members not only overcome challenges together and reach their goals, but also keep their passion and Wasshoi spirit alive, growing into a finer and happier version of themselves."]],
        unit: "Individuals",
        prizes: [{ amount: "7.000.000 VNĐ", note: PER_AWARD.en }],
      },
    },
  },
  {
    slug: "best-manager",
    navName: "Best Manager",
    navLines: ["Best Manager"],
    descriptionAlign: "justify",
    quantity: "01",
    content: {
      vi: {
        paragraphs: [["Giải thưởng Best Manager vinh danh những nhà lãnh đạo tiêu biểu – người đã dẫn dắt đội ngũ của mình tạo ra kết quả vượt kỳ vọng, tác động nổi bật đến hiệu quả kinh doanh và sự phát triển bền vững của tổ chức. Dưới sự lãnh đạo của họ, đội ngũ luôn chinh phục và làm chủ mọi mục tiêu bằng năng lực đa nhiệm, khả năng phối hợp hiệu quả, và tư duy ứng dụng công nghệ linh hoạt trong kỷ nguyên số. Họ truyền cảm hứng để tập thể trở nên tự tin tràn đầy năng lượng, sẵn sàng đón nhận, thậm chí dẫn dắt tạo ra những thay đổi có tính cách mạng."]],
        unit: "Cá nhân",
        prizes: [{ amount: "10.000.000 VNĐ" }],
      },
      en: {
        paragraphs: [["The Best Manager award honors exemplary leaders – people who have led their teams to results beyond expectations, with a remarkable impact on business performance and the sustainable growth of the organization. Under their leadership, teams conquer and master every goal through versatility, effective collaboration and a flexible, technology-driven mindset in the digital era. They inspire their teams to become confident and energetic, ready to embrace — and even lead — revolutionary change."]],
        unit: "Individual",
        prizes: [{ amount: "10.000.000 VNĐ" }],
      },
    },
  },
  {
    slug: "signature-2025-creator",
    navName: "Signature 2025 - Creator",
    navLines: ["Signature 2025", "Creator"],
    descriptionAlign: "left",
    quantity: "01",
    content: {
      vi: {
        paragraphs: [
          ["Giải thưởng Signature vinh danh cá nhân hoặc tập thể thể hiện tinh thần đặc trưng mà Sun* hướng tới trong từng thời kỳ."],
          ["Trong năm 2025, giải thưởng Signature vinh danh Creator - cá nhân/tập thể mang tư duy chủ động và nhạy bén, luôn nhìn thấy cơ hội trong thách thức và tiên phong trong hành động. Họ là những người nhạy bén với vấn đề, nhanh chóng nhận diện và đưa ra những giải pháp thực tiễn, mang lại giá trị rõ rệt cho dự án, khách hàng hoặc tổ chức. Với tư duy kiến tạo và tinh thần “Creator” đặc trưng của Sun*, họ không chỉ phản ứng tích cực trước sự thay đổi mà còn chủ động tạo ra cải tiến, góp phần định hình chuẩn mực mới cho cách mà người Sun* tạo giá trị."],
        ],
        unit: "Cá nhân hoặc tập thể",
        prizes: [
          { amount: "5.000.000 VNĐ", note: "cho giải cá nhân" },
          { amount: "8.000.000 VNĐ", note: "cho giải tập thể" },
        ],
      },
      en: {
        paragraphs: [
          ["The Signature award honors an individual or team that embodies the defining spirit Sun* strives for in each period."],
          ["In 2025, the Signature award honors the Creator – an individual or team with a proactive, sharp mindset who always sees opportunity in challenge and leads in action. They are quick to spot problems, identify them fast and deliver practical solutions that bring clear value to projects, clients or the organization. With a constructive mindset and Sun*'s signature “Creator” spirit, they not only respond positively to change but actively drive improvement, helping shape new standards for how Sun* people create value."],
        ],
        unit: "Individual or team",
        prizes: [
          { amount: "5.000.000 VNĐ", note: "for an individual award" },
          { amount: "8.000.000 VNĐ", note: "for a team award" },
        ],
      },
    },
  },
  {
    slug: "mvp",
    navName: "MVP",
    navLines: ["MVP"],
    descriptionAlign: "justify",
    quantity: "01",
    content: {
      vi: {
        paragraphs: [
          [
            "Giải thưởng MVP vinh danh cá nhân xuất sắc nhất năm – gương mặt tiêu biểu đại diện cho toàn bộ tập thể Sun*.",
            "Họ là người đã thể hiện năng lực vượt trội, tinh thần cống hiến bền bỉ, và tầm ảnh hưởng sâu rộng, để lại dấu ấn mạnh mẽ trong hành trình của Sun* suốt năm qua.",
          ],
          [
            "Không chỉ nổi bật bởi hiệu suất và kết quả công việc, họ còn là nguồn cảm hứng lan tỏa – thông qua suy nghĩ, hành động và ảnh hưởng tích cực của mình đối với tập thể.",
            "MVP là người hội tụ đầy đủ phẩm chất của người Sun* ưu tú, đồng thời mang trên mình trọng trách lớn lao: trở thành hình mẫu đại diện cho con người và tinh thần Sun*, góp phần dẫn dắt tập thể vươn tới những đỉnh cao mới.",
          ],
        ],
        unit: "Cá nhân",
        prizes: [{ amount: "15.000.000 VNĐ" }],
      },
      en: {
        paragraphs: [
          [
            "The MVP award honors the most outstanding individual of the year – the face that represents the entire Sun* community.",
            "They have shown exceptional ability, tireless dedication and far-reaching influence, leaving a strong mark on Sun*'s journey throughout the year.",
          ],
          [
            "Beyond standing out for performance and results, they spread inspiration – through their thinking, actions and positive influence on the team.",
            "The MVP embodies every quality of an outstanding Sun* person and carries a great responsibility: to be the role model for Sun*'s people and spirit, helping lead the team to new heights.",
          ],
        ],
        unit: "Individual",
        prizes: [{ amount: "15.000.000 VNĐ" }],
      },
    },
  },
];
