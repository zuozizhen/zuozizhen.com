import { createFileRoute } from "@tanstack/react-router";
import { MinimalPage, MinimalSlotMeta, MinimalSpringList } from "@/components/minimal/MinimalShell";
import { resources } from "@/lib/resources";

export const Route = createFileRoute("/resource")({
  head: () => ({
    meta: [
      { title: "资源 | 左子祯" },
      { name: "description", content: "左子祯整理的极简模版与效率资源" },
    ],
  }),
  component: ResourcePage,
});

function ResourcePage() {
  return (
    <MinimalPage backTo="/" backLabel="左子祯">
      <div className="animate-minimal-enter mb-8 flex items-baseline justify-between">
        <h1 className="text-[17px] font-medium tracking-[-0.02em] text-[var(--m-fg)]">资源</h1>
        <span className="font-mono-tech text-[11.5px] text-[var(--m-fg-4)]">
          {resources.length}
        </span>
      </div>

      <MinimalSpringList className="animate-minimal-enter" delay={40}>
        {resources.map((item) => (
          <a
            key={item.title}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            data-spring-item
            className="group relative z-10 flex items-center justify-between gap-6 px-3 py-[11px]"
          >
            <span className="truncate text-[14.5px] text-[var(--m-fg)]">{item.title}</span>
            <MinimalSlotMeta text={item.badgeText} external />
          </a>
        ))}
      </MinimalSpringList>
    </MinimalPage>
  );
}
