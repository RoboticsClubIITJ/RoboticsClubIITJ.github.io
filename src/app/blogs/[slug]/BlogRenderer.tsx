'use client';

import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import { Courier_Prime } from "next/font/google";
import { ArrowLeft } from "lucide-react";
import type { Blog } from "@/lib/blogs";
import { Section } from "@/components/brand/ui";

const courier = Courier_Prime({ weight: ["400", "700"], subsets: ["latin"], variable: "--font-mono", display: "swap" });

export default function BlogRenderer({ blog }: { blog: Blog }) {
  return (
    <div className={courier.variable}>
      <Section ground="visor" rack={false} gear={{ teeth: 8, at: "right" }} className="pt-28 md:pt-36">
        <Link href="/blogs" className="link mb-8 inline-flex items-center gap-2 font-bold">
          <ArrowLeft className="size-4" /> Back to blogs
        </Link>
        <h1 className="heavy max-w-4xl text-[clamp(2.1rem,5.5vw,4rem)] leading-[1.08]">{blog.title}</h1>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <span className="font-bold">{blog.date}</span>
          {blog.author && <span>BY {blog.author}</span>}
          <div className="flex flex-wrap gap-1.5">
            {blog.tags?.map((t) => <span key={t} className="chip">{t}</span>)}
          </div>
        </div>
      </Section>

      <Section ground="paper" gear={{ teeth: 12, at: "left" }}>
        {/* Solid white behind the article, so no gear ever runs under long text. */}
        <div className="mx-auto max-w-3xl bg-white">
          <div className="prose prose-lg max-w-none break-words text-[#222]
            prose-headings:scroll-mt-24 prose-headings:font-bold prose-headings:text-black
            prose-h1:font-[family-name:var(--font-heavy)] prose-h1:font-normal prose-h2:font-[family-name:var(--font-heavy)] prose-h2:font-normal
            prose-a:text-black prose-a:underline prose-a:decoration-visor prose-a:decoration-[3px] prose-a:underline-offset-4 hover:prose-a:bg-eye
            prose-strong:text-black
            prose-code:bg-[#f1f1f1] prose-code:px-1.5 prose-code:py-0.5 prose-code:font-normal prose-code:text-black prose-code:before:content-none prose-code:after:content-none
            prose-pre:rounded-l-[20px] prose-pre:rounded-r-none prose-pre:bg-black prose-pre:text-white
            [&_code]:font-mono [&_pre]:font-mono [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-white
            prose-img:mx-auto prose-img:block prose-img:rounded-l-[20px] prose-img:rounded-r-none prose-img:border-2 prose-img:border-black
            prose-blockquote:rounded-l-[16px] prose-blockquote:border-0 prose-blockquote:bg-eye prose-blockquote:px-6 prose-blockquote:py-1 prose-blockquote:font-normal prose-blockquote:not-italic prose-blockquote:text-black
            prose-hr:border-t-2 prose-hr:border-black
            [&_table]:block [&_table]:overflow-x-auto"
          >
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeHighlight]}
              components={{
                a: ({ node, ...props }) => {
                  const href = props.href || "";
                  
                  // Check for YouTube links (watch, youtu.be, or playlist)
                  const isYouTube = href.includes("youtube.com/watch") || 
                                    href.includes("youtu.be/") || 
                                    href.includes("youtube.com/playlist");
                  
                  if (isYouTube && typeof props.children === 'string' && props.children.includes('http')) {
                    let embedUrl = "";
                    
                    if (href.includes("youtube.com/watch")) {
                      const url = new URL(href);
                      const videoId = url.searchParams.get("v");
                      if (videoId) embedUrl = `https://www.youtube.com/embed/${videoId}`;
                    } else if (href.includes("youtu.be/")) {
                      const videoId = href.split("youtu.be/")[1]?.split("?")[0];
                      if (videoId) embedUrl = `https://www.youtube.com/embed/${videoId}`;
                    } else if (href.includes("youtube.com/playlist")) {
                      const url = new URL(href);
                      const listId = url.searchParams.get("list");
                      if (listId) embedUrl = `https://www.youtube.com/embed/videoseries?list=${listId}`;
                    }

                    if (embedUrl) {
                      return (
                        <span className="my-8 aspect-video w-full overflow-hidden rounded-l-[20px] bg-black block relative">
                          <iframe
                            className="absolute top-0 left-0 w-full h-full"
                            src={embedUrl}
                            title="YouTube video player"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        </span>
                      );
                    }
                  }
                  
                  // Standard links (open in new tab if external)
                  const isExternal = href.startsWith("http");
                  return (
                    <a 
                      {...props} 
                      target={isExternal ? "_blank" : undefined}
                      rel={isExternal ? "noopener noreferrer" : undefined}
                    />
                  );
                }
              }}
            >
              {blog.content}
            </ReactMarkdown>
          </div>
        </div>
      </Section>
    </div>
  );
}
