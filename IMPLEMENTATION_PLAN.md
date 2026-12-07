# Kế Hoạch Triển Khai Tính Năng Mới — QuickQuizApp

Tài liệu này tổng hợp các yêu cầu đã thống nhất và chia lộ trình thực hiện thành các **Phase** theo đúng trình tự phụ thuộc để triển khai an toàn, dễ kiểm thử.

---

## Tổng Quan Yêu Cầu

1. **Đính kèm cho mỗi câu hỏi (Trắc nghiệm & Tự luận)**:
   - **Hình ảnh (tối đa 2 ảnh/câu)**: Hỗ trợ cả **tải ảnh từ máy** (nén tự động qua Canvas sang Base64 để tiết kiệm `localStorage`) và **dán URL ảnh** qua textbox.
   - **Đính kèm URL bên dưới câu hỏi**: 1 ô nhập URL (kèm tên hiển thị tùy chọn) để paste bất kỳ link nào; khi làm bài và xem kết quả sẽ hiển thị thành nút/link mở tab mới (`target="_blank" rel="noopener noreferrer"`).
   - **Bản xem trước (`EditorTab`)**: Hiển thị khu vực chèn & quản lý đính kèm (tối đa 2 ảnh + 1 URL) ngay trên từng thẻ câu hỏi trong danh sách đã nhập.
2. **3 Chế độ làm bài (`Trắc nghiệm` / `Tự luận` / `Kết hợp cả 2`)**:
   - **Trắc nghiệm**: Dùng ô dán hàng loạt hiện tại (A/B/C/D + `| Đúng`).
   - **Tự luận**: Có nút **Create (Tạo câu hỏi tự luận)** để thêm từng ô soạn câu hỏi riêng lẻ (nội dung câu hỏi, đáp án mẫu tùy chọn, đính kèm ảnh/URL).
   - **Kết hợp cả 2 (Custom)**: Kết hợp tự do số lượng câu Trắc nghiệm (từ ô dán hàng loạt) và số lượng câu Tự luận (từ các ô Create).
3. **Chấm điểm & Kết quả (`ResultTab`)**:
   - Câu trả lời tự luận được lưu lại và hiển thị đầy đủ ở trang Kết quả để người khác vào xem.
   - Câu tự luận mặc định trạng thái **Chưa chấm** (`ungraded`), người chấm có thể chọn **Đạt** hoặc **Chưa đạt** cho từng câu.
   - **Công thức tính điểm (thang 10)**:
     - Điểm riêng Trắc nghiệm (thang 10): `mcScore10 = mcTotal > 0 ? (mcCorrect / mcTotal) * 10 : 0`
     - Điểm riêng Tự luận (thang 10): `essayScore10 = essayTotal > 0 ? (essayPassed / essayTotal) * 10 : 0` (câu "Chưa chấm" hoặc "Chưa đạt" tạm tính 0)
     - Chế độ **Trắc nghiệm**: `Tổng điểm = mcScore10`
     - Chế độ **Tự luận**: `Tổng điểm = essayScore10`
     - Chế độ **Kết hợp cả 2**: Tự động chia theo tỷ lệ số câu:
       `Tổng điểm = ((mcCorrect + essayPassed) / (mcTotal + essayTotal)) * 10`
       *(Ví dụ: 40 TN + 10 TL → TN chiếm 80%, TL chiếm 20%; 14 TN + 3 TL → TN chiếm 14/17, TL chiếm 3/17; đồng thời vẫn hiển thị điểm riêng thang 10 cho từng phần).*

---

## Phase 1: Mở Rộng Mô Hình Dữ Liệu & Storage

**Mục tiêu:** Chuẩn hóa cấu trúc dữ liệu câu hỏi, câu trả lời, chế độ làm bài và cấu trúc lưu trữ `localStorage` để các phase sau dùng chung.

