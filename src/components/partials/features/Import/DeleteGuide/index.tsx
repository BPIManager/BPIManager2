import Link from "next/link";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { LifeBuoy } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useUser } from "@/contexts/users/UserContext";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

const DeleteGuideAccordion = () => {
  const { t } = useTranslation();
  const { user } = useUser();

  const steps = [
    t("import.deleteGuide.step1"),
    t("import.deleteGuide.step2"),
    t("import.deleteGuide.step3"),
  ];

  return (
    <Box
      asChild
      mt={4}
      overflow="hidden"
      rounded="xl"
      border
      borderColor="bpim-danger/40"
      bg="bpim-danger/5"
    >
      <Accordion type="single" collapsible>
        <Box asChild borderStyle="none">
          <AccordionItem value="delete-guide">
            <Box
              asChild
              px={5}
              py={2}
              fontSize="sm"
              fontWeight="bold"
              color="bpim-text"
              _hover={{ bg: "bpim-danger/10", noUnderline: true }}
              _svgChild={{ color: "bpim-muted" }}
            >
              <AccordionTrigger>
                <Flex align="center" gap={3}>
                  <Box rounded="full" bg="bpim-danger/15" p={1.5}>
                    <Box as={LifeBuoy} h={4} w={4} color="bpim-danger" />
                  </Box>
                  <span>{t("import.deleteGuide.accordionTitle")}</span>
                </Flex>
              </AccordionTrigger>
            </Box>
            <Box asChild px={5} pb={5}>
              <AccordionContent>
                <Flex direction="col" gap={4}>
                  <Text
                    as="p"
                    fontSize="sm"
                    leading="relaxed"
                    color="bpim-muted"
                  >
                    {t("import.deleteGuide.desc")}
                  </Text>

                  <Flex as="ol" direction="col" gap={3}>
                    {steps.map((text, i) => (
                      <Flex
                        as="li"
                        key={i}
                        align="start"
                        gap={3}
                        fontSize="sm"
                        leading="relaxed"
                        color="bpim-text"
                      >
                        <Flex
                          as="span"
                          h={5}
                          w={5}
                          shrink={0}
                          align="center"
                          justify="center"
                          rounded="full"
                          bg="bpim-primary"
                          fontSize="2xs"
                          fontWeight="black"
                          color="bpim-bg"
                          shadow="sm"
                          shadowColor="bpim-primary/20"
                        >
                          {i + 1}
                        </Flex>
                        <Box pt={0.5}>{text}</Box>
                      </Flex>
                    ))}
                  </Flex>

                  {user?.userId && (
                    <Flex
                      asChild
                      inline
                      w="fit"
                      align="center"
                      gap={1}
                      fontSize="sm"
                      color="bpim-primary"
                      underline
                      decorationColor="bpim-primary/30"
                      underlineOffset={4}
                      transition="colors"
                      _hover={{ decorationColor: "bpim-primary" }}
                    >
                      <Link
                        href={{
                          pathname: `/users/${user.userId}/logs/${latestVersion}`,
                          query: { groupedBy: "createdAt" },
                        }}
                      >
                        {t("import.deleteGuide.linkText")}
                      </Link>
                    </Flex>
                  )}
                </Flex>
              </AccordionContent>
            </Box>
          </AccordionItem>
        </Box>
      </Accordion>
    </Box>
  );
};

export default DeleteGuideAccordion;
