import { SignIn } from "@clerk/nextjs";

// A redirect_url in the address wins. These apply when there is none.
export default function Page() {
    return <SignIn fallbackRedirectUrl="/projects" signUpFallbackRedirectUrl="/projects" />;
}
