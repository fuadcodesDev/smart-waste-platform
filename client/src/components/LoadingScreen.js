export default function LoadingScreen({ text = "Loading...", className = "min-h-[50vh]" }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
      <span className="loading loading-spinner loading-lg text-success"></span>
      <p className="text-sm opacity-70">{text}</p>
    </div>
  );
}