import { useState } from "react";
import { toast } from "sonner";
import { GUIDE_TEXT } from "@/constants/mcp/guideContent";
import { SITE_URL } from "@/constants/site/url";
import { useTranslation } from "@/hooks/common/useTranslation";
import { McpGuideUi } from "./ui";

/** MCP のつなぎ方と、機能ごとの頼み方の例 */
const McpGuide = () => {
  const { locale } = useTranslation();
  const [copied, setCopied] = useState<string | null>(null);

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(text);
      toast.success(GUIDE_TEXT.copied[locale]);
    } catch {
      toast.error(GUIDE_TEXT.copyFailed[locale]);
    }
  };

  return (
    <McpGuideUi
      endpoint={`${SITE_URL}/api/mcp`}
      locale={locale}
      copy={{ copied, onCopy: (text) => void copy(text) }}
    />
  );
};

export default McpGuide;
