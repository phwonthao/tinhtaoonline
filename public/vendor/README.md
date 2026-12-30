# Hướng dẫn chạy 100% Offline trên mạng LAN phòng Tin học

Hiện tại `public/index.html` nạp 7 thư viện từ CDN ngoài để tiện phát triển:
1. `tailwindcss` (`https://cdn.tailwindcss.com/3.4.17`) → khuyến nghị build file CSS tĩnh bằng Tailwind CLI (`npx tailwindcss -o public/vendor/tailwind.min.css --minify`)
2. `canvas-confetti` (`https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.3/dist/confetti.browser.min.js`)
3. `qrcode-generator` (`https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js`)
4. `xlsx` (`https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js`)
5. `mammoth` (`https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js`)
6. `pdf.js` (`https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js` và `pdf.worker.min.js`)
7. Font `Be Vietnam Pro` (Google Fonts — khi offline sẽ tự fallback sang font hệ thống `Segoe UI / Roboto / sans-serif`).

## Lệnh tải nhanh về thư mục `public/vendor/` (chạy 1 lần trên máy có Internet)
```bash
curl -L -o public/vendor/confetti.browser.min.js https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.3/dist/confetti.browser.min.js
curl -L -o public/vendor/qrcode.min.js https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js
curl -L -o public/vendor/xlsx.full.min.js https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js
curl -L -o public/vendor/mammoth.browser.min.js https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js
curl -L -o public/vendor/pdf.min.js https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js
curl -L -o public/vendor/pdf.worker.min.js https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js
```
Sau đó thay các thẻ `<script src="https://...">` trong `public/index.html` thành `src="vendor/..."`.
