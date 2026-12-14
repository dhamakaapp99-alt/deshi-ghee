'use client';
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-5 p-6 text-center">
      <h1 className="text-3xl font-semibold text-[#143326]">दुकान अभी नहीं खुल पा रही</h1>
      <p>थोड़ी देर बाद कोशिश करें। / Please try again in a moment.</p>
      <button onClick={reset} className="h-12 px-6 bg-[#143326] text-[#FAF8F3] cursor-pointer">दोबारा कोशिश करें</button>
    </main>
  );
}
