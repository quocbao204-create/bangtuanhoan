# Bảng tuần hoàn hóa học

Ứng dụng web tĩnh tiếng Việt, hỗ trợ tra cứu 118 nguyên tố, lọc, so sánh, tính khối lượng mol và cân bằng phương trình. Mã giao diện, dữ liệu, biểu tượng SVG và hình vẽ Canvas nằm trong `index.html`. Ứng dụng dùng phông chữ của thiết bị, không cần máy chủ dữ liệu hay thư viện bên ngoài.

## Quan sát 3D

Chọn một nguyên tố rồi nhấn **Quan sát 3D**. Kéo để xoay, dùng con lăn hoặc hai ngón tay để thu phóng. Có thể chọn khung hình rồi dùng các phím mũi tên, +, − và Home. Nút tự xoay dừng khi kéo.

- **Nguyên tử** hiển thị một đồng vị minh họa, hạt nhân và đám mây electron của nguyên tử trung hòa. Các chấm là vị trí lấy mẫu. Chọn một phân lớp để xem một orbital có số lượng tử từ bằng 0. Phân bố xuyên tâm dựa trên mô hình hiđrô, được chuẩn hóa riêng cho từng phân lớp. Hạt nhân được phóng đại để nhìn rõ. Cấu hình của nguyên tố từ 104 trở đi là dự đoán theo dữ liệu trong ứng dụng.
- **Mẫu vật** mô phỏng chất rắn, khí hoặc lỏng ở khoảng 25 °C. Hình dạng và kích thước chỉ nhằm minh họa đặc điểm bề mặt. Không dựng mẫu vĩ mô cho At, Fr và các nguyên tố từ Es đến Og do giới hạn về lượng mẫu hoặc dữ liệu. Các nguyên tố này vẫn có mô hình nguyên tử.

Dùng nút mở rộng ở góc trên bên phải khung hình để quan sát gần hơn. Trên thiết bị hỗ trợ WebGL 2, kéo **Hướng sáng** để xem phản xạ thay đổi trên mặt kim loại, tinh thể và lọ thủy tinh. Nút đặt lại đưa mẫu và đèn về góc ban đầu. Khi dừng xoay, ứng dụng tăng độ phân giải để xem chi tiết. Nếu trình duyệt không hỗ trợ WebGL 2, ứng dụng chuyển sang Canvas 2D với ánh sáng cố định và ít chi tiết bề mặt hơn. Cả hai cách đều dựng mẫu trên thiết bị và dùng được ngoại tuyến.

Tham khảo [đồng vị của CIAAW](https://www.ciaaw.org/isotopic-abundances.htm), [orbital nguyên tử trên Chemistry LibreTexts](https://chem.libretexts.org/Bookshelves/Physical_and_Theoretical_Chemistry_Textbook_Maps/Supplemental_Modules_%28Physical_and_Theoretical_Chemistry%29/Quantum_Mechanics/10%3A_Multi-electron_Atoms/Radial_and_Angular_Parts_of_Atomic_Orbitals) và [tính chất nguyên tố của Royal Society of Chemistry](https://periodic-table.rsc.org/).

## Triển khai gói ZIP

Giải nén vào một thư mục riêng. Giữ nguyên các đường dẫn tương đối. Thư mục gốc chứa `index.html`, `manifest.json`, `sw.js` và `icons/`.

- **Netlify** — Kéo thư mục đã giải nén vào khu vực triển khai thủ công. Tệp `_headers` đặt chính sách kiểm tra lại service worker và manifest.
- **Vercel** — Dùng thư mục đã giải nén làm thư mục gốc của dự án tĩnh. Chọn Other, bỏ trống lệnh build và dùng thư mục hiện tại làm đầu ra. Tệp `vercel.json` cấu hình các tiêu đề HTTP.

Sau khi triển khai, mở địa chỉ HTTPS của trang. Để thử tại máy, có thể chạy `npx --yes serve .` trong thư mục đã giải nén rồi mở địa chỉ localhost được in ra. Khi mở trực tiếp tệp HTML, các công cụ hóa học vẫn dùng được nhưng trình duyệt không bật service worker.

## Cài đặt và dùng ngoại tuyến

1. Mở trang khi có mạng. Trong mục **?**, chờ thông báo **Đã lưu dữ liệu**.
2. Nếu Chrome hiện **Mở trong ứng dụng** bên phải thanh địa chỉ, chọn nút đó để mở ứng dụng đã cài. Trên máy tính, nút **Cài đặt ứng dụng** của trang chỉ hiện khi trình duyệt sẵn sàng cài. Nếu chưa thấy nút này, xem hướng dẫn trong mục **?**. Trên Android, chọn **Cài đặt ứng dụng** hoặc biểu tượng mũi tên tải xuống cạnh nút đổi giao diện.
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
