import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { BlogMeta } from '@/lib/blogs';
import { Joint, PageHeader, Reveal, Section } from '@/components/brand/ui';

export default function BlogList({ blogs }: { blogs: BlogMeta[] }) {
  return (
    <>
      <PageHeader ground="paper" eyebrow="CLUB BLOG" title={<>Latest <b>Insights</b></>} part="type" gear={{ teeth: 8, at: 'left' }}>
        <p>Articles, tutorials, and technical deep-dives from the Robotics Club at IIT Jodhpur.</p>
      </PageHeader>

      <Section ground="visor" gear={{ teeth: 12, at: 'right' }}>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {blogs.map((blog, i) => (
            <Reveal key={blog.slug} index={i % 2}>
              <Link href={`/blogs/${blog.slug}`} className="slab flex h-full flex-col overflow-hidden rounded-l-[28px] rounded-r-none">
                {blog.thumbnail && (
                  <div className="h-52 w-full shrink-0 overflow-hidden border-b-2 border-black bg-white sm:h-60">
                    <img src={blog.thumbnail} alt={blog.title} className="h-full w-full object-cover" />
                  </div>
                )}
                <div className="flex flex-grow flex-col p-7 pb-9">
                  <time className="font-semibold">{blog.date}</time>
                  <h2 className="heavy mb-3 mt-2 text-2xl leading-tight">{blog.title}</h2>
                  {blog.excerpt && <p className="mb-6 leading-relaxed text-[var(--slab-soft)]">{blog.excerpt}</p>}
                  {blog.tags && blog.tags.length > 0 && (
                    <div className="mb-8 flex flex-wrap gap-1.5">
                      {blog.tags.map(tag => <span key={tag} className="chip">{tag}</span>)}
                    </div>
                  )}
                  <div className="mt-auto flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 pr-20">
                    <span>{blog.author}</span>
                    <span className="font-bold">Read more</span>
                  </div>
                </div>
                <Joint size={104} className="-bottom-5 -right-5"><ArrowRight className="size-6" /></Joint>
              </Link>
            </Reveal>
          ))}
        </div>
      </Section>
    </>
  );
}
