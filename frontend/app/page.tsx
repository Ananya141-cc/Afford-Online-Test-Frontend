"use client";

import Image from "next/image";
import React from "react";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">
        <Image
          className="dark:invert"
          src="/next.svg"
          alt="Next.js logo"
          width={100}
          height={20}
          priority
        />
        <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
          <h1 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight text-black dark:text-zinc-50">
            Campus Notifications
          </h1>
          <p className="text-base text-gray-600 dark:text-zinc-300">
            View prioritized and all notifications from the navigation.
          </p>
          <div className="flex gap-4 text-base font-medium sm:flex-row">
            <a
              className="rounded-full bg-black text-white px-4 py-2"
              href="/notifications"
            >
              View All Notifications
            </a>
            <a className="rounded-full border px-4 py-2" href="/priority">
              Priority Inbox
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
