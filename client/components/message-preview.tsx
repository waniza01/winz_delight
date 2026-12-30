import { whatsappLink } from '@shared/whatsapp';
import { ButtonAnchor } from './button';

export const MessagePreview = ({ number, message }: { number: string; message: string }) => (
  <>
    <div className="flex flex-col gap-2">
      <h2 className="field-label">Your WhatsApp message</h2>
      <p className="rounded-[14px_14px_2px_14px] bg-bubble px-4.5 py-4 wrap-anywhere whitespace-pre-line">
        {message}
      </p>
    </div>
    <ButtonAnchor
      look="whatsapp"
      href={whatsappLink(number, message)}
      target="_blank"
      rel="noreferrer"
    >
      Send on WhatsApp
    </ButtonAnchor>
  </>
);