### Công việc chi tiết
- [ ] Cập nhật `src/constants/storageKeys.js`:
  - Thêm key lưu chế độ làm bài (`quizMode`: `'multiple_choice' | 'essay' | 'combined'`).
  - Thêm key lưu danh sách câu hỏi tự luận (`essayQuestions`) hoặc gộp chung với `questions` kèm trường `type: 'mc' | 'essay'`.
  - Thêm key lưu kết quả chấm tự luận (`essayGrades`: `{ [questionId]: 'ungraded' | 'passed' | 'failed' }`, mặc định `'ungraded'` — Chưa chấm).
- [ ] Định nghĩa schema câu hỏi mở rộng:
  ```js
  // Câu hỏi chung
  {
    id: string,
    type: 'mc' | 'essay',
    text: string,
    options?: { A: string, B: string, C: string, D: string }, // chỉ có ở 'mc'
    correct?: 'A' | 'B' | 'C' | 'D', // chỉ có ở 'mc'
    sampleAnswer?: string, // tùy chọn cho 'essay'
    images: string[], // tối đa 2 phần tử (Base64 Data URL hoặc URL ảnh)
    attachmentUrl: { url: string, label?: string } | null // 1 URL đính kèm bên dưới câu hỏi
  }
  ```
- [ ] Tạo utility xử lý ảnh `src/utils/image.js`:
  - Hàm nén ảnh upload từ `<input type="file">` bằng `<canvas>` (giới hạn chiều rộng tối đa, chất lượng JPEG/WebP) để tránh tràn dung lượng `localStorage`.
  - Hàm kiểm tra định dạng URL hợp lệ cho ảnh và link đính kèm.
- [ ] Cập nhật `src/hooks/useQuiz.js`:
  - Quản lý state `quizMode` (`'multiple_choice' | 'essay' | 'combined'`), `essayQuestions` (hoặc lọc theo `type`), `essayGrades`, và hàm cập nhật đính kèm (`updateQuestionAttachments`).
  - Khi `clearAllQuestions` hoặc `retakeQuiz`, reset `essayGrades` về rỗng (mặc định chưa đạt).

### Tiêu chí hoàn thành Phase 1
- Dữ liệu cũ trong `localStorage` (nếu có) vẫn tương thích, không bị crash khi thiếu `type`, `images`, hoặc `attachmentUrl`.

---

## Phase 2: Tính Năng Đính Kèm Ảnh (Tối Đa 2) & URL Trong Bản Xem Trước (`EditorTab`)

**Mục tiêu:** Cho phép người dùng chèn tối đa 2 hình ảnh (upload từ máy hoặc dán URL) và 1 URL liên kết bên dưới mỗi câu hỏi ngay trong bản xem trước.

### Công việc chi tiết
- [ ] Tạo component tái sử dụng `src/components/QuestionAttachments/QuestionAttachmentsEditor.jsx` (hoặc tích hợp trong `EditorTab`):
  - Hiển thị danh sách ảnh hiện có (tối đa 2 slot) kèm nút xóa từng ảnh.
  - Khi chưa đủ 2 ảnh: hiện nút **Tải ảnh lên** (`<input type="file" accept="image/*" />`) và ô **Dán URL ảnh** + nút Thêm.
  - Khóa nút thêm ảnh khi đã đạt giới hạn **2/2 ảnh** và hiển thị thông báo rõ ràng.
  - Ô nhập **URL đính kèm** (textbox để paste bất kỳ link nào) + ô **Tên hiển thị link** (tùy chọn).
- [ ] Cập nhật `src/components/EditorTab/EditorTab.jsx` & `EditorTab.css`:
  - Tích hợp khu vực **Chèn đính kèm** vào mỗi thẻ `.editor-item-card` trong phần **Danh sách đã nhập** (bản xem trước).
  - Bảo toàn `images` và `attachmentUrl` của các câu hỏi hiện có khi người dùng bấm "Lưu danh sách câu hỏi" để chỉnh sửa nội dung text hàng loạt (ghép theo vị trí hoặc nội dung câu hỏi).

### Tiêu chí hoàn thành Phase 2
- Mỗi câu hỏi trong bản xem trước có thể thêm/xóa tối đa 2 ảnh (upload + URL) và 1 URL liên kết.
- Reload trang vẫn giữ nguyên ảnh và URL đã lưu trong `localStorage`.

---

