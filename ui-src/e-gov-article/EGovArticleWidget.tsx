import { useState } from "react";
import { BookOpen, ExternalLink, Eye, EyeOff, FileText } from "lucide-react";
import { useWidgetProps } from "../use-widget-props";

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

function extractTextFromNode(node: any, hideParentheses: boolean = false): string {
  if (!node) return "";
  if (typeof node === "string") {
    if (hideParentheses) {
      return node.replace(/[（(][^）)]*[）)]/g, "");
    }
    return node;
  }
  if (Array.isArray(node)) {
    return node.map(n => extractTextFromNode(n, hideParentheses)).join("");
  }
  if (node.children && Array.isArray(node.children)) {
    return node.children.map((c: any) => extractTextFromNode(c, hideParentheses)).join("");
  }
  return "";
}

function renderArticleNode(node: any, depth = 0, hideParentheses: boolean = false): JSX.Element | null {
  if (!node) return null;
  if (typeof node === "string") {
    const text = hideParentheses ? node.replace(/[（(][^）)]*[）)]/g, "") : node;
    return <span>{text}</span>;
  }

  const { tag, children, attr } = node;

  switch (tag) {
    case "Article":
      return (
        <div className="space-y-3">
          {children?.map((child: any, i: number) => (
            <div key={i}>{renderArticleNode(child, depth + 1, hideParentheses)}</div>
          ))}
        </div>
      );

    case "ArticleTitle":
      return (
        <h3 className="text-lg sm:text-xl font-semibold text-black mb-3">
          {extractTextFromNode(node, hideParentheses)}
        </h3>
      );

    case "ArticleCaption":
      if (hideParentheses) return null;
      return (
        <p className="text-sm text-black/60 mb-3">
          （{extractTextFromNode(node, false)}）
        </p>
      );

    case "Paragraph":
      const paragraphNum = attr?.Num;
      return (
        <div className="mb-4">
          {paragraphNum && (
            <div className="mb-2">
              <span className="inline-block bg-black text-white text-xs font-medium px-2 py-1 rounded">
                第{paragraphNum}項
              </span>
            </div>
          )}
          <div className="text-black/90 leading-relaxed">
            {children?.map((child: any, i: number) => (
              <span key={i}>{renderArticleNode(child, depth + 1, hideParentheses)}</span>
            ))}
          </div>
        </div>
      );

    case "ParagraphSentence":
    case "Sentence":
      return (
        <span className="inline">
          {children?.map((child: any, i: number) => (
            <span key={i}>{renderArticleNode(child, depth + 1, hideParentheses)}</span>
          ))}
        </span>
      );

    case "Item":
      const itemNum = attr?.Num;
      return (
        <div className="ml-6 mb-2 flex gap-2">
          <span className="text-black font-medium flex-shrink-0">{itemNum}.</span>
          <span className="text-black/90">
            {children?.map((child: any, i: number) => (
              <span key={i}>{renderArticleNode(child, depth + 1, hideParentheses)}</span>
            ))}
          </span>
        </div>
      );

    default:
      if (Array.isArray(children)) {
        return (
          <>
            {children.map((child: any, i: number) => (
              <span key={i}>{renderArticleNode(child, depth + 1, hideParentheses)}</span>
            ))}
          </>
        );
      }
      return <span>{extractTextFromNode(node, hideParentheses)}</span>;
  }
}

