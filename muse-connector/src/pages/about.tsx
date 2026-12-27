import { useLanguage } from "@/lib/i18n";
import { openUrl } from "@tauri-apps/plugin-opener";
import appIcon from "../../src-tauri/icons/128x128.png";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const githubRepositoryUrl = "https://github.com/Aenvo/MuseLink";
const invoXUrl = "https://x.com/Invouxly";

export default function About({
  version,
  onOpenChangelog,
  onError,
}: {
  version: string;
  onOpenChangelog: () => void;
  onError: (message: string) => void;
}) {
  const { t } = useLanguage();

  const openRepository = async () => {
    try {
      await openUrl(githubRepositoryUrl);
    } catch {
      onError(t("无法打开 GitHub 仓库，请稍后重试。"));
    }
  };

  const openInvoX = async () => {
    try {
      await openUrl(invoXUrl);
    } catch {
      onError(t("无法打开外部链接，请稍后重试。"));
    }
  };

  return (
    <Card className="gap-0 overflow-hidden rounded-[14px] py-0 max-[600px]:py-0" aria-labelledby="about-title">
      <CardHeader className="flex flex-col gap-4 px-6 py-5">
        <div className="flex w-full flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <div className="flex min-w-0 items-center gap-3">
            <img src={appIcon} alt="" width={48} height={48} className="size-12 shrink-0" />
            <div className="min-w-0">
              <CardTitle id="about-title">{t("MuseLink")}</CardTitle>
              <CardDescription>{t("版本 v{0}", version)}</CardDescription>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="ghost" size="sm" onClick={onOpenChangelog}>
              {t("更新日志")}
            </Button>
            <Button variant="outline" size="sm" onClick={() => void openRepository()}>
              {t("GitHub")}
            </Button>
          </div>
        </div>

      </CardHeader>

      <Separator />
      <CardFooter className="bg-muted px-6 py-4">
        <p>
          {(() => {
            const template = t("如果 MuseLink 帮到了你，欢迎在 GitHub 点个 Star，也可关注 {0} 获取更多更新动态 :)");
            const [before, after] = template.split("{0}");
            return (
              <>
                {before}
                <a
                  href={invoXUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="cursor-pointer text-link-accent underline underline-offset-2 transition-opacity hover:opacity-85"
                  onClick={(event) => {
                    event.preventDefault();
                    void openInvoX();
                  }}
                >
                  Invo
                </a>
                {after}
              </>
            );
          })()}
        </p>
      </CardFooter>
    </Card>
  );
}
