import {
  Heart,
  ExternalLink,
  Coffee,
  Fish,
  Sparkles,
  Gift,
  Bitcoin,
  AlertCircle,
  Mail,
  Copy,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/common/useTranslation";
import { XIcon } from "@/components/partials/common/Auth/Buttons";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Notice from "@/components/ui/complex/feedback/notice/notice";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

const CI_EN_URL = "https://ci-en.net/creator/36005";

const PLANS = [
  {
    id: "coffee",
    icon: Coffee,
    label: "Coffee",
    descKey: "support.plan.coffee.desc",
    price: "100",
    color: "text-amber-400",
    border: "border-amber-400/20",
    bg: "bg-amber-400/5",
    glow: "shadow-amber-400/5",
  },
  {
    id: "saba",
    icon: Fish,
    label: "Saba",
    descKey: "support.plan.saba.desc",
    price: "500",
    color: "text-cyan-400",
    border: "border-cyan-400/20",
    bg: "bg-cyan-400/5",
    glow: "shadow-cyan-400/5",
  },
  {
    id: "iidx",
    icon: Sparkles,
    label: "Sparkle",
    descKey: "support.plan.sparkle.desc",
    price: "1,000",
    color: "text-violet-300",
    border: "border-violet-400/20",
    bg: "bg-violet-500/5",
    glow: "shadow-violet-400/5",
  },
] as const;

type PlanCardProps = Omit<(typeof PLANS)[number], "descKey"> & {
  description: string;
};

const PlanCard = (props: PlanCardProps) => {
  const { t } = useTranslation();
  const {
    icon: Icon,
    label,
    price,
    description,
    color,
    border,
    bg,
    glow,
  } = props;
  return (
    <Flex
      position="relative"
      direction="col"
      gap={5}
      rounded="2xl"
      border
      p={6}
      transition="all"
      className={cn(border, bg, glow)}
    >
      <Flex align="start" justify="between">
        <Box
          rounded="xl"
          p={3}
          bg="bpim-bg/50"
          border
          borderColor="current/10"
          className={color}
        >
          <Box asChild h={6} w={6}>
            <Icon />
          </Box>
        </Box>
        <Box textAlign="right">
          <Text as="p" fontSize="2xs" fontWeight="black" color="bpim-muted">
            {t("support.perMonth")}
          </Text>
          <Text as="p" fontSize="xl" fontWeight="black" color="bpim-text">
            ¥{price}
          </Text>
        </Box>
      </Flex>

      <Flex direction="col" gap={1.5}>
        <Text as="h3" fontSize="lg" fontWeight="black" color="bpim-text">
          {label}
        </Text>
        <Text
          as="p"
          fontSize="xs"
          leading="relaxed"
          color="bpim-muted"
          h={12}
          overflow="hidden"
        >
          {description}
        </Text>
      </Flex>
    </Flex>
  );
};

const DonationSection = () => {
  const { t } = useTranslation();

  return (
    <Flex as="section" id="section-donation" direction="col" gap={6}>
      <Flex align="center" gap={3}>
        <Flex
          h={10}
          w={10}
          align="center"
          justify="center"
          rounded="xl"
          bg="bpim-primary/10"
          color="bpim-primary"
          shadow="inner"
        >
          <Box as={Heart} h={6} w={6} />
        </Flex>
        <Text as="h2" fontSize="xl" fontWeight="bold" color="bpim-text">
          {t("support.donationSectionTitle")}
        </Text>
      </Flex>

      <Grid cols={{ base: 1, md: 3 }} gap={6}>
        {PLANS.map((plan) => (
          <PlanCard key={plan.id} {...plan} description={t(plan.descKey)} />
        ))}
      </Grid>

      <Flex direction="col" gap={6}>
        <Flex textAlign="center" direction="col" gap={3}>
          <Text as="p" fontSize="xs" fontWeight="bold" color="bpim-muted">
            {t("support.ciEnPayment")}
          </Text>
          <Flex
            as="a"
            href={CI_EN_URL}
            target="_blank"
            rel="noopener noreferrer"
            w="full"
            align="center"
            justify="center"
            gap={2}
            rounded="xl"
            py={4}
            fontSize="sm"
            fontWeight="black"
            color="white"
            transition="all"
            bg="bpim-primary"
            shadow="lg"
            shadowColor="bpim-primary/20"
            _active={{ scale: 95 }}
            _hover={{ brightness: 110 }}
          >
            {t("support.ciEnBtn")}
            <Box as={ExternalLink} h={4} w={4} />
          </Flex>
        </Flex>

        <Box asChild p={{ base: 6, md: 8 }}>
          <DashCard>
            <Text
              as="p"
              mb={6}
              fontSize="xs"
              color="bpim-muted"
              textAlign="center"
            >
              {t("support.otherMethods")}
            </Text>
            <Grid gap={8} cols={{ lg: 2 }}>
              <Flex direction="col" gap={4}>
                <Flex
                  align="center"
                  gap={2}
                  fontSize="sm"
                  fontWeight="bold"
                  color="bpim-text"
                >
                  <Box as={Bitcoin} h={4} w={4} color="bpim-primary" />
                  {t("support.crypto")}
                </Flex>
                <Flex fontFamily="mono" fontSize="xs" direction="col" gap={3}>
                  {(
                    [
                      {
                        label: "BTC",
                        address: "bc1qddhvp6qpgkgftsprtysfte73nkvjehpe6gvkx0",
                      },
                      {
                        label: "ERC20",
                        address: "0x392Cdf04119E320bdCEb3744a354D6CfcCBa7151",
                      },
                      {
                        label: "TRC20",
                        address: "TNs1aWTK9QaYJV11K1pEYxMCH5eGjV8WDk",
                      },
                    ] as const
                  ).map(({ label, address }) => (
                    <Box
                      as="button"
                      key={label}
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(address);
                        toast.success(
                          t("support.copyAddress").replace("$label$", label),
                        );
                      }}
                      cursor="pointer"
                      w="full"
                      textAlign="left"
                      rounded="lg"
                      bg="bpim-bg/50"
                      p={3}
                      border
                      borderColor="bpim-border"
                      transition="colors"
                      group
                      _hover={{
                        borderColor: "bpim-primary/50",
                        bg: "bpim-primary/5",
                      }}
                    >
                      <Flex align="center" justify="between" mb={1}>
                        <Text
                          as="p"
                          fontSize="sm"
                          fontWeight="bold"
                          color="bpim-muted"
                        >
                          {label}
                        </Text>
                        <Box
                          as={Copy}
                          h={3}
                          w={3}
                          color="bpim-muted"
                          transition="colors"
                          _groupHover={{ color: "bpim-primary" }}
                        />
                      </Flex>
                      <Text as="p" wordBreak="all" color="bpim-text">
                        {address}
                      </Text>
                    </Box>
                  ))}
                </Flex>
              </Flex>

              <Flex direction="col" gap={6}>
                <Flex direction="col" gap={4}>
                  <Flex
                    align="center"
                    gap={2}
                    fontSize="sm"
                    fontWeight="bold"
                    color="bpim-text"
                  >
                    <Box as={Gift} h={4} w={4} color="bpim-primary" />
                    <Flex
                      as="a"
                      href="https://www.amazon.co.jp/b/?ie=UTF8&node=3131877051&ref_=sv_gc_2"
                      target="_blank"
                      rel="noopener noreferrer"
                      align="center"
                      gap={1}
                      underline
                    >
                      {t("support.amazonGift")}
                      <Box
                        as={ExternalLink}
                        h={3.5}
                        w={3.5}
                        color="bpim-muted"
                      />
                    </Flex>
                  </Flex>
                  <Box
                    as="button"
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText("msqkn310+bpim@gmail.com");
                      toast.success(t("support.copyEmail"));
                    }}
                    cursor="pointer"
                    w="full"
                    textAlign="left"
                    rounded="lg"
                    bg="bpim-bg/50"
                    p={4}
                    border
                    borderColor="bpim-border"
                    transition="colors"
                    group
                    _hover={{
                      borderColor: "bpim-primary/50",
                      bg: "bpim-primary/5",
                    }}
                  >
                    <Flex align="center" justify="between" mb={1}>
                      <Text
                        as="p"
                        fontSize="xs"
                        color="bpim-muted"
                        fontWeight="bold"
                      >
                        {t("support.toAddress")}
                      </Text>
                      <Box
                        as={Copy}
                        h={3}
                        w={3}
                        color="bpim-muted"
                        transition="colors"
                        _groupHover={{ color: "bpim-primary" }}
                      />
                    </Flex>
                    <Text
                      as="p"
                      fontSize="sm"
                      fontWeight="bold"
                      color="bpim-text"
                    >
                      msqkn310+bpim@gmail.com
                    </Text>
                  </Box>
                </Flex>

                <Notice
                  tone="warning"
                  icon={AlertCircle}
                  title={t("support.roleTitle")}
                >
                  <Text
                    as="p"
                    fontSize="xs"
                    leading="relaxed"
                    color="bpim-text/80"
                  >
                    {t("support.roleDesc")}
                  </Text>
                  <Flex wrap="wrap" gap={4}>
                    <Flex
                      as="a"
                      href="https://forms.gle/VfMJpFrKfSJqRYLA8"
                      target="_blank"
                      rel="noopener noreferrer"
                      align="center"
                      gap={1.5}
                      fontSize="xs"
                      fontWeight="bold"
                      color="bpim-primary"
                      _hover={{ underline: true }}
                    >
                      <Box as={ExternalLink} h={3} w={3} /> {t("support.form")}
                    </Flex>
                    <Flex
                      as="a"
                      href="https://twitter.com/BPIManager"
                      target="_blank"
                      align="center"
                      gap={1.5}
                      fontSize="xs"
                      fontWeight="bold"
                      color="bpim-primary"
                      _hover={{ underline: true }}
                    >
                      <Box asChild h={3} w={3}>
                        <XIcon />
                      </Box>{" "}
                      @BPIManager
                    </Flex>
                    <Flex
                      as="a"
                      href="mailto:msqkn310+bpim@gmail.com"
                      align="center"
                      gap={1.5}
                      fontSize="xs"
                      fontWeight="bold"
                      color="bpim-primary"
                      _hover={{ underline: true }}
                    >
                      <Box as={Mail} h={3} w={3} /> Email
                    </Flex>
                  </Flex>
                </Notice>
              </Flex>
            </Grid>
          </DashCard>
        </Box>
      </Flex>
    </Flex>
  );
};

export default DonationSection;
