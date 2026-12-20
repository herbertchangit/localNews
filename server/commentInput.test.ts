import { expect, it } from "vitest";
import { commentInput } from "./commentInput";

it("accepts existing text comments and decodes JPEG attachments", () => {
  const body = "Thank you!";
  expect(commentInput.parse({ body })).toEqual({ body });
  const bytes = Buffer.from("ffd8ffe000104a46494600010100000100010000ffd9", "hex");
  expect(commentInput.parse({ body, photo: "data:image/jpeg;base64," + bytes.toString("base64") }).photo).toEqual(bytes);
});

it("rejects remote links, unsupported data, oversized attachments and blank comments", () => {
  for (const photo of ["https://example.org/photo.jpg", "data:image/svg+xml;base64,AAAA", "data:image/jpeg;base64,AAAA", "a".repeat(1400001)])
    expect(commentInput.safeParse({ body: "Hello", photo }).success).toBe(false);
  expect(commentInput.safeParse({ body: "  " }).success).toBe(false);
});
