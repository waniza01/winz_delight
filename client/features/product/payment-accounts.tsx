import { useSuspenseQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Button } from '@client/components/button';
import { paymentAccountsQuery } from '@client/lib/queries';

export const PaymentAccounts = () => {
  const { data: accounts } = useSuspenseQuery(paymentAccountsQuery);
  const [copied, setCopied] = useState('');

  const copy = async (accountNumber: string) => {
    await navigator.clipboard.writeText(accountNumber);
    setCopied(accountNumber);
  };

  return (
    <section className="flex min-w-0 flex-col md:flex-1">
      <h2 className="mb-2 display-title text-[34px] leading-tight">Pay after we confirm</h2>
      <p className="mb-4 text-muted">
        {accounts.length > 0
          ? 'Use any of these accounts, then send the payment screenshot in the same WhatsApp chat.'
          : 'We send you the account details on WhatsApp once your order is confirmed.'}
      </p>
      {accounts.map(({ method, accountTitle, accountNumber }) => (
        <div key={accountNumber} className="flex items-center gap-3 border-t border-rose py-4">
          <p className="min-w-0 flex-1 text-base wrap-anywhere">
            <span className="block text-[17px] font-medium">{method}</span>
            <span className="block text-muted">{accountTitle}</span>
            <span className="block text-muted">{accountNumber}</span>
          </p>
          <Button look="outline" size="small" onClick={() => copy(accountNumber)}>
            {copied === accountNumber ? 'Copied' : 'Copy'}
          </Button>
        </div>
      ))}
    </section>
  );
};
