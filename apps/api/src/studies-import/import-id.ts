import { createHash } from 'node:crypto';

/**
 * Id do registro importado. É sempre o mesmo para o mesmo item do mesmo
 * usuário: repetir a importação não duplica nada, e contas diferentes que
 * importem o mesmo id local não colidem.
 */
export function importId(
  userId: string,
  kind:
    | 'subject'
    | 'topic'
    | 'task'
    | 'essay'
    | 'question'
    | 'review'
    | 'goal',
  localId: string,
) {
  const hash = createHash('sha256')
    .update(JSON.stringify([userId, kind, localId]))
    .digest('hex');
  return `imp${hash.slice(0, 24)}`;
}
