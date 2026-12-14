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
import Text from "@/components/ui/complex/typography/text";
import { Inline, Grid, Stack } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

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
    <div
      className={cn(
        "relative flex flex-col gap-5 rounded-2xl border p-6 transition-all",
        border,
        bg,
        glow,
      )}
    >
      <Inline gap="none" align="start" justify="between">
        <div
          className={cn(
            "rounded-xl p-3 bg-bpim-bg/50 border border-current/10",
            color,
          )}
        >
          <Icon className="h-6 w-6" />
        </div>
        <Text as="div" variant="inherit" align="right">
          <Text
            variant="inherit"
            as="p"
            size="10px"
            weight="black"
            color="muted"
            tracking="tighter"
            transform="uppercase"
          >
            {t("support.perMonth")}
          </Text>
          <Text variant="inherit" as="p" size="xl" weight="black" color="text">
            ¥{price}
          </Text>
        </Text>
      </Inline>

      <Stack asChild gap="sm">
        <div>
          <Text
            variant="inherit"
            as="h3"
            size="lg"
            weight="black"
            color="text"
            tracking="tight"
          >
            {label}
          </Text>
          <Text
            className="h-12 overflow-hidden"
            as="p"
            variant="supporting-relaxed"
          >
            {description}
          </Text>
        </div>
      </Stack>
    </div>
  );
};

