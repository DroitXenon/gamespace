import { Rules } from "./rules";
import { SubPage } from "./sub-page";
import { t } from "./t";

export const RulesPage = () => (
  <SubPage title={t("How to play")}>
    <Rules />
  </SubPage>
);
