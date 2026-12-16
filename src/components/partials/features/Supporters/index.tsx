"use client";

import { useSupporters } from "@/hooks/users/useSupporters";
import { useTranslation } from "@/hooks/common/useTranslation";
import {
  PageContainer,
  PageHeader,
} from "@/components/ui/complex/layout/page-header/page-header";
import WhySection from "./WhySection/ui";
import DonationSection from "./DonationSection/ui";
import SupportersListSection from "./SupportersListSection";
import OssSection from "./OssSection";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

const SupportersPage = () => {
  const supporters = useSupporters();
  const { t } = useTranslation();

  return (
    <Box padB="4xl">
      <PageHeader
        title={t("page.support.title")}
        description={t("page.support.desc")}
      />

      <PageContainer>
        <Flex direction="col" gap={8}>
          <WhySection />
          <DonationSection />
          <SupportersListSection {...supporters} />
          <OssSection {...supporters} />
        </Flex>
      </PageContainer>
    </Box>
  );
};

export default SupportersPage;
