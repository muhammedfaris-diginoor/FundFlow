export type BaseEntity = {
  id: string;
  createdAt: Date;
  updatedAt: Date;
};

export type Fund = BaseEntity & {
  name: string;
  description: string;
  totalAssets: number;
  status: "ACTIVE" | "INACTIVE";
};
