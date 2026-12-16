export default function Transition({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="page-frame">
      {children}
      <div className="shutter" aria-hidden="true" />
    </div>
  );
}
