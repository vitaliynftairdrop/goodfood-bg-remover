/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef } from 'react';
import { removeBackground } from '@imgly/background-removal';
import { Upload, Image as ImageIcon, Loader2, Download, FolderUp, CheckCircle, XCircle, Globe, Utensils } from 'lucide-react';
import JSZip from 'jszip';

type BatchImage = {
  id: string;
  file: File;
  originalUrl: string;
  processedUrl: string | null;
  status: 'pending' | 'processing' | 'done' | 'error';
};

const translations = {
  ru: {
    title: 'GoodFood: AI Удаление фона',
    subtitle: 'Внутренний инструмент GoodFood для автоматического удаления фона с фотографий оборудования. Обработка на вашем устройстве.',
    singlePhoto: 'Одно фото',
    batchProcess: 'Пакетная обработка',
    original: 'Оригинал',
    result: 'Результат',
    selectImage: 'Выберите изображение',
    removeBg: 'Удалить фон',
    processing: 'Обработка...',
    resultHere: 'Здесь появится результат',
    downloadPng: 'Скачать PNG',
    selectFolderFiles: 'Нажмите, чтобы выбрать папку или файлы',
    supportedFormats: 'Поддерживаются JPEG, PNG, WebP',
    processQueue: 'Очередь обработки',
    totalFiles: 'Всего файлов:',
    startBatch: 'Запустить пакет',
    downloadZip: 'Скачать ZIP',
    pending: 'В ожидании',
    processingLabel: 'Обработка',
    errorAlert: 'Произошла ошибка при удалении фона'
  },
  en: {
    title: 'GoodFood: AI Background Removal',
    subtitle: 'Internal GoodFood tool for automatic equipment background removal. Processing happens on your device.',
    singlePhoto: 'Single Photo',
    batchProcess: 'Batch Processing',
    original: 'Original',
    result: 'Result',
    selectImage: 'Select an image',
    removeBg: 'Remove Background',
    processing: 'Processing...',
    resultHere: 'Result will appear here',
    downloadPng: 'Download PNG',
    selectFolderFiles: 'Click to select a folder or files',
    supportedFormats: 'Supported: JPEG, PNG, WebP',
    processQueue: 'Processing Queue',
    totalFiles: 'Total files:',
    startBatch: 'Start Batch',
    downloadZip: 'Download ZIP',
    pending: 'Pending',
    processingLabel: 'Processing',
    errorAlert: 'An error occurred while removing the background'
  },
  ua: {
    title: 'GoodFood: AI Видалення фону',
    subtitle: 'Внутрішній інструмент GoodFood для автоматичного видалення фону з фотографій обладнання. Обробка на вашому пристрої.',
    singlePhoto: 'Одне фото',
    batchProcess: 'Пакетна обробка',
    original: 'Оригінал',
    result: 'Результат',
    selectImage: 'Виберіть зображення',
    removeBg: 'Видалити фон',
    processing: 'Обробка...',
    resultHere: 'Тут з\'явиться результат',
    downloadPng: 'Завантажити PNG',
    selectFolderFiles: 'Натисніть, щоб вибрати папку або файли',
    supportedFormats: 'Підтримуються JPEG, PNG, WebP',
    processQueue: 'Черга обробки',
    totalFiles: 'Всього файлів:',
    startBatch: 'Запустити пакет',
    downloadZip: 'Завантажити ZIP',
    pending: 'В очікуванні',
    processingLabel: 'Обробка',
    errorAlert: 'Сталася помилка під час видалення фону'
  }
};

type Language = 'ru' | 'en' | 'ua';

