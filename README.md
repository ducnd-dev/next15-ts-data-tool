# Data Lookup Tool

Tool tra cứu dữ liệu fullstack được xây dựng bằng Next.js 15 với TypeScript và Tailwind CSS.

## 🚀 Tính năng

- **Upload CSV**: Upload file CSV có 3 cột (A, B, C) với tối đa 10,000 dòng
- **Tra cứu nhanh**: Tra cứu một hoặc nhiều giá trị (batch lookup)
- **Xuất kết quả**: Xuất kết quả dưới dạng CSV hoặc Excel
- **Giao diện thân thiện**: UI đơn giản, dễ sử dụng cho người không rành công nghệ
- **Database SQLite**: Lưu trữ dữ liệu local với indexing để tăng tốc độ tra cứu

## 🛠️ Công nghệ sử dụng

- **Frontend**: Next.js 15 App Router, React 19, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: SQLite3 với indexing
- **File Processing**: Papa Parse (CSV), SheetJS (Excel)
- **TypeScript**: Full type safety

## 📋 Yêu cầu hệ thống

- Node.js 18+ 
- npm hoặc yarn

## 🚀 Cài đặt và chạy

1. **Clone repository**:
   ```bash
   git clone <repository-url>
   cd data-tool
   ```

2. **Cài đặt dependencies**:
   ```bash
   npm install
   ```

3. **Chạy development server**:
   ```bash
   npm run dev
   ```

4. **Mở trình duyệt** và truy cập: `http://localhost:3000`

## 📖 Hướng dẫn sử dụng

### 1. Upload dữ liệu
- Chọn file CSV có format: 3 cột (A, B, C)
- Dòng đầu tiên có thể là header (sẽ tự động bỏ qua)
- Click "Upload File" để tải dữ liệu lên database

### 2. Tra cứu dữ liệu
- Nhập các giá trị cần tra cứu (theo cột A):
  - **Một giá trị**: Nhập trực tiếp
  - **Nhiều giá trị**: Mỗi dòng một giá trị hoặc phân cách bằng dấu phẩy
- Click "Tra Cứu" để tìm kiếm

### 3. Xuất kết quả
- Sau khi có kết quả tra cứu, click "Xuất CSV" hoặc "Xuất Excel"
- File sẽ được tự động tải về

## 📊 Dữ liệu mẫu

Project đi kèm file `sample-data.csv` với 10,000 dòng dữ liệu mẫu để test.

Để tạo dữ liệu mẫu mới:
```bash
node generate-sample-data.js
```

## 🏗️ Cấu trúc project

```
data-tool/
├── app/
│   ├── api/
│   │   ├── upload/route.ts     # API upload CSV
│   │   ├── search/route.ts     # API tra cứu
│   │   └── export/route.ts     # API xuất file
│   ├── globals.css             # Tailwind CSS
│   ├── layout.tsx              # Root layout
│   └── page.tsx                # Main page
├── lib/
│   └── database.ts             # SQLite database utilities
├── sample-data.csv             # File dữ liệu mẫu 10k dòng
├── generate-sample-data.js     # Script tạo dữ liệu mẫu
└── data.db                     # SQLite database file (tự động tạo)
```

## ⚡ Hiệu năng

### Tối ưu hiện tại:
- **Index Database**: Tạo index trên cột A để tăng tốc độ search
- **Batch Processing**: Hỗ trợ tra cứu nhiều giá trị cùng lúc
- **Memory Efficient**: Stream processing cho file lớn

### Gợi ý scale cho production:
- **Database**: Chuyển từ SQLite sang PostgreSQL/MySQL
- **Caching**: Redis cache cho các query thường xuyên
- **Database Indexing**: Composite index, full-text search
- **File Processing**: Background job queue cho file lớn
- **CDN**: Static file serving
- **Load Balancing**: Multiple server instances

## 🔧 Scripts

- `npm run dev` - Chạy development server với Turbopack
- `npm run build` - Build production
- `npm run start` - Chạy production server
- `npm run lint` - Check ESLint

## 🐛 Troubleshooting

### Lỗi SQLite
- Đảm bảo có quyền write trong thư mục project
- Trên Windows có thể cần cài Visual Studio Build Tools

### Lỗi upload file
- Kiểm tra format CSV (3 cột)
- Đảm bảo file không quá lớn (giới hạn mặc định ~50MB)

### Lỗi memory
- Với file rất lớn (>100k dòng), cân nhắc chia nhỏ file

## 📝 License

MIT License

## 👥 Hỗ trợ

Nếu gặp vấn đề, vui lòng tạo issue hoặc liên hệ team phát triển.