## Phase 3: Chọn 3 Chế Độ & Soạn Thảo Câu Hỏi Tự Luận (`EditorTab`)

**Mục tiêu:** Hỗ trợ chọn 3 chế độ (`Trắc nghiệm` / `Tự luận` / `Kết hợp cả 2`) và cung cấp nút **Create** để tạo từng ô soạn câu hỏi tự luận riêng.

### Công việc chi tiết
- [ ] Thêm bộ chọn **Chế độ trả lời** trong `EditorTab.jsx` (3 chế độ rõ ràng):
  1. `Trắc nghiệm`
  2. `Tự luận`
  3. `Kết hợp cả 2 (Trắc nghiệm + Tự luận)`
- [ ] Xây dựng khu vực soạn **Câu hỏi Tự luận** trong `EditorTab.jsx`:
  - Có nút **+ Tạo câu hỏi tự luận (Create)** để thêm từng thẻ/ô soạn câu hỏi tự luận riêng biệt.
  - Mỗi ô câu hỏi tự luận gồm:
    - Ô nhập nội dung câu hỏi (`textarea`).
    - Ô nhập đáp án mẫu / gợi ý chấm (tùy chọn).
    - Khu vực **Chèn đính kèm** (tối đa 2 ảnh + 1 URL) dùng lại từ Phase 2.
    - Nút xóa câu hỏi tự luận đó.
- [ ] Điều chỉnh hiển thị theo chế độ đang chọn:
  - Chế độ **Trắc nghiệm**: Hiển thị phần nhập & xem trước Trắc nghiệm.
  - Chế độ **Tự luận**: Hiển thị phần tạo & xem trước Tự luận.
  - Chế độ **Kết hợp cả 2**: Hiển thị cả 2 phần (ô paste Trắc nghiệm + nút Create Tự luận), cho phép tùy chỉnh số lượng mỗi loại không giới hạn; hiển thị badge tóm tắt tỷ lệ số câu hiện tại (vd: `40 TN + 10 TL` → `80% TN / 20% TL`).
- [ ] Cập nhật logic `handleStartQuiz` trong `EditorTab.jsx` & `startQuiz` trong `useQuiz.js`:
  - Kiểm tra điều kiện hợp lệ theo từng chế độ (vd: chế độ Kết hợp cần có ít nhất 1 câu Trắc nghiệm và 1 câu Tự luận).
  - Tạo `questionOrder` phù hợp với chế độ đã chọn (xáo trộn câu hỏi theo cấu hình).

### Tiêu chí hoàn thành Phase 3
- Có thể chọn 1 trong 3 chế độ, tạo câu hỏi tự luận bằng nút Create, đính kèm ảnh/URL cho cả câu trắc nghiệm và tự luận, và bấm "Bắt đầu làm bài" thành công.

---

## Phase 4: Giao Diện Làm Bài (`QuizTab`) Với Hình Ảnh, Link Đính Kèm & Ô Trả Lời Tự Luận

**Mục tiêu:** Hiển thị đầy đủ hình ảnh, link chuyển trang và giao diện trả lời tương ứng cho cả câu Trắc nghiệm và Tự luận khi đang làm bài.

### Công việc chi tiết
- [ ] Tạo component hiển thị đính kèm dùng chung `src/components/QuestionAttachments/QuestionMedia.jsx`:
  - Render tối đa 2 hình ảnh gọn gàng (click để phóng to/lightbox nếu cần).
  - Render nút/link URL đính kèm bên dưới câu hỏi (mở tab mới `target="_blank" rel="noopener noreferrer"`, kèm icon liên kết ngoài).
- [ ] Cập nhật `src/components/QuizTab/QuizTab.jsx` & `QuizTab.css`:
  - Chèn `QuestionMedia` vào mỗi thẻ câu hỏi bên dưới nội dung đề bài.
  - Phân nhánh hiển thị phần trả lời theo `question.type`:
    - `mc`: Hiển thị 4 đáp án A/B/C/D như hiện tại.
    - `essay`: Hiển thị nhãn "Câu hỏi tự luận" và `<textarea>` để người dùng nhập câu trả lời tự luận, lưu vào `userAnswers[question.id]`.
  - Cập nhật logic đếm số câu đã trả lời (`answeredCount`): với câu tự luận, kiểm tra `userAnswers[id]?.trim().length > 0`.

