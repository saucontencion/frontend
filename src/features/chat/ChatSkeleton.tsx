export default function ChatSkeleton() {
  return (
    <div className="container py-5 text-center">
      <div
        className="spinner-border text-primary mb-3"
        role="status"
        aria-label="Cargando chat"
      />
      <p className="text-muted mb-0">Cargando chat...</p>
    </div>
  );
}
