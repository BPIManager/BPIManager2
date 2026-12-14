"use client";

import { useSupporters } from "@/hooks/users/useSupporters";
import { useTranslation } from "@/hooks/common/useTranslation";
import { PageContainer } from "@/components/partials/common/PageChrome/Header";
import { HeartHandshake as PageHeadingIcon } from "lucide-react";
import PageHeading from "@/components/ui/complex/page/page-heading";
import WhySection from "./WhySection/ui";
import DonationSection from "./DonationSection/ui";
import SupportersListSection from "./SupportersListSection";
import OssSection from "./OssSection";
import { Stack } from "@/components/ui/complex/layout/layout";

const SupportersPage = () => {
  const supporters = useSupporters();
  const { t } = useTranslation();

  return (
    <div className="pb-20">
      <PageHeading
        icon={PageHeadingIcon}
        title={t("page.support.title")}
        description={t("page.support.desc")}
      />

      <PageContainer>
        <Stack asChild gap="8xl">
          <div>
            <WhySection />
            <DonationSection />
            <SupportersListSection {...supporters} />
            <OssSection {...supporters} />
          </div>
        </Stack>
      </PageContainer>
    </div>
  );
};

export default SupportersPage;
