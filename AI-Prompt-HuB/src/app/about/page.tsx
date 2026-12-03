import type { Metadata } from "next";
import Link from "next/link";
import {
  Globe,
  Github,
  Linkedin,
  Mail,
  MessageCircle,
  ExternalLink,
  ShieldCheck,
  Terminal,
  Code2,
  Sparkles,
  Award,
  Layers,
  Flame,
} from "lucide-react";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "About Pritom Siddique (PritomX) · PritomX HuB",
  description:
    "Pritom Siddique (PritomX) - Cyber Full Stack Developer, Security Researcher, Bug Hunter & AI Prompt Engineer. Explore his profile, social links & ecosystem.",
  path: "/about",
});

export default function AboutPage() {
  const socialLinks = [
    {
      name: "GitHub",
      url: "http://github.com/pritomit",
      icon: <Github className="w-4 h-4 text-emerald-400" />,
      label: "@pritomit",
      badgeColor: "bg-zinc-800/80 border-zinc-700 hover:border-emerald-500",
    },
    {
      name: "Portfolio Website",
      url: "http://pritomsiddique7.free.nf",
      icon: <Globe className="w-4 h-4 text-cyan-400" />,
      label: "pritomsiddique7.free.nf",
      badgeColor: "bg-zinc-800/80 border-zinc-700 hover:border-cyan-500",
    },
    {
      name: "LinkedIn",
      url: "https://www.linkedin.com/in/pritom-siddique-308623294",
      icon: <Linkedin className="w-4 h-4 text-blue-400" />,
      label: "Pritom Siddique",
      badgeColor: "bg-zinc-800/80 border-zinc-700 hover:border-blue-500",
    },
    {
      name: "WhatsApp",
      url: "https://wa.me/8801410174077",
      icon: <MessageCircle className="w-4 h-4 text-green-400" />,
      label: "+8801410174077",
      badgeColor: "bg-zinc-800/80 border-zinc-700 hover:border-green-500",
    },
    {
      name: "Messenger",
      url: "https://m.me/pritom.it",
      icon: <MessageCircle className="w-4 h-4 text-sky-400" />,
      label: "m.me/pritom.it",
      badgeColor: "bg-zinc-800/80 border-zinc-700 hover:border-sky-500",
    },
    {
      name: "Facebook",
      url: "https://www.facebook.com/pritomit",
      icon: <Globe className="w-4 h-4 text-blue-500" />,
      label: "facebook.com/pritomit",
      badgeColor: "bg-zinc-800/80 border-zinc-700 hover:border-blue-600",
    },
    {
      name: "Gmail / Email",
      url: "mailto:pritomsiddique@gmail.com",
      icon: <Mail className="w-4 h-4 text-red-400" />,
      label: "pritomsiddique@gmail.com",
      badgeColor: "bg-zinc-800/80 border-zinc-700 hover:border-red-500",
    },
    {
      name: "Google Bug Hunters",
      url: "https://bughunters.google.com/profile/c7673af4-977d-4b4a-9ad3-1433aba9f050",
      icon: <ShieldCheck className="w-4 h-4 text-yellow-400" />,
      label: "Bug Hunter Profile",
      badgeColor: "bg-zinc-800/80 border-zinc-700 hover:border-yellow-500",
    },
    {
      name: "Dev.to Articles",
      url: "https://dev.to/pritomit",
      icon: <Code2 className="w-4 h-4 text-slate-300" />,
      label: "dev.to/pritomit",
      badgeColor: "bg-zinc-800/80 border-zinc-700 hover:border-zinc-500",
    },
    {
      name: "CodePen",
      url: "https://codepen.io/Pritom-Siddique",
      icon: <Terminal className="w-4 h-4 text-purple-400" />,
      label: "codepen.io/Pritom-Siddique",
      badgeColor: "bg-zinc-800/80 border-zinc-700 hover:border-purple-500",
    },
    {
      name: "Personal Blog 1",
      url: "https://pritomsiddique.blogspot.com",
      icon: <Globe className="w-4 h-4 text-orange-400" />,
      label: "pritomsiddique.blogspot.com",
      badgeColor: "bg-zinc-800/80 border-zinc-700 hover:border-orange-500",
    },
    {
      name: "Tech Blog 2",
      url: "https://morningstar6488.blogspot.com",
      icon: <Globe className="w-4 h-4 text-amber-400" />,
      label: "morningstar6488.blogspot.com",
      badgeColor: "bg-zinc-800/80 border-zinc-700 hover:border-amber-500",
    },
  ];

  const badges = [
    { label: "Cyber Full Stack Developer", color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" },
    { label: "Bug Hunter & Ethical Hacker", color: "bg-cyan-500/10 text-cyan-400 border-cyan-500/30" },
    { label: "Security Researcher", color: "bg-amber-500/10 text-amber-400 border-amber-500/30" },
    { label: "Digital Marketing Specialist", color: "bg-purple-500/10 text-purple-400 border-purple-500/30" },
    { label: "AI & Prompt Engineer", color: "bg-indigo-500/10 text-indigo-400 border-indigo-500/30" },
    { label: "Chittagong, Bangladesh 🇧🇩", color: "bg-rose-500/10 text-rose-400 border-rose-500/30" },
  ];

  return (
    <div className="container max-w-4xl py-12 px-4 sm:px-6">
      {/* Hero Profile Card */}
      <div className="relative rounded-2xl border border-zinc-800 bg-gradient-to-b from-zinc-900/90 via-zinc-950 to-zinc-900 p-6 md:p-10 shadow-2xl overflow-hidden mb-12">
        {/* Neon Backlight */}
        <div className="absolute -top-24 -left-24 w-72 h-72 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
          {/* Main User Avatar */}
          <div className="relative group shrink-0">
            <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-emerald-500 via-cyan-500 to-indigo-600 opacity-75 blur group-hover:opacity-100 transition duration-500 animate-pulse" />
            <div className="relative w-36 h-36 md:w-44 md:h-44 rounded-2xl overflow-hidden border-2 border-zinc-700 bg-zinc-900 shadow-xl flex items-center justify-center">
              <img
                src="https://i.postimg.cc/Vk1HSyz9/IMG-20260919-132649.png"
                alt="Pritom Siddique"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Bio Details */}
          <div className="text-center md:text-left flex-1 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <Sparkles className="w-3.5 h-3.5" /> PritomX HuB Creator &amp; Founder
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Pritom Siddique <span className="text-emerald-400">(PritomX)</span>
            </h1>

            <p className="text-base text-zinc-300 font-mono">
              Build secure. Code scalable. Market smart.
            </p>

            <p className="text-sm text-zinc-400 leading-relaxed max-w-xl">
              Hello! I am Pritom Siddique, a passionate Cyber Full Stack Developer, Security Researcher, and AI Explorer based in Chittagong, Bangladesh. Creator of <strong className="text-emerald-400">PritomX HuB</strong> — a curated, powerful, and bilingual AI prompt &amp; tools library where prompt titles and guidelines are in Bengali, while core execution prompts are in English.
            </p>

            {/* Badges */}
            <div className="flex flex-wrap justify-center md:justify-start gap-2 pt-2">
              {badges.map((b, idx) => (
                <span
                  key={idx}
                  className={`text-xs px-2.5 py-1 rounded-md border font-medium ${b.color}`}
                >
                  {b.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Visual Banners / Tech GIF Showcase */}
      <section className="mb-12 space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2 text-white">
          <Flame className="w-5 h-5 text-orange-500" /> PritomX Visual Studio &amp; Tech Stream
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl overflow-hidden border border-zinc-800 bg-zinc-950 p-2 shadow hover:border-emerald-500/50 transition">
            <img
              src="https://i.postimg.cc/52JpZFMw/Start-Full.gif"
              alt="Start Full Animation"
              className="w-full h-48 sm:h-56 object-cover rounded-lg"
            />
            <p className="text-xs text-center text-zinc-400 mt-2 font-mono">Start-Full Studio Flow</p>
          </div>
          <div className="rounded-xl overflow-hidden border border-zinc-800 bg-zinc-950 p-2 shadow hover:border-cyan-500/50 transition">
            <img
              src="https://i.postimg.cc/3NLzz8b6/Starter.gif"
              alt="Starter Flow Animation"
              className="w-full h-48 sm:h-56 object-cover rounded-lg"
            />
            <p className="text-xs text-center text-zinc-400 mt-2 font-mono">Starter Cyber Engine</p>
          </div>
        </div>
      </section>

      {/* Social & Contact Ecosystem */}
      <section className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold flex items-center gap-2 text-white">
            <Layers className="w-5 h-5 text-cyan-400" /> Connect with PritomX (Socials &amp; Profiles)
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
          {socialLinks.map((item, index) => (
            <a
              key={index}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center justify-between p-3.5 rounded-xl border transition-all duration-200 ${item.badgeColor} group`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2 rounded-lg bg-zinc-900 border border-zinc-700/50 group-hover:scale-110 transition shrink-0">
                  {item.icon}
                </div>
                <div className="truncate">
                  <div className="text-xs font-semibold text-zinc-200 group-hover:text-white">
                    {item.name}
                  </div>
                  <div className="text-[11px] text-zinc-400 truncate font-mono">
                    {item.label}
                  </div>
                </div>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-zinc-500 group-hover:text-emerald-400 shrink-0 ml-2" />
            </a>
          ))}
        </div>
      </section>

      {/* Vision & Bengali Prompt Philosophy */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6 md:p-8 space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2 text-emerald-400">
          <Award className="w-5 h-5" /> PritomX HuB এর নিয়ম ও বাংলা প্রম্পট দর্শন
        </h2>
        <div className="text-sm text-zinc-300 space-y-3 leading-relaxed">
          <p>
            <strong>PritomX HuB</strong> এ প্রতিটি প্রম্পটের কাঠামোগত নিয়ম:
          </p>
          <div className="grid sm:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-950/60">
              <h3 className="font-semibold text-emerald-300 mb-1">১. প্রম্পট টাইটেল ও নির্দেশনা (বাংলা)</h3>
              <p className="text-xs text-zinc-400">
                প্রম্পটটির টাইটেল এবং ব্যবহারকারী বা এআই-এর জন্য পালনীয় নির্দেশনা বার্তা ও সারাংশ সম্পূর্ণ মাতৃভাষা বাংলায় থাকবে।
              </p>
            </div>
            <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-950/60">
              <h3 className="font-semibold text-cyan-300 mb-1">২. মূল প্রম্পট বডি (ENGLISH)</h3>
              <p className="text-xs text-zinc-400">
                আন্তর্জাতিক এলএলএম (ChatGPT, Claude, Gemini) থেকে সর্বোচ্চ নির্ভুল ও স্ট্যান্ডার্ড কোড/রেসপন্স পাওয়ার জন্য মূল Prompt Body ইংরেজিতে (ENGLISH) এক্সিকিউট হবে।
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
