import type { ComponentProps, ReactNode } from "react";
import { Link } from "react-router";
import { Theme } from "@astryxdesign/core/theme";
import { LinkProvider } from "@astryxdesign/core/Link";
import { liferoboTheme } from "@/themes/liferobo/liferobo";
import "@/themes/liferobo/liferobo.css";
import { useTheme } from "./theme";
import { isExternal } from "./format";

type AnchorProps = Omit<ComponentProps<"a">, "href"> & { href?: string; to?: string };

/**
 * The link component every Astryx Button/Link with an `href` renders through. In-app paths go
 * through the router; web links and worker-served paths (/media/… uploads, /api/… exports) are
 * plain anchors.
 */
function RouterLink({ href, to, ...rest }: AnchorProps) {
  const h = to ?? href ?? "";
  if (isExternal(h) || h.startsWith("/media/") || h.startsWith("/api/") || h.startsWith("data:") || h.startsWith("#")) return <a href={h} {...rest} />;
  return <Link to={h} {...rest} />;
}

/** Astryx theme (Life Robo tokens) in the visitor's light/dark mode, plus router-aware links. */
export function AstryxRoot({ children }: { children: ReactNode }) {
  const { theme } = useTheme();
  return (
    <Theme theme={liferoboTheme} mode={theme}>
      <LinkProvider component={RouterLink}>{children}</LinkProvider>
    </Theme>
  );
}
