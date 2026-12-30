const steps = [
  {
    title: 'Choose or make your own',
    text: 'Pick a cake, bouquet or basket, or choose what goes inside. Add the name, message and date.',
  },
  {
    title: 'Send it on WhatsApp',
    text: 'Your order opens as a ready-written message. We reply to confirm the details and the price.',
  },
  {
    title: 'Pay by transfer',
    text: 'Pay to one of our accounts and share the screenshot in the same chat.',
  },
];

export const HowToOrder = () => (
  <section id="how-to-order" className="bg-ink text-blush">
    <div className="page-width flex flex-col gap-7 pt-12 pb-10 md:pt-20 md:pb-14">
      <h2 className="title-section">How to order</h2>
      <ol className="grid gap-x-11 gap-y-6 md:grid-cols-3">
        {steps.map(({ title, text }, index) => (
          <li key={title} className="row-span-2 grid grid-rows-subgrid gap-y-1.5">
            <h3 className="text-lead font-medium">
              {index + 1}. {title}
            </h3>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </div>
  </section>
);
