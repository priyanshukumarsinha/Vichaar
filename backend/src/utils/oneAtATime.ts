// Runs a change alone among changes with the same name. Two fast clicks, or many
// requests sent together, would otherwise all check the old state at the same moment.
// The database lets go of the lock when the transaction ends.
export const oneAtATime = <T>(prisma: any, name: string, change: (tx: any) => Promise<T>): Promise<T> =>
  prisma.$transaction(async (tx: any) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${name}::text, 0))`;
    return change(tx);
  });
