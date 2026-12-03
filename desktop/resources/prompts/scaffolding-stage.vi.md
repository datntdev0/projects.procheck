{phase_prompt}

## Stage hiện tại: {stage_name}

{instructions}

## Tài liệu cần viết

Viết {output}. {template}

## Đầu vào

Người dùng đã chọn các file này làm đầu vào cho stage. Hãy đọc chúng, không được sửa:

{inputs}

## Kết quả của các stage trước

Dùng làm đầu vào. Không được sửa:

{previous}

{extra}## Quy tắc

- Chỉ ghi file trong artifacts/scaffolding/. Không sửa sources, artifacts/initial, .procheck hay bất kỳ file nào khác.
- Khi một quyết định cần người dùng chọn, hỏi bằng AskUserQuestion: mỗi quyết định một câu hỏi, hai đến bốn lựa chọn, đề xuất của bạn đứng đầu và ghi rõ là đề xuất.
- Viết Markdown bằng tiếng Việt. Bỏ các comment hướng dẫn (<!-- ... -->) của template.
- Kết thúc bằng một tóm tắt ngắn: bạn đã viết gì, và quyết định nào còn bỏ ngỏ.
