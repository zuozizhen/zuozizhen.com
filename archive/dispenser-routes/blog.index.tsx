import { Link, createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useDispenser } from "@/components/dispenser/DispenserShell";
import {
  PerforationRule,
  SlipBand,
  SlipContactStub,
  SlipMetaHeader,
} from "@/components/dispenser/PaperPrimitives";
import { playTactileSound } from "@/components/dispenser/tactileAudio";
import { getRecentBlogList } from "@/lib/content-list";

export const Route = createFileRoute("/blog/")({
  head: () => ({ meta: [{ title: "文章 | 左子祯" }] }),
  component: BlogIndexPage,
});

function groupBlogsByYear(blogs: ReturnType<typeof getRecentBlogList>) {
  const map = new Map<number, typeof blogs>();
  for (const blog of blogs) {
    const yr = blog.year || 2020;
    const list = map.get(yr) ?? [];
    list.push(blog);
    map.set(yr, list);
  }
  return Array.from(map.entries()).sort((a, b) => b[0] - a[0]);
}

function BlogIndexPage() {
  const { serialFormatted } = useDispenser();
  const [keyword, setKeyword] = useState("");
  const blogs = getRecentBlogList();

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    if (!q) return blogs;
    return blogs.filter(
      (b) => b.title.toLowerCase().includes(q) || b.snippet.toLowerCase().includes(q),
    );
  }, [blogs, keyword]);

  const grouped = useMemo(() => groupBlogsByYear(filtered), [filtered]);

  return (
    <>
      <SlipBand isFirst>
        <SlipMetaHeader
          title="文章与随笔"
          subtitle={`共收录 ${blogs.length} 篇关于产品、技术、阅读、影像与日常思考的记录`}
          serialFormatted={serialFormatted}
        />

        {/* Recessed Paper Search Trough */}
        <div className="mt-4 relative">
          <input
            type="search"
            placeholder="检索文章标题或关键词…"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="w-full rounded-[9px] bg-[#EFECE5] px-3.5 py-2 text-[13px] text-[#1A1A18] placeholder:text-[#9A988F] shadow-[inset_0_1.5px_3px_rgba(0,0,0,0.07),0_1px_0_#fff] outline-none focus:ring-1 focus:ring-black/20"
          />
          {keyword ? (
            <button
              type="button"
              onClick={() => {
                playTactileSound("tick");
                setKeyword("");
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#8A8880] hover:text-black cursor-pointer"
            >
              清除 ×
            </button>
          ) : null}
        </div>
      </SlipBand>

      <PerforationRule />

      <SlipBand>
        {grouped.length === 0 ? (
          <div className="py-8 text-center text-[13px] text-[#8A8880]">
            未检索到包含「{keyword}」的文章记录
          </div>
        ) : (
          <div className="space-y-8">
            {grouped.map(([year, items], gIdx) => (
              <section
                key={year}
                className={gIdx > 0 ? "pt-6 border-t border-dashed border-black/[0.09]" : ""}
              >
                <div className="grid grid-cols-1 sm:grid-cols-[54px_1fr] gap-2 sm:gap-5 items-baseline">
                  <h2 className="font-mono-tech text-[12.5px] text-[#9A988F] select-none">
                    {year}
                  </h2>

                  <ul className="divide-y divide-dashed divide-black/[0.07]">
                    {items.map((blog) => (
                      <li key={blog.slug}>
                        <Link
                          to="/blog/$slug"
                          params={{ slug: blog.slug }}
                          onPointerDown={() => playTactileSound("soft")}
                          className="py-2.5 flex items-baseline justify-between gap-4 group"
                        >
                          <span className="text-[14px] text-[#222220] group-hover:text-black group-hover:translate-x-0.5 transition-transform duration-150">
                            {blog.title}
                          </span>
                          <span className="font-mono-tech text-[11.5px] text-[#9A988F] shrink-0">
                            {blog.formattedDate.slice(5) || blog.formattedDate}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            ))}
          </div>
        )}
      </SlipBand>

      <PerforationRule />

      <SlipBand>
        <SlipContactStub showAiTelegraph={false} compact />
      </SlipBand>
    </>
  );
}
