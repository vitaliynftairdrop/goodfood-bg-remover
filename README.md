# GoodFood: AI Background Remover

![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white)

A local React application for automatic background removal from equipment photos (single and batch processing). 

All processing happens **directly in the browser (client-side)** using the `@imgly/background-removal` library. No images are uploaded to third-party servers, ensuring complete privacy, zero server costs, and fast processing.

[🇷🇺 Читать на русском](#русский)

## Features
- **Single Mode:** Quickly strip backgrounds from individual photos.
- **Batch Processing:** Process entire folders of images at once and download them as a ZIP archive.
- **Privacy-First (Local AI):** WebAssembly-powered AI model runs 100% locally in your browser.
- **Multi-language UI:** User interface supports English, Ukrainian, and Russian.

## Tech Stack
- React 19 + TypeScript
- Vite
- Tailwind CSS
- `@imgly/background-removal` (AI Model)
- JSZip (for bundling batch results)
- Lucide React (Icons)

## Requirements
- **Node.js** (v18 or higher recommended). [Download here](https://nodejs.org/)

## Installation & Setup

1. Clone the repository or extract the project archive.
2. Open a terminal in the project directory.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the local development server:
   ```bash
   npm run dev
   ```
5. Open the provided local link (usually `http://localhost:5173`) in your browser.

## Production Build

To build the app for production (for hosting on Vercel, Netlify, Cloudflare Pages, or any static hosting):

```bash
npm run build
```
This command generates optimized static files in the `dist/` directory, which can be uploaded to your hosting provider.

---

<h2 id="русский">🇷🇺 Русский</h2>

**GoodFood AI Удаление фона** — это локальное React-приложение для автоматического удаления фона с фотографий (одиночный режим и пакетная обработка). Вся обработка происходит прямо в браузере с использованием AI-модели, что не требует загрузки фотографий на сервера.

### Основные возможности
- **Одиночный режим** и **Пакетная обработка** (в ZIP-архив).
- **Локальная обработка (WebAssembly):** данные не покидают ваше устройство.
- **Мультиязычный интерфейс:** Английский, Украинский, Русский.

### Установка и Запуск

1. Установите **Node.js** (v18+).
2. Распакуйте архив или склонируйте репозиторий.
3. Установите зависимости: `npm install`
4. Запустите сервер: `npm run dev`
5. Откройте `http://localhost:5173` в браузере.

### Сборка для продакшена

```bash
npm run build
```
Папка `dist/` будет содержать готовые статические файлы для хостинга.
