# Hướng dẫn deploy Google Sheet + Apps Script

Mục tiêu: tạo Google Sheet đích, dán `Code.gs` vào Apps Script, deploy thành
Web App, rồi cấu hình URL về frontend.

## 1. Tạo Google Sheet

1. Vào [Google Drive](https://drive.google.com), bấm **New → Google Sheets**.
2. Đặt tên ví dụ `BXF — Khảo sát Onboarding Vận hành`.
3. Bạn không cần tạo sẵn các tab — script sẽ tự tạo 5 tab khi có submit đầu
   tiên: `ban_hang`, `soan_don`, `bep`, `quan_ly`, `submissions_log`.
4. Lấy `SHEET_ID` từ URL: `https://docs.google.com/spreadsheets/d/<SHEET_ID>/edit`.

## 2. Tạo dự án Apps Script

Có hai cách:

### Cách A — Bound script (khuyến nghị, đơn giản nhất)

1. Mở Google Sheet vừa tạo.
2. **Extensions → Apps Script**.
3. Xoá file `Code.gs` mặc định, dán toàn bộ nội dung từ
   `google-apps-script/Code.gs` của repo này.
4. **Save** (biểu tượng đĩa) và đặt tên dự án ví dụ
   `BXF Survey Backend`.
5. Bound script sẽ tự dùng `SpreadsheetApp.getActive()` → bạn **không cần**
   set `SHEET_ID`. Bỏ qua bước 3 ở dưới.

### Cách B — Standalone script (dùng khi muốn tách script khỏi sheet)

1. Vào [script.google.com](https://script.google.com) → **New project**.
2. Dán nội dung `Code.gs`.
3. Vào **⚙ Project Settings → Script Properties → Add script property**:
   - Name: `SHEET_ID`
   - Value: ID lấy ở bước 1.

## 3. (Tuỳ chọn) Lần đầu chạy thử để cấp quyền

1. Trong Apps Script editor, chọn function `doGet` ở dropdown.
2. Bấm **Run**.
3. Google sẽ hỏi quyền (cảnh báo "Google hasn't verified this app" — bấm
   **Advanced → Go to ... → Allow**). Đây là chuẩn cho script viết Sheet.
4. Bạn sẽ thấy log `BXF Survey endpoint up`.

## 4. Deploy thành Web App

1. **Deploy → New deployment**.
2. Bấm bánh răng cạnh **Select type → Web app**.
3. Cấu hình:
   - **Description**: `BXF survey v1`
   - **Execute as**: **Me** (chủ Sheet)
   - **Who has access**: **Anyone** (cho phép request không đăng nhập từ
     trình duyệt nhân viên — Web App này chỉ chấp nhận ghi, không trả dữ
     liệu Sheet ra ngoài).
4. **Deploy** → copy **Web app URL** (dạng
   `https://script.google.com/macros/s/AKfyc.../exec`).

> Khi cập nhật code sau này, dùng **Manage deployments → cây bút (Edit) →
> Version: New version → Deploy** để giữ nguyên URL. Nếu chọn "New
> deployment", URL sẽ đổi và phải cập nhật lại frontend.

## 5. Cấu hình URL về frontend

Trong repo:

```bash
cp .env.example .env.local
# rồi sửa
echo 'VITE_APPS_SCRIPT_URL=https://script.google.com/macros/s/AKfyc.../exec' >> .env.local
npm run build
```

Hoặc nếu deploy qua hosting (Vercel/Netlify/...): vào phần Environment
Variables và thêm `VITE_APPS_SCRIPT_URL`. Build lại sau khi thêm.

## 6. Test end-to-end

1. Mở landing page (local hoặc production).
2. Chọn 1 nhóm → trả lời ít nhất 1 câu → bấm **Gửi khảo sát**.
3. Kiểm tra Google Sheet:
   - Tab nhóm tương ứng có 1 dòng mới với `timestamp`, `response_id`,
     `department`, `respondent_name`, `source_url`, và các cột câu hỏi.
   - Tab `submissions_log` có dòng `status=ok`, `payload_json` chứa nguyên
     payload đã gửi.

## 7. Xử lý lỗi

- **Lỗi "Authorization required" khi POST**: chưa deploy đúng "Anyone". Vào
  Manage deployments, chỉnh **Who has access** → Anyone, rồi Save.
- **CORS**: frontend gửi với `Content-Type: text/plain` để tránh preflight
  với Apps Script. Đừng đổi sang `application/json` trong `submitSurvey.ts`.
- **Không thấy dữ liệu trong Sheet**: kiểm tra tab `submissions_log` —
  `error_message` thường mô tả nguyên nhân (ví dụ `Invalid department`).
- **Cần đổi Sheet đích**: cập nhật script property `SHEET_ID`, hoặc nếu
  bound script thì copy `Code.gs` sang Sheet mới và bind lại.

## 8. Vận hành

- Toàn bộ submit được audit ở tab `submissions_log` (kèm `payload_json`),
  giúp truy vết khi nhân viên hỏi "tôi đã gửi chưa?".
- Khi cần thêm/sửa câu hỏi: chỉ chỉnh `src/data/survey.ts`. Apps Script tự
  thêm cột mới khi gặp key chưa có trong header → không cần sửa Sheet hay
  redeploy backend.
- Khi cần xoá dữ liệu cá nhân (PDPA-like): xoá trực tiếp dòng tương ứng trên
  Sheet và (nếu cần) trên `submissions_log`.
