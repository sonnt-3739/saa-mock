import { mkdirSync, writeFileSync } from "node:fs";
import { test as setup } from "@playwright/test";
import { signInTestUser } from "./sign-in-test-user";

export const STORAGE_STATE = "e2e/.auth/user.json";

setup("create signed-in session for the e2e user", async () => {
  const cookies = await signInTestUser();
  mkdirSync("e2e/.auth", { recursive: true });
  writeFileSync(STORAGE_STATE, JSON.stringify({ cookies, origins: [] }));
});
