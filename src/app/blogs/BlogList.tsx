'use client';

import { MachineHeader } from '@/components/machines/MachineHeader';
import Link from "next/link";
import { motion, AnimatePresence } from 'framer-motion';
import type { BlogMeta } from "@/lib/blogs";

export default function BlogList({ blogs }: { blogs: BlogMeta[] }) {
  return (
    <div className="relative z-[2] pb-24">
      <MachineHeader machine="lidar" eyebrow="CLUB BLOG" title="Latest Insights">
        <p>
            Articles, tutorials, and technical deep-dives from the Robotics Club at IIT Jodhpur.
          </p>
      </MachineHeader>
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6">

        {/* Blogs grid */}
        <AnimatePresence mode="wait">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            {blogs.map((blog, i) => (
              <motion.div
                key={blog.slug}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
              >
                <Link
                  href={`/blogs/${blog.slug}`}
                  className="wired group flex flex-col h-full rounded-2xl border border-white/10 bg-black/45 backdrop-blur-sm transition-transform duration-300 hover:-translate-y-1"
                >
                  {blog.thumbnail && (
                    <div className="relative w-full h-48 sm:h-56 overflow-hidden rounded-t-2xl bg-white/5 border-b border-white/8">
                      <img
                        loading="lazy"
                        decoding="async"
                        src={blog.thumbnail}
                        alt={blog.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                    </div>
                  )}

                  <div className="flex flex-col flex-grow p-7">
                    <time className="mb-3 px-2.5 py-1 inline-block w-fit rounded-full text-[11px] font-bold tracking-wider uppercase border bg-cyan-500/10 text-cyan-400 border-cyan-500/20">
                      {blog.date}
                    </time>
                    <h3 className="text-white font-bold text-2xl mb-3 leading-snug group-hover:text-cyan-400 transition-colors duration-200">
                      {blog.title}
                    </h3>
                    
                    {blog.excerpt && (
                      <p className="text-white/65 text-sm leading-relaxed mb-6 flex-grow">
                        {blog.excerpt}
                      </p>
                    )}

                    {/* Tags */}
                    {blog.tags && blog.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-5">
                        {blog.tags.map(tag => (
                          <span key={tag} className="px-2 py-0.5 rounded-full text-[11px] font-semibold border bg-white/5 text-white/65 border-white/10">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-auto pt-4 border-t border-white/6 flex items-center justify-between gap-4">
                      {blog.author ? (
                        <span className="text-xs text-white/65 uppercase tracking-wider font-bold">
                          {blog.author}
                        </span>
                      ) : (
                        <span />
                      )}
                      <span className="shrink-0 text-xs font-bold text-cyan-400 uppercase tracking-wider group-hover:translate-x-1 transition-transform duration-300">
                        Read more →
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
