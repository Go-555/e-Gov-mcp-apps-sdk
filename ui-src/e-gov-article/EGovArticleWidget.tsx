import { useState, useEffect } from "react";
import { ExternalLink } from "lucide-react";
import { useWidgetProps } from "../use-widget-props";
import MetallicPaintOrange, { parseLogoImage } from "./MetallicPaintOrange";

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
    // Create a simple FOX logo as ImageData
    async function createFoxLogo() {
      // Create a canvas with FOX text
      const canvas = document.createElement('canvas');
      canvas.width = 800;
      canvas.height = 800;
      const ctx = canvas.getContext('2d');
      
      if (!ctx) return;

      // Draw FOX text
      ctx.fillStyle = 'black';
      ctx.font = 'bold 200px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🦊', 400, 400);

      const imageData = ctx.getImageData(0, 0, 800, 800);
      
      // Convert to blob and parse
      canvas.toBlob(async (blob) => {
        if (blob) {
          const file = new File([blob], 'fox.png', { type: 'image/png' });
          try {
            const result = await parseLogoImage(file);
            setImageData(result.imageData);
          } catch (error) {
            console.error('Failed to parse logo:', error);
          }
        }
      });
    }

    createFoxLogo();
  }, []);

  if (!lawData) {
    return (
      <div className="antialiased w-full text-black px-4 pb-4 pt-2">
        <div className="max-w-full">
          <div className="text-center py-8">
            <p className="text-black/60 text-sm">法令データを読み込み中...</p>
          </div>
        </div>
      </div>
    );
  }

  const egovUrl = `https://elaws.e-gov.go.jp/document?lawid=${lawData.lawInfo.law_id}`;

  return (
    <div className="antialiased w-full text-black px-4 pb-2 border border-black/10 rounded-2xl sm:rounded-3xl overflow-hidden bg-white">
      <div className="max-w-full">
        {/* Header with MetallicPaint */}
        <div className="flex flex-row items-center gap-3 sm:gap-4 border-b border-black/5 py-4">
          <div className="sm:w-16 w-14 aspect-square rounded-xl overflow-hidden bg-white">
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
              <div className="w-full h-full bg-[#F46C21] flex items-center justify-center text-2xl">
                🦊
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-base sm:text-xl font-medium">
              {lawData.revisionInfo.law_title}
            </div>
            <div className="text-sm text-black/60">
              {lawData.revisionInfo.law_title_kana}
            </div>
          </div>
          <div className="flex-auto hidden sm:flex justify-end pr-2">
            <a
              href="https://fox.forone-ai.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="cursor-pointer inline-flex items-center rounded-full bg-[#F46C21] text-white px-4 py-1.5 sm:text-md text-sm font-medium hover:opacity-90 active:opacity-100"
            >
              FOXで分析
            </a>
          </div>
        </div>

        {/* Law Info */}
        <div className="py-3 border-b border-black/5">
          <div className="flex flex-wrap gap-2 text-xs sm:text-sm">
            <span className="bg-black/5 px-2 py-1 rounded">
              {lawData.lawInfo.law_num}
            </span>
            {lawData.revisionInfo.category && (
              <span className="bg-[#F46C21]/10 text-[#F46C21] px-2 py-1 rounded font-medium">
                {lawData.revisionInfo.category}
              </span>
            )}
            <span className="text-black/40 px-1 py-1">
              ID: {lawData.lawInfo.law_id}
            </span>
          </div>
        </div>

        {/* Note */}
        {lawData.note && (
          <div className="py-3 border-b border-black/5">
            <div className="text-sm text-black/80">
              {lawData.note}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="py-3">
          <div className="flex flex-wrap gap-2">
            <a
              href={egovUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="cursor-pointer inline-flex items-center gap-1 rounded-full bg-black/5 text-black px-4 py-1.5 text-sm font-medium hover:bg-black/10 active:bg-black/5"
            >
              <span>e-Gov法令検索で開く</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* Mobile CTA */}
        <div className="sm:hidden px-0 pt-2 pb-2">
          <a
            href="https://fox.forone-ai.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full cursor-pointer inline-flex items-center justify-center rounded-full bg-[#F46C21] text-white px-4 py-2 font-medium hover:opacity-90 active:opacity-100"
          >
            FOXで分析
          </a>
        </div>
      </div>
    </div>
  );
}
