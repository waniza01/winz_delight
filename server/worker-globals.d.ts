type RewrittenElement = {
  setAttribute: (name: string, value: string) => unknown;
  setInnerContent: (content: string) => unknown;
};

declare class HTMLRewriter {
  on(selector: string, handlers: { element: (element: RewrittenElement) => void }): this;
  transform(response: Response): Response;
}
