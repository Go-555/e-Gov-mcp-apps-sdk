import { useState, useEffect } from "react";
import { Search, BookOpen, FileText, ChevronRight } from "lucide-react";

interface Law {
  law_info: {
    law_id: string;
    law_num: string;
  };
  revision_info: {
    law_title: string;
    law_title_kana: string;
    category?: string;
    promulgation_date?: string;
  };
}

interface SearchResult {
  total_count: number;
  count: number;
  laws: Law[];
}

export default function EGovSearchWidget() {
  const [searchResults, setSearchResults] = useState<SearchResult | null>(null);

  useEffect(() => {
    // Get data from window.widgetData (passed from MCP server)
    const data = (window as any).widgetData;
    if (data) {
      setSearchResults(data);
    }
  }, []);

  if (!searchResults || !searchResults.laws || searchResults.laws.length === 0) {
    return (
      <div className="w-full max-w-4xl mx-auto p-6">
        <div className="bg-gray-50 rounded-lg border border-gray-200 p-8 text-center">
          <Search className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600">検索結果がありません</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto p-6">
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <BookOpen className="w-6 h-6 text-blue-600" />
          <h2 className="text-2xl font-bold text-gray-900">法令検索結果</h2>
        </div>
        <p className="text-sm text-gray-600">
          {searchResults.count} 件見つかりました
          {searchResults.total_count > searchResults.count && 
            ` (全 ${searchResults.total_count} 件中)`
          }
        </p>
      </div>

      <div className="space-y-3">
        {searchResults.laws.map((law) => (
          <div
            key={law.law_info.law_id}
            className="bg-white rounded-lg border border-gray-200 p-5 hover:border-blue-300 hover:shadow-md transition-all duration-200"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="w-5 h-5 text-blue-600 flex-shrink-0" />
                  <h3 className="text-lg font-semibold text-gray-900">
                    {law.revision_info.law_title}
                  </h3>
                </div>
                <p className="text-sm text-gray-500 mb-2">
                  {law.revision_info.law_title_kana}
                </p>
                <div className="flex flex-wrap gap-3 text-xs text-gray-600">
                  <span className="bg-gray-100 px-2 py-1 rounded">
                    {law.law_info.law_num}
                  </span>
                  {law.revision_info.category && (
                    <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded">
                      {law.revision_info.category}
                    </span>
                  )}
                  {law.revision_info.promulgation_date && (
                    <span className="text-gray-500">
                      公布: {law.revision_info.promulgation_date}
                    </span>
                  )}
                </div>
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <p className="text-xs text-gray-500 font-mono">
                    Law ID: {law.law_info.law_id}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0 mt-1" />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <p className="text-sm text-blue-800">
          💡 <strong>ヒント:</strong> Law IDを使って特定の条文を取得できます。
          例: 「{searchResults.laws[0]?.law_info.law_id}の第22条を表示して」
        </p>
      </div>
    </div>
  );
}