const DonationSection = () => {
  const { t } = useTranslation();

  return (
    <Stack asChild gap="3xl">
      <section id="section-donation">
        <Inline gap="lg" align="center">
          <Inline
            height="10"
            width="10"
            background="primary-soft"
            shadow="inner"
            foreground="primary"
            gap="none"
            align="center"
            justify="center"
            radius="card"
          >
            <Heart className="h-6 w-6" />
          </Inline>
          <Text
            variant="inherit"
            as="h2"
            size="xl"
            weight="bold"
            color="text"
            tracking="tight"
          >
            {t("support.donationSectionTitle")}
          </Text>
        </Inline>

        <Grid gap="3xl" columns={1} mdColumns={3}>
          {PLANS.map((plan) => (
            <PlanCard key={plan.id} {...plan} description={t(plan.descKey)} />
          ))}
        </Grid>

        <Stack gap="3xl">
          <Stack asChild gap="lg">
            <div className="text-center">
              <Text as="p" variant="muted-strong-small">
                {t("support.ciEnPayment")}
              </Text>
              <a
                href={CI_EN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  "flex w-full items-center justify-center gap-2 rounded-xl py-4 text-sm font-black text-white transition-all active:scale-95",
                  "bg-bpim-primary shadow-lg shadow-bpim-primary/20 hover:brightness-110",
                )}
              >
                {t("support.ciEnBtn")}
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </Stack>

          <div className="rounded-2xl border border-bpim-border bg-bpim-surface p-6 md:p-8">
            <Text as="p" variant="supporting" align="center" marginBottom="3xl">
              {t("support.otherMethods")}
            </Text>
            <Grid gap="4xl" lgColumns={2}>
              <Stack asChild gap="xl">
                <div>
                  <Inline asChild align="center" gap="md">
                    <Text as="div" variant="strong">
                      <Bitcoin className="h-4 w-4 text-bpim-primary" />
                      {t("support.crypto")}
                    </Text>
                  </Inline>
                  <Stack asChild gap="lg">
                    <div className="font-mono text-[11px]">
                      {(
                        [
                          {
                            label: "BTC",
                            address:
                              "bc1qddhvp6qpgkgftsprtysfte73nkvjehpe6gvkx0",
                          },
                          {
                            label: "ERC20",
                            address:
                              "0x392Cdf04119E320bdCEb3744a354D6CfcCBa7151",
                          },
                          {
                            label: "TRC20",
                            address: "TNs1aWTK9QaYJV11K1pEYxMCH5eGjV8WDk",
                          },
                        ] as const
                      ).map(({ label, address }) => (
                        <Button
                          key={label}
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(address);
                            toast.success(
                              t("support.copyAddress").replace(
                                "$label$",
                                label,
                              ),
                            );
                          }}
                          cursor="pointer"
                          background="background-soft-50"
                          borderSide="all"
                          borderColor="default"
                          hoverBorderColor="primary-muted"
                          hoverBackground="primary-faint"
                          transition="colors"
                          textAlign="left"
                          padding="lg"
                          group
                          fullWidth
                        >
                          <Inline
                            gap="none"
                            align="center"
                            justify="between"
                            marginBottom="xs"
                          >
                            <Text
                              as="p"
                              variant="section-eyebrow"
                              tracking="tighter"
                            >
                              {label}
                            </Text>
                            <Copy className="h-3 w-3 text-bpim-muted group-hover:text-bpim-primary transition-colors" />
                          </Inline>
                          <Text
                            wrap="break-all"
                            variant="inherit"
                            as="p"
                            color="text"
                          >
                            {address}
                          </Text>
                        </Button>
                      ))}
                    </div>
                  </Stack>
                </div>
              </Stack>

              <Stack asChild gap="3xl">
                <div>
                  <Stack asChild gap="xl">
                    <div>
                      <Inline asChild align="center" gap="md">
                        <Text as="div" variant="strong">
                          <Gift className="h-4 w-4 text-bpim-primary" />
                          <a
                            href="https://www.amazon.co.jp/b/?ie=UTF8&node=3131877051&ref_=sv_gc_2"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 underline"
                          >
                            {t("support.amazonGift")}
                            <ExternalLink className="h-3.5 w-3.5 text-bpim-muted" />
                          </a>
                        </Text>
                      </Inline>
                      <Button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(
                            "msqkn310+bpim@gmail.com",
                          );
                          toast.success(t("support.copyEmail"));
                        }}
                        cursor="pointer"
                        background="background-soft-50"
                        borderSide="all"
                        borderColor="default"
                        hoverBorderColor="primary-muted"
                        hoverBackground="primary-faint"
                        transition="colors"
                        textAlign="left"
                        padding="xl"
                        group
                        fullWidth
                      >
                        <Inline
                          gap="none"
                          align="center"
                          justify="between"
                          marginBottom="xs"
                        >
                          <Text as="p" variant="field-label" tracking="widest">
                            {t("support.toAddress")}
                          </Text>
                          <Copy className="h-3 w-3 text-bpim-muted group-hover:text-bpim-primary transition-colors" />
                        </Inline>
                        <Text as="p" variant="strong">
                          msqkn310+bpim@gmail.com
                        </Text>
                      </Button>
                    </div>
                  </Stack>

                  <div className="rounded-xl border border-bpim-warning/30 bg-bpim-warning/5 p-4 shadow-sm">
                    <Inline
                      textSize="xs"
                      textWeight="bold"
                      foreground="warning"
                      gap="md"
                      align="center"
                      marginBottom="md"
                    >
                      <AlertCircle className="h-4 w-4" />
                      {t("support.roleTitle")}
                    </Inline>
                    <Text
                      as="p"
                      variant="inherit"
                      size="11px"
                      leading="relaxed"
                      className="text-bpim-text/80"
                    >
                      {t("support.roleDesc")}
                    </Text>
                    <Inline gap="xl" wrap align="stretch" marginTop="lg">
                      <Inline asChild align="center" gap="sm">
                        <Text
                          href="https://forms.gle/VfMJpFrKfSJqRYLA8"
                          target="_blank"
                          rel="noopener noreferrer"
                          hoverUnderline
                          variant="inherit"
                          as="a"
                          size="11px"
                          weight="bold"
                          color="primary"
                        >
                          <ExternalLink className="h-3 w-3" />{" "}
                          {t("support.form")}
                        </Text>
                      </Inline>
                      <Inline asChild align="center" gap="sm">
                        <Text
                          href="https://twitter.com/BPIManager"
                          target="_blank"
                          hoverUnderline
                          variant="inherit"
                          as="a"
                          size="11px"
                          weight="bold"
                          color="primary"
                        >
                          <XIcon className="h-3 w-3" /> @BPIManager
                        </Text>
                      </Inline>
                      <Inline asChild align="center" gap="sm">
                        <Text
                          href="mailto:msqkn310+bpim@gmail.com"
                          hoverUnderline
                          variant="inherit"
                          as="a"
                          size="11px"
                          weight="bold"
                          color="primary"
                        >
                          <Mail className="h-3 w-3" /> Email
                        </Text>
                      </Inline>
                    </Inline>
                  </div>
                </div>
              </Stack>
            </Grid>
          </div>
        </Stack>
      </section>
    </Stack>
  );
};

export default DonationSection;