export default function EGovArticleWidget() {
  const lawData = useWidgetProps<LawData>();
  const [hideParentheses, setHideParentheses] = useState(false);

  if (!lawData) {
    return (
      <div className="antialiased w-full text-black px-4 pb-4 pt-2">
        <div className="max-w-full">
          <div className="text-center py-8">
            <FileText className="w-8 h-8 text-black/40 mx-auto mb-2 animate-pulse" />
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
        {/* Header */}
        <div className="flex flex-row items-center gap-3 sm:gap-4 border-b border-black/5 py-4">
          <div
            className="sm:w-16 w-14 aspect-square rounded-xl bg-[#F46C21] flex items-center justify-center"
          >
            <BookOpen className="w-8 h-8 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-base sm:text-lg font-semibold truncate">
              {lawData.revisionInfo.law_title}
            </div>
            <div className="text-xs sm:text-sm text-black/60 truncate">
              {lawData.revisionInfo.law_title_kana}
            </div>
          </div>
        </div>

        {/* Law Info */}
        <div className="py-3 border-b border-black/5">
          <div className="flex flex-wrap gap-2 text-xs">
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

        {/* Action Buttons */}
        <div className="py-3 border-b border-black/5">
          <div className="flex flex-wrap gap-2">
            <a
              href="https://fox.forone-ai.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="cursor-pointer inline-flex items-center rounded-full bg-[#F46C21] text-white px-4 py-1.5 text-sm font-medium hover:opacity-90 active:opacity-100 gap-1"
            >
              <span>🦊</span>
              <span>FOXで分析</span>
            </a>
            <a
              href={egovUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="cursor-pointer inline-flex items-center rounded-full bg-black/5 text-black px-4 py-1.5 text-sm font-medium hover:bg-black/10 active:bg-black/5 gap-1"
            >
              <span>e-Gov法令検索</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <button
              onClick={() => setHideParentheses(!hideParentheses)}
              className="cursor-pointer inline-flex items-center rounded-full bg-black/5 text-black px-4 py-1.5 text-sm font-medium hover:bg-black/10 active:bg-black/5 gap-1"
            >
              {hideParentheses ? (
                <>
                  <Eye className="w-3 h-3" />
                  <span>括弧を表示</span>
                </>
              ) : (
                <>
                  <EyeOff className="w-3 h-3" />
                  <span>括弧を非表示</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Note */}
        {lawData.note && (
          <div className="py-3 border-b border-black/5">
            <div className="bg-amber-50 border border-amber-200/50 rounded-xl px-3 py-2">
              <p className="text-xs text-amber-900">{lawData.note}</p>
            </div>
          </div>
        )}

        {/* Article Content */}
        {lawData.article && (
          <div className="py-4">
            <div className="bg-black/[0.02] rounded-xl p-4 text-sm">
              {renderArticleNode(lawData.article, 0, hideParentheses)}
            </div>
          </div>
        )}

        {/* Articles Summary */}
        {lawData.articlesSummary && lawData.articlesSummary.length > 0 && (
          <div className="py-3">
            <div className="mb-2">
              <h3 className="text-sm font-semibold text-black">
                条文一覧 ({lawData.articlesSummary.length}件)
              </h3>
            </div>
            <div className="space-y-2">
              {lawData.articlesSummary.slice(0, 10).map((article, index) => (
                <div
                  key={index}
                  className="bg-black/[0.02] rounded-lg px-3 py-2 hover:bg-black/[0.04] transition-colors"
                >
                  <div className="flex items-start gap-2">
                    <span className="bg-black text-white text-xs font-medium px-2 py-0.5 rounded flex-shrink-0">
                      第{article.articleNum}条
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-black font-medium">{article.title}</p>
                      {article.caption && !hideParentheses && (
                        <p className="text-xs text-black/60 mt-0.5">（{article.caption}）</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              {lawData.articlesSummary.length > 10 && (
                <p className="text-xs text-black/40 text-center py-2">
                  他 {lawData.articlesSummary.length - 10} 件の条文があります
                </p>
              )}
            </div>
          </div>
        )}

        {/* Footer CTA */}
        <div className="py-3 border-t border-black/5">
          <div className="bg-gradient-to-r from-[#F46C21]/5 to-[#F46C21]/10 rounded-xl px-4 py-3">
            <p className="text-xs text-black/80 mb-2">
              🦊 <strong>FOX</strong>でこの条文を詳しく分析できます
            </p>
            <a
              href="https://fox.forone-ai.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="cursor-pointer inline-flex items-center rounded-full bg-[#F46C21] text-white px-4 py-1.5 text-sm font-medium hover:opacity-90 active:opacity-100"
            >
              FOXで分析を開始
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
