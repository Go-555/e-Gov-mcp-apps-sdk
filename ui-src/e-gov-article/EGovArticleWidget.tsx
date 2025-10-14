import { useState, useEffect } from "react";
import { BookOpen, FileText, Info, ChevronDown, ChevronUp } from "lucide-react";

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

function extractTextFromNode(node: any): string {
  if (!node) return "";
  if (typeof node === "string") return node;
  if (Array.isArray(node)) {
    return node.map(extractTextFromNode).join("");
  }
  if (node.children && Array.isArray(node.children)) {
    return node.children.map(extractTextFromNode).join("");
  }
  return "";
}

function renderArticleNode(node: any, depth = 0): JSX.Element | null {
  if (!node) return null;
  if (typeof node === "string") {
    return <span>{node}</span>;
  }

  const { tag, children, attr } = node;

  switch (tag) {
    case "Article":
      return (
        <div className="border border-gray-200 rounded-lg p-6 bg-white">
          {children?.map((child: any, i: number) => (
            <div key={i}>{renderArticleNode(child, depth + 1)}</div>
          ))}
        </div>
      );

    case "ArticleTitle":
      return (
        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-blue-600" />
          {extractTextFromNode(node)}
        </h3>
      );

    case "ArticleCaption":
      return (
        <p className="text-sm text-gray-600 italic mb-3">
          （{extractTextFromNode(node)}）
        </p>
      );

    case "Paragraph":
      const paragraphNum = attr?.Num;
      return (
        <div className="mb-4 pl-4 border-l-4 border-blue-200">
          {paragraphNum && (
            <span className="inline-block bg-blue-100 text-blue-700 text-xs font-semibold px-2 py-1 rounded mb-2">
              第{paragraphNum}項
            </span>
          )}
          <div className="text-gray-800 leading-relaxed">
            {children?.map((child: any, i: number) => (
              <span key={i}>{renderArticleNode(child, depth + 1)}</span>
            ))}
          </div>
        </div>
      );

    case "ParagraphSentence":
    case "Sentence":
      return (
        <span className="inline">
          {children?.map((child: any, i: number) => (
            <span key={i}>{renderArticleNode(child, depth + 1)}</span>
          ))}
        </span>
      );

    case "Item":
      const itemNum = attr?.Num;
      return (
        <div className="ml-6 mb-2">
          <span className="text-blue-600 font-medium">{itemNum}. </span>
          {children?.map((child: any, i: number) => (
            <span key={i}>{renderArticleNode(child, depth + 1)}</span>
          ))}
        </div>
      );

    default:
      if (Array.isArray(children)) {
        return (
          <>
            {children.map((child: any, i: number) => (
              <span key={i}>{renderArticleNode(child, depth + 1)}</span>
            ))}
          </>
        );
      }
      return <span>{extractTextFromNode(node)}</span>;
  }
}

export default function EGovArticleWidget() {
  const [lawData, setLawData] = useState<LawData | null>(null);
  const [showSummary, setShowSummary] = useState(true);

  useEffect(() => {
    const data = (window as any).widgetData;
    if (data) {
      setLawData(data);
    }
  }, []);

  if (!lawData) {
    return (
      <div className="w-full max-w-4xl mx-auto p-6">
        <div className="bg-gray-50 rounded-lg border border-gray-200 p-8 text-center">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600">法令データがありません</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
        <div className="flex items-center gap-3 mb-3">
          <BookOpen className="w-7 h-7 text-blue-600" />
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {lawData.revisionInfo.law_title}
            </h2>
            <p className="text-sm text-gray-600">
              {lawData.revisionInfo.law_title_kana}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          <span className="bg-white px-3 py-1 rounded-full text-gray-700 border border-gray-200">
            {lawData.lawInfo.law_num}
          </span>
          {lawData.revisionInfo.category && (
            <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full">
              {lawData.revisionInfo.category}
            </span>
          )}
          <span className="bg-white px-3 py-1 rounded-full text-gray-600 border border-gray-200 font-mono text-xs">
            ID: {lawData.lawInfo.law_id}
          </span>
        </div>
      </div>

      {/* Note */}
      {lawData.note && (
        <div className="mb-6 bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start gap-3">
          <Info className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-amber-800">{lawData.note}</p>
        </div>
      )}

      {/* Article Content */}
      {lawData.article && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-600" />
            条文
          </h3>
          {renderArticleNode(lawData.article)}
        </div>
      )}

      {/* Articles Summary */}
      {lawData.articlesSummary && lawData.articlesSummary.length > 0 && (
        <div className="mb-6">
          <button
            onClick={() => setShowSummary(!showSummary)}
            className="w-full flex items-center justify-between bg-gray-50 hover:bg-gray-100 rounded-lg p-4 border border-gray-200 transition-colors"
          >
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" />
              条文一覧 ({lawData.articlesSummary.length}件)
            </h3>
            {showSummary ? (
              <ChevronUp className="w-5 h-5 text-gray-600" />
            ) : (
              <ChevronDown className="w-5 h-5 text-gray-600" />
            )}
          </button>
          
          {showSummary && (
            <div className="mt-3 space-y-2">
              {lawData.articlesSummary.map((article, index) => (
                <div
                  key={index}
                  className="bg-white border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <span className="bg-blue-100 text-blue-700 text-xs font-semibold px-2 py-1 rounded flex-shrink-0">
                      第{article.articleNum}条
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-gray-900 font-medium">{article.title}</p>
                      {article.caption && (
                        <p className="text-sm text-gray-600 mt-1">（{article.caption}）</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Footer Tip */}
      <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
        <p className="text-sm text-blue-800">
          💡 <strong>ヒント:</strong> 特定の条や項を取得するには、
          「第○条」または「第○条第○項」を指定してください。
        </p>
      </div>
    </div>
  );
}

