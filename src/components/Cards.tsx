import { Link } from "react-router";
import { Card } from "@astryxdesign/core/Card";
import type { ClubEvent, Post, Project } from "@shared/types";
import { dateParts, fmtDate, fmtTime, partNo } from "@/lib/format";
import { ArrowRight, Calendar, Pin } from "./icons";
import { Img } from "./ui";

/** A whole card that is one link: the Link carries focus, the Astryx Card draws the surface. */
const LINK = "group block h-full rounded-[20px]";
const SURFACE = "flex h-full flex-col transition-colors group-hover:border-line-strong";

export function EventCard({ event, priority }: { event: ClubEvent; priority?: boolean }) {
  const d = dateParts(event.startsAt);
  return (
    <Link to={`/events/${event.slug}`} className={LINK}>
      <Card padding={0} className={SURFACE}>
        <div className="relative">
          <Img
            src={event.cover}
            alt={event.coverAlt || event.title}
            aspect="4/5"
            priority={priority}

          />
          <div className="glass absolute left-4 top-4 flex flex-col items-center rounded-2xl px-3 py-2 text-center leading-none">
            <span className="text-[22px] font-medium tabular-nums">{d.day}</span>
            <span className="mt-1 text-[12px] text-muted">{d.month} {d.year}</span>
          </div>
          {event.status === "upcoming" && (
            <span className="absolute right-4 top-4 rounded-full bg-accent-strong px-3 py-1 text-[12px] font-medium text-white">Upcoming</span>
          )}
        </div>
        <div className="flex flex-1 flex-col p-6">
          <p className="part-no">{partNo("WS", event.id)}</p>
          <h3 className="mt-2 text-[20px] font-medium leading-tight tracking-tight">{event.title}</h3>
          <p className="mt-2 line-clamp-3 text-[15px] text-muted">{event.summary}</p>
          <div className="mt-auto space-y-1 pt-5 text-[13px] text-dim">
            {event.venue && (
              <p className="flex items-center gap-2"><Pin size={14} /> {event.venue}</p>
            )}
            <p className="flex items-center gap-2"><Calendar size={14} /> {fmtDate(event.startsAt)} · {fmtTime(event.startsAt)}</p>
          </div>
        </div>
      </Card>
    </Link>
  );
}

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link to={`/projects/${project.slug}`} className={LINK}>
      <Card padding={0} className={SURFACE}>
        <Img src={project.cover} alt={project.coverAlt || project.title} aspect="4/3" />
        <div className="flex flex-1 flex-col p-6">
          <p className="flex items-baseline gap-3">
            <span className="part-no">{partNo("PRJ", project.id)}</span>
            {project.category && <span className="text-[14px] text-muted">{project.category}</span>}
          </p>
          <h3 className="mt-2 text-[20px] font-medium leading-tight tracking-tight">{project.title}</h3>
          <p className="mt-2 line-clamp-3 text-[15px] text-muted">{project.summary}</p>
          <span className="link mt-auto pt-5 text-[15px]">
            View project <ArrowRight size={16} />
          </span>
        </div>
      </Card>
    </Link>
  );
}

export function PostCard({ post }: { post: Post }) {
  return (
    <Link to={`/blog/${post.slug}`} className={LINK}>
      <Card padding={0} className={SURFACE}>
        <Img src={post.cover} alt={post.coverAlt || post.title} aspect="16/10" />
        <div className="flex flex-1 flex-col p-6">
          <p className="text-[13px] text-dim">{fmtDate(post.publishedAt)}</p>
          <h3 className="mt-2 text-[20px] font-medium leading-tight tracking-tight">{post.title}</h3>
          <p className="mt-2 line-clamp-3 text-[15px] text-muted">{post.excerpt}</p>
          <span className="link mt-auto pt-5 text-[15px]">
            Read more <ArrowRight size={16} />
          </span>
        </div>
      </Card>
    </Link>
  );
}
