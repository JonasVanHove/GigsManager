import { describe, expect, it } from "vitest";
import {
  getAuthSignupEmailRedirect,
  getInviteAuthAccountUrl,
} from "@/lib/invite-auth-redirect";

describe("invite signup return path", () => {
  it.each([
    ["personal-token", "", "/join?token=personal-token"],
    ["", "ABC234", "/join?code=ABC234"],
  ])("keeps the invite in the auth page's next parameter", (token, code, expectedPath) => {
    const authUrl = new URL(
      getInviteAuthAccountUrl(token, code),
      "https://app.example.test"
    );
    const returnTo = authUrl.searchParams.get("next");

    expect(authUrl.pathname).toBe("/");
    expect(authUrl.searchParams.get("auth")).toBe("1");
    expect(returnTo).toBe(expectedPath);
    expect(getAuthSignupEmailRedirect(returnTo!, authUrl.origin)).toBe(
      `https://app.example.test${expectedPath}`
    );
  });

  it("falls back to the app for external redirect targets", () => {
    expect(
      getAuthSignupEmailRedirect("//attacker.example/path", "https://app.example.test")
    ).toBe("https://app.example.test/app");
    expect(
      getAuthSignupEmailRedirect("https://attacker.example/path", "https://app.example.test")
    ).toBe("https://app.example.test/app");
  });
});
