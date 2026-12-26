'use client';
import Link from 'next/link';
import { useData } from '../../lib/useData';
import type { Fees } from '../../lib/types';

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;
const kind = { BOOKING: 'Booking fee', REFUND: 'Refund' } as Record<string, string>;

export default function Page() {
  const { data, status } = useData<Fees>('/me/fees');
  return (
    <div className="stack">
      <Link href="/" className="pill">Home</Link>
      <h1 className="title">Fees</h1>
      {status}
      {data && (
        <>
          <div className="card lilac">
            <p>Total: {data.totalFee ? inr(data.totalFee) : 'Not set'}</p>
            <p>Paid: {inr(data.paid)}</p>
            <p>Balance: {data.status === 'DROPPED' ? 'Closed' : inr(data.balance)}</p>
          </div>
          {!data.payments.length && <p>No payments yet.</p>}
          {data.payments.map((p) => (
            <div key={p._id} className="row">
              <span className="flex-1">{kind[p.type] ?? (p.installmentNo ? `Installment ${p.installmentNo}` : 'Payment')}
                {p.paidOn && <span className="muted block">{new Date(p.paidOn).toLocaleDateString('en-IN')}</span>}</span>
              <span>{p.type === 'REFUND' ? '-' : ''}{inr(p.amount)}</span>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
