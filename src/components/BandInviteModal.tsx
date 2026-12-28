"use client";

import { useCallback, useEffect, useState } from "react";
import QRCode from "qrcode";
import { Icons } from "./Icons";
import { useAuth } from "./AuthProvider";
import { AI_BOX, AI_BOX_TEXT, AI_SHEET } from "@/lib/ai-ui";

interface BandInviteModalProps {
  bandId: string;
  bandName: string;
  isDutch: boolean;
  readOnly?: boolean;
  onClose: () => void;
}

/** Same alphabet the server generates with; rejects anything else up front. */
const CODE_PATTERN = /^[A-Z2-9]{6}$/;

/**
 * Band invite dialog: QR code + the same code as plain text.
 *
 * The QR is rendered from the link, but the human-readable code sits next to
 * it because a QR needs a camera and a six-character code does not.
 */
export default function BandInviteModal({
  bandId,
  bandName,
  isDutch,
  readOnly = false,
  onClose,
}: BandInviteModalProps) {
  const { getAccessToken } = useAuth();

  const [code, setCode] = useState<string | null>(null);
  const [link, setLink] = useState<string | null>(null);
  const [emailInviteLink, setEmailInviteLink] = useState<string | null>(null);
  const [inviteEmail, setInviteEmail] = useState("");
  const [emailNotice, setEmailNotice] = useState("");
  const [sendingEmail, setSendingEmail] = useState(false);
  const [qrSvg, setQrSvg] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [isReadOnly, setIsReadOnly] = useState(readOnly);

  const copy = isDutch
    ? {
        title: "Uitnodiging",
        subtitle: "Scan de QR-code of typ de code handmatig.",
        codeLabel: "Code",
        copyLink: "Uitnodigingslink kopiëren",
        copied: "Gekopieerd!",
        regenerate: "Nieuwe code genereren",
        loading: "Code genereren...",
        failed: "Kon geen code genereren",
        sessionExpired: "Je sessie is verlopen. Log opnieuw in en probeer het nog eens.",
        retry: "Opnieuw proberen",
        copyFailed: "Kopiëren niet gelukt",
        emailLabel: "Uitnodigen via e-mail",
        sendEmail: "Uitnodiging versturen",
        sendingEmail: "Versturen...",
        emailSent: "Uitnodiging verstuurd.",
        emailFallback: "E-mail niet verstuurd. Kopieer de persoonlijke link en deel die zelf.",
        close: "Sluiten",
        steps: "Deel de link of code. Uitnodigingen per e-mail zijn persoonlijk, verlopen na 7 dagen en geven na acceptatie direct toegang tot de gedeelde bandgegevens.",
      }
    : {
        title: "Invite",
        subtitle: "Scan the QR code or type the code by hand.",
        codeLabel: "Code",
        copyLink: "Copy invite link",
        copied: "Copied!",
        regenerate: "Generate new code",
        loading: "Generating code...",
        failed: "Could not generate a code",
        sessionExpired: "Your session expired. Sign in again and try once more.",
        retry: "Try again",
        copyFailed: "Could not copy",
        emailLabel: "Invite by email",
        sendEmail: "Send invitation",
        sendingEmail: "Sending...",
        emailSent: "Invitation sent.",
        emailFallback: "Email was not sent. Copy the personal link and share it yourself.",
        close: "Close",
        steps: "Share the link or code. Email invitations are personal, expire after 7 days, and grant access to shared band data as soon as they are accepted.",
      };

  const fetchInvite = useCallback(
    async (mode: "initial" | "regenerate") => {
      setLoading(true);
      setError("");
      try {
        const token = await getAccessToken();
        if (!token) throw new Error(copy.sessionExpired);

        // Regeneration has its own endpoint so the old code is invalidated
        // server-side rather than being reused.
        const url =
          mode === "regenerate"
            ? `/api/bands/${bandId}/regenerate-invite`
            : "/api/bands/invite";
        const res = await fetch(url, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(mode === "regenerate" ? {} : { bandId }),
        });
        const body = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(body.error || copy.failed);
        if (body.readOnly !== undefined) {
          setIsReadOnly(Boolean(body.readOnly));
        }

        const nextCode = String(body.code || "").toUpperCase();
        if (!CODE_PATTERN.test(nextCode)) throw new Error(copy.failed);
        setCode(nextCode);
        setLink(String(body.link));

        // Only ever encode a validated code plus a fixed origin, never raw input.
        const svg = await QRCode.toString(String(body.link), {
          type: "svg",
          margin: 1,
          width: 220,
          errorCorrectionLevel: "M",
          color: { dark: "#0f172a", light: "#ffffff" },
        });
        setQrSvg(svg);
      } catch (err) {
        setError(err instanceof Error ? err.message : copy.failed);
        setQrSvg(null);
      } finally {
        setLoading(false);
      }
    },
    [bandId, getAccessToken, copy.failed, copy.sessionExpired]
  );

  useEffect(() => {
    void fetchInvite("initial");
  }, [fetchInvite]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function handleCopy() {
    const value = emailInviteLink || link;
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError(copy.copyFailed);
    }
  }

  async function handleEmailInvite() {
    setSendingEmail(true);
    setError("");
    setEmailNotice("");
    try {
      const token = await getAccessToken();
      if (!token) throw new Error(copy.sessionExpired);
      const response = await fetch("/api/bands/email-invite", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ bandId, email: inviteEmail }),
      });
      const body = await response.json().catch(() => ({}));
      if (body.link) setEmailInviteLink(String(body.link));
      if (body.emailSent) {
        setEmailNotice(copy.emailSent);
      } else {
        setEmailNotice(copy.emailFallback);
      }
      if (response.status !== 201 && response.status !== 502) {
        throw new Error(body.error || copy.failed);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : copy.failed);
    } finally {
      setSendingEmail(false);
    }
  }
