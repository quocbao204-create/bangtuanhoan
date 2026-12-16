# Bảng tuần hoàn hóa học

Ứng dụng web tĩnh tiếng Việt, hỗ trợ tra cứu 118 nguyên tố, lọc, so sánh, tính khối lượng mol và cân bằng phương trình. Mã giao diện, dữ liệu, biểu tượng SVG và hình vẽ Canvas nằm trong `index.html`. Ứng dụng dùng phông chữ của thiết bị, không cần máy chủ dữ liệu hay thư viện bên ngoài.

## Triển khai gói ZIP

Giải nén vào một thư mục riêng. Giữ nguyên các đường dẫn tương đối. Thư mục gốc chứa `index.html`, `manifest.json`, `sw.js` và `icons/`.

- **Netlify** — Kéo thư mục đã giải nén vào khu vực triển khai thủ công. Tệp `_headers` đặt chính sách kiểm tra lại service worker và manifest.
- **Vercel** — Dùng thư mục đã giải nén làm thư mục gốc của dự án tĩnh. Chọn Other, bỏ trống lệnh build và dùng thư mục hiện tại làm đầu ra. Tệp `vercel.json` cấu hình các tiêu đề HTTP.

Sau khi triển khai, mở địa chỉ HTTPS của trang. Để thử tại máy, có thể chạy `npx --yes serve .` trong thư mục đã giải nén rồi mở địa chỉ localhost được in ra. Khi mở trực tiếp tệp HTML, các công cụ hóa học vẫn dùng được nhưng trình duyệt không bật service worker.

## Cài đặt và dùng ngoại tuyến

1. Mở trang khi có mạng. Trong mục **?**, chờ thông báo **Đã lưu dữ liệu**.
2. Trên Windows hoặc Android, chọn **Cài đặt ứng dụng**. Trên màn hình hẹp, nút này có hình mũi tên tải xuống cạnh nút đổi giao diện. Xác nhận trong trình duyệt hoặc làm theo hướng dẫn nếu trình duyệt chưa đưa ra lời nhắc.
3. Trên iPhone và iPad, mở trang bằng Safari, chọn **Chia sẻ** rồi **Thêm vào Màn hình chính**. Bật **Mở dưới dạng ứng dụng web** nếu có rồi chọn **Thêm**. Xem [hướng dẫn của Apple](https://support.apple.com/vi-vn/guide/iphone/iphea86e5236/ios).
4. Mở ứng dụng từ biểu tượng mới khi còn mạng và kiểm tra trạng thái trong **?**. Trình duyệt và ứng dụng đã cài có thể dùng vùng lưu trữ riêng. Thử ngắt mạng, đóng rồi mở lại và tìm Fe.

Các liên kết đến tài liệu tham khảo bên ngoài cần Internet. Khi xóa dữ liệu trang hoặc khi thiết bị thu hồi dung lượng lưu trữ, hãy mở lại trang qua mạng để lưu bản ngoại tuyến mới.

## Phiên bản mới

Khi phát hành, tăng giá trị `VERSION` trong `sw.js`. Nếu thêm tài nguyên cần dùng ngoại tuyến, thêm đường dẫn vào `ASSETS`. Triển khai đồng thời toàn bộ các tệp lên cùng địa chỉ.

Ứng dụng kiểm tra khi mở, khi có mạng trở lại, khi quay lại sau hơn một phút từ lần kiểm tra trước và mỗi giờ trong lúc sử dụng. Bạn cũng có thể chọn **? → Kiểm tra cập nhật**. Khi đã tải đủ dữ liệu, chọn **Cập nhật** để tải lại thẻ hiện tại hoặc **Để sau** để tiếp tục làm việc. Có thể mở lại thông báo từ **?**. Trình duyệt cũng có thể kích hoạt bản đang chờ khi tất cả các cửa sổ cũ đã đóng.

## Kiểm thử mã nguồn trong ZIP

Các bài kiểm thử trong `tests/` không tham gia chạy ứng dụng. Bài kiểm thử PWA dùng Node.js, Chrome, gói `playwright-core` và một máy chủ HTTP tạm trên máy. Chạy từ thư mục vừa giải nén.

```sh
node --test tests/chemistry.test.cjs
npm install --no-save --package-lock=false playwright-core
node --test tests/pwa.test.cjs
```

Đặt biến môi trường `CHROME_CHANNEL` thành `msedge` để thử với Edge. Bài kiểm thử mô phỏng luồng cài đặt, khởi động ngoại tuyến, lỗi tải tài nguyên, cập nhật và thay đổi kích thước màn hình. Kiểm tra thiết bị thật vẫn cần thiết để xác nhận hành vi của hộp thoại hệ điều hành.

Nguồn dữ liệu nguyên tố và giấy phép được giữ trong mục **?** của ứng dụng.
