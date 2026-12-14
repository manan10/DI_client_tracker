import React from 'react';
import BookNavbar from '../components/BookNavbar';

const Stats = () => {
  return (
    <div
      style={{ fontFamily: "'Work Sans', -apple-system, sans-serif" }}
      className="min-h-screen bg-[#F8F8F7] dark:bg-[#121316] text-zinc-950 dark:text-zinc-100 transition-colors duration-300 pb-28 lg:pb-16"
    >
      <BookNavbar />

      <main className="w-full max-w-[1700px] mx-auto px-3 sm:px-6 lg:px-8 2xl:px-12 pt-6">
        {/* Reading Stats Page Content */}
      </main>
    </div>
  );
};

export default Stats;