# 小六壬占測

公開網站：[https://deeflee.github.io/xiaoliuren/](https://deeflee.github.io/xiaoliuren/)

React + TypeScript 單頁工具：輸入三個 00–99 整數，依簡化映射規則顯示六宮落點、逐項解讀及整體建議。占測輸入只在瀏覽器本機處理，不會送出或保存。

## 公開網站

網站由 GitHub Pages 託管，推送至 `main` 分支後會自動建置與部署。

## 開發

- `npm install`：安裝相依套件
- `npm run dev`：啟動 Vite 開發伺服器
- `npm run build`：執行 TypeScript 檢查並產生 production build
- `npm test`：執行 Vitest 單元測試

## 映射規則

六宮依序為大安、留連、速喜、赤口、小吉、空亡。數字 1–6 依序落宮，之後循環；00 對應空亡。本工具採用簡化映射，不等同傳統以農曆月份、日期、時辰逐層起課的做法。頁面「小六壬簡介與起課方式」整理了傳本規則、六宮意涵與來源；研究註記見 [`docs/xiaoliuren-research.md`](./docs/xiaoliuren-research.md)。

本工具內容為民俗文化與休閒參考，不構成醫療、法律、財務或重大人生決策建議。

## Azure 與資料服務

依核准計畫，本版是純前端離線 SPA，不包含 Azure 資源、後端 API、資料庫或 migrations。若需求改為雲端持久化或需要遠端 API，請先更新並核准專案計畫，再擴充架構。
