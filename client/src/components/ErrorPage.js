export default function ErrorPage({ code, title, message, children }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-base-200 p-6 text-center">
      <p className="text-7xl font-extrabold text-success">{code}</p>
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="max-w-md opacity-80">{message}</p>
      <div className="flex flex-wrap justify-center gap-3">{children}</div>
    </div>
  );
}