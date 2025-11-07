export type Message = {
  id: string;
  role: 'user' | 'assistant';
  text?: string;
  image?: string; // will store the data URL of the image
  createdAt: Date;
};
