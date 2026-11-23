export type Notice = {
  id: string;
  title: string;
  body: string;
  date: string;
  important: boolean;
  visible: boolean;
};

export type Rule = {
  id: string;
  title: string;
  body: string;
};

export type DocCategory = "statuto" | "modulo" | "regolamento";

export type DocumentItem = {
  id: string;
  title: string;
  description: string;
  category: DocCategory;
  file: string;
  originalName: string;
  uploadedAt: string;
  remotePath?: string;
  remoteUrl?: string;
  displayUrl?: string;
};

export type MediaKind = "image" | "video";

export type MediaItem = {
  id: string;
  kind: MediaKind;
  file: string;
  remotePath?: string;
  remoteUrl?: string;
  displayUrl?: string;
  alt: string;
  caption: string;
  onHome: boolean;
  hero: boolean;
};

export type MessageKind = "contatto" | "donazione";

export type Message = {
  id: string;
  kind: MessageKind;
  name: string;
  email: string;
  phone: string;
  amount: string;
  body: string;
  createdAt: string;
  read: boolean;
};

export type Content = {
  siteName: string;
  siteFullName: string;
  tagline: string;
  aboutTitle: string;
  about: string;
  noticesIntro: string;
  documentsIntro: string;
  contacts: {
    address: string;
    email: string;
    phone: string;
    hours: string;
  };
  donationTitle: string;
  donationText: string;
  rulesIntro: string;
  rules: Rule[];
  notices: Notice[];
  documents: DocumentItem[];
  media: MediaItem[];
  messages: Message[];
};

export type AdminAccount = {
  username: string;
  passwordHash: string;
};
