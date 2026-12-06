import { useTheme } from "@/lib/theme";
import { cx } from "@/lib/format";
import { Moon, Sun } from "./icons";

/** Sun/moon button. Shows the theme you'd switch TO, which is the common convention. */
export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggle } = useTheme();
  const toLight = theme === "dark";
  return (
    <button
      type="button"
      onClick={toggle}
      className={cx("flex h-10 w-10 items-center justify-center rounded-full text-muted transition-colors hover:bg-overlay/10 hover:text-fg", className)}
      aria-label={toLight ? "Switch to light mode" : "Switch to dark mode"}
      title={toLight ? "Light mode" : "Dark mode"}
    >
      {toLight ? <Sun size={19} /> : <Moon size={19} />}
    </button>
  );
}
