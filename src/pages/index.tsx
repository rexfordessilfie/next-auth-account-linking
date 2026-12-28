import { useSession, signIn, signOut } from "next-auth/react";
import { GetServerSidePropsContext, InferGetServerSidePropsType } from "next";
import { getServerSession } from "next-auth";
import { getNextAuthOptions } from "./api/auth/[...nextauth]";
import { findUserById, getUserAccounts } from "@/lib/crud";
import { getAuthErrorMessage } from "@/lib/auth-errors";
import Head from "next/head";
import { FaGithub } from "react-icons/fa";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { useToast } from "@/components/Toast";
import { AccountLinks, providers } from "@/components/AccountLinks";

const REPO_URL = "https://github.com/rexfordessilfie/next-auth-account-linking";
const BETTER_AUTH_URL =
  "https://www.better-auth.com/docs/concepts/users-accounts#account-linking";

// Remembers which provider we left for, to confirm it once we are back
const PENDING_KEY = "account-linking:pending";

const steps = [
  {
    callback: "signIn",
    description:
      "If you’re already signed in, the new account is saved under your current user instead of starting a new one.",
  },
  {
    callback: "jwt",
    description:
      "Finds the user that owns the account, or creates one the first time, and puts their ID on the token.",
  },
  {
    callback: "session",
    description:
      "Copies that ID onto the session, so the next sign-in knows who to link to.",
  },
];

