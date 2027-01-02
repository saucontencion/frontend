// Auditoría mínima de eventos de cuenta. Solo usa el `sub` opaco de NextAuth
// y estados; nunca email, nombre, tokens ni contenido del usuario.
export type AccountAuditOutcome = "completed" | "failed";
export type AccountAuditStep = "nest" | "neon";

export function logAccountAudit(
  event: "account.delete" | "account.export",
  details: {
    sub: string;
    outcome: AccountAuditOutcome;
    step?: AccountAuditStep;
  }
) {
  console.info(
    JSON.stringify({
      audit: event,
      outcome: details.outcome,
      sub: details.sub,
      ...(details.step ? { step: details.step } : {}),
      at: new Date().toISOString(),
    })
  );
}
