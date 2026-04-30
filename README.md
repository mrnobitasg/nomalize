# Bà Xíu Food — Khảo sát Onboarding Vận hành

Landing page khảo sát onboarding vận hành cho Bà Xíu Food, dành cho 4 nhóm
nhân sự: **Bán hàng**, **Soạn đơn**, **Bếp**, **Quản lý**. Người dùng chọn
nhóm trên trang đầu, làm bộ câu hỏi của riêng nhóm đó, sau đó dữ liệu được
đẩy về Google Sheet thông qua một Google Apps Script Web App.

- Stack: **Vite 8 + React 19 + TypeScript + Tailwind CSS v4**.
- Backend: **Google Apps Script Web App** (`google-apps-script/Code.gs`).
- Nguồn câu hỏi (single source of truth): file Markdown gốc của khách hàng,
  được parse bằng tay vào `src/data/survey.ts` (mã câu hỏi, loại, lựa chọn,
  đơn vị giữ nguyên 100%).

## Cấu trúc thư mục

```
src/
  components/
    DepartmentSelector.tsx   # Màn hình chọn 1 trong 4 nhóm
    SurveyForm.tsx           # Form khảo sát (accordion 8 section)
    QuestionRenderer.tsx     # Render từng câu theo loại
    ProgressBar.tsx          # Tiến độ trả lời
    ThankYou.tsx             # Màn cảm ơn + response_id
  data/
    survey.ts                # 4 bộ câu hỏi (Bán hàng, Soạn đơn, Bếp, Quản lý)
  services/
    submitSurvey.ts          # POST tới Apps Script Web App
  utils/
    flatten.ts               # Map state form → flat answers, đếm tiến độ
    responseId.ts            # Sinh mã `BXF-YYYYMMDD-XXXXXX`
  types.ts                   # Type chung
  App.tsx                    # State 3 màn hình: select → form → thanks
google-apps-script/
  Code.gs                    # Backend ghi vào Google Sheet
docs/
  DEPLOY.md                  # Hướng dẫn deploy Apps Script + Sheet
  TEST_CHECKLIST.md          # Checklist test 4 nhóm
```

## Yêu cầu môi trường

- Node.js ≥ 20.19 (đã test với 22.x)
- npm ≥ 10

## Chạy local

```bash
npm install
cp .env.example .env.local         # rồi điền VITE_APPS_SCRIPT_URL
npm run dev
```

Mặc định Vite chạy ở [http://localhost:5173](http://localhost:5173).

Khi `VITE_APPS_SCRIPT_URL` chưa được điền, form vẫn render đầy đủ và validate
nhưng nút "Gửi khảo sát" sẽ trả về thông báo "Chưa cấu hình URL Apps Script".
Dữ liệu đã nhập **không bị mất** — vẫn được giữ trong form và đã lưu nháp tự
động vào `localStorage` của trình duyệt.

## Build production

```bash
npm run build
npm run preview      # serve thư mục dist/ tại localhost:4173
```

Lệnh `npm run build` chạy `tsc -b && vite build`. Output ở `dist/` là tĩnh,
có thể deploy lên bất kỳ static host nào (Vercel, Netlify, Cloudflare Pages,
S3, Firebase Hosting, GitHub Pages, …).

## Lint

```bash
npm run lint
```

Cấu hình ở `eslint.config.js` (typescript-eslint + react-hooks +
react-refresh). PR phải lint sạch.

## Cấu hình URL Apps Script

Frontend đọc URL từ env Vite `VITE_APPS_SCRIPT_URL`. Hai cách cấu hình:

1. **Build-time** (khuyến nghị cho deploy):
   ```
   echo 'VITE_APPS_SCRIPT_URL=https://script.google.com/macros/s/AKfyc.../exec' > .env.local
   npm run build
   ```
2. **Runtime** (trường hợp deploy bundle đã build và muốn đổi URL không build
   lại): chèn trước thẻ `<script type="module">` trong `index.html` đã build:
   ```html
   <script>window.__APPS_SCRIPT_URL__ = "https://script.google.com/macros/s/AKfyc.../exec";</script>
   ```

Service `submitSurvey` ưu tiên `VITE_APPS_SCRIPT_URL`, sau đó fallback sang
`window.__APPS_SCRIPT_URL__`.

## Hành vi UX quan trọng

- **Không trộn nhóm**: chọn `Bán hàng` chỉ thấy câu hỏi mã `1.x.x`, tương tự
  cho 3 nhóm còn lại.
- **Lưu nháp tự động**: mỗi thay đổi trong form được lưu vào
  `localStorage` (`bxf_survey_draft_<dept>`). Nút "Lưu nháp" cho người dùng
  xác nhận thủ công.
- **Sticky bottom bar trên mobile**: nút Lưu nháp + Gửi khảo sát luôn hiển
  thị; trên desktop bar trở thành block thường ở dưới form.
- **Loading & lỗi**: nút bị disable khi đang gửi; lỗi mạng/ máy chủ hiển thị
  thông báo dễ hiểu, không xoá dữ liệu đang nhập.
- **Likert 1–5**: hiển thị 5 ô vuông to, có nhãn 1 và 5 hai bên, kèm ô "lý
  do" khi câu hỏi yêu cầu.
- **"Khác: ____"**: khi user chọn `Khác`, hiển thị thêm 1 input text. Khi
  submit, giá trị lưu là `Khác: <nội dung>`.
- **Câu nhiều ô số (vd 1.4.3 tỷ trọng kênh, 2.4.9 tồn theo nhóm sản
  phẩm)**: tách thành nhiều cột phụ trong Sheet, key dạng
  `1.4.3.facebook_messenger_percent`, `2.4.9.banh_day`, …
- **Likert có lý do**: lý do lưu vào cột phụ `<code>.reason`. Riêng câu 1.3.4
  chỉ hỏi lý do nếu user chấm 1 hoặc 2.

## Deploy backend (Google Apps Script + Sheet)

Xem [`docs/DEPLOY.md`](docs/DEPLOY.md).

## Test 4 nhóm

Xem [`docs/TEST_CHECKLIST.md`](docs/TEST_CHECKLIST.md).
