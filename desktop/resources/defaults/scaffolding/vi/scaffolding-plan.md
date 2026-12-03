# Kế hoạch scaffolding

<!-- Khung cấu trúc cho AI viết tài liệu. Dựa trên tổng quan kiến trúc đã duyệt. Giữ nguyên mọi mục và tiêu đề; comment cho biết mỗi mục phải có gì. Xoá các comment hướng dẫn này và mọi {placeholder} khỏi bản cuối. -->

- **Dự án:** {project}
- **Khách hàng:** {client}
- **Ngày lập:** {date}

## 1. Tóm tắt

<!--
Hai đến ba câu: những gì sẽ được dựng khung (service, app và thư viện dùng chung nào trong tổng quan kiến trúc), và "dựng khung" ở đây nghĩa là gì: build được, chạy được ở local, không có logic nghiệp vụ.
Sau đó là tài liệu nguồn và repository đích, như bên dưới.
-->

- **Nguồn:** Tổng quan kiến trúc
- **Repository:** `{đường dẫn tuyệt đối}` (nhánh `{nhánh}`)

## 2. Điều kiện môi trường

| Công cụ   | Yêu cầu  | Đã cài  | Trạng thái                  |
| --------- | -------- | ------- | --------------------------- |
| {Công cụ} | {>= x.y} | {x.y.z} | {OK / Thiếu / Cũ}           |

<!-- Mỗi công cụ tech stack cần là một dòng (SDK, runtime, package manager, container runtime, CLI). Cột "Đã cài" lấy từ lệnh kiểm tra phiên bản thật. Mọi dòng phải OK trước khi bắt đầu dựng. -->

## 3. Các task scaffolding

<!--
Các task chạy lần lượt, mỗi task một commit. Các subtask trong một task chạy song song, nên mỗi subtask phải sở hữu các thư mục không giao nhau. Task được đánh dấu xong sau khi Verify pass và đã commit.
Commit message theo Conventional Commits.
-->

### - [ ] Task 1: `{type(scope): message}`

{Task này dựng những gì, một câu.}

| Subtask | Mô tả   | Sở hữu thư mục |
| ------- | ------- | -------------- |
| 1.1     | {Mô tả} | `{path/}`      |
| 1.2     | {Mô tả} | `{path/}`      |

**Verify:** `{lệnh}` → {kết quả mong đợi}

### - [ ] Task 2: `{type(scope): message}`

**Phụ thuộc:** Task 1

{Task này dựng những gì, một câu.}

| Subtask | Mô tả   | Sở hữu thư mục |
| ------- | ------- | -------------- |
| 2.1     | {Mô tả} | `{path/}`      |

**Verify:** `{lệnh}` → {kết quả mong đợi}

## 4. Definition of Done

| #   | Tiêu chí                            | Cách kiểm chứng                      | Kết quả       |
| --- | ----------------------------------- | ------------------------------------ | ------------- |
| 1   | Mọi project con build thành công    | `{lệnh build}`                       | {Pass / Fail} |
| 2   | Project chạy được ở môi trường local | `{lệnh chạy}` + {URL health check}  |               |
| 3   | {Tiêu chí}                          | {...}                                |               |

<!-- Agent tester chạy từng dòng và điền "Kết quả". Chỉ xong khi mọi dòng là Pass. -->

## 5. Ngoài phạm vi

<!-- Những gì scaffolding này cố ý không làm, ví dụ entity nghiệp vụ, endpoint, màn hình UI, triển khai thật. -->

- {...}