### Tiêu chí hoàn thành Phase 4
- Khi làm bài ở cả 3 chế độ, hình ảnh và link đính kèm hiển thị đúng vị trí bên dưới câu hỏi.
- Câu trả lời tự luận được lưu liên tục vào state/`localStorage` và không bị mất khi chuyển tab hoặc F5.

---

## Phase 5: Trang Kết Quả (`ResultTab`), Lưu Bài Tự Luận & Chấm Điểm Theo Tỷ Lệ

**Mục tiêu:** Hiển thị bài làm tự luận để người khác vào xem, mặc định trạng thái **Chưa chấm**, hỗ trợ đánh dấu **Đạt / Chưa đạt**, và tính tổng điểm theo tỷ lệ số câu.

### Công việc chi tiết
- [ ] Xây dựng hàm tính điểm chuẩn hóa trong `src/utils/scoring.js` (hoặc trong `ResultTab.jsx`):
  - Tính `mcCorrect`, `mcTotal`, `mcScore10 = mcTotal > 0 ? (mcCorrect / mcTotal) * 10 : 0`.
  - Tính `essayPassed` (số câu tự luận có `essayGrades[id] === 'passed'`), `essayUngraded` (số câu `'ungraded'`), `essayTotal`, `essayScore10 = essayTotal > 0 ? (essayPassed / essayTotal) * 10 : 0`.
  - Tính `finalScore`:
    - `multiple_choice`: `mcScore10`
    - `essay`: `essayScore10`
    - `combined`: `(mcTotal + essayTotal) > 0 ? ((mcCorrect + essayPassed) / (mcTotal + essayTotal)) * 10 : 0`
- [ ] Cập nhật `src/components/ResultTab/ResultTab.jsx` & `ResultTab.css`:
  - Hiển thị bảng điểm chi tiết khi ở chế độ Kết hợp:
    - **Điểm Trắc nghiệm (thang 10)**: `mcScore10` (`mcCorrect/mcTotal` câu, chiếm tỷ lệ `mcTotal / total`).
    - **Điểm Tự luận (thang 10)**: `essayScore10` (`essayPassed/essayTotal` câu đạt, chiếm tỷ lệ `essayTotal / total`).
    - **Tổng điểm gộp (thang 10)**: `finalScore`.
    - Nếu `essayUngraded > 0`: hiển thị thêm nhãn cảnh báo `"Còn X câu tự luận chưa chấm (tạm tính 0đ)"`; khi chấm đủ tất cả câu tự luận thì nhãn biến mất.
  - Với mỗi câu hỏi tự luận trong danh sách xem lại kết quả:
    - Hiển thị hình ảnh & URL đính kèm (nếu có).
    - Hiển thị **Câu trả lời của người làm** rõ ràng để người khác vào xem (nếu bỏ trống thì ghi "Chưa trả lời").
    - Hiển thị **Đáp án mẫu** (nếu người tạo có nhập).
    - Hiển thị trạng thái chấm mặc định là **Chưa chấm** (`badge-warning`), kèm 2 nút chọn **Đạt** / **Chưa đạt** để người chấm/người xem cập nhật trực tiếp và tự động tính lại điểm Tự luận + Tổng điểm.
  - Cập nhật logic nút **Ôn lại câu sai (`startPracticeWrong`)** để xử lý đúng với câu trắc nghiệm sai (và các câu tự luận chưa đạt nếu cần).

### Tiêu chí hoàn thành Phase 5
- Người khác mở tab Kết quả thấy đầy đủ câu trả lời tự luận đã làm.
- Mặc định câu tự luận là "Chưa chấm" (tạm tính 0đ, hiện số câu còn chưa chấm); khi đánh dấu "Đạt" hoặc "Chưa đạt", điểm riêng phần Tự luận (thang 10) và Tổng điểm gộp theo tỷ lệ số câu cập nhật tức thì.
- Chạy `npm run build` và `npm run lint` không có lỗi.
