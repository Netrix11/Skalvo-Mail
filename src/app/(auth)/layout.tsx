export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#040506] px-6 py-12 text-white">
      <div className="relative flex min-h-screen flex-col justify-center">
        <div className="mx-auto w-full max-w-md">
          <div className="flex items-center justify-center">
            <span className="font-display inline-flex items-baseline font-bold tracking-tight text-[2.6rem] text-white sm:text-[3.2rem]">
              <span>Skalvo</span>
              <span className="text-[#0ea5e9]">Mail</span>
            </span>
          </div>
        </div>

        <div className="mt-8 mx-auto w-full max-w-md">
          <div className="border border-white/10 bg-[rgba(9,11,14,0.9)] px-4 py-8 shadow-[0_24px_80px_rgba(0,0,0,0.42)] backdrop-blur sm:px-10">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
