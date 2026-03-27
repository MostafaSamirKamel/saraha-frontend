import { Metadata } from "next";
import HomeClient from "./HomeClient";

export const metadata: Metadata = {
  title: "Saraha — Honest Anonymous Feedback",
  description: "Get honest feedback safely and anonymously. Share your link, receive anonymous messages, and discover what people truly think.",
  openGraph: {
    title: "Saraha — Honest Anonymous Feedback",
    description: "Get honest feedback safely and anonymously. Discover what people truly think.",
    images: ["/og-image.png"],
  },
};

export default function Page() {
  return <HomeClient />;
}
