import { ButtonLink } from '@client/components/button';

export const NotFoundPage = () => (
  <div className="page-width grid min-h-[50vh] place-content-center justify-items-center gap-5 text-center">
    <h1 className="title-page">This page is not here</h1>
    <ButtonLink to="/">Go to the shop</ButtonLink>
  </div>
);
