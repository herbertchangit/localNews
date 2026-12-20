import { z } from "zod";

const photo = z.string().max(1400000)
  .regex(/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/)
  .transform(value => Buffer.from(value.slice(23), "base64"))
  .refine(bytes => bytes.length >= 16 && bytes.length <= 1000000 && bytes.readUInt16BE(bytes.length - 2) === 0xffd9);

export const commentInput = z.object({
  body: z.string().trim().min(2).max(1000),
  photo: photo.optional(),
});
