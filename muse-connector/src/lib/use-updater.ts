import { useCallback } from "react";
import { openUrl } from "@tauri-apps/plugin-opener";
import { toast } from "sonner";
import { useLanguage } from "@/lib/i18n";
import type { Snapshot } from "@/lib/use-bridge";
import type { UpdaterVisualPhase } from "@/lib/updater-schedule";

export const RELEASES_URL = "https://github.com/Aenvo/MuseLink/releases/latest";

export interface UpdateCheckResult {
  configured: boolean;
  available: boolean;
  current_version: string;
  version: string | null;
  notes: string | null;
  date: string | null;
  can_install_in_app: boolean;
  install_kind: string;
  releases_url: string;
  message: string | null;
}

export interface UpdateStateSnapshot {
  result: UpdateCheckResult | null;
  open_prompt: boolean;
}

export interface UpdateProgress {
  stage: "downloading" | "verifying" | "installing" | string;
  downloaded: number;
  total: number | null;
}

export type UpdatePhase = UpdaterVisualPhase;

/**
 * 本 fork 已去掉更新提醒：不检查更新、不弹窗、不通知、不应用内安装。
 * 保留原有接口形状供界面其余部分使用，所有状态恒为无更新。
 * 后端 updater.rs 的 UPDATE_REMINDERS_ENABLED 同步关闭，双保险。
 */
export function useUpdater(
  _snapshot: Snapshot | null,
  _windowVisible: boolean,
  _onOpenPrompt?: () => void,
) {
  const { t } = useLanguage();

  const checkForUpdates = useCallback(async (_manual: boolean) => {}, []);
  const installUpdate = useCallback(async () => false, []);
  const dismissNotice = useCallback(() => {}, []);
  const openReleases = useCallback(async () => {
    try {
      await openUrl(RELEASES_URL);
    } catch {
      toast.error(t("无法打开发布页面，请稍后重试。"));
    }
  }, [t]);

  return {
    phase: "idle" as UpdatePhase,
    result: null as UpdateCheckResult | null,
    progress: null as UpdateProgress | null,
    errorMessage: null as string | null,
    busy: false,
    hasUpdate: false,
    noticeVisible: false,
    checkForUpdates,
    installUpdate,
    openReleases,
    dismissNotice,
  };
}

export type UpdaterModel = ReturnType<typeof useUpdater>;
