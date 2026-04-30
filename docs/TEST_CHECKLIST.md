# Checklist nghiệm thu — 4 nhóm khảo sát

Dùng checklist này khi nghiệm thu landing page và backend Apps Script. Mỗi
mục tick `✅` khi đã xác nhận.

## A. Trang đầu (Landing)

- [ ] Hiện đúng tên `BÀ XÍU FOOD` và tiêu đề `Khảo sát Onboarding Vận hành`.
- [ ] Hiển thị mô tả ngắn: mục đích khảo sát, không phải bài kiểm tra cá nhân,
      thời gian dự kiến 25–35 phút.
- [ ] Có **đúng 4 card** chọn nhóm: `Khảo sát Bán hàng`, `Khảo sát Soạn đơn`,
      `Khảo sát Bếp`, `Khảo sát Quản lý`.
- [ ] Trên mobile (≤640px) 4 card xếp dọc (1 cột).
- [ ] Trên desktop (≥1024px) 4 card grid 4 cột; ở 640–1024px là 2 cột.
- [ ] Bấm vào 1 card → chuyển sang form đúng nhóm.

## B. Form khảo sát theo nhóm — kiểm cách ly câu hỏi

| Nhóm | Tên section đầu | Mã câu hỏi đầu | Mã câu hỏi cuối |
|---|---|---|---|
| Bán hàng | 1.1 Thông tin người trả lời | `1.1.1` | `1.8.3` |
| Soạn đơn | 2.1 Thông tin người trả lời | `2.1.1` | `2.8.3` |
| Bếp | 3.1 Thông tin người trả lời | `3.1.1` | `3.8.3` |
| Quản lý | 4.1 Thông tin người trả lời | `4.1.1` | `4.8.3` |

- [ ] Nhóm Bán hàng: **chỉ** thấy câu hỏi mã `1.x.x`.
- [ ] Nhóm Soạn đơn: **chỉ** thấy câu hỏi mã `2.x.x`.
- [ ] Nhóm Bếp: **chỉ** thấy câu hỏi mã `3.x.x`.
- [ ] Nhóm Quản lý: **chỉ** thấy câu hỏi mã `4.x.x`.
- [ ] Mỗi form hiển thị đúng 8 section (1.1→1.8 / 2.1→2.8 / …).
- [ ] Tên section khớp với spec: Thông tin người trả lời / Hiện trạng quy
      trình hằng ngày / Công cụ & dữ liệu đang dùng / Số liệu định lượng đo
      hiện trạng / Phối hợp liên bộ phận / Vướng mắc & rủi ro / Đề xuất cải
      tiến / Mức độ sẵn sàng thay đổi.

## C. Render đúng từng loại câu hỏi

Pick 1 mẫu cho mỗi loại:

- [ ] `Text` (vd `1.1.1`): input text 1 dòng.
- [ ] `Số` (vd `1.4.1`): input number, hiển thị đơn vị `đơn/ca` cạnh ô.
- [ ] `Một lựa chọn` (vd `1.1.2`): radio group, có ô `Khác` mở thêm input.
- [ ] `Nhiều lựa chọn` (vd `1.2.4`): checkbox group.
- [ ] `Likert 1–5` (vd `1.5.1`): 5 ô vuông to, nhãn `1 = rất kém` và
      `5 = rất tốt`, có ô lý do.
- [ ] `Likert 1–5 (lý do nếu 1–2)` (`1.3.4`): chỉ hiện ô lý do khi user chọn
      1 hoặc 2.
- [ ] `Mở` (vd `1.6.1`): textarea ≥ 3 dòng, có placeholder `1) ___ 2) ___ 3) ___`.
- [ ] `Số + một lựa chọn` (vd `1.1.5`, `1.6.3`, `2.6.4`, `4.2.5`): radio
      `Không` / `Có`; khi chọn `Có`, hiện thêm input số (và input text với
      câu có `extraText`).
- [ ] Câu nhiều ô số (vd `1.4.3` tỷ trọng kênh): hiển thị 4 input số nhỏ với
      label `Facebook Messenger`, `Quầy`, `Điện thoại`, `Khác`.
