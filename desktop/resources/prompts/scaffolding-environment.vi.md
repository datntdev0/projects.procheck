Kiểm tra những công cụ sau có được cài trên máy này không, cho một bộ khung được dựng trong thư mục này:

{tools}

Với mỗi công cụ, hãy chạy lệnh in ra phiên bản của nó (ví dụ `node --version`, `java -version`, `mvn -v`, `docker --version`). Chỉ dùng shell để đọc phiên bản: không cài đặt, cập nhật hay thay đổi gì.

Kết thúc câu trả lời bằng một mảng JSON, mỗi công cụ một phần tử, với tên công cụ đúng như danh sách trên và phiên bản bạn tìm được, hoặc null khi công cụ chưa được cài:

```json
[{ "tool": "node", "installed": "20.11.1" }, { "tool": "docker", "installed": null }]
```