export default function Home({
  accounts,
  user,
}: InferGetServerSidePropsType<typeof getServerSideProps>) {
  const { status } = useSession();
  // The server already knows who is signed in, so go by that until the client does
  const isAuthenticated =
    status === "loading" ? Boolean(user) : status === "authenticated";

  const [pending, setPending] = useState<string>();
  const [newProvider, setNewProvider] = useState<string>();

  const { showToast } = useToast();

  const router = useRouter();

  const linkedProviders = isAuthenticated
    ? accounts.map((account) => account.provider)
    : [];
  const linkedCount = providers.filter(({ id }) =>
    linkedProviders.includes(id)
  ).length;

  useEffect(() => {
    const { error } = router.query;
    if (!error) return;

    showToast({
      message: getAuthErrorMessage(String(error)),
      type: "error",
    });
    router.replace("/", undefined, { shallow: true });
  }, [router, showToast]);

  useEffect(() => {
    const [action, providerId] = (
      sessionStorage.getItem(PENDING_KEY) ?? ""
    ).split(":");
    sessionStorage.removeItem(PENDING_KEY);

    const provider = providers.find(({ id }) => id === providerId);
    const isLinked = accounts.some(
      (account) => account.provider === providerId
    );
    const hasError = new URLSearchParams(window.location.search).has("error");
    if (!provider || !isLinked || hasError) return;

    setNewProvider(provider.id);
    showToast({
      message:
        action === "link"
          ? `${provider.name} is now linked to this user.`
          : `Signed in with ${provider.name}.`,
      type: "success",
    });
  }, [accounts, showToast]);

  // Coming back with the browser's back button can restore the page mid-redirect
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) setPending(undefined);
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  const leaveFor = async (target: string, leave: () => Promise<unknown>) => {
    setPending(target);
    try {
      await leave();
    } catch {
      setPending(undefined);
      showToast({
        message: "Couldn’t reach the server. Try again.",
        type: "error",
      });
    }
  };

  const handleSignIn = (provider: string) => {
    sessionStorage.setItem(
      PENDING_KEY,
      `${isAuthenticated ? "link" : "signin"}:${provider}`
    );
    leaveFor(provider, () => signIn(provider));
  };

  const [heading, hint] = !isAuthenticated
    ? ["You’re not signed in", "Start with any provider."]
    : linkedCount < 2
    ? ["You’re signed in", "Now link another provider to the same user."]
    : linkedCount < providers.length
    ? ["You’re signed in", "Sign out, then come back with any linked provider."]
    : ["Everything is linked", "Sign out, then come back with any of them."];

  return (
    <>
      <Head>
        <title>NextAuth Account Linking</title>
        <meta
          name="description"
          content="A demo of linking several sign-in providers to one user with NextAuth.js."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <aside
        aria-label="Project status"
        className="w-full border-b border-hairline bg-surface-raised"
      >
        <p className="mx-auto max-w-[800px] px-5 py-3 text-[13px] leading-5 text-ink-subtle sm:px-8">
          Account linking is now built into{" "}
          <a href={BETTER_AUTH_URL} className="text-link font-medium">
            Better Auth
          </a>
          . This demo stays up as a reference for NextAuth.js apps.
        </p>
      </aside>

      <header className="w-full border-b border-hairline">
        <div className="mx-auto flex h-16 max-w-[800px] items-center justify-between gap-4 px-5 text-sm sm:h-20 sm:px-8">
          <span className="font-semibold">NextAuth Account Linking</span>
          <a
            href={REPO_URL}
            className="focus-ring flex items-center gap-2 text-ink-subtle transition-colors duration-150 hover:text-ink motion-reduce:transition-none"
          >
            <FaGithub aria-hidden size={18} />
            Source
          </a>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[800px] flex-1 px-5 pb-16 pt-12 sm:px-8 sm:pt-[72px]">
        <h1 className="text-[30px] font-bold leading-[1.15] tracking-[-0.03em] sm:text-[40px]">
          One user, many{" "}
          <span className="whitespace-nowrap">
            sign-ins<span className="text-accent">.</span>
          </span>
        </h1>
        <p className="mt-4 max-w-[60ch] text-[15px] leading-[1.75] text-ink-subtle">
          Sign in with one provider, then link the others. Whichever one you use
          next time, you’ll be the same user. Built with{" "}
          <a href="https://next-auth.js.org/" className="text-link">
            NextAuth.js
          </a>
          .
        </p>

        <section aria-labelledby="status" className="mt-12 sm:mt-14">
          <div className="mb-8 flex items-start justify-between gap-6 border-t border-hairline pt-6 sm:mb-6">
            <div>
              <h2 id="status" className="text-lg font-semibold">
                {heading}
              </h2>
              <p className="mt-1 text-sm leading-6 text-ink-subtle">{hint}</p>
            </div>
            {isAuthenticated && (
              <button
                type="button"
                disabled={Boolean(pending)}
                className="focus-ring -my-2 shrink-0 whitespace-nowrap py-3 text-sm font-medium underline decoration-unlinked decoration-1 underline-offset-[6px] transition-colors duration-150 hover:decoration-ink disabled:text-ink-muted motion-reduce:transition-none"
                onClick={() => leaveFor("signout", () => signOut())}
              >
                {pending === "signout" ? "Signing out…" : "Sign out"}
              </button>
            )}
          </div>

          <AccountLinks
            isAuthenticated={isAuthenticated}
            userId={user?.id}
            primaryProvider={user?.provider}
            linkedProviders={linkedProviders}
            newProvider={newProvider}
            pendingProvider={pending}
            disabled={Boolean(pending)}
            onSelect={handleSignIn}
          />
        </section>

        <section aria-labelledby="how" className="mt-16 sm:mt-20">
          <h2 id="how" className="text-lg font-semibold">
            How it works
          </h2>
          <p className="mt-1 text-sm leading-6 text-ink-subtle">
            The linking happens in three NextAuth callbacks.
          </p>
          <dl className="mt-4 divide-y divide-hairline border-y border-hairline">
            {steps.map(({ callback, description }) => (
              <div
                key={callback}
                className="gap-6 py-4 text-sm leading-6 sm:grid sm:grid-cols-[6rem_minmax(0,1fr)]"
              >
                <dt className="font-mono text-[13px] font-medium leading-6">
                  {callback}
                </dt>
                <dd className="mt-1 text-ink-subtle sm:mt-0">{description}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 text-sm leading-6 text-ink-subtle">
            <a
              href={`${REPO_URL}/blob/main/src/pages/api/auth/%5B...nextauth%5D.ts`}
              className="text-link"
            >
              Read the code
            </a>
            , and the{" "}
            <a href={`${REPO_URL}#discussion-`} className="text-link">
              security notes
            </a>{" "}
            before using this approach in your own app.
          </p>
        </section>
      </main>

      <footer className="mx-auto w-full max-w-[800px] px-5 pb-10 text-[13px] text-ink-muted sm:px-8">
        Made by{" "}
        <a href="https://www.rexfordessilfie.com" className="text-link">
          Rexford Essilfie
        </a>
      </footer>
    </>
  );
}

export async function getServerSideProps(context: GetServerSidePropsContext) {
  const session = await getServerSession(
    context.req,
    context.res,
    getNextAuthOptions(context.req, context.res)
  );

  console.log(session);

  if (session?.userId) {
    return {
      props: {
        user: await findUserById(session.userId),
        accounts: await getUserAccounts(session.userId),
      },
    };
  }

  return {
    props: {
      accounts: [],
    },
  };
}
