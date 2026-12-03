# Tổng quan kiến trúc

<!-- Khung cấu trúc cho AI viết tài liệu. Dựa trên các tài liệu đã duyệt của phase Initial (BRD, phạm vi, ước tính, SOW) và câu trả lời cho các câu hỏi của bạn. Giữ nguyên mọi mục và tiêu đề; comment cho biết mỗi mục phải có gì. Xoá các comment hướng dẫn này và mọi {placeholder} khỏi bản cuối. -->

- **Dự án:** {project}
- **Khách hàng:** {client}
- **Ngày lập:** {date}

## 1. Tóm tắt

<!--
Hai đoạn ngắn:
1. Hệ thống là gì, phục vụ ai, và gồm những app nào. Trích dẫn các tài liệu phase Initial làm cơ sở.
2. Hướng kiến trúc trong một câu (ví dụ: các bounded context được gom thành service), vì sao chọn, và tài liệu này dùng để làm gì (scaffolding, thống nhất trong đội).
-->

## 2. Ranh giới nghiệp vụ

<!-- Một câu: hệ thống được chia thành các bounded context; mỗi context sở hữu dữ liệu của mình và chỉ giao tiếp với context khác qua interface hoặc event đã định nghĩa. -->

### 2.1. Bounded Context

| #   | Bounded Context | Trách nhiệm |
| --- | --------------- | ----------- |
| 1   | {Context}       | {Các trách nhiệm, cách nhau bằng dấu phẩy} |

<!-- Liệt kê các context dùng chung/nền tảng trước (Tenancy, Identity, Permission...), rồi các context nghiệp vụ theo thứ tự gần đúng từ upstream xuống downstream, cuối cùng là các context xuyên suốt (Notification, Audit...). -->

### 2.2. Context Map

```mermaid
flowchart TB
    A[{UpstreamContext}] -->|{Dữ liệu truyền}| B[{DownstreamContext}]
    B -->|{Dữ liệu truyền}| EXT([{Hệ thống ngoài}])
```

<!-- Mũi tên đi từ upstream xuống downstream; ghi dữ liệu được truyền trên mỗi mũi tên. Hệ thống ngoài vẽ bằng node bo tròn, nối với context tích hợp với nó. Bỏ các context dùng chung khỏi sơ đồ (hoặc chỉ vẽ một lần ở trên cùng) và ghi chú điều đó bên dưới. -->

## 3. Thiết kế kiến trúc

<!-- Một đoạn: kiểu kiến trúc (microservices / modular monolith), các context được gom thành bao nhiêu service, frontend kết nối tới backend thế nào, và xác thực hoạt động ra sao. Với modular monolith, hiểu "service" là "module" trong toàn tài liệu. -->

### 3.1. Tech stack

| Thành phần   | Công nghệ | Ghi chú |
| ------------ | --------- | ------- |
| Backend      | {...}     |         |
| Frontend     | {...}     |         |
| Database     | {...}     |         |
| {Thành phần} | {...}     |         |

<!-- Một dòng cho mỗi thành phần quan trọng: identity, gateway, messaging, caching, sinh client, môi trường local, testing... Chỉ những gì thiết kế thực sự dùng. -->

### 3.2. Service

| Service       | Bounded Context | Phục vụ app |
| ------------- | --------------- | ----------- |
| **{Service}** | {Các context}   | {Các app}   |

<!-- Mỗi service một gạch đầu dòng giải thích VÌ SAO các context này được gom lại: phụ thuộc hai chiều chặt, dùng chung dữ liệu tham chiếu, khác đối tượng người dùng hoặc yêu cầu bảo mật, hoặc sở hữu một tích hợp bên ngoài. -->

- **{Service}:** {lý do gom}

### 3.3. Giao tiếp

- **Frontend → Backend:** {client kết nối tới backend và xác thực thế nào, ví dụ gateway, BFF, gọi trực tiếp}
- **Service → Service:** {cơ chế đồng bộ và/hoặc bất đồng bộ, ví dụ HTTP, gRPC, message broker}
- **Bên ngoài:** {từng tích hợp bên ngoài và service sở hữu nó}

## 4. Sơ đồ thành phần

### 4.1. Sơ đồ container

```mermaid
flowchart TB
    U1([{Vai trò người dùng}])

    subgraph Apps[Frontend - {Framework}]
        A_X[{App}]
    end

    A_IDP[{Identity provider}]
    GW[{Điểm vào}]

    subgraph Services[Backend - {Runtime}]
        S_X[{Service}]
    end

    DB[({Database})]
    X_EXT([{Hệ thống ngoài}])

    U1 --> A_X
    A_X -.->|Đăng nhập| A_IDP
    A_X --> GW
    GW --> S_X
    S_X --> DB
    S_X --> X_EXT
```

<!-- Người dùng → app → điểm vào → service → database / hệ thống ngoài. Bỏ các node thiết kế không có (ví dụ không có gateway, không có identity provider riêng). Mũi tên nét đứt cho chuyển hướng đăng nhập. Thêm gạch đầu dòng cho những gì sơ đồ không thể hiện được. -->

- {Ghi chú}

### 4.2. Cấu trúc bên trong một service

<!-- Một service được chia thành các project, layer hoặc module thế nào, và tham chiếu đi theo chiều nào. Đánh dấu phần duy nhất mà service khác được phụ thuộc vào (public contract), nếu có. Nếu các service có cấu trúc khác nhau, vẽ dạng chung và ghi chú ngoại lệ. -->

```mermaid
flowchart TB
    P1[{Phần}<br/>{Trách nhiệm}]
    P2[{Phần}<br/>{Trách nhiệm}]
    P3[{Public contract}<br/>{Trách nhiệm}]
    OTHER[Service khác]

    P1 --> P2
    P2 --> P3
    OTHER -->|{Cách sử dụng}| P3
```

- **{Phần}:** {trách nhiệm}

## 5. Cấu trúc codebase

<!-- Các thư mục cấp cao nhất, mở rộng xuống tới cấp app / service / thư viện, kèm chú thích ngắn cho mỗi thư mục. Thể hiện nơi đặt cấu hình triển khai, tài liệu, mã nguồn, mã dùng chung và từng loại test. Với repository có sẵn, đánh dấu phần đã có và phần mới. -->

```
{thư mục}/               # {mục đích}
├── {thư mục}/           # {mục đích}
└── {thư mục}/           # {mục đích}
```

Ghi chú:
- `{đường dẫn}`: {điều mà chú thích trên cây không nói được}

## 6. Ràng buộc

<!-- Các quy tắc mọi người đóng góp phải tuân theo, nhóm theo lĩnh vực. Chỉ gạch đầu dòng ngắn. -->

**API:**
- {...}

**Thiết kế mã:**
- {...}

**Testing:**
- {...}

**Môi trường local:**
- {...}

## 7. Quyết định

<!-- Mỗi quyết định người dùng đưa ra trong các vòng hỏi là một dòng: câu hỏi, phương án được chọn và phương án thay thế chính. -->

| #   | Quyết định | Đã chọn     | Phương án khác |
| --- | ---------- | ----------- | -------------- |
| 1   | {Câu hỏi}  | {Phương án} | {Phương án}    |
