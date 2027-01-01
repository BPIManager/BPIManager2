import { ArrowLeftRight, Bookmark, Camera, Smartphone } from "lucide-react";
import LinkRow, {
  LinkRowGroup,
} from "@/components/ui/complex/navigation/link-row/link-row";
import { useTranslation } from "@/hooks/common/useTranslation";

/** CSV のコピー以外の登録方法 */
const OtherMethods = () => {
  const { t } = useTranslation();
  return (
    <LinkRowGroup title={t("firstScore.others.title")}>
      <LinkRow
        href="/import"
        icon={Smartphone}
        title={t("import.android.accordionTitle")}
        description={t("import.android.summary")}
      />
      <LinkRow
        href="/import"
        icon={Camera}
        title={t("import.camera.accordionTitle")}
        description={t("import.camera.summary")}
      />
      <LinkRow
        href="/import"
        icon={Bookmark}
        title={t("import.bookmarklet.accordionTitle")}
        description={t("import.bookmarklet.summary")}
      />
      <LinkRow
        href="/settings"
        icon={ArrowLeftRight}
        title={t("firstScore.others.migrate")}
        description={t("firstScore.others.migrateDesc")}
      />
    </LinkRowGroup>
  );
};

export default OtherMethods;