export default function App() {
  const [lang, setLang] = useState<Language>('ua');
  const t = translations[lang];

  const cycleLanguage = () => {
    if (lang === 'en') setLang('ua');
    else if (lang === 'ua') setLang('ru');
    else setLang('en');
  };

  const [activeTab, setActiveTab] = useState<'single' | 'batch'>('single');
  
  // Single image state
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Batch images state
  const [batchImages, setBatchImages] = useState<BatchImage[]>([]);
  const [isBatchProcessing, setIsBatchProcessing] = useState(false);
  const [batchProgress, setBatchProgress] = useState(0);

  // --- Single Mode Handlers ---
  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      const url = URL.createObjectURL(file);
      setImageSrc(url);
      setProcessedImage(null);
    }
  };

  const processImage = async () => {
    if (!imageSrc) return;
    setIsProcessing(true);
    try {
      const blob = await removeBackground(imageSrc);
      const url = URL.createObjectURL(blob);
      setProcessedImage(url);
    } catch (error) {
      console.error('Error removing background:', error);
      alert(t.errorAlert);
    } finally {
      setIsProcessing(false);
    }
  };

  // --- Batch Mode Handlers ---
  const handleBatchUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      const files = Array.from(event.target.files);
      const newImages: BatchImage[] = files.map(file => ({
        id: Math.random().toString(36).substring(7),
        file,
        originalUrl: URL.createObjectURL(file),
        processedUrl: null,
        status: 'pending'
      }));
      setBatchImages(prev => [...prev, ...newImages]);
    }
  };

  const processBatch = async () => {
    if (batchImages.length === 0) return;
    setIsBatchProcessing(true);
    setBatchProgress(0);

    const updatedImages = [...batchImages];

    for (let i = 0; i < updatedImages.length; i++) {
      if (updatedImages[i].status === 'done') continue;

      updatedImages[i].status = 'processing';
      setBatchImages([...updatedImages]); // Trigger re-render to show processing state

      try {
        const blob = await removeBackground(updatedImages[i].originalUrl);
        const url = URL.createObjectURL(blob);
        updatedImages[i].processedUrl = url;
        updatedImages[i].status = 'done';
      } catch (error) {
        console.error('Error processing batch image:', error);
        updatedImages[i].status = 'error';
      }

      setBatchProgress(Math.round(((i + 1) / updatedImages.length) * 100));
      setBatchImages([...updatedImages]);
    }

    setIsBatchProcessing(false);
  };

  const downloadBatchZip = async () => {
    const zip = new JSZip();
    const folder = zip.folder("processed_images");
    
    if (!folder) return;

    for (const img of batchImages) {
      if (img.status === 'done' && img.processedUrl) {
        try {
          const response = await fetch(img.processedUrl);
          const blob = await response.blob();
          // original filename but with .png
          const baseName = img.file.name.replace(/\.[^/.]+$/, "");
          folder.file(`${baseName}-nobg.png`, blob);
        } catch (error) {
          console.error('Failed to zip image:', img.file.name);
        }
      }
    }

    const content = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(content);
    const a = document.createElement("a");
    a.href = url;
    a.download = "processed_images.zip";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center py-12 px-4 sm:px-6 lg:px-8 relative">
      {/* Language Toggle */}
      <div className="absolute top-4 right-4 sm:top-8 sm:right-8">
        <button
          onClick={cycleLanguage}
          className="flex items-center space-x-2 px-3 py-2 bg-white border border-gray-200 rounded-lg shadow-sm hover:bg-gray-50 transition-colors"
        >
          <Globe className="h-4 w-4 text-gray-500" />
          <span className="text-sm font-medium text-gray-700">{lang.toUpperCase()}</span>
        </button>
      </div>

      <div className="max-w-4xl w-full space-y-8 bg-white p-8 rounded-2xl shadow-sm border border-gray-100 mt-8">
        <div className="text-center">
          <div className="mx-auto h-16 w-16 bg-red-50 text-red-600 rounded-2xl shadow-sm flex items-center justify-center mb-6">
             <Utensils className="h-8 w-8" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">{t.title}</h1>
          <p className="mt-4 text-gray-500 max-w-2xl mx-auto">{t.subtitle}</p>
        </div>

        {/* Tabs */}
        <div className="flex justify-center space-x-4 border-b border-gray-200 pb-px">
          <button
            onClick={() => setActiveTab('single')}
            className={`py-2 px-4 text-sm font-medium border-b-2 outline-none transition-colors ${
              activeTab === 'single'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            {t.singlePhoto}
          </button>
          <button
            onClick={() => setActiveTab('batch')}
            className={`py-2 px-4 text-sm font-medium border-b-2 outline-none transition-colors ${
              activeTab === 'batch'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            {t.batchProcess}
          </button>
        </div>

        {/* --- Single Mode UI --- */}
        {activeTab === 'single' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
            <div className="flex flex-col items-center space-y-4">
              <h3 className="text-lg font-medium text-gray-700">{t.original}</h3>
              <div className="w-full aspect-square bg-gray-100 rounded-xl flex items-center justify-center overflow-hidden border-2 border-dashed border-gray-300 relative group">
                {imageSrc ? (
                  <img src={imageSrc} alt="Original" className="w-full h-full object-contain" />
                ) : (
                  <div className="text-center p-4">
                    <ImageIcon className="mx-auto h-12 w-12 text-gray-400" />
                    <p className="mt-2 text-sm text-gray-500">{t.selectImage}</p>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/jpeg, image/png, image/webp"
                  onChange={handleImageUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
              </div>
              {imageSrc && (
                <button
                  onClick={processImage}
                  disabled={isProcessing}
                  className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="animate-spin -ml-1 mr-2 h-5 w-5" />
                      {t.processing}
                    </>
                  ) : (
                    t.removeBg
                  )}
                </button>
              )}
            </div>

            <div className="flex flex-col items-center space-y-4">
              <h3 className="text-lg font-medium text-gray-700">{t.result}</h3>
              <div className="w-full aspect-square bg-gray-100 rounded-xl flex items-center justify-center overflow-hidden border border-gray-200" style={{ backgroundImage: 'repeating-conic-gradient(#f3f4f6 0% 25%, #fff 0% 50%)', backgroundSize: '20px 20px' }}>
                {processedImage ? (
                  <img src={processedImage} alt="Processed" className="w-full h-full object-contain" />
                ) : (
                  <div className="text-center p-4">
                    <p className="text-sm text-gray-400">{t.resultHere}</p>
                  </div>
                )}
              </div>
              {processedImage && (
                <a
                  href={processedImage}
                  download="equipment-nobg.png"
                  className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <Download className="-ml-1 mr-2 h-5 w-5" />
                  {t.downloadPng}
                </a>
              )}
            </div>
          </div>
        )}

        {/* --- Batch Mode UI --- */}
        {activeTab === 'batch' && (
          <div className="mt-8 space-y-6">
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center relative hover:bg-gray-50 transition-colors">
              <FolderUp className="mx-auto h-12 w-12 text-blue-500" />
              <p className="mt-4 text-sm font-medium text-gray-900">{t.selectFolderFiles}</p>
              <p className="mt-1 text-xs text-gray-500">{t.supportedFormats}</p>
              <input
                type="file"
                multiple
                // @ts-expect-error using webkitdirectory for folder selection
                webkitdirectory={batchImages.length === 0 ? "true" : undefined}
                accept="image/jpeg, image/png, image/webp"
                onChange={handleBatchUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                title={t.selectFolderFiles}
              />
            </div>

            {batchImages.length > 0 && (
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-medium text-gray-900">{t.processQueue}</h3>
                    <p className="text-xs text-gray-500">{t.totalFiles} {batchImages.length}</p>
                  </div>
                  <div className="flex space-x-3">
                    <button
                      onClick={processBatch}
                      disabled={isBatchProcessing || batchImages.every(i => i.status === 'done' || i.status === 'error')}
                      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isBatchProcessing ? (
                        <>
                          <Loader2 className="animate-spin -ml-1 mr-2 h-4 w-4" />
                          {t.processingLabel} ({batchProgress}%)
                        </>
                      ) : (
                        t.startBatch
                      )}
                    </button>
                    {batchImages.some(i => i.status === 'done') && !isBatchProcessing && (
                      <button
                        onClick={downloadBatchZip}
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2"
                      >
                        <Download className="-ml-1 mr-2 h-4 w-4" />
                        {t.downloadZip}
                      </button>
                    )}
                  </div>
                </div>

                <div className="max-h-96 overflow-y-auto space-y-2 pr-2">
                  {batchImages.map((img, idx) => (
                    <div key={img.id} className="flex items-center justify-between bg-white p-3 rounded-lg shadow-sm border border-gray-100">
                      <div className="flex items-center space-x-4">
                        <span className="text-xs text-gray-400 w-4">{idx + 1}.</span>
                        <div className="h-10 w-10 bg-gray-100 rounded overflow-hidden">
                          <img src={img.originalUrl} alt="" className="h-full w-full object-cover" />
                        </div>
                        <span className="text-sm font-medium text-gray-700 truncate w-48">{img.file.name}</span>
                      </div>
                      <div>
                        {img.status === 'pending' && <span className="text-xs text-gray-500">{t.pending}</span>}
                        {img.status === 'processing' && <Loader2 className="animate-spin h-5 w-5 text-blue-500" />}
                        {img.status === 'done' && <CheckCircle className="h-5 w-5 text-green-500" />}
                        {img.status === 'error' && <XCircle className="h-5 w-5 text-red-500" />}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
