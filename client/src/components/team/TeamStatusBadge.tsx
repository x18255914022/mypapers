import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Team } from "@/lib/schema";

export function TeamStatusBadge({ team }: { team: Team }) {
    const t = useTranslations("teamStatus");
    if (team.is_paid && team.cancel_at_period_end) {
        return <Badge variant="outline">{t("ending")}</Badge>;
    }
    if (team.is_paid) {
        return <Badge>{t("active")}</Badge>;
    }
    if (team.status === "past_due") {
        return <Badge variant="destructive">{t("paymentFailed")}</Badge>;
    }
    if (team.status === "canceled") {
        return <Badge variant="outline">{t("canceled")}</Badge>;
    }
    return <Badge variant="outline">{t("notSetUp")}</Badge>;
}
