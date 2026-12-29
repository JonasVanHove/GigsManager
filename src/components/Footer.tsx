"use client";

import Image from "next/image";
import { APP_VERSION_DISPLAY } from "@/lib/version";
import { useTranslation } from "react-i18next";

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="mt-16 border-t border-slate-200/60 bg-white/60 px-4 py-8 backdrop-blur-xl transition-colors dark:border-slate-800/80 dark:bg-slate-900/60">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-3 text-center sm:text-left">
          <div className="flex items-center justify-center gap-2 sm:justify-start">
            <div className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-lg bg-slate-900 p-0.5 shadow-sm ring-1 ring-slate-200 dark:bg-white/10 dark:ring-white/20">
              <Image
                src="/favicon.png"
                width={28}
                height={28}
                alt=""
                aria-hidden="true"
                className="h-full w-full object-contain"
              />
            </div>
            <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
              Gigs<span className="bg-gradient-to-r from-brand-600 to-orange-500 bg-clip-text text-transparent dark:from-brand-400 dark:to-orange-400">Manager</span>
            </span>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            © {new Date().getFullYear()} GigsManager · {t("footer.madeBy")}
          </p>
        </div>
        <div className="flex flex-col items-center gap-4 text-sm sm:items-end">
          <nav
            aria-label={t("footer.navigation")}
            className="flex flex-wrap justify-center gap-x-5 gap-y-2 sm:justify-end"
          >
            <a
              className="text-slate-600 transition-colors hover:text-brand-700 dark:text-slate-300 dark:hover:text-brand-300"
              href="https://gigsmanager.com/privacy"
            >
              {t("footer.privacy")}
            </a>
            <a
              className="text-slate-600 transition-colors hover:text-brand-700 dark:text-slate-300 dark:hover:text-brand-300"
              href="https://gigsmanager.com/support"
            >
              {t("footer.support")}
            </a>
            <a
              className="text-slate-600 transition-colors hover:text-brand-700 dark:text-slate-300 dark:hover:text-brand-300"
              href="https://github.com/JonasVanHove/GigsManager"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
          </nav>
          <span className="rounded-full border border-slate-200 px-2.5 py-1 text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
            {t("footer.version", { version: APP_VERSION_DISPLAY })}
          </span>
        </div>
      </div>
    </footer>
  );
}
