import { useDormstelStore } from '../store/dormstelStore';
export function ServiceNotice() {
  const { operationError, clearOperationError } = useDormstelStore();
  if (!operationError) return null;
  return <div role="alert" style={{ margin: '16px auto', padding: '14px 20px', maxWidth: 1180, border: '1px solid #fecaca', background: '#fff1f2', borderRadius: 12, color: '#991b1b' }}>
    {operationError} <button type="button" onClick={clearOperationError} style={{ marginLeft: 12, background: 'transparent', border: 0, color: 'inherit', textDecoration: 'underline' }}>Dismiss</button>
  </div>;
}