return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 backdrop-blur-md sm:items-center sm:px-4 sm:py-4 modal-backdrop-enter"
      onClick={onClose}
      data-testid="band-invite-backdrop"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={copy.title}
        data-testid="band-invite-modal"
        onClick={(e) => e.stopPropagation()}
        className={`modal-sheet-mobile ${AI_SHEET} max-h-[92vh] w-full overflow-y-auto overflow-x-hidden rounded-t-2xl border border-slate-200/60 bg-white/95 shadow-2xl backdrop-blur dark:border-slate-700/60 dark:bg-slate-900/95 sm:max-w-md sm:rounded-2xl modal-content-enter`}
      >
        <div className="flex items-start gap-3 border-b border-slate-200/70 px-4 py-3 dark:border-slate-700/60">
          <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">
            <Icons.Plus className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h2
              className={`${AI_BOX_TEXT} text-base font-semibold text-slate-900 dark:text-white`}
            >
              {copy.title}
            </h2>
            <p
              className={`${AI_BOX_TEXT} mt-0.5 text-xs text-slate-500 dark:text-slate-400`}
            >
              {bandName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.close}
            data-testid="band-invite-close"
            className="shrink-0 rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Icons.X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 px-4 py-4">
          {loading ? (
            <p className="flex items-center justify-center gap-2 py-6 text-sm text-slate-500">
              <Icons.Spinner className="h-4 w-4 animate-spin" />
              {copy.loading}
            </p>
          ) : error ? (
            <div className="space-y-3">
              <p
                role="alert"
                data-testid="band-invite-error"
                className={`${AI_BOX} rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700 dark:bg-red-950/30 dark:text-red-400`}
              >
                {error}
              </p>
              <button
                type="button"
                onClick={() => void fetchInvite("initial")}
                className="touch-target flex min-h-[44px] w-full items-center justify-center rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {copy.retry}
              </button>
            </div>
          ) : (
            <>
              <div className="flex flex-col items-center gap-3">
                {qrSvg && (
                  <div
                    data-testid="band-invite-qr"
                    aria-label={isDutch ? "QR-code" : "QR code"}
                    className="rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-700"
                    // SVG produced locally by `qrcode` from a validated invite
                    // link; no user-controlled markup reaches this string.
                    dangerouslySetInnerHTML={{ __html: qrSvg }}
                  />
                )}
                <div className="text-center">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    {copy.codeLabel}
                  </p>
                  <p
                    data-testid="band-invite-code"
                    className="font-mono text-2xl font-bold tracking-[0.3em] text-slate-900 dark:text-white"
                  >
                    {code}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => void handleCopy()}
                data-testid="band-invite-copy"
                className="touch-target flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 dark:bg-white dark:text-slate-900"
              >
                {copied ? (
                  <Icons.Check className="h-4 w-4" />
                ) : (
                  <Icons.Copy className="h-4 w-4" />
                )}
                {copied ? copy.copied : copy.copyLink}
              </button>

              {!isReadOnly && (
                <div className="space-y-2 border-t border-slate-200 pt-4 dark:border-slate-700">
                  <label
                    htmlFor="band-invite-email"
                    className="block text-xs font-medium uppercase tracking-wide text-slate-500"
                  >
                    {copy.emailLabel}
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="band-invite-email"
                      data-testid="band-invite-email"
                      type="email"
                      value={inviteEmail}
                      onChange={(event) => setInviteEmail(event.target.value)}
                      placeholder="bandmate@example.com"
                      className="min-w-0 flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => void handleEmailInvite()}
                      disabled={!inviteEmail.trim() || sendingEmail}
                      aria-busy={sendingEmail}
                      data-testid="band-invite-email-send"
                      className="touch-target rounded-xl bg-brand-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-40"
                    >
                      {sendingEmail ? (
                        <>
                          <Icons.Spinner className="mr-1 inline h-4 w-4 animate-spin" />
                          {copy.sendingEmail}
                        </>
                      ) : copy.sendEmail}
                    </button>
                  </div>
                  {emailNotice && (
                    <p role="status" aria-live="polite" data-testid="band-invite-email-notice" className="text-xs text-slate-600 dark:text-slate-300">
                      {emailNotice}
                    </p>
                  )}
                </div>
              )}

              {!isReadOnly && (
                <button
                  type="button"
                  onClick={() => void fetchInvite("regenerate")}
                  data-testid="band-invite-regenerate"
                  className="touch-target flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Icons.Refresh className="h-4 w-4" />
                  {copy.regenerate}
                </button>
              )}

              <p className={`${AI_BOX_TEXT} text-xs text-slate-500 dark:text-slate-400`}>
                {copy.steps}
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}