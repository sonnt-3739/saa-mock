# Clarifications — Login page (/login)

MoMorph screen: GzbNeVGJHz (https://app.momorph.ai/p/7e7f6eb3-f873-523b-9b5f-7ce50dc41fbc/screens/GzbNeVGJHz)
Figma: file đang mở trong Figma Desktop (figma-mcp-rust), frame `Login` — node `662:14387` (1440×1024)

## Session 2026-12-08
- Q: Stack cho dự án rỗng? → A: Next.js App Router + TypeScript + Tailwind CSS + @supabase/ssr
- Q: Dùng Supabase nào? → A: Tạo stack local riêng (`supabase init`, cổng khác với stack pma), link tới project cloud "SAA Mock" (jprlsxevvtpcfwkjzlue)
- Q: Google OAuth credentials? → A: Đã cấu hình trên project cloud. Stack local đọc client id/secret từ biến môi trường (`SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID` / `_SECRET`), không commit
- Q: Test policy? → A: e2e-red-first — cài `@playwright/test`, viết test màn hình fail trước rồi mới code
- Q: MoMorph spec? → A: MoMorph MCP không kết nối trong phiên này; hành vi lấy từ thiết kế Figma + các quyết định ở đây
- Q: Sau khi đăng nhập chuyển đi đâu? → A: (mặc định) `/` — trang chủ tạm; nếu URL có `?next=/path` nội bộ thì chuyển về đó
- Q: Đã đăng nhập mà vào /login? → A: (mặc định) chuyển thẳng về `/`
- Q: Lỗi OAuth (huỷ, lỗi provider)? → A: (mặc định) quay về `/login?error=...` và hiện thông báo lỗi dưới nút
- Q: Nút ngôn ngữ VN? → A: (mặc định) dropdown VN/EN, đổi văn bản trên trang, lưu cookie `NEXT_LOCALE`
- Q: Giới hạn domain email? → A: (mặc định) không giới hạn
- Q: Các mục nav ẩn trong header/footer Figma (About SAA 2025, Award Information, Sun* Kudos, Tiêu chuẩn chung)? → A: Ẩn trong thiết kế → không hiển thị trên trang login
