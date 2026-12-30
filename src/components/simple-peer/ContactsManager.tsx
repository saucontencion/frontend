"use client";

import { useCallback, useEffect, useState } from "react";

type DirectoryUser = { id: number; name: string; role: string };

type Contact = {
  id: number;
  contactId: number;
  blockedAt?: string | null;
};

type Consent = {
  id: number;
  peerId: number;
  grantedAt: string | null;
  revokedAt: string | null;
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api/nestjs/${path}`, {
    cache: "no-store",
    ...init,
  });
  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    // Respuesta no JSON: se reporta por status.
  }

  if (!res.ok) {
    const message =
      data &&
      typeof data === "object" &&
      "message" in data &&
      typeof (data as { message: unknown }).message === "string"
        ? (data as { message: string }).message
        : `Error ${res.status}`;
    throw new Error(message);
  }

  return data as T;
}

function postJson<T>(path: string, body: unknown) {
  return request<T>(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

const ContactsManager = () => {
  const [users, setUsers] = useState<DirectoryUser[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [consents, setConsents] = useState<Consent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<number | null>(null);

  const load = useCallback(async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    setError(null);
    try {
      const [directory, contactRows, consentRows] = await Promise.all([
        request<DirectoryUser[]>("chat/directory"),
        request<Contact[]>("chat/contacts"),
        request<Consent[]>("chat/consents"),
      ]);
      setUsers(directory);
      setContacts(contactRows);
      setConsents(consentRows);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudieron cargar los contactos",
      );
    } finally {
      if (showSpinner) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const contactIds = new Set(contacts.map((c) => c.contactId));
  const grantedIds = new Set(
    consents
      .filter((c) => c.grantedAt && !c.revokedAt)
      .map((c) => c.peerId),
  );

  const addAndConsent = async (peerId: number) => {
    setPendingId(peerId);
    setError(null);
    try {
      if (!contactIds.has(peerId)) {
        await postJson("chat/contacts", { contactId: peerId });
      }
      await postJson("chat/consents", { peerId, granted: true });
      await load(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo guardar el consentimiento",
      );
    } finally {
      setPendingId(null);
    }
  };

  const revokeConsent = async (peerId: number) => {
    setPendingId(peerId);
    setError(null);
    try {
      await postJson("chat/consents", { peerId, granted: false });
      await load(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo revocar el consentimiento",
      );
    } finally {
      setPendingId(null);
    }
  };

  return (
    <div
      className="glass-card p-3 animate-fade-in"
      style={{ margin: "1rem auto", maxWidth: "420px" }}
    >
      <div className="d-flex align-items-center justify-content-between mb-2">
        <h6
          className="fw-bold mb-0 text-uppercase small"
          style={{ color: "var(--text-muted)" }}
        >
          Contactos
        </h6>
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary"
          onClick={() => void load()}
          disabled={loading || pendingId !== null}
        >
          ↻
        </button>
      </div>

      <p className="small mb-3" style={{ color: "var(--text-light)" }}>
        Para verse en línea, ambas personas deben agregarse y dar consentimiento.
      </p>

      {error && (
        <div
          className="p-2 rounded-3 mb-3 small"
          style={{
            background: "rgba(239, 68, 68, 0.08)",
            border: "1px solid rgba(239, 68, 68, 0.2)",
            color: "var(--text-muted)",
          }}
        >
          {error}
        </div>
      )}

      {loading ? (
        <p className="small mb-0" style={{ color: "var(--text-light)" }}>
          Cargando usuarios...
        </p>
      ) : users.length === 0 ? (
        <p className="small mb-0" style={{ color: "var(--text-light)" }}>
          No hay otros usuarios registrados.
        </p>
      ) : (
        <div className="d-flex flex-column gap-2">
          {users.map((user) => {
            const isContact = contactIds.has(user.id);
            const granted = grantedIds.has(user.id);
            const pending = pendingId === user.id;

            return (
              <div
                key={user.id}
                className="d-flex align-items-center justify-content-between gap-2 p-2 rounded-3"
                style={{ background: "var(--input-bg)" }}
              >
                <div className="d-flex align-items-center gap-2 min-w-0">
                  <div
                    style={{
                      width: "32px",
                      height: "32px",
                      flexShrink: 0,
                      background: "var(--primary-gradient)",
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "white",
                      fontWeight: 700,
                      fontSize: "0.85rem",
                    }}
                  >
                    {(user.name || "?")[0]?.toUpperCase()}
                  </div>
                  <div className="text-truncate">
                    <div
                      className="fw-medium small text-truncate"
                      style={{ color: "var(--text-main)" }}
                    >
                      {user.name || "Sin nombre"}
                    </div>
                    <div
                      className="small"
                      style={{ color: "var(--text-light)" }}
                    >
                      {granted
                        ? "Consentimiento activo"
                        : isContact
                          ? "Contacto agregado"
                          : "Sin contacto"}
                    </div>
                  </div>
                </div>

                {granted ? (
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger flex-shrink-0"
                    onClick={() => void revokeConsent(user.id)}
                    disabled={pending}
                  >
                    {pending ? "..." : "Revocar"}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-sm btn-primary flex-shrink-0"
                    onClick={() => void addAndConsent(user.id)}
                    disabled={pendingId !== null}
                  >
                    {pending
                      ? "Guardando..."
                      : isContact
                        ? "Consentir"
                        : "Agregar y consentir"}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ContactsManager;
