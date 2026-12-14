import { ExternalLink } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

const BPICALC_NPM_URL = "https://www.npmjs.com/package/@bpim/bpicalc";

const BpiBoxHelpContent = () => {
  const { t } = useTranslation();
  return (
    <Stack asChild gap="lg">
      <div>
        <section>
          <Text
            className="border-b border-bpim-primary/30"
            variant="inherit"
            as="p"
            weight="bold"
            color="primary"
            marginBottom="xs"
          >
            {t("dashboard.bpiBoxStats.help.scopeTitle")}
          </Text>
          <p>
            {t("dashboard.bpiBoxStats.help.scopeBefore")}
            <Text variant="inherit" color="warning">
              {t("dashboard.bpiBoxStats.help.scopeHighlight")}
            </Text>
            {t("dashboard.bpiBoxStats.help.scopeAfter")}
          </p>
        </section>

        <section>
          <Text
            className="border-b border-bpim-primary/30"
            variant="inherit"
            as="p"
            weight="bold"
            color="primary"
            marginBottom="xs"
          >
            {t("dashboard.bpiBoxStats.help.itemsTitle")}
          </Text>
          <Stack asChild gap="sm">
            <ul className="list-disc list-inside">
              <li>
                <Text variant="inherit" weight="bold">
                  {t("dashboard.bpiBoxStats.help.periodBpiLabel")}
                </Text>
                :{t("dashboard.bpiBoxStats.help.periodBpiDesc")}
                <Inline asChild align="center" gap="xs">
                  <Text
                    href={BPICALC_NPM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    width="fit"
                    hoverUnderline
                    variant="inherit"
                    as="a"
                    weight="medium"
                    color="primary"
                    marginTop="xs"
                  >
                    {t("common.bpicalcLink")}
                    <ExternalLink className="h-3 w-3" />
                  </Text>
                </Inline>
              </li>
              <li>
                <Text variant="inherit" weight="bold" color="primary">
                  {t("dashboard.bpiBoxStats.help.bandLabel")}
                </Text>
                : {t("dashboard.bpiBoxStats.help.bandDesc")}
                <Stack asChild gap="xs">
                  <ul className="list-none pl-4 mt-1 text-bpim-muted">
                    <li>
                      ・
                      <Text as="span" variant="inherit" italic>
                        {t("dashboard.bpiBoxStats.help.bandTopLabel")}
                      </Text>
                      ：{t("dashboard.bpiBoxStats.help.bandTopDesc")}
                    </li>
                  </ul>
                </Stack>
              </li>
              <li>
                <Text variant="inherit" weight="bold" color="warning">
                  {t("dashboard.bpiBoxStats.help.efficiencyLabel")}
                </Text>
                : {t("dashboard.bpiBoxStats.help.efficiencyDesc")}
                <Text variant="inherit" color="warning">
                  {t("dashboard.bpiBoxStats.help.efficiencyHighlight")}
                </Text>
                {t("dashboard.bpiBoxStats.help.efficiencyAfter")}
              </li>
              <li>
                <Text variant="inherit" weight="bold">
                  {t("dashboard.bpiBoxStats.help.minMaxLabel")}
                </Text>
                : {t("dashboard.bpiBoxStats.help.minMaxDesc")}
              </li>
            </ul>
          </Stack>
        </section>

        <section className="bg-bpim-overlay/40 p-2 rounded text-[10px]">
          <p>{t("dashboard.bpiBoxStats.help.note1")}</p>
        </section>
        <Stack asChild gap="sm">
          <section className="bg-bpim-overlay/40 p-2 rounded text-[10px]">
            <Inline asChild gap="xs" align="start">
              <Text as="p" variant="inherit">
                <Text variant="inherit" weight="bold" color="danger">
                  ※
                </Text>
                <Text
                  className="border-b border-bpim-danger/50"
                  variant="inherit"
                  weight="bold"
                >
                  {t("dashboard.bpiBoxStats.help.warningLabel")}
                </Text>
              </Text>
            </Inline>
            <Text italic variant="inherit" as="p" color="muted">
              {t("dashboard.bpiBoxStats.help.note2")}
            </Text>
          </section>
        </Stack>
      </div>
    </Stack>
  );
};

export default BpiBoxHelpContent;
