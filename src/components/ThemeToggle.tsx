import { IconButton } from "@astryxdesign/core/IconButton";
import { useTheme } from "@/lib/theme";
import { Moon, Sun } from "./icons";

/** Sun/moon button. Shows the theme you'd switch TO, which is the common convention. */
export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggle } = useTheme();
  const toLight = theme === "dark";
  return (
    <IconButton
      variant="quiet"
      onClick={toggle}
      className={className}
      label={toLight ? "Switch to light mode" : "Switch to dark mode"}
      icon={toLight ? <Sun size={19} /> : <Moon size={19} />}
    />
  );
}
