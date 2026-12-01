# DataLab — Website học thuật Khoa học dữ liệu

Website tĩnh giới thiệu dự án đại học, gồm trang chủ, nghiên cứu, dashboard dữ liệu, thư viện tài liệu và video bài giảng.

## 1. Chạy thử
- Giải nén thư mục.
- Mở `index.html` bằng trình duyệt.
- Cần kết nối Internet để tải Google Fonts và Chart.js từ CDN.

## 2. Tùy chỉnh nội dung
- `index.html`: sửa tên dự án, nội dung nghiên cứu, thông tin nhóm, tài liệu và video.
- `styles.css`: chỉnh màu sắc, font chữ, khoảng cách và bố cục.
- `script.js`: thay dữ liệu biểu đồ hoặc cấu hình video.

## 3. Dữ liệu CSV
Dashboard có chức năng tải CSV. Bộ đọc mẫu lấy giá trị số đầu tiên ở mỗi dòng và bỏ qua dòng tiêu đề. Với dữ liệu nhiều cột (ví dụ bộ dữ liệu ABC-27 gồm 7 cột giá), cần điều chỉnh `parseCsv()` để chọn cột phù hợp hoặc tính toán thống kê theo đúng phương pháp nghiên cứu.

Ví dụ cấu trúc:
```csv
day,value
T01,3210
T02,3540
T03,3380
```
Số liệu đang hiển thị ban đầu chỉ là dữ liệu minh họa, không phải dữ liệu thị trường thực.

## 4. Thêm tài liệu và video
- Tạo thư mục `resources/`, đặt PDF vào đó rồi sửa các liên kết trong `index.html`.
- Để dùng MP4, đặt video vào `videos/` và gán `const VIDEO_URL = "videos/ten-video.mp4";` trong `script.js`.
- Để nhúng YouTube, thay khung video bằng iframe embed do YouTube cung cấp.

## 5. Đưa lên GitHub Pages
1. Tạo repository GitHub mới.
2. Tải toàn bộ nội dung thư mục này lên repository (các tệp `index.html`, `styles.css`, `script.js` phải ở thư mục gốc).
3. Vào **Settings → Pages**.
4. Chọn **Deploy from a branch**, nhánh `main`, thư mục `/(root)`, sau đó Save.
5. Chờ GitHub Pages triển khai và mở URL được cung cấp.

## 6. Checklist trước khi nộp
- Thay nội dung mẫu bằng tên đề tài, mục tiêu, phương pháp và kết quả thật.
- Kiểm tra số liệu, đơn vị, nguồn dữ liệu và trích dẫn.
- Thay email `contact@example.com`.
- Thêm PDF/video thực tế; kiểm tra quyền chia sẻ.
- Kiểm tra website trên điện thoại và máy tính.