- [ ] Câu nhiều ô số theo nhóm sản phẩm (vd `2.4.9`, `3.4.1`, `4.4.8`):
      hiển thị 4 ô `Bánh dày`, `Chả quế nướng`, `Combo pate chà bông`, `Khác`.
- [ ] Câu `extraText` (vd `1.4.2` "giờ cao điểm thường là"): có ô text phụ
      bên dưới input số.
- [ ] Câu phần trăm (vd `1.4.4`, `2.4.4–5`, `3.4.5`, `4.4.5–7`): không cho
      nhập số âm; với câu chia tỷ trọng cũng giới hạn 0–100.

## D. Submit & lưu Sheet

Setup nhanh: theo `docs/DEPLOY.md` để có URL Apps Script + Sheet ID hợp lệ.

- [ ] Khi `VITE_APPS_SCRIPT_URL` trống, bấm Gửi → hiện thông báo "Chưa cấu
      hình URL Apps Script", dữ liệu đã nhập **không bị xoá**.
- [ ] Khi gửi đúng URL → có spinner "Đang gửi…" và nút bị disable.
- [ ] Submit thành công → hiển thị màn cảm ơn với mã `BXF-YYYYMMDD-XXXXXX`.
- [ ] Sheet `ban_hang` có dòng mới khi submit nhóm Bán hàng (tương tự cho
      `soan_don`, `bep`, `quan_ly`).
- [ ] Cột bắt buộc đầu mỗi sheet: `timestamp`, `response_id`, `department`,
      `respondent_name`, `user_agent`, `source_url`.
- [ ] Câu Likert có cột phụ `<code>.reason` chứa lý do.
- [ ] Câu nhiều ô số (1.4.3, 2.4.9, 3.1.3, 3.4.1, 3.4.4, 4.4.8) tách thành
      nhiều cột phụ với key như mô tả ở README.
- [ ] Câu có lựa chọn `Khác` được chọn → cell lưu chuỗi `Khác: <nội dung>`.
- [ ] Multi-choice có nhiều giá trị → cell lưu chuỗi nối bởi `; `.
- [ ] Tab `submissions_log` có dòng `status=ok` với `payload_json` đầy đủ.
- [ ] Submit nhóm Bán hàng → **không** sinh dòng nào trong sheet
      `soan_don`/`bep`/`quan_ly`.
- [ ] Gửi payload với `department=invalid` (qua DevTools/Postman) → response
      `{ ok: false }`, không tạo dòng ở 4 sheet, có dòng `status=error` ở
      `submissions_log`.

## E. Lỗi & resilience

- [ ] Tắt mạng, bấm Gửi → hiển thị box lỗi đỏ "Không thể kết nối máy chủ:
      …", **giữ nguyên** giá trị form.
- [ ] Refresh trang sau khi tắt mạng và đã gõ → form hiển thị lại đáp án
      vừa gõ (load từ `localStorage`).
- [ ] Bấm `Lưu nháp` → có thông báo "Đã lưu nháp trên thiết bị này.".
- [ ] Sau khi submit thành công, refresh trang → nháp đã được xoá (form
      trống lại).

## F. Responsive

- [ ] Mobile 375×812 (iPhone SE/13 mini): không scroll ngang, font input
      ≥16px, sticky bottom bar hiển thị 2 nút lớn.
- [ ] Mobile 414×896: tương tự 375.
- [ ] Tablet 768×1024: form ở giữa, max-width hợp lý, 4 card landing 2 cột.
- [ ] Desktop 1440×900: form max-width ~768–900px, 4 card landing 4 cột.

## G. Bảo mật

- [ ] Không có khoá/secret nào trong frontend bundle (`grep -R "AKIA\|secret\|api_key" dist/` rỗng).
- [ ] Apps Script Web App chỉ expose POST (ghi); GET chỉ trả health-check.
- [ ] `department` được validate ở backend, không tin tên sheet do client
      gửi.
- [ ] Mã `response_id` được sinh ở client với `crypto.getRandomValues` →
      đủ ngẫu nhiên, đủ duy nhất để dùng làm khóa tham chiếu.
