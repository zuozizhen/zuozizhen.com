import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { useDispenser } from "@/components/dispenser/DispenserShell";
import {
  PerforationRule,
  SlipBand,
  SlipContactStub,
  SlipMetaHeader,
} from "@/components/dispenser/PaperPrimitives";
import { playTactileSound } from "@/components/dispenser/tactileAudio";
import { getBlogBySlug } from "@/lib/content";
import { getRecentBlogList } from "@/lib/content-list";

export const Route = createFileRoute("/blog/$slug")({
  loader: ({ params }) => {
    const blog = getBlogBySlug(params.slug);
    if (!blog) throw notFound();

    const plainLen = blog.content.replace(/\s+/g, "").length;
    const readMinutes = Math.max(1, Math.round(plainLen / 420));

    const list = getRecentBlogList();
    const idx = list.findIndex((b) => b.slug === params.slug);
    const prevBlog = idx > 0 ? list[idx - 1] : null;
    const nextBlog = idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null;

    return { blog, readMinutes, prevBlog, nextBlog };
  },
  head: ({ loaderData }) => ({
    meta: [{ title: loaderData ? `${loaderData.blog.title} | 左子祯` : "文章 | 左子祯" }],
  }),
  component: BlogDetailPage,
});

function BlogDetailPage() {
  const { blog, readMinutes, prevBlog, nextBlog } = Route.useLoaderData();
  const { serialFormatted } = useDispenser();

  const askAiAboutPost = () => {
    playTactileSound("switch");
    const q = `聊聊你的文章《${blog.title}》里的核心观点`;
    window.location.href = `/terminal?q=${encodeURIComponent(q)}`;
  };

  return (
    <>
      <SlipBand isFirst>
        <SlipMetaHeader
          backTo="/blog"
          backLabel="文章目录"
          title={blog.title}
          subtitle={`${blog.formattedDate} · 约 ${readMinutes} 分钟阅读`}
          serialFormatted={serialFormatted}
        />

        {blog.image ? (
          <div className="mt-5 rounded-[10px] p-1.5 bg-white shadow-[0_2px_8px_rgba(0,0,0,0.05),0_0_0_1px_rgba(0,0,0,0.065)]">
            <img
              src={blog.image}
              alt={blog.title}
              className="w-full rounded-[6px] object-cover max-h-[320px]"
            />
          </div>
        ) : null}
      </SlipBand>

      <PerforationRule />

      <SlipBand>
        <div
          className="prose max-w-none slip-prose"
          dangerouslySetInnerHTML={{ __html: blog.renderedContent }}
        />
      </SlipBand>

      <PerforationRule />

      {/* Prev / Next Essay + AI Twin Discussion Tear-Off Navigation */}
      <SlipBand>
        <div className="space-y-3.5 text-[12.5px]">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              {prevBlog ? (
                <Link
                  to="/blog/$slug"
                  params={{ slug: prevBlog.slug }}
                  onClick={() => playTactileSound("switch")}
                  className="skeuo-key rounded-full px-3.5 py-1.5 text-[12px] text-[#1A1A18] max-w-[230px] truncate"
                  title={prevBlog.title}
                >
                  ← {prevBlog.title}
                </Link>
              ) : null}

              {nextBlog ? (
                <Link
                  to="/blog/$slug"
                  params={{ slug: nextBlog.slug }}
                  onClick={() => playTactileSound("switch")}
                  className="skeuo-key rounded-full px-3.5 py-1.5 text-[12px] text-[#1A1A18] max-w-[230px] truncate"
                  title={nextBlog.title}
                >
                  {nextBlog.title} →
                </Link>
              ) : null}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={askAiAboutPost}
                className="text-[12px] text-[#5C5A53] hover:text-[#1A1A18] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#2E9E5B]" />
                <span>与 AI 分身聊这篇 →</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playTactileSound("soft");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="font-mono-tech text-[11.5px] text-[#8E8C84] hover:text-[#1A1A18] cursor-pointer shrink-0"
              >
                回顶部 ↑
              </button>
            </div>
          </div>
        </div>
      </SlipBand>

      <PerforationRule />

      <SlipBand>
        <SlipContactStub showAiTelegraph={false} compact />
      </SlipBand>
    </>
  );
}
