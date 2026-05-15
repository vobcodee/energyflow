export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 text-center bg-black">
      <div className="space-y-4">
        <h1 className="text-5xl font-extrabold tracking-tight text-white sm:text-6xl">
          Energy<span className="text-accent">Flow</span>
        </h1>
        <p className="max-w-md mx-auto text-lg text-gray-400">
          Optimize your day by understanding your sleep. 
          The smarter way to manage your energy.
        </p>
        <div className="pt-8">
          <div className="inline-block px-4 py-2 text-sm font-medium text-black bg-accent rounded-full animate-pulse">
            Coming Soon
          </div>
        </div>
      </div>
    </main>
  );
}
