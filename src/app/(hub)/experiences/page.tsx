"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Bookmark, Heart, MapPin, Sparkles } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { chronicles } from "@/src/data/musafir";

export default function ExperiencesPage() {
    const [selectedImage, setSelectedImage] = useState<string | null>(null);

    return (
        <div className="space-y-8">
            <div className="relative overflow-hidden rounded-[2rem] border border-[#3E2723]/[0.08] bg-white/60 p-6 shadow-[0_24px_70px_rgba(30,20,10,0.06)] backdrop-blur-md sm:p-8">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <p className="mb-3 font-mono text-xs uppercase tracking-[0.35em] text-[#C85A32]">Chronicles</p>
                        <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#2E241B] sm:text-4xl">
                            A magazine of roads, pauses, and the stories travelers keep.
                        </h1>
                    </div>
                    <div className="rounded-full border border-[#3E2723]/[0.08] bg-[#F4F1EA] px-4 py-2 text-sm text-[#3E2723]">
                        2 featured journals
                    </div>
                </div>
            </div>

            <div className="space-y-6">
                {chronicles.map((chronicle, index) => (
                    <motion.article
                        key={chronicle.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.08 }}
                        className="overflow-hidden rounded-[2rem] border border-[#3E2723]/[0.08] bg-white/70 shadow-[0_24px_80px_rgba(30,20,10,0.08)] backdrop-blur-md"
                    >
                        <div className="relative h-72 overflow-hidden sm:h-80">
                            <Image
                                src={chronicle.image}
                                alt={chronicle.title}
                                fill
                                priority={index === 0}
                                loading={index === 0 ? "eager" : undefined}
                                className="object-cover transition duration-700 hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#3E2723]/75 via-[#3E2723]/20 to-transparent" />
                            <div className="absolute left-0 top-0 m-6 rounded-full border border-white/30 bg-white/20 px-4 py-2 text-xs uppercase tracking-[0.3em] text-white backdrop-blur-sm">
                                {chronicle.location}
                            </div>
                        </div>

                        <div className="grid gap-8 p-6 sm:p-8 md:grid-cols-1 lg:grid-cols-[1.2fr_0.8fr]">
                            <div>
                                <div className="mb-4 flex flex-wrap gap-2">
                                    {chronicle.tags.map((tag) => (
                                        <span key={tag} className="rounded-full border border-[#2C3E2D]/15 bg-[#F4F1EA] px-3 py-1 text-xs uppercase tracking-[0.25em] text-[#2C3E2D]">
                                            {tag}
                                        </span>
                                    ))}
                                </div>

                                <h2 className="font-serif text-2xl font-semibold text-[#2E241B] sm:text-3xl">{chronicle.title}</h2>
                                <p className="mt-4 max-w-2xl text-lg leading-8 text-[#1A261B]/75">{chronicle.excerpt}</p>

                                <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-[#1A261B]/70">
                                    <div className="flex items-center gap-2">
                                        <MapPin size={16} className="text-[#C85A32]" />
                                        <span>{chronicle.coordinates}</span>
                                    </div>
                                    <span>{chronicle.readTime}</span>
                                    <span>By {chronicle.author.name}</span>
                                </div>

                                <div className="mt-7 space-y-4 text-base leading-8 text-[#1A261B]/75">
                                    {chronicle.content.map((paragraph) => (
                                        <p key={paragraph}>{paragraph}</p>
                                    ))}
                                </div>
                            </div>

                            <div className="rounded-[1.5rem] border border-[#3E2723]/[0.08] bg-[#F4F1EA] p-5">
                                <div className="flex items-center gap-3">
                                    <Image
                                        src={chronicle.author.avatar}
                                        alt={chronicle.author.name}
                                        width={56}
                                        height={56}
                                        className="rounded-full object-cover"
                                        style={{ width: 56, height: 56 }}
                                    />
                                    <div>
                                        <p className="font-semibold text-[#1A261B]">{chronicle.author.name}</p>
                                        <p className="text-sm text-[#1A261B]/70">{chronicle.author.role}</p>
                                    </div>
                                </div>

                                <div className="mt-6 space-y-3 text-sm text-[#1A261B]/70">
                                    <div className="flex items-center justify-between rounded-2xl bg-white/70 px-4 py-3">
                                        <span>EXIF</span>
                                        <span className="font-semibold text-[#2C3E2D]">ISO 100 · 24mm</span>
                                    </div>
                                    <div className="flex items-center justify-between rounded-2xl bg-white/70 px-4 py-3">
                                        <span>Light</span>
                                        <span className="font-semibold text-[#2C3E2D]">Golden hour</span>
                                    </div>
                                    <div className="flex items-center justify-between rounded-2xl bg-white/70 px-4 py-3">
                                        <span>Weather</span>
                                        <span className="font-semibold text-[#2C3E2D]">Clear, cool</span>
                                    </div>
                                </div>

                                <div className="mt-6 flex items-center justify-between">
                                    <button
                                        onClick={() => setSelectedImage(chronicle.image)}
                                        className="inline-flex items-center gap-2 rounded-full bg-[#3E2723] px-4 py-2 text-sm font-semibold uppercase tracking-[0.2em] text-[#F4F1EA] transition hover:bg-[#5D4037]"
                                    >
                                        <Sparkles size={14} />
                                        Open image
                                    </button>
                                    <div className="flex items-center gap-3 text-[#1A261B]/70">
                                        <button className="rounded-full border border-[#2C3E2D]/15 bg-white/70 p-2 transition hover:text-[#C85A32]">
                                            <Heart size={16} />
                                        </button>
                                        <button className="rounded-full border border-[#2C3E2D]/15 bg-white/70 p-2 transition hover:text-[#C85A32]">
                                            <Bookmark size={16} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.article>
                ))}
            </div>

            <AnimatePresence>
                {selectedImage ? (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-[#3E2723]/80 p-4 backdrop-blur-sm"
                        onClick={() => setSelectedImage(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.94, y: 12 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.94, y: 12 }}
                            className="relative aspect-[4/3] w-full max-w-4xl overflow-hidden rounded-[2rem]"
                            onClick={(event) => event.stopPropagation()}
                        >
                            <Image src={selectedImage} alt="Selected travel image" fill sizes="(max-width: 896px) 100vw, 896px" className="object-cover" />
                        </motion.div>
                    </motion.div>
                ) : null}
            </AnimatePresence>
        </div>
    );
}
