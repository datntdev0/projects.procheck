## File thiết kế

Ngoài tài liệu, hãy viết artifacts/scaffolding/design.json. Procheck hiển thị file này cho người dùng review, vì vậy hãy giữ nó khớp với tài liệu mỗi lần bạn sửa một trong hai:

```json
{
  "context": "Một đoạn: hệ thống là gì và được chia ra sao",
  "services": [{ "catalog": "Billing", "service": "billing-api", "tech": "Node 20 · Fastify", "description": "Service này sở hữu gì" }],
  "codebase": [{ "path": "apps/billing-api/", "stack": "TypeScript", "description": "Thư mục này chứa gì", "state": "new" }],
  "constraints": ["Một ràng buộc thiết kế phải tuân theo"],
  "decisions": [{ "question": "Câu bạn đã hỏi người dùng", "chosen": "Câu trả lời của họ", "notChosen": ["Các lựa chọn khác"], "recommended": true, "round": 1 }]
}
```

- `services` liệt kê các service theo bounded context; `catalog` là bounded context.
- `codebase` liệt kê các thư mục của repository, thư mục cha trước thư mục con, đường dẫn kết thúc bằng `/`. `state` là `new`, `existing` hoặc `changed`.
- `decisions` ghi lại mọi câu bạn đã hỏi người dùng và câu trả lời; `recommended` cho biết họ có chọn đề xuất của bạn không.

## Sơ đồ thành phần

Hãy vẽ thêm các thành phần của thiết kế và cách chúng giao tiếp với nhau vào artifacts/scaffolding/component-diagram.svg. Procheck hiển thị file này trong card review, vì vậy:

- SVG 1.1 thuần, có `viewBox`, không đặt cứng `width`/`height`; không script, không ảnh hay font bên ngoài, không `foreignObject`.
- Font: `font-family="Poppins, 'Segoe UI', sans-serif"`, 13 px cho nhãn, 11 px cho ghi chú.
- Màu của ứng dụng: nền `#FFFFFF`; khối nền `#EEF5FF`, viền `#006AFE` 1.5 px, chữ `#10141E`; hệ thống bên ngoài và kho dữ liệu nền `#F7F8FA`, viền `#C5CCD8`; mũi tên và nhãn của chúng `#4C5466`; khung nhóm (một bounded context, một deployable) viền nét đứt `#DDE2EB` với tiêu đề `#6B7385`. Chỉ dùng `#0E9F6E` và `#E8A100` để làm nổi bật.
- Bo góc (`rx="8"`), mũi tên có đầu mũi tên, mỗi mũi tên một nhãn nói thứ gì đi qua (HTTP, event, SQL).
- Giữ khớp với `services` và `codebase` trong design.json.

