import { readMessage, RequestError } from './api';

type Upload = {
  url: string;
  form: FormData;
  onProgress: (fraction: number) => void;
};

const parse = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

export const uploadForm = ({ url, form, onProgress }: Upload) =>
  new Promise<void>((resolve, reject) => {
    const upload = new XMLHttpRequest();
    upload.open('POST', url);
    upload.upload.onprogress = ({ loaded, total }) => onProgress(total ? loaded / total : 0);
    upload.onerror = () =>
      reject(new RequestError('The connection was lost. Please try again.', 0));
    upload.onload = () => {
      if (upload.status >= 200 && upload.status < 300) resolve();
      else reject(new RequestError(readMessage(parse(upload.responseText)), upload.status));
    };
    upload.send(form);
  });
