import { Metadata } from "next";
import ProfileClient from "./ProfileClient";
import api from "@/services/api-service";

type Props = {
  params: { username: string };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  
  try {
    const data = await api.getUserProfile(username);
    const fullName = `${data.user.firstName} ${data.user.lastName}`;
    
    return {
      title: `Send a message to ${fullName} — Saraha`,
      description: `Leave an honest anonymous message for ${fullName} (@${username}) on Saraha. End-to-end encrypted and completely private.`,
      openGraph: {
        title: `Send a message to ${fullName}`,
        description: `Discovery what people truly think. Leave an anonymous message for ${fullName}.`,
        images: [data.user.profileImage || "/og-image.png"],
      },
      twitter: {
        card: "summary_large_image",
        title: `Send a message to ${fullName}`,
        images: [data.user.profileImage || "/og-image.png"],
      }
    };
  } catch (error) {
    return {
      title: "User Profile — Saraha",
      description: "Send honest anonymous feedback safely and privately."
    };
  }
}

export default async function Page({ params }: Props) {
  const { username } = await params;
  let initialUser = null;

  try {
    const data = await api.getUserProfile(username);
    initialUser = data.user;
  } catch (error) {
    console.error("Server-side user fetch failed:", error);
  }

  return <ProfileClient initialUser={initialUser} username={username} />;
}
