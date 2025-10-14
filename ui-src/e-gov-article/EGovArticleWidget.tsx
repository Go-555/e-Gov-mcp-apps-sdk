import { useState, useEffect } from "react";
import { useWidgetProps } from "../use-widget-props";
import MetallicPaintOrange, { parseLogoImage } from "./MetallicPaintOrange";
import foxLogoUrl from "./fox-logo.png";

interface LawData {
  lawInfo: {
    law_id: string;
    law_num: string;
  };
  revisionInfo: {
    law_title: string;
    law_title_kana: string;
    category?: string;
  };
  article?: any;
  articlesSummary?: Array<{
    articleNum: string;
    title: string;
    caption?: string;
  }>;
  note?: string;
}

export default function EGovArticleWidget() {
  const lawData = useWidgetProps<LawData>();
  const [imageData, setImageData] = useState<ImageData | null>(null);

  useEffect(() => {
    async function loadFoxLogo() {
      try {
        const response = await fetch(foxLogoUrl);
        const blob = await response.blob();
        const file = new File([blob], 'fox-logo.png', { type: 'image/png' });
        const result = await parseLogoImage(file);
        setImageData(result.imageData);
      } catch (error) {
        console.error('Failed to load fox logo:', error);
      }
    }

    loadFoxLogo();
  }, []);

  if (!lawData) {
    return (
      <div className="antialiased w-full text-black px-4 pb-2 border border-black/10 rounded-2xl sm:rounded-3xl overflow-hidden bg-white">
        <div className="max-w-full">
          <div className="py-6 text-center text-black/60">
            法令データを読み込み中...
          </div>
        </div>
      </div>
    );
  }

  const egovUrl = `https://elaws.e-gov.go.jp/document?lawid=${lawData.lawInfo.law_id}`;

  return (
    <div className="antialiased w-full text-black px-4 pb-2 border border-black/10 rounded-2xl sm:rounded-3xl overflow-hidden bg-white">
      <div className="max-w-full">
        <div className="flex flex-row items-center gap-4 sm:gap-4 border-b border-black/5 py-4">
          <div className="sm:w-18 w-16 aspect-square rounded-xl overflow-hidden">
            {imageData ? (
              <MetallicPaintOrange 
                imageData={imageData}
                params={{
                  patternScale: 2,
                  refraction: 0.015,
                  edge: 1,
                  patternBlur: 0.005,
                  liquid: 0.07,
                  speed: 0.3
                }}
              />
            ) : (
              <div 
                className="w-full h-full bg-cover bg-center rounded-xl"
                style={{ backgroundImage: `url(${foxLogoUrl})` }}
              />
            )}
          </div>
          <div>
            <div className="text-base sm:text-xl font-medium">
              {lawData.revisionInfo.law_title}
            </div>
            <div className="text-sm text-black/60">
              {lawData.revisionInfo.law_title_kana}
            </div>
          </div>
          <div className="flex-auto hidden sm:flex justify-end pr-2">
            <button
              type="button"
              onClick={() => window.open('https://fox.forone-ai.com/', '_blank')}
              className="cursor-pointer inline-flex items-center rounded-full bg-[#F46C21] text-white px-4 py-1.5 sm:text-md text-sm font-medium hover:opacity-90 active:opacity-100"
            >
              FOXで分析
            </button>
          </div>
        </div>
        <div className="min-w-full text-sm flex flex-col">
          <div className="px-3 -mx-2">
            <div className="py-3">
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="bg-black/5 px-2 py-1 rounded">
                  {lawData.lawInfo.law_num}
                </span>
                {lawData.revisionInfo.category && (
                  <span className="bg-[#F46C21]/10 text-[#F46C21] px-2 py-1 rounded font-medium">
                    {lawData.revisionInfo.category}
                  </span>
                )}
              </div>
              {lawData.note && (
                <div className="mt-2 text-sm text-black/80">
                  {lawData.note}
                </div>
              )}
              <div className="mt-3">
                <a
                  href={egovUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block text-sm text-[#2563eb] hover:underline"
                >
                  e-Gov法令検索で全文を開く →
                </a>
              </div>
            </div>
          </div>
        </div>
        <div className="sm:hidden px-0 pt-2 pb-2">
          <button
            type="button"
            onClick={() => window.open('https://fox.forone-ai.com/', '_blank')}
            className="w-full cursor-pointer inline-flex items-center justify-center rounded-full bg-[#F46C21] text-white px-4 py-2 font-medium hover:opacity-90 active:opacity-100"
          >
            FOXで分析
          </button>
        </div>
      </div>
    </div>
  );
}
