import { Link } from "react-router";
import { usePageMeta } from "@/lib/seo";
import { ArrowRight } from "@/components/icons";
import { Block } from "@/components/ui";
import { Figure } from "@/components/Figure";

export default function NotFound({ what }: { what?: string }) {
  usePageMeta("Page not found", "The page you were looking for doesn't exist.");
  return (
    <section className="flex min-h-[80vh] items-center pb-24 pt-36" aria-labelledby="nf-title">
      <div className="container-x text-center">
        <Block>
          <Figure name="plug" width={220} className="mx-auto" />
          <p className="part-no mt-2" aria-hidden="true">
            ERR-404
          </p>
          <h1 id="nf-title" className="title mt-4">
            {what ? `We couldn't find that ${what}` : "This page wandered off the circuit"}
          </h1>
          <p className="mx-auto mt-4 max-w-md text-muted">
            The link may be broken or the page may have moved. Let's get you back on track.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link to="/" className="btn btn-primary">
              Back to home
            </Link>
            <Link to="/events" className="btn btn-ghost">
              See events <ArrowRight size={18} />
            </Link>
          </div>
        </Block>
      </div>
    </section>
  );
}
