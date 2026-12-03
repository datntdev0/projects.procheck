## Repository đích

Bộ khung được dựng trong một git worktree của repository đích: {worktree} (nhánh {branch}, tạo từ {base}). Hãy đọc để biết những gì đã có; không sửa nó ở stage này.

## File plan

Ngoài tài liệu, hãy viết artifacts/scaffolding/plan.json. Procheck kiểm tra file này, hiển thị cho người dùng và chạy stage Xây dựng theo nó:

```json
{
  "environment": [{ "tool": "node", "minVersion": "20.11" }],
  "tasks": [{
    "id": 1,
    "commit": "chore(repo): lay out the monorepo",
    "summary": "Kết quả của task",
    "verify": "pnpm -r build",
    "subtasks": [{ "id": "1.1", "summary": "Việc của một agent", "owns": ["apps/web/"] }]
  }],
  "dod": [{ "criterion": "Ứng dụng build được", "how": "pnpm -r build" }],
  "outOfScope": ["Những gì bộ khung không làm"]
}
```

- Các task chạy theo thứ tự, mỗi task kết thúc bằng một commit; `verify` là lệnh chứng minh task chạy được, chạy trong worktree.
- Các subtask của một task chạy song song, mỗi subtask một agent: các đường dẫn chúng sở hữu (`owns`) không được giao nhau. Id của subtask bắt đầu bằng id của task (`1.1`, `1.2`).
- `environment` liệt kê mọi công cụ bộ khung cần trên máy này, kèm phiên bản thấp nhất. Procheck tự kiểm tra.
- `dod` là định nghĩa hoàn thành, được kiểm ở stage Kiểm chứng: mỗi dòng một tiêu chí, kèm lệnh hoặc cách kiểm chứng.
