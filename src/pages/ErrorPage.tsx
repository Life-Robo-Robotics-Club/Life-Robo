import type { ComponentProps } from "react";
import { isRouteErrorResponse, useRouteError } from "react-router";
import { Button } from "@astryxdesign/core/Button";
import { usePageMeta } from "@/lib/seo";
import { Refresh } from "@/components/icons";

/** Route error element. Rendered outside the site layout, so it is self-contained. */
export default function ErrorPage() {
  const error = useRouteError();
  usePageMeta("Something went wrong");

  let heading = "Something went wrong";
  let detail = "An unexpected error stopped this page from loading. Please try again.";
  if (isRouteErrorResponse(error)) {
    if (error.status === 404) {
      heading = "Page not found";
      detail = "The page you were looking for doesn't exist or has moved.";
    } else {
      heading = `Error ${error.status}`;
      detail = error.statusText || detail;
    }
  } else if (error instanceof Error && /dynamically imported module|Loading chunk|Failed to fetch/i.test(error.message)) {
    detail = "A newer version of the site is available, or your connection dropped. Reloading should fix it.";
  }

  if (import.meta.env.DEV && error) console.error(error);

  return (
    <main id="main" className="flex min-h-screen items-center bg-canvas px-4 py-24 text-fg">
      <div className="mx-auto w-full max-w-xl text-center" role="alert">
        <p className="eyebrow mb-4">Life Robo</p>
        <h1 className="headline">{heading}</h1>
        <p className="mx-auto mt-5 max-w-md text-lg text-muted">{detail}</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Button variant="primary" onClick={() => window.location.reload()} icon={<Refresh size={18} />} label="Try again" />
          <Button href="/" as={FullPageLink} variant="ghost" label="Go home" />
        </div>
      </div>
    </main>
  );
}

/** After an error, "Go home" loads the page fresh instead of reusing the broken router state. */
function FullPageLink(props: ComponentProps<"a">) {
  return <a {...props} />;
}
