import type { Viewport } from "next";
import Invitation from "@/components/Invitation";

// Tints the mobile browser bar to match the navy cardstock theme.
export const viewport: Viewport = {
  themeColor: "#1e2a44",
};

export default function Page() {
  return <Invitation />;
}
